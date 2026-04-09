// ═══════════════════════════════════════════════════════════════
// SUPABASE CLIENT
// Browser + Server instances
// ═══════════════════════════════════════════════════════════════

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser client (singleton)
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
  realtime: {
    params: { eventsPerSecond: 10 },
  },
});

// Type exports for DB tables
export type Worker = {
  id: string;
  name: string;
  status: 'running' | 'stopped' | 'error' | 'restarting';
  pid: number | null;
  target_url: string | null;
  clicks_per_minute: number;
  use_proxy: boolean;
  headless: boolean;
  created_at: string;
  last_heartbeat: string | null;
  total_clicks: number;
  successful_clicks: number;
  failed_clicks: number;
  success_rate: number;
  avg_response_ms: number;
};

export type ClickLog = {
  id: number;
  job_id: string | null;
  worker_id: string | null;
  status: 'success' | 'failed' | 'timeout';
  response_time_ms: number | null;
  error_message: string | null;
  ip_used: string | null;
  user_agent: string | null;
  page_title: string | null;
  created_at: string;
};

export type SystemLog = {
  id: number;
  level: 'info' | 'warn' | 'error' | 'debug';
  worker_id: string | null;
  message: string;
  metadata: Record<string, any> | null;
  created_at: string;
};

export type Report = {
  id: string;
  date: string;
  total_clicks: number;
  successful_clicks: number;
  failed_clicks: number;
  avg_response_ms: number;
  worker_count: number;
};
