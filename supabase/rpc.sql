-- ═══════════════════════════════════════════════════════════════
-- SUPABASE RPCs — Stats tanpa Express backend
-- Digunakan oleh frontend (Vercel) langsung ke Supabase
-- Jalankan ini di Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- ── 1. Overview stats ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION get_overview_stats()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
  today_start timestamptz := date_trunc('day', now() AT TIME ZONE 'Asia/Jakarta') AT TIME ZONE 'Asia/Jakarta';
BEGIN
  SELECT json_build_object(
    'workers', json_build_object(
      'total',   (SELECT count(*) FROM workers),
      'running', (SELECT count(*) FROM workers WHERE status = 'running'),
      'stopped', (SELECT count(*) FROM workers WHERE status = 'stopped'),
      'error',   (SELECT count(*) FROM workers WHERE status = 'error')
    ),
    'today', json_build_object(
      'total',         (SELECT count(*) FROM click_logs WHERE created_at >= today_start),
      'success',       (SELECT count(*) FROM click_logs WHERE created_at >= today_start AND status = 'success'),
      'failed',        (SELECT count(*) FROM click_logs WHERE created_at >= today_start AND status = 'failed'),
      'successRate',   COALESCE(
        ROUND(
          (SELECT count(*) FROM click_logs WHERE created_at >= today_start AND status = 'success')::numeric /
          NULLIF((SELECT count(*) FROM click_logs WHERE created_at >= today_start), 0) * 100
        ), 0
      ),
      'avgResponseMs', COALESCE(
        (SELECT ROUND(avg(response_time_ms)) FROM click_logs WHERE created_at >= today_start AND status = 'success'),
        0
      ),
      'failedLastHour', (
        SELECT count(*) FROM click_logs
        WHERE created_at >= (now() - interval '1 hour') AND status = 'failed'
      )
    ),
    'allTimeClicks', (SELECT count(*) FROM click_logs WHERE status = 'success')
  ) INTO result;
  RETURN result;
END;
$$;

-- ── 2. Hourly chart data ───────────────────────────────────────
CREATE OR REPLACE FUNCTION get_hourly_stats(p_date date DEFAULT CURRENT_DATE)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'date', p_date,
    'data', COALESCE(
      (SELECT json_agg(row ORDER BY row.hour)
       FROM (
         SELECT
           EXTRACT(HOUR FROM created_at AT TIME ZONE 'Asia/Jakarta')::int AS hour,
           count(*) FILTER (WHERE status = 'success') AS success,
           count(*) FILTER (WHERE status = 'failed')  AS failed,
           count(*) AS total
         FROM click_logs
         WHERE date_trunc('day', created_at AT TIME ZONE 'Asia/Jakarta')::date = p_date
         GROUP BY 1
       ) row),
      '[]'::json
    )
  ) INTO result;
  RETURN result;
END;
$$;

-- ── 3. Worker command processor (ack commands) ─────────────────
CREATE OR REPLACE FUNCTION ack_worker_command(p_command_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE worker_commands
  SET status = 'completed', updated_at = now()
  WHERE id = p_command_id;
END;
$$;

-- ── 4. Grant access to anon + authenticated ───────────────────
GRANT EXECUTE ON FUNCTION get_overview_stats()           TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_hourly_stats(date)         TO anon, authenticated;
GRANT EXECUTE ON FUNCTION ack_worker_command(uuid)       TO anon, authenticated;

-- ── 5. worker_commands table (if not exists) ──────────────────
CREATE TABLE IF NOT EXISTS worker_commands (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  type       text NOT NULL,       -- 'start' | 'stop' | 'start_all' | 'stop_all' | 'restart_all'
  worker_id  uuid REFERENCES workers(id) ON DELETE CASCADE,
  status     text DEFAULT 'pending', -- 'pending' | 'completed' | 'failed'
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE worker_commands ENABLE ROW LEVEL SECURITY;

-- Create policy only if it doesn't already exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'worker_commands' AND policyname = 'worker_commands_all'
  ) THEN
    CREATE POLICY "worker_commands_all"
      ON worker_commands FOR ALL
      USING (true)
      WITH CHECK (true);
  END IF;
END;
$$;

-- Realtime
ALTER TABLE worker_commands REPLICA IDENTITY FULL;

SELECT 'RPCs installed ✅' AS status;
