'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Sidebar from '@/components/Sidebar';
import ControlPanel from '@/components/ControlPanel';
import WorkerCard from '@/components/WorkerCard';
import RealTimeChart from '@/components/RealTimeChart';
import LogStream from '@/components/LogStream';
import ResourceMonitor from '@/components/ResourceMonitor';
import { supabase, type Worker } from '@/lib/supabase';
import { api } from '@/lib/api';
import {
  Activity, MousePointerClick, Cpu, TrendingUp,
  ChevronRight, RefreshCw, AlertTriangle, Wifi
} from 'lucide-react';

interface OverviewStats {
  workers: { total: number; running: number; stopped: number; error: number };
  today: {
    total: number; success: number; failed: number;
    successRate: number; avgResponseMs: number; failedLastHour: number;
  };
  allTimeClicks: number;
}

function StatCard({
  label, value, sub, icon: Icon, color, glowClass
}: {
  label: string; value: string | number; sub?: string;
  icon: any; color: string; glowClass: string;
}) {
  return (
    <div className={`glass-card p-5 border ${glowClass} stat-card transition-all hover:scale-[1.01]`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-xs mb-1">{label}</p>
          <p className={`text-3xl font-bold font-mono ${color}`}>{value}</p>
          {sub && <p className="text-xs text-gray-600 mt-1">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-xl bg-current/10 border border-current/20`} style={{ color: color.replace('text-', '') }}>
          <Icon className="w-5 h-5" style={{ color: 'inherit' }} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [secAgo, setSecAgo] = useState(0);
  const lastRefreshRef = useRef<Date>(new Date());

  const fetchWorkers = useCallback(async () => {
    try {
      const res = await supabase.from('workers').select('*').order('created_at');
      if (res.data) setWorkers(res.data as Worker[]);
    } catch {}
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const overview = await api.report.overview();
      setStats(overview);
      const now = new Date();
      setLastRefresh(now);
      lastRefreshRef.current = now;
      setSecAgo(0);
    } catch {}
  }, []);

  const checkBackend = useCallback(async () => {
    try {
      await api.health();
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }, []);

  async function init() {
    setLoading(true);
    await Promise.all([fetchWorkers(), fetchStats(), checkBackend()]);
    setLoading(false);
  }

  // Poll stats every 4 seconds
  useEffect(() => {
    init();
    const interval = setInterval(fetchStats, 4000);
    const backendInterval = setInterval(checkBackend, 10000);
    return () => { clearInterval(interval); clearInterval(backendInterval); };
  }, []);

  // Live "X seconds ago" counter
  useEffect(() => {
    const ticker = setInterval(() => {
      const diff = Math.floor((Date.now() - lastRefreshRef.current.getTime()) / 1000);
      setSecAgo(diff);
    }, 1000);
    return () => clearInterval(ticker);
  }, []);

  // Realtime: new click → instantly refresh stats
  useEffect(() => {
    const ch = supabase
      .channel('dashboard-click-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'click_logs' }, fetchStats)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchStats]);

  // Realtime worker status updates
  useEffect(() => {
    const ch = supabase
      .channel('dashboard-workers')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workers' }, fetchWorkers)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchWorkers]);

  const activeWorkers = workers.filter(w => w.status === 'running').length;
  const neonColors = {
    green: 'var(--neon-green)',
    blue: 'var(--neon-blue)',
    purple: 'var(--neon-purple)',
    red: 'var(--neon-red)',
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
                <Activity className="w-5 h-5 text-neon-purple" />
                Dashboard
              </h1>
              <p className="text-xs text-gray-600 mt-0.5 flex items-center gap-1.5">
                <Wifi className="w-3 h-3 text-neon-green" />
                Live · {secAgo === 0 ? 'just updated' : `${secAgo}s ago`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Backend status */}
              <div className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border ${
                backendOnline === true ? 'text-neon-green border-green-500/30 bg-green-500/10' :
                backendOnline === false ? 'text-neon-red border-red-500/30 bg-red-500/10' :
                'text-gray-500 border-white/10'
              }`}>
                <span className={`pulse-dot ${backendOnline ? 'green' : 'red'}`} style={{ width: 6, height: 6 }} />
                Backend {backendOnline ? 'Online' : backendOnline === false ? 'Offline' : '...'}
              </div>
              <button
                className="btn btn-ghost text-xs"
                onClick={init}
                id="btn-refresh-dashboard"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Backend offline warning */}
          {backendOnline === false && (
            <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-sm">
              <AlertTriangle className="w-5 h-5 text-neon-red flex-shrink-0" />
              <div>
                <div className="text-neon-red font-semibold">Backend Offline</div>
                <div className="text-gray-400 text-xs mt-0.5">
                  Start the backend: <code className="font-mono bg-black/30 px-1 rounded">cd backend && npm run dev</code>
                </div>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Active Workers"
              value={loading ? '...' : activeWorkers}
              sub={`of ${workers.length} total`}
              icon={Cpu}
              color="text-neon-purple"
              glowClass="stat-card-purple"
            />
            <StatCard
              label="Clicks Today"
              value={loading ? '...' : (stats?.today.total || 0).toLocaleString()}
              sub={`${stats?.today.success || 0} successful`}
              icon={MousePointerClick}
              color="text-neon-green"
              glowClass="stat-card-green"
            />
            <StatCard
              label="Success Rate"
              value={loading ? '...' : `${stats?.today.successRate || 0}%`}
              sub={`${stats?.today.failed || 0} failed`}
              icon={TrendingUp}
              color={`${(stats?.today.successRate || 0) >= 80 ? 'text-neon-green' : (stats?.today.successRate || 0) >= 50 ? 'text-neon-yellow' : 'text-neon-red'}`}
              glowClass="stat-card-green"
            />
            <StatCard
              label="Avg Response"
              value={loading ? '...' : `${stats?.today.avgResponseMs || 0}ms`}
              sub="per click"
              icon={Activity}
              color="text-neon-blue"
              glowClass="stat-card-blue"
            />
          </div>

          {/* Control Panel */}
          <ControlPanel
            activeWorkers={activeWorkers}
            totalWorkers={workers.length}
            onRefresh={init}
          />

          {/* Main grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart — 2/3 */}
            <div className="lg:col-span-2">
              <RealTimeChart />
            </div>

            {/* Resources — 1/3 */}
            <div>
              <ResourceMonitor />
            </div>
          </div>

          {/* Workers mini grid */}
          {workers.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-neon-blue" />
                  Workers ({workers.length})
                </h2>
                <a href="/workers" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                  Manage all <ChevronRight className="w-3 h-3" />
                </a>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {workers.slice(0, 6).map(w => (
                  <WorkerCard key={w.id} worker={w} onRefresh={fetchWorkers} />
                ))}
              </div>
              {workers.length > 6 && (
                <div className="text-center mt-4">
                  <a href="/workers" className="btn btn-ghost text-sm">
                    View all {workers.length} workers <ChevronRight className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Live Logs */}
          <div style={{ height: '400px' }}>
            <LogStream maxLogs={150} />
          </div>
        </div>
      </main>
    </div>
  );
}
