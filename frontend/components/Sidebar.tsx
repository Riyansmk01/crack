'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Cpu, BarChart3, FileText,
  List, Eye, Bot, Zap, Settings, Activity,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'text-neon-purple' },
  { href: '/workers', icon: Cpu, label: 'Workers', color: 'text-neon-blue' },
  { href: '/reports', icon: BarChart3, label: 'Reports', color: 'text-neon-green' },
  { href: '/logs', icon: FileText, label: 'Live Logs', color: 'text-neon-yellow' },
  { href: '/results', icon: List, label: 'Results', color: 'text-neon-orange' },
  { href: '/preview', icon: Eye, label: 'Preview', color: 'text-neon-red' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="layout-sidebar flex flex-col" id="sidebar">
      {/* Logo */}
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center glow-purple">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm leading-tight text-white">CPA BOT</div>
            <div className="text-xs text-purple-400 font-mono">CONTROLLER</div>
          </div>
        </div>
      </div>

      {/* System indicator */}
      <div className="px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2 text-xs">
          <Activity className="w-3 h-3 text-neon-green animate-pulse" />
          <span className="text-gray-400">System</span>
          <span className="ml-auto text-neon-green font-mono font-medium text-glow-green">ONLINE</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map(({ href, icon: Icon, label, color }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                active
                  ? 'bg-white/8 text-white border border-white/10'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 transition-all ${
                  active ? color : 'text-gray-600 group-hover:text-gray-400'
                }`}
              />
              <span>{label}</span>
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-400 glow-purple" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-white/5">
        <div className="text-xs text-gray-600 font-mono text-center">
          <div>v1.0.0 — Adsterra CPA</div>
          <div className="mt-1 flex items-center justify-center gap-1">
            <Zap className="w-3 h-3 text-neon-yellow" />
            <span className="text-gray-500">Powered by Puppeteer</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
