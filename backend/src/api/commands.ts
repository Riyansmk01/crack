// ═══════════════════════════════════════════════════════════════
// API — COMMANDS
// ═══════════════════════════════════════════════════════════════

import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { workerManager, WorkerConfig } from '../workers/WorkerManager';

const router = Router();

function getSupabase() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!,
    { auth: { persistSession: false } }
  );
}

async function getWorkerConfig(workerId: string): Promise<WorkerConfig | null> {
  const supabase = getSupabase();
  const { data } = await supabase
    .from('workers')
    .select('*, worker_configs(*)')
    .eq('id', workerId)
    .single();
  if (!data) return null;
  const config = Array.isArray(data.worker_configs) ? data.worker_configs[0] : data.worker_configs || {};
  return {
    targetUrl:           config.target_url || data.target_url,
    clicksPerMinute:     config.clicks_per_minute || data.clicks_per_minute || 4,
    useProxy:            config.use_proxy ?? data.use_proxy ?? false,
    headless:            config.headless ?? data.headless ?? true,
    proxyList:           config.proxy_list || process.env.PROXY_LIST || '',
    dwellTimeMs:         data.dwell_time_ms ?? config.dwell_time_ms ?? 5000,
    sessionRotateEvery:  data.session_rotate_every ?? config.session_rotate_every ?? 1,
  };
}

async function getAllWorkerConfigs(): Promise<Array<{ workerId: string; config: WorkerConfig }>> {
  const supabase = getSupabase();
  const { data } = await supabase.from('workers').select('*, worker_configs(*)').order('created_at');
  if (!data) return [];
  return data.map((w: any) => {
    const cfg = Array.isArray(w.worker_configs) ? w.worker_configs[0] : w.worker_configs || {};
    return {
      workerId: w.id,
      config: {
        targetUrl: cfg.target_url || w.target_url,
        clicksPerMinute: cfg.clicks_per_minute || w.clicks_per_minute || 10,
        useProxy: cfg.use_proxy ?? w.use_proxy ?? false,
        headless: cfg.headless ?? w.headless ?? true,
        proxyList: cfg.proxy_list || process.env.PROXY_LIST || '',
      },
    };
  });
}

// POST /api/command
router.post('/', async (req: Request, res: Response) => {
  const { type, worker_id } = req.body;
  if (!type) return res.status(400).json({ error: 'type is required' });

  const validTypes = ['start', 'stop', 'restart', 'stop_all', 'restart_all', 'start_all'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ error: `Invalid command. Valid: ${validTypes.join(', ')}` });
  }

  const supabase = getSupabase();

  try {
    switch (type) {
      case 'start': {
        if (!worker_id) return res.status(400).json({ error: 'worker_id required' });
        const config = await getWorkerConfig(worker_id);
        if (!config) return res.status(404).json({ error: 'Worker not found' });
        if (!config.targetUrl) return res.status(400).json({ error: 'Worker has no target_url configured' });
        if (workerManager.isWorkerRunning(worker_id)) {
          return res.status(409).json({ error: 'Worker already running' });
        }
        await workerManager.spawnWorker(worker_id, config);
        await supabase.from('system_logs').insert({ level: 'info', worker_id, message: 'START command issued', metadata: { target: config.targetUrl } });
        return res.json({ success: true, message: 'Worker starting...', worker_id });
      }

      case 'stop': {
        if (!worker_id) return res.status(400).json({ error: 'worker_id required' });
        if (!workerManager.isWorkerRunning(worker_id)) {
          await supabase.from('workers').update({ status: 'stopped', pid: null }).eq('id', worker_id);
          return res.json({ success: true, message: 'Worker was not running' });
        }
        await workerManager.killWorker(worker_id);
        await supabase.from('system_logs').insert({ level: 'info', worker_id, message: 'STOP command issued' });
        return res.json({ success: true, message: 'Worker stopped', worker_id });
      }

      case 'restart': {
        if (!worker_id) return res.status(400).json({ error: 'worker_id required' });
        const config = await getWorkerConfig(worker_id);
        if (!config) return res.status(404).json({ error: 'Worker not found' });
        if (workerManager.isWorkerRunning(worker_id)) {
          await workerManager.killWorker(worker_id);
          await new Promise(r => setTimeout(r, 1500));
        }
        await workerManager.spawnWorker(worker_id, config);
        await supabase.from('system_logs').insert({ level: 'info', worker_id, message: 'RESTART command issued' });
        return res.json({ success: true, message: 'Worker restarting...', worker_id });
      }

      case 'stop_all': {
        const activeIds = workerManager.getActiveWorkerIds();
        await workerManager.killAllWorkers();
        await supabase.from('workers').update({ status: 'stopped', pid: null }).eq('status', 'running');
        await supabase.from('system_logs').insert({ level: 'info', message: `STOP ALL (${activeIds.length} workers)` });
        return res.json({ success: true, message: `Stopped ${activeIds.length} workers`, stopped: activeIds.length });
      }

      case 'restart_all': {
        const allConfigs = await getAllWorkerConfigs();
        await workerManager.killAllWorkers();
        await new Promise(r => setTimeout(r, 2000));
        let started = 0;
        for (const { workerId, config } of allConfigs) {
          if (config.targetUrl) {
            await workerManager.spawnWorker(workerId, config);
            await new Promise(r => setTimeout(r, 500));
            started++;
          }
        }
        await supabase.from('system_logs').insert({ level: 'info', message: `RESTART ALL (${started} workers)` });
        return res.json({ success: true, message: `Restarting ${started} workers`, total: started });
      }

      case 'start_all': {
        const allConfigs = await getAllWorkerConfigs();
        let started = 0;
        for (const { workerId, config } of allConfigs) {
          if (!workerManager.isWorkerRunning(workerId) && config.targetUrl) {
            await workerManager.spawnWorker(workerId, config);
            await new Promise(r => setTimeout(r, 500));
            started++;
          }
        }
        await supabase.from('system_logs').insert({ level: 'info', message: `START ALL (${started} workers)` });
        return res.json({ success: true, message: `Started ${started} workers`, total: started });
      }
    }

    res.status(400).json({ error: 'Unknown command' });
  } catch (err: any) {
    console.error('[Commands API]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/command/status
router.get('/status', (req: Request, res: Response) => {
  res.json({
    active_workers: workerManager.getActiveCount(),
    worker_ids: workerManager.getActiveWorkerIds(),
    workers: workerManager.getAllWorkerInfo(),
  });
});

export default router;
