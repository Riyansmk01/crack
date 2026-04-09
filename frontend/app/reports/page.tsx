'use client';

import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import RealTimeChart from '@/components/RealTimeChart';
import { api } from '@/lib/api';
import { BarChart3, MousePointerClick, TrendingUp, Clock, Award, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ReportsPage() {
  const [overview, setOverview] = useState<any>(null);
  const [workerPerf, setWorkerPerf] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [ovRes, wpRes, histRes] = await Promise.all([
        api.report.overview(),
        api.report.workers(),
        api.report.history(7),
      ]);
      setOverview(ovRes);
      setWorkerPerf(wpRes.data || []);
      setHistory((histRes.data || []).reverse());
    } catch {}
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const successColor = (rate: number) =>
    rate >= 80 ? '#00ff88' : rate >= 50 ? '#ffd700' : '#ff4466';

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="layout-main flex-1 bg-grid">
        <div className="sticky top-0 z-30 bg-dark-900/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-neon-green" /> Reports & Analytics
            </h1>
            <button className="btn btn-ghost text-xs" onClick={load} id="btn-refresh-reports">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Today summary */}
          {overview && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Clicks', value: (overview.today?.total || 0).toLocaleString(), icon: MousePointerClick, color: '#00ff88' },
                { label: 'Successful', value: (overview.today?.success || 0).toLocaleString(), icon: TrendingUp, color: '#00d4ff' },
                { label: 'Failed', value: (overview.today?.failed || 0).toLocaleString(), icon: BarChart3, color: '#ff4466' },
                { label: 'Avg Response', value: `${overview.today?.avgResponseMs || 0}ms`, icon: Clock, color: '#a855f7' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="glass-card p-4 border border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-4 h-4" style={{ color }} />
                    <span className="text-xs text-gray-500">{label}</span>
                  </div>
                  <div className="text-2xl font-bold font-mono" style={{ color }}>{value}</div>
                </div>
              ))}
            </div>
          )}

          {/* Hourly chart */}
          <RealTimeChart />

          {/* 7-day history */}
          {history.length > 0 && (
            <div className="glass-card p-5">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-neon-blue" />
                7-Day History
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={history} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" tick={{ fill: '#4b5563', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#4b5563', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#0e0e1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                    labelStyle={{ color: '#94a3b8', fontSize: 12 }}
                    itemStyle={{ fontSize: 12 }}
                  />
                  <Bar dataKey="successful_clicks" name="Success" fill="#00ff88" radius={[2,2,0,0]} />
                  <Bar dataKey="failed_clicks" name="Failed" fill="#ff4466" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Worker performance ranking */}
          {workerPerf.length > 0 && (
            <div className="glass-card p-5">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <Award className="w-4 h-4 text-neon-yellow" />
                Worker Performance Ranking
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-500 text-xs border-b border-white/5">
                      <th className="text-left py-2 px-3">#</th>
                      <th className="text-left py-2 px-3">Worker</th>
                      <th className="text-left py-2 px-3">Status</th>
                      <th className="text-right py-2 px-3">Total Clicks</th>
                      <th className="text-right py-2 px-3">Success Rate</th>
                      <th className="text-right py-2 px-3">Avg Response</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {workerPerf.map((w: any, idx: number) => (
                      <tr key={w.id} className="hover:bg-white/2 transition-colors">
                        <td className="py-3 px-3 text-gray-600 font-mono text-xs">#{idx + 1}</td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-white">{w.name}</div>
                          <div className="text-xs text-gray-600 font-mono">{w.id?.slice(0,8)}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium status-${w.status}`}>
                            {w.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-neon-blue">
                          {(w.total_clicks || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold" style={{ color: successColor(w.success_rate || 0) }}>
                          {(w.success_rate || 0).toFixed(1)}%
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-gray-400">
                          {Math.round(w.avg_response_ms || 0)}ms
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
