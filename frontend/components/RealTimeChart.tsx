'use client';

import { useEffect, useState, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { api } from '@/lib/api';

interface ChartPoint {
  time: string;
  success: number;
  failed: number;
  total: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3 text-xs border border-white/10">
        <p className="text-gray-400 mb-2 font-mono">{label}</p>
        {payload.map((entry: any) => (
          <div key={entry.name} className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
            <span className="text-gray-400">{entry.name}:</span>
            <span className="font-bold" style={{ color: entry.color }}>{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function RealTimeChart() {
  const [data, setData] = useState<ChartPoint[]>([]);
  const [totalToday, setTotalToday] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout>();

  async function loadHourlyData() {
    try {
      const res = await api.report.hourly();
      if (res?.data) {
        const chartData = res.data.map((d: any) => ({
          time: `${String(d.hour).padStart(2, '0')}:00`,
          success: parseInt(d.success) || 0,
          failed: parseInt(d.failed) || 0,
          total: parseInt(d.total) || 0,
        }));
        setData(chartData);
        setTotalToday(chartData.reduce((s: number, r: any) => s + r.total, 0));
      }
    } catch {}
  }

  useEffect(() => {
    loadHourlyData();
    intervalRef.current = setInterval(loadHourlyData, 8000);
    return () => clearInterval(intervalRef.current);
  }, []);

  // Subscribe to new click logs for real-time updates
  useEffect(() => {
    const channel = supabase
      .channel('chart-realtime')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'click_logs',
      }, () => {
        // Debounce: reload chart every new click
        clearTimeout(intervalRef.current);
        intervalRef.current = setTimeout(loadHourlyData, 2000) as any;
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center border border-green-500/30">
            <TrendingUp className="w-4 h-4 text-neon-green" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-white">Click Activity — Today</h3>
            <p className="text-xs text-gray-500">{totalToday.toLocaleString()} total clicks</p>
          </div>
        </div>
        <div className="flex gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: '#00ff88' }} />
            <span className="text-gray-400">Success</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: '#ff4466' }} />
            <span className="text-gray-400">Failed</span>
          </div>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-600 text-sm">
          <div className="text-center">
            <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <div>No data yet — start working!</div>
          </div>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="gradSuccess" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00ff88" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradFailed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ff4466" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#ff4466" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis
              dataKey="time"
              tick={{ fill: '#4b5563', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#4b5563', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="success"
              stroke="#00ff88"
              strokeWidth={2}
              fill="url(#gradSuccess)"
              dot={false}
              activeDot={{ r: 4, fill: '#00ff88' }}
              name="Success"
            />
            <Area
              type="monotone"
              dataKey="failed"
              stroke="#ff4466"
              strokeWidth={2}
              fill="url(#gradFailed)"
              dot={false}
              activeDot={{ r: 4, fill: '#ff4466' }}
              name="Failed"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
