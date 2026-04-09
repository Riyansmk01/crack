// ═══════════════════════════════════════════════════════════════
// WORKER MANAGER
// Spawns, monitors, and controls worker child processes
// ═══════════════════════════════════════════════════════════════

import { spawn, ChildProcess } from 'child_process';
import * as path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface WorkerConfig {
  targetUrl: string;
  clicksPerMinute: number;
  useProxy: boolean;
  headless: boolean;
  proxyList?: string;
  dwellTimeMs?: number;        // how long to view destination (default 5000)
  sessionRotateEvery?: number; // rotate session every N clicks (default 1)
}

interface ActiveWorker {
  process: ChildProcess;
  workerId: string;
  startedAt: Date;
  config: WorkerConfig;
  restartCount: number;
}

type ScreenshotCallback = (data: string | null) => void;

export class WorkerManager {
  private activeWorkers: Map<string, ActiveWorker> = new Map();
  private screenshotCallbacks: Map<string, ScreenshotCallback> = new Map();
  private supabase: SupabaseClient;

  constructor() {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
      throw new Error('WorkerManager: SUPABASE_URL and SUPABASE_SERVICE_KEY must be set');
    }
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY,
      { auth: { persistSession: false } }
    );
  }

  // ── Spawn a new worker process ────────────────────────────────
  async spawnWorker(workerId: string, config: WorkerConfig): Promise<void> {
    if (this.activeWorkers.has(workerId)) {
      await this.killWorker(workerId);
      await new Promise(r => setTimeout(r, 1000));
    }

    try {
      await this.supabase.from('workers').update({ status: 'restarting', pid: null }).eq('id', workerId);
    } catch {}

    const workerScript = path.resolve(__dirname, 'worker-process.ts');

    const env: NodeJS.ProcessEnv = {
      ...process.env,
      WORKER_ID:             workerId,
      TARGET_URL:            config.targetUrl,
      CLICKS_PER_MINUTE:     config.clicksPerMinute.toString(),
      USE_PROXY:             config.useProxy.toString(),
      HEADLESS:              config.headless.toString(),
      PROXY_LIST:            config.proxyList || process.env.PROXY_LIST || '',
      DWELL_TIME_MS:         (config.dwellTimeMs ?? 5000).toString(),
      SESSION_ROTATE_EVERY:  (config.sessionRotateEvery ?? 1).toString(),
      BIND_IP:               process.env.BIND_IP || '118.127.62.179',
    };

    const isWindows = process.platform === 'win32';

    // On Windows: must use shell to resolve .cmd scripts with IPC
    const child = spawn(
      isWindows ? 'cmd' : 'npx',
      isWindows ? ['/c', 'npx', 'tsx', workerScript] : ['tsx', workerScript],
      {
        env,
        stdio: ['pipe', 'pipe', 'pipe', 'ipc'],
        shell: false,
        windowsHide: true,
      }
    );

    const restartCount = this.activeWorkers.get(workerId)?.restartCount || 0;
    const activeWorker: ActiveWorker = {
      process: child,
      workerId,
      startedAt: new Date(),
      config,
      restartCount,
    };

    this.activeWorkers.set(workerId, activeWorker);
    this.setupChildHandlers(child, workerId, activeWorker);

    console.log(`[WorkerManager] Spawned worker ${workerId.slice(0, 8)} PID:${child.pid}`);
  }

  private setupChildHandlers(child: ChildProcess, workerId: string, activeWorker: ActiveWorker): void {
    const prefix = `[W:${workerId.slice(0, 8)}]`;

    child.stdout?.on('data', (data: Buffer) => {
      const lines = data.toString().trim().split('\n');
      lines.forEach(line => { if (line.trim()) console.log(`${prefix} ${line.trim()}`); });
    });

    child.stderr?.on('data', (data: Buffer) => {
      const lines = data.toString().trim().split('\n');
      lines.forEach(line => {
        if (line.trim() && !line.includes('DevTools listening') && !line.includes('ExperimentalWarning')) {
          console.error(`${prefix} ERR: ${line.trim()}`);
        }
      });
    });

    child.on('message', (msg: any) => {
      if (msg?.type === 'screenshot') {
        const cb = this.screenshotCallbacks.get(workerId);
        if (cb) {
          cb(msg.data);
          this.screenshotCallbacks.delete(workerId);
        }
      }
    });

    child.on('exit', async (code, signal) => {
      console.log(`${prefix} Process exited (code:${code}, signal:${signal})`);
      this.activeWorkers.delete(workerId);

      const cb = this.screenshotCallbacks.get(workerId);
      if (cb) { cb(null); this.screenshotCallbacks.delete(workerId); }

      try {
        await this.supabase.from('workers').update({ status: 'stopped', pid: null }).eq('id', workerId);
      } catch {}

      try {
        await this.supabase.from('system_logs').insert({
          level: code !== 0 ? 'warn' : 'info',
          worker_id: workerId,
          message: `Worker process exited (code: ${code}, signal: ${signal})`,
          metadata: { code, signal, restartCount: activeWorker.restartCount },
        });
      } catch {}
    });

    child.on('error', (err) => {
      console.error(`${prefix} Spawn error: ${err.message}`);
    });
  }

  async killWorker(workerId: string): Promise<boolean> {
    const aw = this.activeWorkers.get(workerId);
    if (!aw) return false;

    try { aw.process.kill('SIGTERM'); } catch {}

    setTimeout(() => {
      try { aw.process.kill('SIGKILL'); } catch {}
    }, 5000);

    this.activeWorkers.delete(workerId);

    try {
      await this.supabase.from('workers').update({ status: 'stopped', pid: null }).eq('id', workerId);
    } catch {}

    return true;
  }

  async killAllWorkers(): Promise<void> {
    const ids = Array.from(this.activeWorkers.keys());
    await Promise.all(ids.map(id => this.killWorker(id)));
  }

  async requestScreenshot(workerId: string, timeoutMs = 8000): Promise<string | null> {
    const aw = this.activeWorkers.get(workerId);
    if (!aw || !aw.process.connected) return null;

    return new Promise<string | null>((resolve) => {
      const timeout = setTimeout(() => {
        this.screenshotCallbacks.delete(workerId);
        resolve(null);
      }, timeoutMs);

      this.screenshotCallbacks.set(workerId, (data) => {
        clearTimeout(timeout);
        resolve(data);
      });

      try {
        aw.process.send({ type: 'screenshot' });
      } catch {
        clearTimeout(timeout);
        this.screenshotCallbacks.delete(workerId);
        resolve(null);
      }
    });
  }

  isWorkerRunning(workerId: string): boolean { return this.activeWorkers.has(workerId); }
  getActiveCount(): number { return this.activeWorkers.size; }
  getActiveWorkerIds(): string[] { return Array.from(this.activeWorkers.keys()); }
  getWorkerPid(workerId: string): number | undefined { return this.activeWorkers.get(workerId)?.process.pid; }

  getWorkerInfo(workerId: string) {
    const aw = this.activeWorkers.get(workerId);
    if (!aw) return null;
    return {
      workerId,
      pid: aw.process.pid,
      startedAt: aw.startedAt,
      config: aw.config,
      restartCount: aw.restartCount,
      uptime: Math.floor((Date.now() - aw.startedAt.getTime()) / 1000),
    };
  }

  getAllWorkerInfo() {
    return Array.from(this.activeWorkers.values()).map(aw => ({
      workerId: aw.workerId,
      pid: aw.process.pid,
      startedAt: aw.startedAt,
      config: aw.config,
      restartCount: aw.restartCount,
      uptime: Math.floor((Date.now() - aw.startedAt.getTime()) / 1000),
    }));
  }
}

// ── Lazy singleton (not created at module load time) ──────────
let _instance: WorkerManager | null = null;

export function getWorkerManager(): WorkerManager {
  if (!_instance) {
    _instance = new WorkerManager();
  }
  return _instance;
}

// Convenience alias
export const workerManager = {
  get instance() { return getWorkerManager(); },
  spawnWorker: (...args: Parameters<WorkerManager['spawnWorker']>) => getWorkerManager().spawnWorker(...args),
  killWorker: (...args: Parameters<WorkerManager['killWorker']>) => getWorkerManager().killWorker(...args),
  killAllWorkers: () => getWorkerManager().killAllWorkers(),
  requestScreenshot: (...args: Parameters<WorkerManager['requestScreenshot']>) => getWorkerManager().requestScreenshot(...args),
  isWorkerRunning: (...args: Parameters<WorkerManager['isWorkerRunning']>) => getWorkerManager().isWorkerRunning(...args),
  getActiveCount: () => getWorkerManager().getActiveCount(),
  getActiveWorkerIds: () => getWorkerManager().getActiveWorkerIds(),
  getWorkerPid: (...args: Parameters<WorkerManager['getWorkerPid']>) => getWorkerManager().getWorkerPid(...args),
  getWorkerInfo: (...args: Parameters<WorkerManager['getWorkerInfo']>) => getWorkerManager().getWorkerInfo(...args),
  getAllWorkerInfo: () => getWorkerManager().getAllWorkerInfo(),
};
