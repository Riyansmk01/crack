'use client';

import { useState } from 'react';
import { Play, Square, RotateCcw, Zap, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';

interface ControlPanelProps {
  activeWorkers: number;
  totalWorkers: number;
  onRefresh: () => void;
}

type CommandState = 'idle' | 'loading' | 'success' | 'error';

export default function ControlPanel({ activeWorkers, totalWorkers, onRefresh }: ControlPanelProps) {
  const [states, setStates] = useState<Record<string, CommandState>>({});
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  async function execCommand(type: string, label: string) {
    setStates(s => ({ ...s, [type]: 'loading' }));
    setMessage(null);

    try {
      const res = await api.commands.send(type);
      setStates(s => ({ ...s, [type]: 'success' }));
      setMessage({ text: res.message || `${label} executed`, type: 'success' });
      setTimeout(() => {
        setStates(s => ({ ...s, [type]: 'idle' }));
        onRefresh();
      }, 2000);
    } catch (err: any) {
      setStates(s => ({ ...s, [type]: 'error' }));
      setMessage({ text: err.message, type: 'error' });
      setTimeout(() => setStates(s => ({ ...s, [type]: 'idle' })), 3000);
    }

    setTimeout(() => setMessage(null), 4000);
  }

  const getState = (type: string): CommandState => states[type] || 'idle';

  const COMMANDS = [
    {
      type: 'start_all',
      label: 'Start All',
      icon: Play,
      btnClass: 'btn-green',
      desc: `Start all ${totalWorkers} workers`,
    },
    {
      type: 'stop_all',
      label: 'Stop All',
      icon: Square,
      btnClass: 'btn-red',
      desc: `Stop ${activeWorkers} active workers`,
    },
    {
      type: 'restart_all',
      label: 'Restart All',
      icon: RotateCcw,
      btnClass: 'btn-yellow',
      desc: 'Restart all workers',
    },
  ];

  return (
    <div className="glass-card p-5" id="control-panel">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
          <Zap className="w-4 h-4 text-purple-400" />
        </div>
        <div>
          <h2 className="font-semibold text-white text-sm">Global Control Panel</h2>
          <p className="text-xs text-gray-500">
            {activeWorkers} active / {totalWorkers} total workers
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {COMMANDS.map(({ type, label, icon: Icon, btnClass, desc }) => {
          const state = getState(type);
          const isLoading = state === 'loading';
          const isSuccess = state === 'success';

          return (
            <button
              key={type}
              className={`btn ${btnClass} flex-1 min-w-[130px] justify-center group`}
              onClick={() => execCommand(type, label)}
              disabled={isLoading}
              id={`btn-${type}`}
              title={desc}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
              ) : isSuccess ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${type === 'restart_all' && isLoading ? 'animate-spin' : ''}`} />
              )}
              <span>{isLoading ? 'Working...' : isSuccess ? 'Done!' : label}</span>
            </button>
          );
        })}
      </div>

      {/* Message toast */}
      {message && (
        <div className={`flex items-center gap-2 mt-3 text-sm p-2.5 rounded-lg border animate-slide-up ${
          message.type === 'success'
            ? 'text-neon-green bg-green-500/10 border-green-500/20'
            : 'text-neon-red bg-red-500/10 border-red-500/20'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}
    </div>
  );
}
