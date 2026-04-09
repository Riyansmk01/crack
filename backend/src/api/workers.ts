// ═══════════════════════════════════════════════════════════════
// API — WORKERS CRUD
// ═══════════════════════════════════════════════════════════════

import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { workerManager } from '../workers/WorkerManager';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// Lazy supabase client
function getSupabase() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!,
    { auth: { persistSession: false } }
  );
}

// GET /api/workers
router.get('/', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('workers')
      .select('*, worker_configs(*)')
      .order('created_at', { ascending: false });
    if (error) throw error;

    const enriched = (data || []).map((w: any) => ({
      ...w,
      is_process_alive: workerManager.isWorkerRunning(w.id),
      pid: workerManager.getWorkerPid(w.id) || w.pid,
    }));
    res.json({ data: enriched, total: enriched.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/workers/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('workers')
      .select('*, worker_configs(*)')
      .eq('id', req.params.id)
      .single();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Worker not found' });

    res.json({
      ...data,
      is_process_alive: workerManager.isWorkerRunning(req.params.id),
      process_info: workerManager.getWorkerInfo(req.params.id),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/workers
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      name, target_url, clicks_per_minute = 10,
      use_proxy = false, headless = true, proxy_list = '',
    } = req.body;

    if (!name) return res.status(400).json({ error: 'name is required' });
    if (!target_url) return res.status(400).json({ error: 'target_url is required' });
    try { new URL(target_url); } catch {
      return res.status(400).json({ error: 'Invalid target_url (must include http/https)' });
    }

    const supabase = getSupabase();

    const maxWorkers = parseInt(process.env.MAX_WORKERS || '20');
    const { count } = await supabase.from('workers').select('id', { count: 'exact', head: true });
    if ((count || 0) >= maxWorkers) {
      return res.status(400).json({ error: `Max workers (${maxWorkers}) reached` });
    }

    const workerId = uuidv4();
    const { data: worker, error: workerErr } = await supabase
      .from('workers')
      .insert({ id: workerId, name, status: 'stopped', target_url, clicks_per_minute, use_proxy, headless })
      .select().single();
    if (workerErr) throw workerErr;

    await supabase.from('worker_configs').insert({
      worker_id: workerId, target_url, clicks_per_minute, use_proxy, headless, proxy_list,
    });

    await supabase.from('system_logs').insert({
      level: 'info', worker_id: workerId,
      message: `Worker created: ${name}`,
      metadata: { target_url, clicks_per_minute },
    });

    res.status(201).json({ data: worker, message: 'Worker created successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/workers/:id
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { id } = req.params;
    const { name, target_url, clicks_per_minute, use_proxy, headless, proxy_list } = req.body;

    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (target_url !== undefined) updates.target_url = target_url;
    if (clicks_per_minute !== undefined) updates.clicks_per_minute = clicks_per_minute;
    if (use_proxy !== undefined) updates.use_proxy = use_proxy;
    if (headless !== undefined) updates.headless = headless;

    const { data, error } = await supabase.from('workers').update(updates).eq('id', id).select().single();
    if (error) throw error;

    const cfgUpdates: any = {};
    if (target_url !== undefined) cfgUpdates.target_url = target_url;
    if (clicks_per_minute !== undefined) cfgUpdates.clicks_per_minute = clicks_per_minute;
    if (use_proxy !== undefined) cfgUpdates.use_proxy = use_proxy;
    if (headless !== undefined) cfgUpdates.headless = headless;
    if (proxy_list !== undefined) cfgUpdates.proxy_list = proxy_list;

    if (Object.keys(cfgUpdates).length > 0) {
      cfgUpdates.updated_at = new Date().toISOString();
      await supabase.from('worker_configs').update(cfgUpdates).eq('worker_id', id);
    }
    res.json({ data, message: 'Worker updated' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/workers/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { id } = req.params;
    if (workerManager.isWorkerRunning(id)) await workerManager.killWorker(id);
    const { error } = await supabase.from('workers').delete().eq('id', id);
    if (error) throw error;
    res.json({ message: 'Worker deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/workers/:id/screenshot
router.get('/:id/screenshot', async (req: Request, res: Response) => {
  try {
    const screenshot = await workerManager.requestScreenshot(req.params.id);
    if (!screenshot) return res.status(404).json({ error: 'Screenshot unavailable (worker may be stopped)' });
    res.json({ data: screenshot, format: 'base64/jpeg' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
