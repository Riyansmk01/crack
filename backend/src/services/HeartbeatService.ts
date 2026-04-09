// ═══════════════════════════════════════════════════════════════
// HEARTBEAT SERVICE
// Monitors worker health and marks dead workers
// ═══════════════════════════════════════════════════════════════

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { workerManager } from '../workers/WorkerManager';

const HEARTBEAT_TIMEOUT_MS = 30000;

export class HeartbeatService {
  private supabase: SupabaseClient;
  private checkInterval: NodeJS.Timeout;

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!,
      { auth: { persistSession: false } }
    );
    this.checkInterval = setInterval(() => this.checkWorkers(), 15000);
    console.log('[HeartbeatService] Started (interval: 15s)');
  }

  async checkWorkers(): Promise<void> {
    try {
      const { data: workers } = await this.supabase
        .from('workers')
        .select('id, status, last_heartbeat, pid')
        .eq('status', 'running');

      if (!workers || workers.length === 0) return;

      const now = Date.now();
      const deadWorkers = workers.filter((w: any) => {
        if (!w.last_heartbeat) return true;
        return now - new Date(w.last_heartbeat).getTime() > HEARTBEAT_TIMEOUT_MS;
      });

      for (const worker of deadWorkers) {
        if (!workerManager.isWorkerRunning(worker.id)) {
          console.log(`[Heartbeat] Worker ${worker.id.slice(0, 8)} timed out, marking stopped`);
          try {
            await this.supabase.from('workers').update({ status: 'stopped', pid: null }).eq('id', worker.id);
          } catch {}
          try {
            await this.supabase.from('system_logs').insert({
              level: 'warn',
              worker_id: worker.id,
              message: 'Worker marked stopped (heartbeat timeout)',
              metadata: { timeout_ms: HEARTBEAT_TIMEOUT_MS },
            });
          } catch {}
        }
      }
    } catch (err: any) {
      console.error('[Heartbeat] Check failed:', err.message);
    }
  }

  async syncWorkerStatuses(): Promise<void> {
    try {
      const activeIds = new Set(workerManager.getActiveWorkerIds());
      const { data: dbWorkers } = await this.supabase
        .from('workers').select('id, status').eq('status', 'running');

      if (!dbWorkers) return;
      for (const w of dbWorkers) {
        if (!activeIds.has(w.id)) {
          await this.supabase.from('workers').update({ status: 'stopped', pid: null }).eq('id', w.id).catch(() => {});
        }
      }
      console.log(`[Heartbeat] Sync complete — ${activeIds.size} workers active`);
    } catch (err: any) {
      console.error('[Heartbeat] Sync failed:', err.message);
    }
  }

  destroy(): void {
    clearInterval(this.checkInterval);
  }
}

// Lazy singleton
let _instance: HeartbeatService | null = null;
export const heartbeatService = {
  get instance() {
    if (!_instance) _instance = new HeartbeatService();
    return _instance;
  },
  checkWorkers: () => {
    if (!_instance) _instance = new HeartbeatService();
    return _instance.checkWorkers();
  },
  syncWorkerStatuses: () => {
    if (!_instance) _instance = new HeartbeatService();
    return _instance.syncWorkerStatuses();
  },
};
