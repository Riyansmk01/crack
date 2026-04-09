'use client';

import { useEffect, useState, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import { api } from '@/lib/api';
import { supabase, type Worker } from '@/lib/supabase';
import { List, Download, RefreshCw, CheckCircle, XCircle, Clock, ExternalLink } from 'lucide-react';

type StatusFilter = 'all' | 'success' | 'failed';

export default function ResultsPage() {
  const [results, setResults] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [workerFilter, setWorkerFilter] = useState('');
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const LIMIT = 50;

  useEffect(() => {
    supabase.from('workers').select('id, name').then(({ data }) => {
      if (data) setWorkers(data as Worker[]);
    });
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.results.list({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        worker_id: workerFilter || undefined,
        page,
        limit: LIMIT,
      });
      setResults(res.data || []);
      setTotal(res.pagination?.total || 0);
      setPages(res.pagination?.pages || 1);
    } catch {}
    setLoading(false);
  }, [statusFilter, workerFilter, page]);

  useEffect(() => { load(); }, [load]);

  // Auto-refresh when new results come in (realtime)
  useEffect(() => {
    if (page !== 1) return; // only auto-refresh on page 1
    const ch = supabase
      .channel('results-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'click_logs' }, () => {
        load();
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [load, page]);

  function handleExport() {
    const url = api.results.export({
      status: statusFilter !== 'all' ? statusFilter : undefined,
      worker_id: workerFilter || undefined,
    });
    window.open(url, '_blank');
  }

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'success') return <CheckCircle className="w-3.5 h-3.5 text-neon-green" />;
    if (status === 'failed') return <XCircle className="w-3.5 h-3.5 text-neon-red" />;
    return <Clock className="w-3.5 h-3.5 text-neon-yellow" />;
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="layout-main flex-1 bg-grid">
        <div className="sticky top-0 z-30 bg-dark-900/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <List className="w-5 h-5 text-neon-orange" /> Results
              </h1>
              <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
                <span className="pulse-dot green" style={{ width: 6, height: 6 }} />
                Live · {total.toLocaleString()} total records
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn btn-ghost text-xs" onClick={load} id="btn-refresh-results">
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
              <button className="btn btn-blue text-xs" onClick={handleExport} id="btn-export-csv">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex gap-1.5">
              {(['all', 'success', 'failed'] as StatusFilter[]).map(s => (
                <button
                  key={s}
                  className={`btn text-xs ${statusFilter === s ?
                    s === 'success' ? 'btn-green' : s === 'failed' ? 'btn-red' : 'btn-purple'
                    : 'btn-ghost'}`}
                  onClick={() => { setStatusFilter(s); setPage(1); }}
                  id={`filter-results-${s}`}
                >
                  {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
            <select
              className="input-dark text-xs py-1.5 w-44"
              value={workerFilter}
              onChange={e => { setWorkerFilter(e.target.value); setPage(1); }}
              id="filter-results-worker"
            >
              <option value="">All Workers</option>
              {workers.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>

          {/* Table */}
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-gray-500 border-b border-white/5 bg-black/20">
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Worker</th>
                    <th className="text-right py-3 px-4">Response</th>
                    <th className="text-left py-3 px-4">IP Used</th>
                    <th className="text-left py-3 px-4">Page Title</th>
                    <th className="text-left py-3 px-4">Error</th>
                    <th className="text-left py-3 px-4">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loading ? (
                    Array(10).fill(0).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        {Array(7).fill(0).map((_, j) => (
                          <td key={j} className="py-3 px-4">
                            <div className="h-3 bg-white/5 rounded" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : results.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-gray-600">
                        <List className="w-8 h-8 mx-auto mb-2 opacity-30" />
                        <div>No results found</div>
                      </td>
                    </tr>
                  ) : (
                    results.map((r: any) => (
                      <tr key={r.id} className="hover:bg-white/2 transition-colors group">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <StatusIcon status={r.status} />
                            <span className={r.status === 'success' ? 'text-neon-green' : r.status === 'failed' ? 'text-neon-red' : 'text-neon-yellow'}>
                              {r.status}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-gray-400 font-mono">{r.workers?.name || r.worker_id?.slice(0,8) || '—'}</span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono">
                          <span className={r.response_time_ms > 10000 ? 'text-neon-red' : r.response_time_ms > 5000 ? 'text-neon-yellow' : 'text-neon-blue'}>
                            {r.response_time_ms ? `${r.response_time_ms}ms` : '—'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-500 font-mono">{r.ip_used || 'direct'}</td>
                        <td className="py-3 px-4 text-gray-400 max-w-[150px] truncate">{r.page_title || '—'}</td>
                        <td className="py-3 px-4 text-neon-red max-w-[200px] truncate">{r.error_message || '—'}</td>
                        <td className="py-3 px-4 text-gray-600 font-mono whitespace-nowrap">
                          {new Date(r.created_at).toLocaleTimeString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
                <span className="text-xs text-gray-600">
                  Page {page} of {pages} · {total.toLocaleString()} records
                </span>
                <div className="flex gap-2">
                  <button
                    className="btn btn-ghost text-xs py-1"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >← Prev</button>
                  <button
                    className="btn btn-ghost text-xs py-1"
                    onClick={() => setPage(p => Math.min(pages, p + 1))}
                    disabled={page === pages}
                  >Next →</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
