/**
 * API HUB — JSON Response Viewer
 * Section 18: Full-featured syntax highlighted developer JSON viewer
 */

import React, { useState, useMemo } from 'react';
import { Copy, Check, Search, Maximize2, Minimize2, Download } from 'lucide-react';

interface JsonViewerProps {
  data: any;
  statusCode?: number;
  latencyMs?: number;
  sizeBytes?: number;
  title?: string;
  isMock?: boolean;
}

export const JsonViewer: React.FC<JsonViewerProps> = ({
  data,
  statusCode = 200,
  latencyMs,
  sizeBytes,
  title = 'API RESPONSE',
  isMock = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const formattedJson = useMemo(() => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  }, [data]);

  const calculatedSize = useMemo(() => {
    if (sizeBytes !== undefined) return sizeBytes;
    return new Blob([formattedJson]).size;
  }, [sizeBytes, formattedJson]);

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([formattedJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `api-hub-response-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Syntax highlighting parser
  const renderHighlighted = (jsonStr: string) => {
    if (!jsonStr) return null;

    // Fast regex tokenizer
    const lines = jsonStr.split('\n');
    return lines.map((line, lIdx) => {
      // If search term matches line, highlight row
      const isSearchMatch = searchTerm && line.toLowerCase().includes(searchTerm.toLowerCase());

      const tokens = line.split(/(".*?"|true|false|null|-?\d+(?:\.\d+)?)/g);

      return (
        <div
          key={lIdx}
          className={`px-3 py-0.5 leading-5 font-mono ${
            isSearchMatch ? 'bg-[#00FF66]/20' : 'hover:bg-[#0E1B10]'
          }`}
        >
          <span className="text-[#36503C] select-none inline-block w-8 text-right mr-3 text-[11px]">
            {lIdx + 1}
          </span>
          {tokens.map((token, tIdx) => {
            if (!token) return null;

            if (token.startsWith('"') && token.endsWith('"')) {
              // Check if key or value
              const isKey = line.indexOf(token) < line.indexOf(':');
              if (isKey) {
                return (
                  <span key={tIdx} className="text-[#00FF66]">
                    {token}
                  </span>
                );
              }
              return (
                <span key={tIdx} className="text-[#BCE3C5]">
                  {token}
                </span>
              );
            }

            if (token === 'true' || token === 'false') {
              return (
                <span key={tIdx} className="text-[#FFC857]">
                  {token}
                </span>
              );
            }

            if (token === 'null') {
              return (
                <span key={tIdx} className="text-[#FF4D4D]">
                  {token}
                </span>
              );
            }

            if (/^-?\d+(\.\d+)?$/.test(token)) {
              return (
                <span key={tIdx} className="text-[#4DEEEA]">
                  {token}
                </span>
              );
            }

            return (
              <span key={tIdx} className="text-[#7D8B82]">
                {token}
              </span>
            );
          })}
        </div>
      );
    });
  };

  const isSuccess = statusCode >= 200 && statusCode < 300;
  const isWarn = statusCode >= 300 && statusCode < 500;

  return (
    <div className="bg-[#0B110C] border border-[#063D20] rounded-lg overflow-hidden font-mono flex flex-col">
      {/* Header telemetry bar */}
      <div className="bg-[#081009] px-4 py-2.5 border-b border-[#063D20] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider">
            {title}
          </span>

          <span
            className={`text-[11px] px-2 py-0.5 rounded font-bold ${
              isSuccess
                ? 'bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]/30'
                : isWarn
                ? 'bg-[#FFC857]/15 text-[#FFC857] border border-[#FFC857]/30'
                : 'bg-[#FF4D4D]/15 text-[#FF4D4D] border border-[#FF4D4D]/30'
            }`}
          >
            {statusCode} {statusCode === 200 ? 'OK' : ''}
          </span>

          {isMock && (
            <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-[#A855F7]/15 text-[#C084FC] border border-[#A855F7]/40 tracking-wider flex items-center gap-1 shadow-[0_0_8px_rgba(168,85,247,0.2)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7] animate-pulse" />
              SIMULATED MOCK
            </span>
          )}

          {latencyMs !== undefined && (
            <span className="text-[11px] text-[#7D8B82]">
              Latency: <strong className="text-[#00FF66] tabular-nums">{latencyMs}ms</strong>
            </span>
          )}

          <span className="text-[11px] text-[#7D8B82]">
            Size: <strong className="text-[#F5F5F5] tabular-nums">{(calculatedSize / 1024).toFixed(1)} KB</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Search inside JSON */}
          <div className="relative">
            <Search className="w-3 h-3 text-[#7D8B82] absolute left-2 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Find key/value..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#050805] border border-[#063D20] rounded px-2 py-1 pl-6 text-[11px] text-[#F5F5F5] placeholder-[#7D8B82] focus:outline-none focus:border-[#00FF66] w-32 focus:w-48 transition-all"
            />
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-[11px] text-[#7D8B82] hover:text-[#00FF66] px-2 py-1 rounded bg-[#050805] border border-[#063D20] transition-colors cursor-pointer"
            title="Copy JSON"
          >
            {copied ? <Check className="w-3 h-3 text-[#00FF66]" /> : <Copy className="w-3 h-3" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-1 text-[11px] text-[#7D8B82] hover:text-[#00FF66] px-2 py-1 rounded bg-[#050805] border border-[#063D20] transition-colors cursor-pointer"
            title="Download JSON file"
          >
            <Download className="w-3 h-3" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[#7D8B82] hover:text-[#00FF66] p-1 rounded bg-[#050805] border border-[#063D20] transition-colors cursor-pointer"
            title={isExpanded ? 'Collapse' : 'Expand full height'}
          >
            {isExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Code body */}
      <div
        className={`bg-[#050805] overflow-auto text-xs py-2 select-text ${
          isExpanded ? 'max-h-[700px]' : 'max-h-[360px]'
        }`}
      >
        {renderHighlighted(formattedJson)}
      </div>
    </div>
  );
};
