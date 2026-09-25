/**
 * API HUB — Sidebar
 * Developer Console Navigation with responsive layout
 */

import React from 'react';
import {
  LayoutDashboard,
  Cpu,
  Code2,
  Activity,
  Terminal,
  BookOpen,
  Settings,
  CloudSun,
  Sparkles,
  Github,
  Database,
  ArrowRightLeft,
  Newspaper,
  Quote,
  ShieldCheck,
  Command,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedApi: string | null;
  setSelectedApi: (api: string | null) => void;
  totalRequests: number;
  onOpenCommandPalette?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  selectedApi,
  setSelectedApi,
  totalRequests,
  onOpenCommandPalette,
}) => {
  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  const mainNavItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tester', label: 'API Tester', icon: Code2 },
    { id: 'monitoring', label: 'Live Monitor', icon: Activity },
    { id: 'terminal', label: 'Terminal Logs', icon: Terminal },
    { id: 'docs', label: 'Documentation', icon: BookOpen },
    { id: 'settings', label: 'API Credentials', icon: Settings },
  ];

  const apiModules = [
    { id: 'weather', label: 'Weather (Open-Meteo)', icon: CloudSun, badge: 'REST' },
    { id: 'nasa', label: 'NASA APOD', icon: Sparkles, badge: 'SPACE' },
    { id: 'github', label: 'GitHub Public v3', icon: Github, badge: 'GIT' },
    { id: 'posts', label: 'JSONPlaceholder', icon: Database, badge: 'CRUD' },
    { id: 'currency', label: 'Exchange Rates', icon: ArrowRightLeft, badge: 'FOREX' },
    { id: 'news', label: 'Developer News', icon: Newspaper, badge: 'FEED' },
    { id: 'quote', label: 'Quote Engine', icon: Quote, badge: 'QUOTES' },
  ];

  const handleSelectApi = (apiId: string) => {
    setSelectedApi(apiId);
    setActiveTab('overview');
  };

  return (
    <aside className="w-64 shrink-0 bg-[#070D08] border-r border-[#063D20] flex flex-col justify-between h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
      <div className="p-3 space-y-6">
        {/* Core Navigation */}
        <div className="space-y-1">
          {onOpenCommandPalette && (
            <button
              onClick={onOpenCommandPalette}
              className="w-full flex items-center justify-between px-3 py-2 rounded text-xs font-mono transition-all text-left cursor-pointer bg-[#0B150E] hover:bg-[#0E1F14] border border-[#063D20] hover:border-[#00FF66]/50 text-[#F5F5F5] group mb-2 shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <Command className="w-3.5 h-3.5 text-[#00FF66] group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-[11px]">Command Palette</span>
              </div>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[#050805] border border-[#063D20] group-hover:border-[#00FF66]/40 text-[#00FF66] font-mono">
                {isMac ? '⌘K' : 'Ctrl+K'}
              </kbd>
            </button>
          )}

          <div className="px-3 py-1 text-[10px] font-mono text-[#7D8B82] tracking-wider uppercase">
            Console Controls
          </div>
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id && !selectedApi;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSelectedApi(null);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-mono transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-[#00FF66]/10 text-[#00FF66] border border-[#00FF66]/30 font-medium'
                    : 'text-[#C5D0C9] hover:text-[#F5F5F5] hover:bg-[#0B150E]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#00FF66]' : 'text-[#7D8B82]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Integrated API Modules */}
        <div className="space-y-1 pt-3 border-t border-[#063D20]/60">
          <div className="px-3 py-1 flex items-center justify-between text-[10px] font-mono text-[#7D8B82] tracking-wider uppercase">
            <span>API Modules</span>
            <span className="text-[9px] text-[#00FF66]">7 LIVE</span>
          </div>
          {apiModules.map((mod) => {
            const Icon = mod.icon;
            const isSelected = selectedApi === mod.id && activeTab === 'overview';
            return (
              <button
                key={mod.id}
                onClick={() => handleSelectApi(mod.id)}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded text-xs font-mono transition-all text-left cursor-pointer ${
                  isSelected
                    ? 'bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]/40 font-medium shadow-[0_0_12px_rgba(0,255,102,0.15)]'
                    : 'text-[#A4B3A8] hover:text-[#F5F5F5] hover:bg-[#0B150E]'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#00FF66]' : 'text-[#7D8B82]'}`} />
                  <span className="truncate">{mod.label}</span>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.2 text-[#7D8B82] border border-[#063D20] rounded shrink-0">
                  {mod.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Developer Information Card */}
      <div className="p-3 border-t border-[#063D20] bg-[#050805]">
        <div className="p-2.5 rounded border border-[#063D20] bg-[#081009] space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#7D8B82]">
            <span>ENGINEER</span>
            <span className="text-[#00FF66] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> VERIFIED
            </span>
          </div>
          <div className="text-xs font-semibold text-[#F5F5F5]">Saravana Vel</div>
          <div className="text-[10px] text-[#7D8B82] font-mono truncate">
            Data Analyst | Python & REST
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-[#063D20] text-[10px] font-mono text-[#7D8B82]">
            <span>Total Requests:</span>
            <span className="text-[#00FF66] font-bold tabular-nums">{totalRequests}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
