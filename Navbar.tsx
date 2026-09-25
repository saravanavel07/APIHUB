/**
 * API HUB — Navbar
 * 3-Zone Header Contract adhering to Frontend Design Constitution
 */

import React from 'react';
import { Search, Terminal, Activity, FileText, Code2, Command, Download } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  systemStatus: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  averageLatencyMs: number;
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  systemStatus,
  averageLatencyMs,
  onOpenCommandPalette,
}) => {
  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  return (
    <header className="sticky top-0 z-40 bg-[#050805]/95 backdrop-blur-md border-b border-[#063D20] px-4 md:px-6 h-16 flex items-center justify-between">
      {/* Zone 1: Brand Title & Official Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setActiveTab('overview')}
          className="flex items-center gap-2.5 text-left group focus:outline-none cursor-pointer"
        >
          <img
            src="/api-hub-logo.svg"
            alt="API HUB Logo"
            className="w-8 h-8 rounded shrink-0 border border-[#222222] group-hover:border-[#00FF66] transition-colors"
          />
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-[#F5F5F5] group-hover:text-[#00FF66] transition-colors text-base font-sans leading-none">
              API HUB
            </span>
            <span className="text-[10px] font-mono text-[#7D8B82] tracking-wider mt-0.5">
              ONE HUB. EVERY API.
            </span>
          </div>
        </button>

        {/* Live System Indicator */}
        <div className="hidden sm:flex items-center gap-2 ml-4 pl-4 border-l border-[#063D20] text-xs font-mono">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              systemStatus === 'ONLINE'
                ? 'bg-[#00FF66] shadow-[0_0_8px_#00FF66]'
                : systemStatus === 'DEGRADED'
                ? 'bg-[#FFC857] shadow-[0_0_8px_#FFC857]'
                : 'bg-[#FF4D4D] shadow-[0_0_8px_#FF4D4D]'
            }`}
          />
          <span className="text-[#F5F5F5] tracking-wide font-medium">SYSTEM {systemStatus}</span>
          <span className="text-[#7D8B82]">·</span>
          <span className="text-[#7D8B82] tabular-nums">{averageLatencyMs > 0 ? `${averageLatencyMs}ms` : 'Probing'}</span>
        </div>
      </div>

      {/* Zone 2: Global API Search / Command Palette Trigger */}
      <div className="flex-1 max-w-md mx-4 hidden md:block">
        <button
          onClick={onOpenCommandPalette}
          className="w-full bg-[#0B110C] hover:bg-[#0E1710] border border-[#063D20] hover:border-[#00FF66]/50 rounded-md pl-9 pr-2.5 py-1.5 text-xs text-[#7D8B82] hover:text-[#A8B6AD] font-mono transition-all flex items-center justify-between cursor-pointer group text-left relative"
        >
          <Search className="w-4 h-4 text-[#7D8B82] group-hover:text-[#00FF66] absolute left-3 top-1/2 -translate-y-1/2 transition-colors" />
          <span className="truncate">Search APIs or jump to section...</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-[#00FF66] bg-[#050805] border border-[#063D20] group-hover:border-[#00FF66]/40 rounded shadow-xs">
            {isMac ? '⌘K' : 'Ctrl+K'}
          </kbd>
        </button>
      </div>

      {/* Zone 3: Direct Developer Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenCommandPalette}
          className="md:hidden flex items-center justify-center p-2 rounded text-xs font-mono bg-[#0B110C] text-[#00FF66] border border-[#063D20] hover:border-[#00FF66] transition-colors cursor-pointer"
          title="Open Command Palette"
        >
          <Command className="w-4 h-4" />
        </button>

        <button
          onClick={() => setActiveTab('tester')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'tester'
              ? 'bg-[#00FF66] text-[#050805] font-semibold'
              : 'bg-[#0B110C] text-[#F5F5F5] border border-[#063D20] hover:border-[#00FF66]/50'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>API Tester</span>
        </button>

        <a
          href="/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono bg-[#0B110C] text-[#7D8B82] hover:text-[#00FF66] border border-[#063D20] hover:border-[#00FF66]/50 transition-colors whitespace-nowrap"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>/docs</span>
        </a>

        <a
          href="/api/download-zip"
          download="api-hub-project.zip"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono bg-[#00FF66]/15 hover:bg-[#00FF66]/25 text-[#00FF66] border border-[#00FF66]/40 hover:border-[#00FF66] transition-colors whitespace-nowrap"
          title="Download complete project ZIP file"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="font-semibold">Download ZIP</span>
        </a>
      </div>
    </header>
  );
};
