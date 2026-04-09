'use client';

import { useState } from 'react';
import { Play, Square, RotateCcw, Cpu, Clock, MousePointerClick, Zap, AlertCircle, Camera } from 'lucide-react';
import { api } from '@/lib/api';
import type { Worker } from '@/lib/supabase';

interface WorkerCardProps {
  worker: Worker;
  onRefresh: () => void;
}

const STATUS_CONFIG = {
  running: { label: 'Running', dotClass: 'green', textClass: 'text-neon-green', cardBorder: 'border-neon-green/20' },
  stopped: { label: 'Stopped', dotClass: 'gray', textClass: 'text-gray-400', cardBorder: 'border-white/5' },
  restarting: { label: 'Restarting', dotClass: 'yellow', textClass: 'text-neon-yellow', cardBorder: 'border-neon-yellow/20' },
  error: { label: 'Error', dotClass: 'red', textClass: 'text-neon-red', cardBorder: 'border-neon-red/20' },
};

export default function WorkerCard({ worker, onRefresh }: WorkerCardProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [showScreenshot, setShowScreenshot] = useState(false);

  const statusCfg = STATUS_CONFIG[worker.status] || STATUS_CONFIG.stopped;
  const isRunning = worker.status === 'running';
  const successRate = worker.success_rate || 0;

  const heartbeatAge = worker.last_heartbeat
    ? Math.floor((Date.now() - new Date(worker.last_heartbeat).getTime()) / 1000)
    : null;
  const isStale = heartbeatAge !== null && heartbeatAge > 30;

  async function sendCommand(type: string) {
    setLoading(type);
    setError(null);
    try {
      await api.commands.send(type, worker.id);
      setTimeout(onRefresh, 1500);
    } catch (e: any) {
      setError(e.message);
      setTimeout(() => setError(null), 4000);
    } finally {
      setTimeout(() => setLoading(null), 1500);
    }
  }

  async function captureScreenshot() {
    setLoading('screenshot');
    try {
      const res = await api.workers.screenshot(worker.id);
      if (res.data) {
        setScreenshot(res.data);
        setShowScreenshot(true);
      }
    } catch (e: any) {
      setError(e.message);
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(null);
    }
  }

  return (
    <>
      <div
        className={`glass-card glass-card-hover p-4 border ${statusCfg.cardBorder} transition-all duration-300`}
        id={`worker-card-${worker.id}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="relative flex-shrink-0">
              <span className={`pulse-dot ${statusCfg.dotClass}`} />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm text-white truncate">{worker.name}</div>
              <div className="text-xs text-gray-500 font-mono flex items-center gap-1">
                <span>PID: {worker.pid || '—'}</span>
                {isRunning && heartbeatAge !== null && (
                  <span className={isStale ? 'text-neon-red' : 'text-gray-600'}>
                    · {heartbeatAge}s
                  </span>
                )}
              </div>
            </div>
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${statusCfg.textClass} bg-current/10 border border-current/20`}
            style={{ borderColor: 'currentColor', backgroundColor: `color-mix(in srgb, currentColor 10%, transparent)` }}>
            {statusCfg.label}
          </span>
        </div>

        {/* Target URL */}
        <div className="mb-3">
          <div className="text-xs text-gray-500 mb-1">Target URL</div>
          <div className="text-xs text-neon-blue font-mono truncate bg-black/30 px-2 py-1 rounded">
            {worker.target_url || 'Not configured'}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="text-center bg-black/20 rounded p-2">
            <div className="text-lg font-bold font-mono text-white">{(worker.total_clicks || 0).toLocaleString()}</div>
            <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
              <MousePointerClick className="w-3 h-3" /> Clicks
            </div>
          </div>
          <div className="text-center bg-black/20 rounded p-2">
            <div className={`text-lg font-bold font-mono ${successRate >= 80 ? 'text-neon-green' : successRate >= 50 ? 'text-neon-yellow' : 'text-neon-red'}`}>
              {successRate.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
              <Zap className="w-3 h-3" /> Rate
            </div>
          </div>
          <div className="text-center bg-black/20 rounded p-2">
            <div className="text-lg font-bold font-mono text-neon-blue">
              {worker.avg_response_ms ? `${Math.round(worker.avg_response_ms)}` : '—'}
            </div>
            <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" /> ms
            </div>
          </div>
        </div>

        {/* Config badges */}
        <div className="flex gap-1.5 mb-3 flex-wrap">
          <span className="text-xs px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
            {worker.clicks_per_minute} CPM
          </span>
          {worker.headless && (
            <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Headless
            </span>
          )}
          {worker.use_proxy && (
            <span className="text-xs px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20">
              Proxy
            </span>
          )}
        </div>

        {/* Progress bar */}
        <div className="mb-3">
          <div className="progress-bar">
            <div
              className="progress-bar-fill bg-gradient-to-r from-purple-500 to-blue-500"
              style={{ width: `${Math.min(100, successRate)}%` }}
            />
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className="flex items-center gap-2 text-xs text-neon-red bg-red-500/10 border border-red-500/20 rounded p-2 mb-3">
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{error}</span>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-1.5 flex-wrap">
          <button
            className="btn btn-green text-xs flex-1 min-w-0 justify-center"
            onClick={() => sendCommand('start')}
            disabled={isRunning || loading !== null}
            id={`btn-start-${worker.id}`}
          >
            <Play className="w-3 h-3" />
            {loading === 'start' ? '...' : 'Start'}
          </button>
          <button
            className="btn btn-red text-xs flex-1 min-w-0 justify-center"
            onClick={() => sendCommand('stop')}
            disabled={!isRunning || loading !== null}
            id={`btn-stop-${worker.id}`}
          >
            <Square className="w-3 h-3" />
            {loading === 'stop' ? '...' : 'Stop'}
          </button>
          <button
            className="btn btn-yellow text-xs flex-1 min-w-0 justify-center"
            onClick={() => sendCommand('restart')}
            disabled={loading !== null}
            id={`btn-restart-${worker.id}`}
          >
            <RotateCcw className={`w-3 h-3 ${loading === 'restart' ? 'animate-spin' : ''}`} />
            {loading === 'restart' ? '...' : 'Restart'}
          </button>
          {isRunning && (
            <button
              className="btn btn-ghost text-xs"
              onClick={captureScreenshot}
              disabled={loading !== null}
              id={`btn-screenshot-${worker.id}`}
              title="Capture screenshot"
            >
              <Camera className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Screenshot Modal */}
      {showScreenshot && screenshot && (
        <div className="modal-overlay" onClick={() => setShowScreenshot(false)}>
          <div className="glass-card p-4 max-w-3xl w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-white">Screenshot — {worker.name}</h3>
              <button
                className="btn btn-ghost text-xs"
                onClick={() => setShowScreenshot(false)}
              >✕ Close</button>
            </div>
            <img
              src={`data:image/jpeg;base64,${screenshot}`}
              alt={`${worker.name} screenshot`}
              className="w-full rounded-lg border border-white/10"
            />
          </div>
        </div>
      )}
    </>
  );
}
