// ═══════════════════════════════════════════════════════════════
// REPORT SERVICE
// ═══════════════════════════════════════════════════════════════

import { createClient, SupabaseClient } from '@supabase/supabase-js';

export class ReportService {
  private supabase: SupabaseClient;
  private updateInterval: NodeJS.Timeout;

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!,
      { auth: { persistSession: false } }
    );
    this.updateInterval = setInterval(() => this.updateDailyReport(), 60000);
    console.log('[ReportService] Started (interval: 60s)');
  }

  async updateDailyReport(): Promise<void> {
    try {
      await this.supabase.rpc('update_daily_report');
    } catch (err: any) {
      // Silently ignore — function may not exist yet
      console.debug('[ReportService] update_daily_report:', err.message);
    }
  }

  async getOverview() {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    const todayStart = `${today}T00:00:00.000Z`;
    const lastHour = new Date(Date.now() - 3600000).toISOString();

    try {
      const [workerStats, logs] = await Promise.all([
        this.supabase.from('workers').select('id, status, total_clicks, success_rate, avg_response_ms'),
        this.supabase.from('click_logs')
          .select('status, response_time_ms, created_at')
          .gte('created_at', todayStart)
          .limit(5000),
      ]);

      const workers = workerStats.data || [];
      const allLogs = logs.data || [];

      const todaySuccess = allLogs.filter((l: any) => l.status === 'success').length;
      const todayFailed = allLogs.filter((l: any) => l.status === 'failed').length;
      const totalToday = allLogs.length;
      const failedLastHour = allLogs.filter((l: any) =>
        l.status === 'failed' && new Date(l.created_at) >= new Date(lastHour)
      ).length;

      const avgMs = allLogs.length > 0
        ? allLogs.reduce((s: number, r: any) => s + (r.response_time_ms || 0), 0) / allLogs.length
        : 0;

      return {
        workers: {
          total: workers.length,
          running: workers.filter((w: any) => w.status === 'running').length,
          stopped: workers.filter((w: any) => w.status === 'stopped').length,
          error: workers.filter((w: any) => w.status === 'error').length,
        },
        today: {
          total: totalToday,
          success: todaySuccess,
          failed: todayFailed,
          successRate: totalToday > 0 ? Math.round((todaySuccess / totalToday) * 100) : 0,
          avgResponseMs: Math.round(avgMs),
          failedLastHour,
        },
        allTimeClicks: workers.reduce((s: number, w: any) => s + (w.total_clicks || 0), 0),
      };
    } catch (err: any) {
      console.error('[ReportService] getOverview error:', err.message);
      return {
        workers: { total: 0, running: 0, stopped: 0, error: 0 },
        today: { total: 0, success: 0, failed: 0, successRate: 0, avgResponseMs: 0, failedLastHour: 0 },
        allTimeClicks: 0,
      };
    }
  }

  async getHourlyStats(date?: string) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    try {
      // Build hourly stats manually from click_logs
      const { data } = await this.supabase
        .from('click_logs')
        .select('status, created_at')
        .gte('created_at', `${targetDate}T00:00:00.000Z`)
        .lte('created_at', `${targetDate}T23:59:59.999Z`);

      const hourMap: Record<number, { hour: number; success: number; failed: number; total: number }> = {};
      for (let h = 0; h < 24; h++) {
        hourMap[h] = { hour: h, success: 0, failed: 0, total: 0 };
      }

      (data || []).forEach((log: any) => {
        const hour = new Date(log.created_at).getHours();
        hourMap[hour].total++;
        if (log.status === 'success') hourMap[hour].success++;
        else hourMap[hour].failed++;
      });

      return { data: Object.values(hourMap), error: null };
    } catch (err: any) {
      return { data: [], error: err.message };
    }
  }

  async getWorkerPerformance() {
    try {
      const { data, error } = await this.supabase
        .from('workers')
        .select('id, name, status, total_clicks, successful_clicks, failed_clicks, success_rate, avg_response_ms, last_heartbeat')
        .order('total_clicks', { ascending: false });
      return { data: data || [], error };
    } catch (err: any) {
      return { data: [], error: err.message };
    }
  }

  async getDailyHistory(days = 7) {
    try {
      const { data, error } = await this.supabase
        .from('reports')
        .select('*')
        .order('date', { ascending: false })
        .limit(days);
      return { data: data || [], error };
    } catch (err: any) {
      return { data: [], error: err.message };
    }
  }

  destroy(): void {
    clearInterval(this.updateInterval);
  }
}

// Lazy singleton
let _instance: ReportService | null = null;
export const reportService = {
  get instance() {
    if (!_instance) _instance = new ReportService();
    return _instance;
  },
  updateDailyReport: () => {
    if (!_instance) _instance = new ReportService();
    return _instance.updateDailyReport();
  },
  getOverview: () => {
    if (!_instance) _instance = new ReportService();
    return _instance.getOverview();
  },
  getHourlyStats: (date?: string) => {
    if (!_instance) _instance = new ReportService();
    return _instance.getHourlyStats(date);
  },
  getWorkerPerformance: () => {
    if (!_instance) _instance = new ReportService();
    return _instance.getWorkerPerformance();
  },
  getDailyHistory: (days?: number) => {
    if (!_instance) _instance = new ReportService();
    return _instance.getDailyHistory(days);
  },
};
