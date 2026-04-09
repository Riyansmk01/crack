'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { Terminal, Pause, Play, Download, Filter, Trash2 } from 'lucide-react';
import { supabase, type SystemLog } from '@/lib/supabase';

interface LogStreamProps {
  maxLogs?: number;
  workerId?: string;
  showFilter?: boolean;
}

const LEVEL_STYLES: Record<string, { border: string; text: string; bg: string; label: string }> = {
  info:  { border: 'border-neon-green/40', text: 'text-green-400', bg: 'bg-green-500/5', label: 'INFO ' },
  warn:  { border: 'border-neon-yellow/40', text: 'text-yellow-400', bg: 'bg-yellow-500/5', label: 'WARN ' },
  error: { border: 'border-neon-red/40', text: 'text-red-400', bg: 'bg-red-500/5', label: 'ERROR' },
  debug: { border: 'border-blue-500/30', text: 'text-blue-400', bg: 'bg-blue-500/5', label: 'DEBUG' },
};

export default function LogStream({ maxLogs = 200, workerId, showFilter = true }: LogStreamProps) {
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [paused, setPaused] = useState(false);
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const pendingRef = useRef<SystemLog[]>([]);

  pausedRef.current = paused;

  // Auto scroll to bottom
  const scrollToBottom = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, []);

  // Load initial logs
  useEffect(() => {
    async function loadInitial() {
      let query = supabase
        .from('system_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (workerId) query = query.eq('worker_id', workerId);

      const { data } = await query;
      if (data) {
        setLogs(data.reverse());
        setTimeout(scrollToBottom, 100);
      }
    }
    loadInitial();
  }, [workerId, scrollToBottom]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`log-stream-${workerId || 'all'}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'system_logs',
          ...(workerId ? { filter: `worker_id=eq.${workerId}` } : {}),
        },
        (payload) => {
          const newLog = payload.new as SystemLog;

          if (pausedRef.current) {
            pendingRef.current = [...pendingRef.current, newLog].slice(-50);
            return;
          }

          setLogs(prev => {
            const updated = [...prev, newLog].slice(-maxLogs);
            return updated;
          });
          setTimeout(scrollToBottom, 50);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [workerId, maxLogs, scrollToBottom]);

  // Resume from pause
  function togglePause() {
    if (paused && pendingRef.current.length > 0) {
      setLogs(prev => [...prev, ...pendingRef.current].slice(-maxLogs));
      pendingRef.current = [];
      setTimeout(scrollToBottom, 50);
    }
    setPaused(p => !p);
  }

  function clearLogs() {
    setLogs([]);
    pendingRef.current = [];
  }

  function downloadLogs() {
    const text = logs
      .map(l => `[${new Date(l.created_at).toISOString()}][${l.level.toUpperCase()}][${l.worker_id?.slice(0,8) || 'SYSTEM'}] ${l.message}`)
      .join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cpa-logs-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Filter logs
  const filteredLogs = logs.filter(log => {
    if (levelFilter !== 'all' && log.level !== levelFilter) return false;
    if (searchFilter && !log.message.toLowerCase().includes(searchFilter.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="glass-card flex flex-col" style={{ height: '100%', minHeight: '400px' }}>
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-neon-green" />
          <span className="font-semibold text-sm text-white">Live Log Stream</span>
        </div>
        <div className="flex items-center gap-1.5 ml-auto flex-wrap">
          {/* Level filter */}
          {showFilter && (
            <div className="flex gap-1">
              {['all', 'info', 'warn', 'error', 'debug'].map(level => (
                <button
                  key={level}
                  className={`text-xs px-2 py-1 rounded transition-all ${
                    levelFilter === level
                      ? 'bg-purple-500/30 text-purple-300 border border-purple-500/40'
                      : 'text-gray-500 hover:text-gray-300 border border-transparent'
                  }`}
                  onClick={() => setLevelFilter(level)}
                  id={`log-filter-${level}`}
                >
                  {level.toUpperCase()}
                </button>
              ))}
            </div>
          )}

          {/* Search */}
          <input
            className="input-dark text-xs py-1 px-2 w-28"
            placeholder="Search..."
            value={searchFilter}
            onChange={e => setSearchFilter(e.target.value)}
          />

          {paused && pendingRef.current.length > 0 && (
            <span className="text-xs text-neon-yellow bg-yellow-500/10 border border-yellow-500/20 rounded px-2 py-1">
              +{pendingRef.current.length} pending
            </span>
          )}

          <button className={`btn ${paused ? 'btn-green' : 'btn-ghost'} text-xs py-1 px-2`} onClick={togglePause} id="btn-pause-logs">
            {paused ? <><Play className="w-3 h-3" /> Resume</> : <><Pause className="w-3 h-3" /> Pause</>}
          </button>
          <button className="btn btn-ghost text-xs py-1 px-2" onClick={downloadLogs} title="Download logs" id="btn-download-logs">
            <Download className="w-3 h-3" />
          </button>
          <button className="btn btn-ghost text-xs py-1 px-2" onClick={clearLogs} title="Clear logs" id="btn-clear-logs">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Log output */}
      <div
        ref={containerRef}
        className="log-terminal flex-1 overflow-y-auto p-3 space-y-0.5"
        style={{ fontSize: '11px', lineHeight: '1.5' }}
        id="log-terminal"
      >
        {filteredLogs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-600">
            <div className="text-center">
              <Terminal className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <div>Waiting for logs...</div>
              <div className="text-xs mt-1 text-gray-700">Start a worker to see activity</div>
            </div>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const style = LEVEL_STYLES[log.level] || LEVEL_STYLES.info;
            const time = new Date(log.created_at).toLocaleTimeString('en-US', { hour12: false });
            const wid = log.worker_id ? log.worker_id.slice(0, 8) : 'SYSTEM ';

            return (
              <div
                key={log.id}
                className={`flex gap-2 font-mono border-l-2 pl-2 py-0.5 ${style.border} ${style.bg}`}
              >
                <span className="text-gray-600 flex-shrink-0">{time}</span>
                <span className={`${style.text} flex-shrink-0 font-bold`}>[{style.label}]</span>
                <span className="text-gray-500 flex-shrink-0">[{wid}]</span>
                <span className="text-gray-300 break-all">{log.message}</span>
              </div>
            );
          })
        )}
      </div>

      {/* Footer status */}
      <div className="flex items-center justify-between px-3 py-2 border-t border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <div className={`pulse-dot ${paused ? 'gray' : 'green'}`} style={{ width: 6, height: 6 }} />
          {paused ? 'Paused' : 'Live'}
        </div>
        <span className="text-xs text-gray-600 font-mono">
          {filteredLogs.length} / {logs.length} entries
        </span>
      </div>
    </div>
  );
}
