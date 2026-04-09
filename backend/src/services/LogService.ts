// ═══════════════════════════════════════════════════════════════
// LOG SERVICE
// ═══════════════════════════════════════════════════════════════

import { createClient, SupabaseClient } from '@supabase/supabase-js';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export class LogService {
  private supabase: SupabaseClient;
  private buffer: any[] = [];
  private flushInterval: NodeJS.Timeout;

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!,
      { auth: { persistSession: false } }
    );
    this.flushInterval = setInterval(() => this.flush(), 3000);
  }

  async write(message: string, level: LogLevel = 'info', workerId?: string, metadata?: Record<string, any>): Promise<void> {
    const entry = {
      level,
      worker_id: workerId || null,
      message: message.substring(0, 1000),
      metadata: metadata || null,
    };
    const prefix = workerId ? `[${workerId.slice(0, 8)}]` : '[SYSTEM]';
    console.log(`[${level.toUpperCase()}]${prefix} ${message}`);
    this.buffer.push(entry);
    if (level === 'error') await this.flush();
  }

  private async flush(): Promise<void> {
    if (this.buffer.length === 0) return;
    const toFlush = [...this.buffer];
    this.buffer = [];
    try {
      await this.supabase.from('system_logs').insert(toFlush);
    } catch {
      if (this.buffer.length < 100) this.buffer.push(...toFlush);
    }
  }

  async getLogs(options: { level?: LogLevel; workerId?: string; limit?: number; offset?: number } = {}) {
    let query = this.supabase
      .from('system_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(options.limit || 100);

    if (options.level) query = query.eq('level', options.level);
    if (options.workerId) query = query.eq('worker_id', options.workerId);
    if (options.offset) query = query.range(options.offset, (options.offset + (options.limit || 100) - 1));

    return query;
  }

  destroy(): void {
    clearInterval(this.flushInterval);
  }
}

// Lazy singleton
let _instance: LogService | null = null;
export const logService = {
  get instance() {
    if (!_instance) _instance = new LogService();
    return _instance;
  },
  write: (...args: Parameters<LogService['write']>) => {
    if (!_instance) _instance = new LogService();
    return _instance.write(...args);
  },
  getLogs: (...args: Parameters<LogService['getLogs']>) => {
    if (!_instance) _instance = new LogService();
    return _instance.getLogs(...args);
  },
};
