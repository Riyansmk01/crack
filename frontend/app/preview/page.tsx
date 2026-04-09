'use client';

import { useEffect, useState, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import { api } from '@/lib/api';
import { supabase, type Worker } from '@/lib/supabase';
import { Eye, RefreshCw, Camera, Wifi, WifiOff, Clock } from 'lucide-react';

export default function PreviewPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selectedWorker, setSelectedWorker] = useState('');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastCapture, setLastCapture] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    supabase.from('workers').select('id, name, status').eq('status', 'running').then(({ data }) => {
      if (data) {
        setWorkers(data as Worker[]);
        if (data.length > 0 && !selectedWorker) {
          setSelectedWorker(data[0].id);
        }
      }
    });
  }, []);

  const capture = useCallback(async () => {
    if (!selectedWorker) {
      setError('Select a running worker first');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.workers.screenshot(selectedWorker);
      if (res.data) {
        setScreenshot(res.data);
        setLastCapture(new Date());
      } else {
        setError('No screenshot available');
      }
    } catch (e: any) {
      setError(e.message || 'Failed to capture screenshot');
    }
    setLoading(false);
  }, [selectedWorker]);

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(capture, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, capture]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="layout-main flex-1 bg-grid">
        <div className="sticky top-0 z-30 bg-dark-900/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-neon-red" /> Browser Preview
            </h1>
            <div className="flex items-center gap-3">
              {/* Worker selector */}
              <select
                className="input-dark text-xs py-1.5 w-44"
                value={selectedWorker}
                onChange={e => { setSelectedWorker(e.target.value); setScreenshot(null); }}
                id="select-preview-worker"
              >
                <option value="">Select Worker...</option>
                {workers.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>

              {/* Auto refresh toggle */}
              <button
                className={`btn ${autoRefresh ? 'btn-green' : 'btn-ghost'} text-xs`}
                onClick={() => setAutoRefresh(a => !a)}
                id="btn-auto-refresh"
              >
                {autoRefresh ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                {autoRefresh ? 'Live (5s)' : 'Auto Off'}
              </button>

              <button
                className="btn btn-blue text-xs"
                onClick={capture}
                disabled={loading || !selectedWorker}
                id="btn-capture-screenshot"
              >
                {loading ? (
                  <div className="w-3.5 h-3.5 border-2 border-blue-300/30 border-t-blue-300 rounded-full animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
                {loading ? 'Capturing...' : 'Capture'}
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Info bar */}
          {lastCapture && (
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
              <Clock className="w-3.5 h-3.5" />
              Last captured: {lastCapture.toLocaleTimeString()}
              {autoRefresh && <span className="text-neon-green ml-2 animate-pulse">● Auto-refreshing every 5s</span>}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="text-sm text-neon-red bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-4">
              ⚠️ {error}
            </div>
          )}

          {/* Empty state */}
          {!screenshot && !loading && (
            <div className="glass-card p-16 text-center">
              <div className="w-20 h-20 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
                <Eye className="w-10 h-10 text-red-400 opacity-40" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No Preview Yet</h3>
              <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
                Select a running worker and click <strong>Capture</strong> to see a real-time screenshot of what the browser is doing.
              </p>
              {workers.length === 0 ? (
                <div className="text-sm text-neon-yellow bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 inline-block">
                  ⚠️ No running workers found. Start a worker first.
                </div>
              ) : (
                <button
                  className="btn btn-blue"
                  onClick={capture}
                  disabled={!selectedWorker}
                  id="btn-capture-empty"
                >
                  <Camera className="w-4 h-4" /> Capture Now
                </button>
              )}
            </div>
          )}

          {/* Loading skeleton */}
          {loading && !screenshot && (
            <div className="glass-card overflow-hidden animate-pulse">
              <div className="bg-black/20 h-8 flex items-center px-4 gap-2">
                <div className="flex gap-1.5">
                  {[1,2,3].map(i => <div key={i} className="w-2.5 h-2.5 rounded-full bg-white/10" />)}
                </div>
                <div className="h-3 bg-white/5 rounded w-64 ml-2" />
              </div>
              <div className="bg-white/2 aspect-video" />
            </div>
          )}

          {/* Screenshot display */}
          {screenshot && (
            <div className="glass-card overflow-hidden">
              {/* Browser chrome */}
              <div className="bg-black/40 px-4 py-2.5 flex items-center gap-3 border-b border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                </div>
                <div className="flex-1 bg-black/40 rounded px-3 py-1 text-xs text-gray-500 font-mono truncate">
                  {workers.find(w => w.id === selectedWorker)?.name || 'Worker'} — Chrome (Puppeteer)
                </div>
                <div className="flex items-center gap-1 text-xs text-neon-green">
                  <div className="pulse-dot green" style={{ width: 6, height: 6 }} />
                  Live
                </div>
              </div>

              <img
                src={`data:image/jpeg;base64,${screenshot}`}
                alt="Browser preview screenshot"
                className="w-full block"
                style={{ imageRendering: 'crisp-edges' }}
              />

              {/* Overlay info */}
              <div className="bg-black/40 px-4 py-2 flex items-center justify-between text-xs text-gray-600 border-t border-white/5">
                <span className="font-mono">Worker: {selectedWorker?.slice(0,16)}...</span>
                <span>{lastCapture?.toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
