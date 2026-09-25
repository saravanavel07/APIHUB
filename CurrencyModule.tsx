/**
 * API HUB — Currency API Module
 * Section 11: Live exchange rate and currency conversion engine
 */

import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, RefreshCw, AlertTriangle, Code, DollarSign, TrendingUp } from 'lucide-react';
import { api } from '../../services/api';
import { CurrencyData } from '../../types';
import { JsonViewer } from '../JsonViewer';

export const CurrencyModule: React.FC = () => {
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('INR');
  const [amount, setAmount] = useState<number>(100);
  const [data, setData] = useState<CurrencyData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);

  const fetchRate = async (fromCode = from, toCode = to, amt = amount) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCurrency(fromCode, toCode, amt);
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch currency rates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRate();
  }, []);

  const handleSwap = () => {
    const nextFrom = to;
    const nextTo = from;
    setFrom(nextFrom);
    setTo(nextTo);
    fetchRate(nextFrom, nextTo, amount);
  };

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRate(from, to, amount);
  };

  const commonCurrencies = ['USD', 'INR', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'SGD', 'CHF'];

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">CURRENCY API</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              ExchangeRate Open API
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1">
            Global foreign exchange live spot conversions and interbank benchmark rates.
          </p>
        </div>

        <button
          onClick={() => fetchRate()}
          disabled={loading}
          className="self-start md:self-auto px-3 py-1.5 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-mono font-semibold text-xs rounded transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Rates</span>
        </button>
      </div>

      {/* Converter Card */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-6">
        <form onSubmit={handleConvert} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-center">
            {/* Amount */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-mono text-[#7D8B82]">AMOUNT</label>
              <div className="relative">
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-[#050805] border border-[#063D20] rounded p-2.5 font-mono text-base font-bold text-[#F5F5F5] focus:outline-none focus:border-[#00FF66]"
                />
              </div>
            </div>

            {/* From Currency */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-mono text-[#7D8B82]">FROM CURRENCY</label>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full bg-[#050805] border border-[#063D20] rounded p-2.5 font-mono text-sm font-semibold text-[#F5F5F5] focus:outline-none focus:border-[#00FF66] cursor-pointer"
              >
                {commonCurrencies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center pt-5">
              <button
                type="button"
                onClick={handleSwap}
                className="p-2 bg-[#081009] border border-[#063D20] hover:border-[#00FF66] rounded-full text-[#00FF66] transition-colors cursor-pointer"
                title="Swap currencies"
              >
                <ArrowRightLeft className="w-4 h-4" />
              </button>
            </div>

            {/* To Currency */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-mono text-[#7D8B82]">TO TARGET CURRENCY</label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full bg-[#050805] border border-[#063D20] rounded p-2.5 font-mono text-sm font-semibold text-[#F5F5F5] focus:outline-none focus:border-[#00FF66] cursor-pointer"
              >
                {commonCurrencies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-mono font-bold text-xs rounded transition-colors disabled:opacity-50 cursor-pointer"
            >
              Calculate Live Exchange
            </button>
          </div>
        </form>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-[#1C0F0F] border border-[#FF4D4D]/40 rounded-lg p-4 font-mono text-xs text-[#F5F5F5] space-y-2">
          <div className="flex items-center gap-2 text-[#FF4D4D] font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>EXCHANGE RATE SERVICE ERROR</span>
          </div>
          <p className="text-[#E0A8A8]">{error}</p>
        </div>
      )}

      {/* Results View */}
      {data && (
        <div className="space-y-4">
          <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#063D20]">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-[#00FF66]" />
                <span className="text-[#00FF66]">API STATUS: {data.status}</span>
                <span className="text-[#7D8B82]">·</span>
                <span className="text-[#7D8B82] tabular-nums">LATENCY: {data.latencyMs} ms</span>
              </div>
              <button
                onClick={() => setShowJson(!showJson)}
                className="px-2 py-0.5 bg-[#050805] text-[#00FF66] border border-[#063D20] rounded text-[11px] font-mono flex items-center gap-1 hover:border-[#00FF66] transition-colors cursor-pointer"
              >
                <Code className="w-3 h-3" />
                <span>{showJson ? 'Hide JSON' : 'JSON'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <div className="text-xs font-mono text-[#7D8B82]">CONVERTED CALCULATION</div>
                <div className="text-3xl font-extrabold font-mono text-[#00FF66] mt-1 tracking-tight">
                  {data.formattedResult}
                </div>
                <div className="text-xs font-mono text-[#7D8B82] mt-2 flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5 text-[#00FF66]" />
                  <span>
                    1 {data.from} = {data.rate} {data.to}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs font-mono bg-[#050805] border border-[#063D20] rounded p-3 text-[#7D8B82]">
                <div className="flex justify-between">
                  <span>LAST UPDATED:</span>
                  <span className="text-[#F5F5F5]">{data.lastUpdateUtc || 'Current'}</span>
                </div>
                <div className="flex justify-between">
                  <span>NEXT REFRESH:</span>
                  <span className="text-[#F5F5F5]">{data.nextUpdateUtc || 'Real-time'}</span>
                </div>
                <div className="flex justify-between">
                  <span>GATEWAY:</span>
                  <span className="text-[#00FF66]">open.er-api.com</span>
                </div>
              </div>
            </div>
          </div>

          {/* JSON Viewer */}
          {showJson && (
            <JsonViewer
              data={data}
              statusCode={data.statusCode}
              latencyMs={data.latencyMs}
              title="CURRENCY EXCHANGE /api/currency PAYLOAD"
            />
          )}
        </div>
      )}
    </div>
  );
};
