/**
 * API HUB — Terminal Panel
 * Section 17: Integrated developer terminal activity stream
 * Includes session log export (.txt and .json)
 */

import React, { useRef, useEffect, useState } from 'react';
import { TerminalLog } from '../types';
import { Trash2, Copy, Check, Download, FileText, FileCode, ChevronDown } from 'lucide-react';
import { exportTerminalLogs } from '../utils/exportLogs';

interface TerminalPanelProps {
  logs: TerminalLog[];
  onClear: () => void;
}

export const TerminalPanel: React.FC<TerminalPanelProps> = ({ logs, onClear }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  // Click outside to close download dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };

    if (showExportMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showExportMenu]);

  const handleCopy = () => {
    const text = logs.map((l) => `[${l.timestamp}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (format: 'txt' | 'json') => {
    exportTerminalLogs(logs, format);
    setShowExportMenu(false);
    setDownloadSuccess(format.toUpperCase());
    setTimeout(() => setDownloadSuccess(null), 2500);
  };

  return (
    <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 font-mono flex flex-col h-[280px]">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#063D20]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#00FF66] tracking-wider uppercase">
            API_HUB TERMINAL
          </span>
          <span className="text-[10px] text-[#7D8B82] hidden sm:inline">· live execution stream</span>
          <span className="text-[10px] text-[#00FF66] bg-[#00FF66]/10 px-1.5 py-0.2 rounded border border-[#00FF66]/20 tabular-nums">
            {logs.length} events
          </span>
        </div>

        <div className="flex items-center gap-2 relative">
          {/* Download Logs Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setShowExportMenu((prev) => !prev)}
              className="flex items-center gap-1.5 text-[11px] text-[#7D8B82] hover:text-[#00FF66] px-2.5 py-1 rounded bg-[#050805] border border-[#063D20] hover:border-[#00FF66]/40 transition-colors cursor-pointer"
              title="Download Terminal Logs"
            >
              {downloadSuccess ? (
                <>
                  <Check className="w-3 h-3 text-[#00FF66]" />
                  <span className="text-[#00FF66]">Saved .{downloadSuccess.toLowerCase()}</span>
                </>
              ) : (
                <>
                  <Download className="w-3 h-3" />
                  <span>Download Logs</span>
                  <ChevronDown className="w-3 h-3 opacity-60" />
                </>
              )}
            </button>

            {/* Dropdown Menu */}
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-1.5 z-30 w-44 bg-[#070D08] border border-[#00FF66]/30 rounded-md shadow-[0_4px_20px_rgba(0,0,0,0.6)] py-1 font-mono text-xs">
                <div className="px-3 py-1 text-[9px] uppercase tracking-wider text-[#7D8B82] border-b border-[#063D20]">
                  Export Format
                </div>

                <button
                  onClick={() => handleDownload('txt')}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-[#C5D0C9] hover:text-[#00FF66] hover:bg-[#0B170E] transition-colors cursor-pointer group"
                >
                  <FileText className="w-3.5 h-3.5 text-[#7D8B82] group-hover:text-[#00FF66]" />
                  <div className="flex flex-col">
                    <span className="font-semibold text-[11px]">Plain Text (.txt)</span>
                    <span className="text-[9px] text-[#7D8B82]">Formatted log stream</span>
                  </div>
                </button>

                <button
                  onClick={() => handleDownload('json')}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-[#C5D0C9] hover:text-[#00FF66] hover:bg-[#0B170E] transition-colors cursor-pointer group"
                >
                  <FileCode className="w-3.5 h-3.5 text-[#7D8B82] group-hover:text-[#00FF66]" />
                  <div className="flex flex-col">
                    <span className="font-semibold text-[11px]">JSON (.json)</span>
                    <span className="text-[9px] text-[#7D8B82]">Raw structured data</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-[11px] text-[#7D8B82] hover:text-[#00FF66] px-2 py-1 rounded bg-[#050805] border border-[#063D20] transition-colors cursor-pointer"
            title="Copy Terminal Logs"
          >
            {copied ? <Check className="w-3 h-3 text-[#00FF66]" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={onClear}
            className="flex items-center gap-1 text-[11px] text-[#7D8B82] hover:text-[#FF4D4D] px-2 py-1 rounded bg-[#050805] border border-[#063D20] transition-colors cursor-pointer"
            title="Clear Terminal"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto bg-[#050805] rounded p-3 text-xs space-y-1.5 border border-[#063D20]/60 select-text"
      >
        {logs.length === 0 ? (
          <div className="text-[#7D8B82] italic">
            &gt; Terminal initialized. Ready for API activity...
          </div>
        ) : (
          logs.map((log) => {
            const isError = log.type === 'error';
            const isSuccess = log.type === 'success';
            const isWarn = log.type === 'warn';

            return (
              <div key={log.id} className="leading-relaxed flex items-start gap-2">
                <span className="text-[#7D8B82] shrink-0 select-none">[{log.timestamp}]</span>
                <span
                  className={
                    isError
                      ? 'text-[#FF4D4D]'
                      : isSuccess
                      ? 'text-[#00FF66]'
                      : isWarn
                      ? 'text-[#FFC857]'
                      : 'text-[#D0DDD4]'
                  }
                >
                  {log.message}
                </span>
              </div>
            );
          })
        )}
        <div className="pt-1 flex items-center gap-2 text-[#00FF66]">
          <span className="text-xs">&gt;</span>
          <span className="terminal-cursor"></span>
        </div>
      </div>
    </div>
  );
};

