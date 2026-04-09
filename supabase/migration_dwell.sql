-- ═══════════════════════════════════════════════════════════════
-- SCHEMA UPDATE — dwell time + session rotation settings
-- Run this in Supabase SQL Editor AFTER the main schema
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE workers
  ADD COLUMN IF NOT EXISTS dwell_time_ms INTEGER DEFAULT 15000,
  ADD COLUMN IF NOT EXISTS session_rotate_every INTEGER DEFAULT 1;

ALTER TABLE worker_configs
  ADD COLUMN IF NOT EXISTS dwell_time_ms INTEGER DEFAULT 15000,
  ADD COLUMN IF NOT EXISTS session_rotate_every INTEGER DEFAULT 1;
