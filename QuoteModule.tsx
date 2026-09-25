/**
 * API HUB — Quote API Module
 * Section 10: Random quote engine with latency telemetry
 */

import React, { useState, useEffect } from 'react';
import { Quote as QuoteIcon, RefreshCw, AlertTriangle, Code, Sparkles } from 'lucide-react';
import { api } from '../../services/api';
import { QuoteData } from '../../types';
import { JsonViewer } from '../JsonViewer';

export const QuoteModule: React.FC = () => {
  const [data, setData] = useState<QuoteData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);

  const fetchQuote = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getQuote();
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch quote.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, []);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <QuoteIcon className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">QUOTE ENGINE</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              Random Quotation Gateway
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1">
            Real-time inspirational and engineering quotes with millisecond response telemetry.
          </p>
        </div>

        <button
          onClick={fetchQuote}
          disabled={loading}
          className="self-start md:self-auto px-4 py-1.5 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-mono font-semibold text-xs rounded transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>New Quote</span>
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-[#1C0F0F] border border-[#FF4D4D]/40 rounded-lg p-4 font-mono text-xs text-[#F5F5F5] space-y-2">
          <div className="flex items-center gap-2 text-[#FF4D4D] font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>QUOTE SERVICE ERROR</span>
          </div>
          <p className="text-[#E0A8A8]">{error}</p>
        </div>
      )}

      {/* Loading state */}
      {loading && !data && (
        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-12 text-center font-mono">
          <div className="inline-block w-8 h-8 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mb-3" />
          <div className="text-xs text-[#7D8B82]">Retrieving fresh quotation...</div>
        </div>
      )}

      {/* Populated View */}
      {data && (
        <div className="space-y-4">
          <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-8 relative overflow-hidden">
            <QuoteIcon className="w-24 h-24 text-[#063D20]/30 absolute right-4 bottom-2 pointer-events-none" />

            <div className="flex items-center justify-between pb-3 mb-6 border-b border-[#063D20] text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#00FF66]" />
                  <span className="text-[#00FF66]">STATUS: 200 OK</span>
                </span>
                <span className="text-[#7D8B82]">·</span>
                <span className="text-[#7D8B82] tabular-nums">LATENCY: <strong className="text-[#00FF66]">{data.latencyMs}ms</strong></span>
              </div>

              <button
                onClick={() => setShowJson(!showJson)}
                className="px-2 py-0.5 bg-[#050805] text-[#00FF66] border border-[#063D20] rounded text-[11px] flex items-center gap-1 hover:border-[#00FF66] transition-colors cursor-pointer"
              >
                <Code className="w-3 h-3" />
                <span>{showJson ? 'Hide JSON' : 'JSON'}</span>
              </button>
            </div>

            <blockquote className="space-y-4 relative z-10">
              <p className="text-xl md:text-2xl font-serif text-[#F5F5F5] italic leading-relaxed">
                "{data.quote}"
              </p>
              <footer className="flex items-center gap-2 font-mono text-sm text-[#00FF66]">
                <span className="w-4 h-0.5 bg-[#00FF66]" />
                <span className="font-semibold">{data.author}</span>
              </footer>
            </blockquote>
          </div>

          {/* JSON Viewer */}
          {showJson && (
            <JsonViewer
              data={data}
              statusCode={data.statusCode}
              latencyMs={data.latencyMs}
              title="QUOTE API /api/quote PAYLOAD"
            />
          )}
        </div>
      )}
    </div>
  );
};
