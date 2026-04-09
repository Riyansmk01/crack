'use client';

import { useEffect, useState } from 'react';
import { Cpu, MemoryStick, Server, Zap } from 'lucide-react';
import { api } from '@/lib/api';

export default function ResourceMonitor() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const res = await api.resources.get();
      setData(res);
    } catch {}
    setLoading(false);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  // Not available (Vercel deployment / no local backend)
  if (!loading && !data) {
    return (
      <div className="glass-card p-4 text-center text-gray-700 text-xs border border-white/5">
        <Server className="w-5 h-5 mx-auto mb-2 opacity-20" />
        <div className="text-gray-600">Resource monitor</div>
        <div className="text-gray-700 mt-0.5">Available when runner is local</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="glass-card p-4 animate-pulse">
        <div className="h-4 bg-white/5 rounded w-32 mb-3" />
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="h-3 bg-white/5 rounded" />)}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass-card p-4 text-center text-gray-600 text-sm">
        <Server className="w-6 h-6 mx-auto mb-2 opacity-30" />
        <div>Resource data unavailable</div>
        <div className="text-xs text-gray-700 mt-1">Backend may be offline</div>
      </div>
    );
  }

  const { system, workers = [], summary } = data;

  function cpuColor(pct: number) {
    if (pct > 80) return '#ff4466';
    if (pct > 50) return '#ffd700';
    return '#00ff88';
  }

  function memColor(pct: number) {
    if (pct > 80) return '#ff4466';
    if (pct > 60) return '#ffd700';
    return '#00d4ff';
  }

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
          <Server className="w-4 h-4 text-neon-blue" />
        </div>
        <div>
          <h3 className="font-semibold text-sm text-white">System Resources</h3>
          <p className="text-xs text-gray-500">Updated every 5s</p>
        </div>
      </div>

      {/* CPU */}
      {system?.cpu && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Cpu className="w-3.5 h-3.5" />
              <span>CPU — {system.cpu.brand}</span>
            </div>
            <span className="text-xs font-mono font-bold" style={{ color: cpuColor(system.cpu.usage) }}>
              {system.cpu.usage}%
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill transition-all duration-500"
              style={{ width: `${system.cpu.usage}%`, background: cpuColor(system.cpu.usage) }}
            />
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {system.cpu.cores} cores / {system.cpu.threads} threads
          </div>
        </div>
      )}

      {/* Memory */}
      {system?.memory && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <MemoryStick className="w-3.5 h-3.5" />
              <span>Memory</span>
            </div>
            <span className="text-xs font-mono font-bold" style={{ color: memColor(system.memory.usagePercent) }}>
              {system.memory.used}GB / {system.memory.total}GB
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill transition-all duration-500"
              style={{ width: `${system.memory.usagePercent}%`, background: memColor(system.memory.usagePercent) }}
            />
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {system.memory.usagePercent}% used
          </div>
        </div>
      )}

      {/* Worker processes */}
      {workers.length > 0 && (
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
            <Zap className="w-3.5 h-3.5 text-neon-yellow" />
            <span>Worker Processes ({workers.length})</span>
          </div>
          <div className="space-y-2">
            {workers.map((w: any) => (
              <div key={w.workerId} className="bg-black/20 rounded p-2 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-gray-400 font-mono">{w.workerId?.slice(0, 8)}</span>
                  <span className="text-gray-600">PID:{w.pid}</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-center">
                  <div>
                    <div className="font-mono" style={{ color: cpuColor(w.cpu) }}>{w.cpu}%</div>
                    <div className="text-gray-600">CPU</div>
                  </div>
                  <div>
                    <div className="font-mono text-neon-blue">{w.memory}MB</div>
                    <div className="text-gray-600">RAM</div>
                  </div>
                  <div>
                    <div className="font-mono text-gray-400">{Math.floor(w.uptime / 60)}m</div>
                    <div className="text-gray-600">Uptime</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      {summary && workers.length > 0 && (
        <div className="pt-2 border-t border-white/5 grid grid-cols-2 gap-2 text-xs text-center">
          <div className="bg-black/20 rounded p-2">
            <div className="font-mono text-neon-red">{summary.totalCpuUsage}%</div>
            <div className="text-gray-600">Total CPU</div>
          </div>
          <div className="bg-black/20 rounded p-2">
            <div className="font-mono text-neon-blue">{summary.totalMemoryMB}MB</div>
            <div className="text-gray-600">Total RAM</div>
          </div>
        </div>
      )}
    </div>
  );
}
