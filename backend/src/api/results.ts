import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';

const router = Router();

function getSupabase() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_KEY!, { auth: { persistSession: false } });
}

router.get('/', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { status, worker_id, page = '1', limit = '50', from, to } = req.query;
    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(200, parseInt(limit as string));
    const offset = (pageNum - 1) * limitNum;

    let query = supabase
      .from('click_logs')
      .select('id, job_id, worker_id, status, response_time_ms, error_message, ip_used, user_agent, page_title, created_at, workers(name)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limitNum - 1);

    if (status) query = query.eq('status', status);
    if (worker_id) query = query.eq('worker_id', worker_id);
    if (from) query = query.gte('created_at', from as string);
    if (to) query = query.lte('created_at', to as string);

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({ data: data || [], pagination: { total: count || 0, page: pageNum, limit: limitNum, pages: Math.ceil((count || 0) / limitNum) } });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

router.get('/export', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { status, worker_id, from, to } = req.query;
    let query = supabase.from('click_logs').select('id, worker_id, status, response_time_ms, error_message, ip_used, user_agent, created_at').order('created_at', { ascending: false }).limit(10000);
    if (status) query = query.eq('status', status);
    if (worker_id) query = query.eq('worker_id', worker_id);
    if (from) query = query.gte('created_at', from as string);
    if (to) query = query.lte('created_at', to as string);

    const { data, error } = await query;
    if (error) throw error;
    if (!data?.length) return res.status(404).json({ error: 'No data' });

    const headers = ['ID', 'Worker ID', 'Status', 'Response Time (ms)', 'Error', 'IP', 'User Agent', 'Created At'];
    const rows = (data as any[]).map(r => [r.id, r.worker_id || '', r.status || '', r.response_time_ms || '', (r.error_message || '').replace(/,/g, ';'), r.ip_used || '', (r.user_agent || '').replace(/,/g, ';').replace(/\n/g, ' '), r.created_at || '']);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="results-${Date.now()}.csv"`);
    res.send(csv);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

router.get('/summary', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { worker_id } = req.query;
    const since24h = new Date(Date.now() - 86400000).toISOString();
    let q = supabase.from('click_logs').select('status, response_time_ms').gte('created_at', since24h);
    if (worker_id) q = q.eq('worker_id', worker_id);
    const { data } = await q;
    if (!data) return res.json({ total: 0, success: 0, failed: 0, successRate: 0, avgResponseMs: 0 });
    const total = data.length;
    const success = data.filter((r: any) => r.status === 'success').length;
    const failed = data.filter((r: any) => r.status === 'failed').length;
    const avgMs = total > 0 ? data.reduce((s: number, r: any) => s + (r.response_time_ms || 0), 0) / total : 0;
    res.json({ total, success, failed, successRate: total > 0 ? Math.round((success / total) * 100) : 0, avgResponseMs: Math.round(avgMs) });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

export default router;
