'use client';

import { useEffect, useState, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import WorkerCard from '@/components/WorkerCard';
import AddWorkerModal from '@/components/AddWorkerModal';
import { supabase, type Worker } from '@/lib/supabase';
import { Plus, Cpu, RefreshCw, Search, Filter } from 'lucide-react';

export default function WorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'running' | 'stopped' | 'error'>('all');
  const [search, setSearch] = useState('');

  const fetchWorkers = useCallback(async () => {
    const { data } = await supabase
      .from('workers')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setWorkers(data as Worker[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchWorkers();
    const ch = supabase
      .channel('workers-page')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workers' }, fetchWorkers)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchWorkers]);

  const filtered = workers.filter(w => {
    if (filter !== 'all' && w.status !== filter) return false;
    if (search && !w.name.toLowerCase().includes(search.toLowerCase()) &&
        !(w.target_url || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: workers.length,
    running: workers.filter(w => w.status === 'running').length,
    stopped: workers.filter(w => w.status === 'stopped').length,
    error: workers.filter(w => w.status === 'error').length,
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="layout-main flex-1 bg-grid">
        {/* Header */}
        <div className="sticky top-0 z-30 bg-dark-900/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-neon-blue" /> Workers
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {counts.running} running · {counts.stopped} stopped · {counts.error} error
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="btn btn-ghost text-xs" onClick={fetchWorkers} id="btn-refresh-workers">
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
              <button
                className="btn btn-purple"
                onClick={() => setShowAddModal(true)}
                id="btn-add-worker"
              >
                <Plus className="w-4 h-4" /> Add Worker
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Status filters */}
            <div className="flex gap-1.5">
              {(['all', 'running', 'stopped', 'error'] as const).map(f => {
                const colors = {
                  all: 'btn-ghost',
                  running: 'btn-green',
                  stopped: 'btn-ghost',
                  error: 'btn-red',
                };
                return (
                  <button
                    key={f}
                    className={`btn ${filter === f ? colors[f] : 'btn-ghost'} text-xs`}
                    onClick={() => setFilter(f)}
                    id={`filter-${f}`}
                  >
                    {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                    <span className="ml-1 opacity-60">{counts[f]}</span>
                  </button>
                );
              })}
            </div>

            {/* Search */}
            <div className="relative ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
              <input
                className="input-dark pl-8 text-xs py-2 w-52"
                placeholder="Search by name or URL..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                id="input-search-workers"
              />
            </div>
          </div>

          {/* Empty state */}
          {!loading && workers.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4">
                <Cpu className="w-8 h-8 text-purple-400 opacity-50" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No workers yet</h3>
              <p className="text-gray-500 text-sm mb-6 max-w-sm">
                Create your first worker to start automating clicks. Each worker runs independently in its own Chrome instance.
              </p>
              <button className="btn btn-purple" onClick={() => setShowAddModal(true)}>
                <Plus className="w-4 h-4" /> Create First Worker
              </button>
            </div>
          )}

          {/* Workers grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="glass-card p-4 animate-pulse space-y-3">
                  <div className="flex justify-between">
                    <div className="h-4 bg-white/5 rounded w-24" />
                    <div className="h-4 bg-white/5 rounded w-16" />
                  </div>
                  <div className="h-3 bg-white/5 rounded" />
                  <div className="grid grid-cols-3 gap-2">
                    {[1,2,3].map(j => <div key={j} className="h-10 bg-white/5 rounded" />)}
                  </div>
                  <div className="h-4 bg-white/5 rounded" />
                  <div className="flex gap-2">
                    {[1,2,3].map(j => <div key={j} className="h-8 bg-white/5 rounded flex-1" />)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {filtered.length === 0 && workers.length > 0 ? (
                <div className="text-center py-12 text-gray-600">
                  <Filter className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <div>No workers match your filters</div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filtered.map(w => (
                    <WorkerCard key={w.id} worker={w} onRefresh={fetchWorkers} />
                  ))}
                  {/* Add Worker card */}
                  <button
                    className="glass-card p-4 border border-dashed border-white/10 hover:border-purple-500/40 text-center flex flex-col items-center justify-center gap-3 min-h-[200px] group transition-all duration-200"
                    onClick={() => setShowAddModal(true)}
                    id="btn-add-worker-card"
                  >
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center group-hover:bg-purple-500/20 transition-all">
                      <Plus className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-400 group-hover:text-white transition-colors">Add Worker</div>
                      <div className="text-xs text-gray-600">New Chrome instance</div>
                    </div>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {showAddModal && (
        <AddWorkerModal
          onClose={() => setShowAddModal(false)}
          onCreated={() => { setShowAddModal(false); fetchWorkers(); }}
        />
      )}
    </div>
  );
}
