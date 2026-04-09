// ═══════════════════════════════════════════════════════════════
// API — Pure Supabase (Vercel compatible, no localhost:3001)
// Commands → worker_commands table
// Stats    → Supabase RPC functions
// Data     → Direct table queries
// ═══════════════════════════════════════════════════════════════

import { supabase } from './supabase';

// ── Commands via worker_commands table ─────────────────────────
// The local runner watches this table via Supabase Realtime
async function sendCommand(type: string, workerId?: string): Promise<{ message: string }> {
  const { error } = await supabase.from('worker_commands').insert({
    type,
    worker_id: workerId || null,
    status: 'pending',
  });
  if (error) throw new Error(error.message);
  return { message: `Command '${type}' queued` };
}

// ── Overview stats via RPC ──────────────────────────────────────
async function getOverviewStats() {
  const { data, error } = await supabase.rpc('get_overview_stats');
  if (error) {
    // Fallback: compute manually if RPC doesn't exist yet
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [workers, clicks] = await Promise.all([
      supabase.from('workers').select('status'),
      supabase.from('click_logs')
        .select('status, response_time_ms')
        .gte('created_at', todayStart.toISOString()),
    ]);

    const wData = workers.data || [];
    const cData = clicks.data || [];
    const success = cData.filter(c => c.status === 'success');
    const failed  = cData.filter(c => c.status === 'failed');
    const avgMs   = success.length
      ? Math.round(success.reduce((s, c) => s + (c.response_time_ms || 0), 0) / success.length)
      : 0;

    return {
      workers: {
        total:   wData.length,
        running: wData.filter(w => w.status === 'running').length,
        stopped: wData.filter(w => w.status === 'stopped').length,
        error:   wData.filter(w => w.status === 'error').length,
      },
      today: {
        total:          cData.length,
        success:        success.length,
        failed:         failed.length,
        successRate:    cData.length ? Math.round(success.length / cData.length * 100) : 0,
        avgResponseMs:  avgMs,
        failedLastHour: 0,
      },
      allTimeClicks: success.length,
    };
  }
  return data;
}

// ── Hourly chart via RPC ────────────────────────────────────────
async function getHourlyStats(date?: string) {
  const { data, error } = await supabase.rpc('get_hourly_stats', {
    p_date: date || new Date().toISOString().split('T')[0],
  });

  if (error) {
    // Fallback: manual query
    const today = date ? new Date(date) : new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const { data: rows } = await supabase
      .from('click_logs')
      .select('created_at, status')
      .gte('created_at', today.toISOString())
      .lt('created_at', tomorrow.toISOString());

    const hourly: Record<number, { success: number; failed: number; total: number }> = {};
    for (const r of (rows || [])) {
      const h = new Date(r.created_at).getHours();
      if (!hourly[h]) hourly[h] = { success: 0, failed: 0, total: 0 };
      hourly[h].total++;
      if (r.status === 'success') hourly[h].success++;
      else if (r.status === 'failed') hourly[h].failed++;
    }
    return {
      date: today.toISOString().split('T')[0],
      data: Object.entries(hourly).map(([hour, v]) => ({ hour: +hour, ...v })),
    };
  }
  return data;
}

// ── Results list ───────────────────────────────────────────────
async function listResults(params?: {
  status?: string;
  worker_id?: string;
  page?: number;
  limit?: number;
}) {
  const limit = params?.limit ?? 50;
  const page  = params?.page ?? 1;
  const from  = (page - 1) * limit;

  let q = supabase
    .from('click_logs')
    .select('*, workers(id, name)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, from + limit - 1);

  if (params?.status)    q = q.eq('status', params.status);
  if (params?.worker_id) q = q.eq('worker_id', params.worker_id);

  const { data, count, error } = await q;
  if (error) throw new Error(error.message);

  return {
    data: data || [],
    pagination: {
      total: count || 0,
      page,
      limit,
      pages: Math.ceil((count || 0) / limit),
    },
  };
}

// ── Health check — test Supabase connection ────────────────────
async function health() {
  const { error } = await supabase.from('workers').select('count').limit(1).single();
  if (error && error.code !== 'PGRST116') throw new Error('Supabase unavailable');
  return { status: 'ok', source: 'supabase' };
}

// ── Workers CRUD ───────────────────────────────────────────────
async function createWorker(data: {
  name: string;
  target_url: string;
  clicks_per_minute?: number;
  use_proxy?: boolean;
  headless?: boolean;
  proxy_list?: string;
  dwell_time_ms?: number;
  session_rotate_every?: number;
}) {
  const { data: w, error } = await supabase
    .from('workers').insert({ ...data, status: 'stopped' }).select().single();
  if (error) throw new Error(error.message);
  return { data: w };
}

async function deleteWorker(id: string) {
  const { error } = await supabase.from('workers').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return { message: 'Deleted' };
}

// ── Export URL (server-side only when backend running) ─────────
function exportUrl(params?: any) {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
  const qs = new URLSearchParams(params || {});
  return `${backendUrl}/api/results/export?${qs.toString()}`;
}

// ── Resource monitor (local backend only, graceful fallback) ───
async function getResources() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) return null; // Skip if no backend configured

  try {
    const res = await fetch(`${backendUrl}/api/resources`, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ── Exported API object ────────────────────────────────────────
export const api = {
  health,
  commands: {
    send:       (type: string, workerId?: string) => sendCommand(type, workerId),
    start:      (id: string) => sendCommand('start', id),
    stop:       (id: string) => sendCommand('stop', id),
    restart:    (id: string) => sendCommand('restart', id),
    startAll:   () => sendCommand('start_all'),
    stopAll:    () => sendCommand('stop_all'),
    restartAll: () => sendCommand('restart_all'),
    status:     () => Promise.resolve({ pending: 0 }),
  },
  report: {
    overview: getOverviewStats,
    hourly:   getHourlyStats,
    workers:  () => supabase.from('workers').select('*').then(r => r.data || []),
    history:  () => Promise.resolve([]),
    refresh:  () => Promise.resolve({ ok: true }),
  },
  results: {
    list:    listResults,
    export:  exportUrl,
    summary: () => Promise.resolve({}),
  },
  logs: {
    list: (params?: any) => {
      let q = supabase.from('system_logs').select('*').order('created_at', { ascending: false });
      if (params?.level)     q = q.eq('level', params.level);
      if (params?.worker_id) q = q.eq('worker_id', params.worker_id);
      if (params?.limit)     q = q.limit(params.limit);
      return q.then(r => ({ data: r.data || [] }));
    },
  },
  resources: {
    get:    getResources,
    worker: () => Promise.resolve(null),
  },
  workers: {
    list:       () => supabase.from('workers').select('*').order('created_at').then(r => ({ data: r.data, total: r.data?.length })),
    get:        (id: string) => supabase.from('workers').select('*').eq('id', id).single().then(r => ({ data: r.data })),
    create:     createWorker,
    update:     (id: string, data: any) => supabase.from('workers').update(data).eq('id', id).select().single().then(r => ({ data: r.data })),
    delete:     deleteWorker,
    screenshot: () => Promise.resolve(null),
  },
};
