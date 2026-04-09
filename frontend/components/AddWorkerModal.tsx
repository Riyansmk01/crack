'use client';

import { useState } from 'react';
import { X, Plus, Globe, Clock, ShieldOff, Monitor } from 'lucide-react';
import { api } from '@/lib/api';

interface AddWorkerModalProps {
  onClose: () => void;
  onCreated: () => void;
}

export default function AddWorkerModal({ onClose, onCreated }: AddWorkerModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    target_url: '',
    clicks_per_minute: 10,
    use_proxy: false,
    headless: true,
    proxy_list: '',
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm(f => ({
      ...f,
      [name]: type === 'checkbox' ? checked : name === 'clicks_per_minute' ? parseInt(value) || 1 : value,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) { setError('Worker name is required'); return; }
    if (!form.target_url.trim()) { setError('Target URL is required'); return; }

    try { new URL(form.target_url); } catch {
      setError('Please enter a valid URL (include http:// or https://)');
      return;
    }

    setLoading(true);
    try {
      await api.workers.create(form);
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create worker');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" id="add-worker-modal">
      <div
        className="glass-card w-full max-w-lg animate-slide-up"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
              <Plus className="w-4 h-4 text-purple-400" />
            </div>
            <h2 id="modal-title" className="font-semibold text-white">New Worker</h2>
          </div>
          <button
            className="btn btn-ghost text-xs p-1.5"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Worker Name */}
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">
              Worker Name <span className="text-neon-red">*</span>
            </label>
            <input
              className="input-dark"
              type="text"
              name="name"
              placeholder="e.g., Worker Alpha, Bot-01"
              value={form.name}
              onChange={handleChange}
              required
              id="input-worker-name"
            />
          </div>

          {/* Target URL */}
          <div>
            <label className="block text-sm text-gray-400 mb-1.5 flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" />
              Target URL <span className="text-neon-red">*</span>
            </label>
            <input
              className="input-dark font-mono text-xs"
              type="url"
              name="target_url"
              placeholder="https://your-target-page.com"
              value={form.target_url}
              onChange={handleChange}
              required
              id="input-target-url"
            />
            <p className="text-xs text-gray-600 mt-1">The page will be visited and ads clicked automatically</p>
          </div>

          {/* Clicks per minute */}
          <div>
            <label className="block text-sm text-gray-400 mb-1.5 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" />
              Clicks per Minute
            </label>
            <div className="flex items-center gap-3">
              <input
                className="input-dark w-24 text-center font-mono"
                type="number"
                name="clicks_per_minute"
                min={1}
                max={60}
                value={form.clicks_per_minute}
                onChange={handleChange}
                id="input-clicks-per-minute"
              />
              <div className="flex-1">
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={form.clicks_per_minute}
                  onChange={(e) => setForm(f => ({ ...f, clicks_per_minute: parseInt(e.target.value) }))}
                  className="w-full accent-purple-500"
                />
                <div className="flex justify-between text-xs text-gray-600 mt-0.5">
                  <span>1</span>
                  <span className="text-purple-400">{form.clicks_per_minute} CPM</span>
                  <span>30</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-1">Minimum 2s between clicks for safety</p>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center gap-3 glass-card p-3 cursor-pointer rounded-lg border border-white/5 hover:border-white/10 transition-all">
              <div className="relative">
                <input
                  type="checkbox"
                  name="headless"
                  checked={form.headless}
                  onChange={handleChange}
                  className="sr-only peer"
                  id="toggle-headless"
                />
                <div className="w-10 h-5 bg-gray-700 rounded-full peer peer-checked:bg-purple-600 transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
              </div>
              <div>
                <div className="text-sm text-white flex items-center gap-1">
                  <Monitor className="w-3 h-3" /> Headless
                </div>
                <div className="text-xs text-gray-500">No GUI window</div>
              </div>
            </label>

            <label className="flex items-center gap-3 glass-card p-3 cursor-pointer rounded-lg border border-white/5 hover:border-white/10 transition-all">
              <div className="relative">
                <input
                  type="checkbox"
                  name="use_proxy"
                  checked={form.use_proxy}
                  onChange={handleChange}
                  className="sr-only peer"
                  id="toggle-proxy"
                />
                <div className="w-10 h-5 bg-gray-700 rounded-full peer peer-checked:bg-orange-500 transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
              </div>
              <div>
                <div className="text-sm text-white flex items-center gap-1">
                  <ShieldOff className="w-3 h-3" /> Proxy
                </div>
                <div className="text-xs text-gray-500">Route via proxy</div>
              </div>
            </label>
          </div>

          {/* Proxy list (shown if use_proxy enabled) */}
          {form.use_proxy && (
            <div className="animate-slide-up">
              <label className="block text-sm text-gray-400 mb-1.5">
                Proxy List (one per line or comma-separated)
              </label>
              <textarea
                className="input-dark font-mono text-xs h-20 resize-none"
                name="proxy_list"
                placeholder="http://user:pass@ip:port&#10;socks5://ip:port&#10;http://ip:port"
                value={form.proxy_list}
                onChange={(e) => setForm(f => ({ ...f, proxy_list: e.target.value }))}
                id="input-proxy-list"
              />
              <p className="text-xs text-gray-600 mt-1">Leave empty to use global proxy list from .env</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="text-sm text-neon-red bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              ⚠️ {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              className="btn btn-ghost flex-1 justify-center"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-purple flex-1 justify-center"
              disabled={loading}
              id="btn-create-worker"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-purple-300/30 border-t-purple-300 rounded-full animate-spin" />
                  Creating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create Worker
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
