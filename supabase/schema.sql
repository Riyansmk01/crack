-- ═══════════════════════════════════════════════════════════════
-- CPA BOT SYSTEM — SUPABASE SCHEMA
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- Workers / Instances
CREATE TABLE IF NOT EXISTS workers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    status TEXT CHECK (status IN ('running', 'stopped', 'error', 'restarting')) DEFAULT 'stopped',
    pid INTEGER,
    target_url TEXT,
    clicks_per_minute INTEGER DEFAULT 10,
    use_proxy BOOLEAN DEFAULT FALSE,
    headless BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_heartbeat TIMESTAMPTZ,
    total_clicks INTEGER DEFAULT 0,
    successful_clicks INTEGER DEFAULT 0,
    failed_clicks INTEGER DEFAULT 0,
    success_rate FLOAT DEFAULT 0,
    avg_response_ms FLOAT DEFAULT 0
);

-- Worker Configs (extended per-worker settings)
CREATE TABLE IF NOT EXISTS worker_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID REFERENCES workers(id) ON DELETE CASCADE UNIQUE,
    target_url TEXT NOT NULL,
    clicks_per_minute INTEGER DEFAULT 10,
    use_proxy BOOLEAN DEFAULT FALSE,
    headless BOOLEAN DEFAULT TRUE,
    proxy_list TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Jobs (Individual Click Tasks)
CREATE TABLE IF NOT EXISTS jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_url TEXT NOT NULL,
    worker_id UUID REFERENCES workers(id) ON DELETE SET NULL,
    status TEXT CHECK (status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
    retry_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

-- Click Logs (Detailed per-click results)
CREATE TABLE IF NOT EXISTS click_logs (
    id BIGSERIAL PRIMARY KEY,
    job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
    worker_id UUID REFERENCES workers(id) ON DELETE SET NULL,
    status TEXT CHECK (status IN ('success', 'failed', 'timeout')),
    response_time_ms INTEGER,
    error_message TEXT,
    ip_used TEXT,
    user_agent TEXT,
    page_title TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reports Aggregated (daily summaries)
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE DEFAULT CURRENT_DATE,
    total_clicks INTEGER DEFAULT 0,
    successful_clicks INTEGER DEFAULT 0,
    failed_clicks INTEGER DEFAULT 0,
    avg_response_ms FLOAT DEFAULT 0,
    worker_count INTEGER DEFAULT 0,
    peak_clicks_per_hour INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(date)
);

-- System Logs (Application & worker events)
CREATE TABLE IF NOT EXISTS system_logs (
    id BIGSERIAL PRIMARY KEY,
    level TEXT CHECK (level IN ('info', 'warn', 'error', 'debug')) DEFAULT 'info',
    worker_id UUID REFERENCES workers(id) ON DELETE SET NULL,
    message TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Worker Commands (Command bus via Realtime)
CREATE TABLE IF NOT EXISTS worker_commands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT CHECK (type IN ('start', 'stop', 'stop_all', 'restart', 'restart_all')) NOT NULL,
    worker_id UUID REFERENCES workers(id) ON DELETE CASCADE,
    config JSONB,
    processed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_click_logs_worker_id ON click_logs(worker_id);
CREATE INDEX IF NOT EXISTS idx_click_logs_created_at ON click_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_click_logs_status ON click_logs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_worker_id ON jobs(worker_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_system_logs_worker_id ON system_logs(worker_id);
CREATE INDEX IF NOT EXISTS idx_system_logs_level ON system_logs(level);
CREATE INDEX IF NOT EXISTS idx_system_logs_created_at ON system_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_workers_status ON workers(status);

-- ═══════════════════════════════════════════════════════════════
-- REALTIME SUBSCRIPTIONS
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE workers REPLICA IDENTITY FULL;
ALTER TABLE click_logs REPLICA IDENTITY FULL;
ALTER TABLE system_logs REPLICA IDENTITY FULL;
ALTER TABLE jobs REPLICA IDENTITY FULL;
ALTER TABLE worker_commands REPLICA IDENTITY FULL;

-- ═══════════════════════════════════════════════════════════════
-- FUNCTIONS
-- ═══════════════════════════════════════════════════════════════

-- Increment worker click stats atomically
CREATE OR REPLACE FUNCTION increment_worker_clicks(
    p_worker_id UUID,
    p_success BOOLEAN,
    p_response_ms INTEGER
)
RETURNS VOID AS $$
BEGIN
    UPDATE workers
    SET
        total_clicks = total_clicks + 1,
        successful_clicks = CASE WHEN p_success THEN successful_clicks + 1 ELSE successful_clicks END,
        failed_clicks = CASE WHEN NOT p_success THEN failed_clicks + 1 ELSE failed_clicks END,
        success_rate = CASE
            WHEN (total_clicks + 1) > 0
            THEN ROUND(
                CAST(
                    (CASE WHEN p_success THEN successful_clicks + 1 ELSE successful_clicks END)::FLOAT
                    / (total_clicks + 1)::FLOAT * 100
                AS NUMERIC), 2
            )
            ELSE 0
        END,
        avg_response_ms = CASE
            WHEN total_clicks = 0 THEN p_response_ms
            ELSE ROUND(
                CAST(
                    (avg_response_ms * total_clicks + p_response_ms)::FLOAT
                    / (total_clicks + 1)::FLOAT
                AS NUMERIC), 2
            )
        END,
        last_heartbeat = NOW()
    WHERE id = p_worker_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update daily aggregated report
CREATE OR REPLACE FUNCTION update_daily_report()
RETURNS VOID AS $$
DECLARE
    v_total INTEGER;
    v_success INTEGER;
    v_failed INTEGER;
    v_avg_ms FLOAT;
    v_workers INTEGER;
BEGIN
    SELECT
        COUNT(*),
        COUNT(*) FILTER (WHERE status = 'success'),
        COUNT(*) FILTER (WHERE status = 'failed'),
        COALESCE(AVG(response_time_ms), 0)
    INTO v_total, v_success, v_failed, v_avg_ms
    FROM click_logs
    WHERE DATE(created_at) = CURRENT_DATE;

    SELECT COUNT(*) INTO v_workers FROM workers WHERE status = 'running';

    INSERT INTO reports (date, total_clicks, successful_clicks, failed_clicks, avg_response_ms, worker_count)
    VALUES (CURRENT_DATE, v_total, v_success, v_failed, v_avg_ms, v_workers)
    ON CONFLICT (date) DO UPDATE SET
        total_clicks = EXCLUDED.total_clicks,
        successful_clicks = EXCLUDED.successful_clicks,
        failed_clicks = EXCLUDED.failed_clicks,
        avg_response_ms = EXCLUDED.avg_response_ms,
        worker_count = EXCLUDED.worker_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get hourly click stats for charts
CREATE OR REPLACE FUNCTION get_hourly_clicks(p_date DATE DEFAULT CURRENT_DATE)
RETURNS TABLE(hour INTEGER, total BIGINT, success BIGINT, failed BIGINT) AS $$
BEGIN
    RETURN QUERY
    SELECT
        EXTRACT(HOUR FROM created_at)::INTEGER AS hour,
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status = 'success') AS success,
        COUNT(*) FILTER (WHERE status = 'failed') AS failed
    FROM click_logs
    WHERE DATE(created_at) = p_date
    GROUP BY EXTRACT(HOUR FROM created_at)
    ORDER BY hour;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ═══════════════════════════════════════════════════════════════
-- DISABLE ROW LEVEL SECURITY (Backend uses service_role key)
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE workers DISABLE ROW LEVEL SECURITY;
ALTER TABLE worker_configs DISABLE ROW LEVEL SECURITY;
ALTER TABLE jobs DISABLE ROW LEVEL SECURITY;
ALTER TABLE click_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE system_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE reports DISABLE ROW LEVEL SECURITY;
ALTER TABLE worker_commands DISABLE ROW LEVEL SECURITY;
