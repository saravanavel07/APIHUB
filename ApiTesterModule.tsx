/**
 * API HUB — API Tester Workbench
 * Section 13: Full-fledged developer HTTP request tester, debugger, and mock data generator
 */

import React, { useState } from 'react';
import {
  Code2,
  Send,
  Plus,
  Trash2,
  Check,
  Copy,
  Clock,
  Layers,
  FileCode,
  AlertTriangle,
  Wand2,
  Sparkles,
  Zap,
  Globe,
  Database,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { api, emitTerminalLog } from '../../services/api';
import { TesterResult } from '../../types';
import { JsonViewer } from '../JsonViewer';
import { MockDataGenerator } from './MockDataGenerator';
import { MOCK_TEMPLATES, generateMockHeaders } from '../../utils/mockDataGenerator';

interface HeaderItem {
  key: string;
  value: string;
  enabled: boolean;
}

export const ApiTesterModule: React.FC = () => {
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [url, setUrl] = useState<string>('/api/weather?city=Tokyo');
  const [headers, setHeaders] = useState<HeaderItem[]>([
    { key: 'Accept', value: 'application/json', enabled: true },
  ]);
  const [body, setBody] = useState<string>('{\n  "title": "foo",\n  "body": "bar",\n  "userId": 1\n}');
  const [activeTab, setActiveTab] = useState<'params' | 'headers' | 'body'>('headers');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TesterResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [jsonError, setJsonError] = useState<string | null>(null);

  // Mock generation & simulation states
  const [executionMode, setExecutionMode] = useState<'live' | 'mock'>('live');
  const [showMockPanel, setShowMockPanel] = useState<boolean>(false);
  const [bodyInjectedToast, setBodyInjectedToast] = useState<boolean>(false);

  const presets = [
    { label: 'Weather (Tokyo)', method: 'GET', url: '/api/weather?city=Tokyo', mode: 'live' },
    { label: 'NASA APOD', method: 'GET', url: '/api/nasa', mode: 'live' },
    { label: 'GitHub Torvalds', method: 'GET', url: '/api/github/torvalds', mode: 'live' },
    { label: 'Posts (limit=3)', method: 'GET', url: '/api/posts?limit=3', mode: 'live' },
    { label: 'Currency USD/EUR', method: 'GET', url: '/api/currency?from=USD&to=EUR', mode: 'live' },
  ];

  const mockPresets = [
    { label: '⚡ Mock Users', templateId: 'users_list', url: '/api/mock/users', method: 'GET' },
    { label: '⚡ Mock Auth Session', templateId: 'auth_jwt', url: '/api/mock/auth/login', method: 'POST' },
    { label: '⚡ Mock Product Catalog', templateId: 'product_catalog', url: '/api/mock/products', method: 'GET' },
    { label: '⚡ Mock 401 Unauthorized', templateId: 'error_401_unauthorized', url: '/api/mock/secure-vault', method: 'GET' },
    { label: '⚡ Mock 429 Rate Limit', templateId: 'error_429_rate_limit', url: '/api/mock/rate-limited', method: 'GET' },
  ];

  const handleApplyPreset = (p: typeof presets[0]) => {
    setExecutionMode('live');
    setMethod(p.method as any);
    setUrl(p.url);
  };

  const handleApplyMockPreset = (mp: typeof mockPresets[0]) => {
    setExecutionMode('mock');
    setShowMockPanel(true);
    setMethod(mp.method as any);
    setUrl(mp.url);

    // Find and immediately trigger simulation
    const tmpl = MOCK_TEMPLATES.find((t) => t.id === mp.templateId);
    if (tmpl) {
      handleSimulateFromTemplate(tmpl, mp.url, mp.method);
    }
  };

  const handleSimulateFromTemplate = async (tmpl: typeof MOCK_TEMPLATES[0], targetUrl: string, methodStr: string) => {
    setLoading(true);
    setError(null);
    setJsonError(null);

    const latency = 120;
    emitTerminalLog('info', `> [MOCK SIMULATOR] Intercepting ${methodStr} ${targetUrl} (preset: ${tmpl.name})...`);

    await new Promise((r) => setTimeout(r, latency));

    const data = tmpl.generate();
    const jsonStr = JSON.stringify(data, null, 2);
    const sizeBytes = new Blob([jsonStr]).size;
    const headers = generateMockHeaders({
      status: tmpl.defaultStatus,
      latencyMs: latency,
      templateId: tmpl.id,
    });

    const mockResult: TesterResult = {
      status: tmpl.defaultStatus,
      statusText: tmpl.defaultStatus >= 400 ? 'Error' : 'OK',
      ok: tmpl.defaultStatus >= 200 && tmpl.defaultStatus < 300,
      latencyMs: latency,
      sizeBytes,
      headers,
      data,
      isMock: true,
      mockTemplate: tmpl.name,
    };

    if (tmpl.defaultStatus >= 400) {
      emitTerminalLog('error', `! [MOCK SIMULATOR] Simulated error HTTP ${tmpl.defaultStatus} (${tmpl.name})`);
    } else {
      emitTerminalLog('success', `✓ [MOCK SIMULATOR] Generated mock response for ${tmpl.name} in ${latency}ms`);
    }

    setResult(mockResult);
    setLoading(false);
  };

  const handleAddHeader = () => {
    setHeaders([...headers, { key: '', value: '', enabled: true }]);
  };

  const handleRemoveHeader = (index: number) => {
    setHeaders(headers.filter((_, idx) => idx !== index));
  };

  const handleUpdateHeader = (index: number, field: 'key' | 'value' | 'enabled', val: any) => {
    const updated = [...headers];
    updated[index] = { ...updated[index], [field]: val };
    setHeaders(updated);
  };

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(body);
      setBody(JSON.stringify(parsed, null, 2));
      setJsonError(null);
    } catch (e: any) {
      setJsonError(e.message);
    }
  };

  const handleInjectMockBody = (jsonBody: string) => {
    setBody(jsonBody);
    setActiveTab('body');
    setBodyInjectedToast(true);
    setTimeout(() => setBodyInjectedToast(false), 2500);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    if (executionMode === 'mock') {
      // In mock mode, if mock panel isn't open, open it or simulate directly
      setShowMockPanel(true);
      // Auto simulate based on URL pattern or default template
      const matched = MOCK_TEMPLATES.find((t) => url.toLowerCase().includes(t.id.replace('_', ''))) || MOCK_TEMPLATES[0];
      handleSimulateFromTemplate(matched, url, method);
      return;
    }

    // Live mode execution
    setLoading(true);
    setError(null);
    setResult(null);
    setJsonError(null);

    try {
      // Build headers object
      const headerObj: Record<string, string> = {};
      headers.forEach((h) => {
        if (h.enabled && h.key.trim()) {
          headerObj[h.key.trim()] = h.value;
        }
      });

      let parsedBody: any = undefined;
      if (['POST', 'PUT'].includes(method) && body.trim()) {
        try {
          parsedBody = JSON.parse(body);
        } catch {
          parsedBody = body; // fallback to raw string
        }
      }

      // If relative URL, prefix with window origin
      const targetUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;

      const res = await api.sendTesterRequest({
        method,
        url: targetUrl,
        headers: headerObj,
        body: parsedBody,
      });

      setResult(res);
    } catch (err: any) {
      setError(err.message || 'Request execution failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Module Title Banner */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">API TESTER & MOCK WORKBENCH</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              HTTP Client v2.0
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1 font-mono">
            Dispatch live REST requests or generate simulated mock responses with custom schemas, status codes, and latency injection.
          </p>
        </div>

        {/* Quick Mode Switcher & Mock Generator Toggle */}
        <div className="flex items-center gap-2 font-mono">
          <div className="bg-[#050805] p-1 rounded border border-[#063D20] flex items-center">
            <button
              type="button"
              onClick={() => setExecutionMode('live')}
              className={`px-2.5 py-1 text-xs rounded transition-colors cursor-pointer flex items-center gap-1.5 ${
                executionMode === 'live'
                  ? 'bg-[#00FF66] text-[#050805] font-bold shadow-[0_0_8px_rgba(0,255,102,0.3)]'
                  : 'text-[#7D8B82] hover:text-[#C5D0C9]'
              }`}
            >
              <Globe className="w-3 h-3" />
              <span>Live Endpoint</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setExecutionMode('mock');
                setShowMockPanel(true);
              }}
              className={`px-2.5 py-1 text-xs rounded transition-colors cursor-pointer flex items-center gap-1.5 ${
                executionMode === 'mock'
                  ? 'bg-[#A855F7] text-[#050805] font-bold shadow-[0_0_10px_rgba(168,85,247,0.4)]'
                  : 'text-[#7D8B82] hover:text-[#C084FC]'
              }`}
            >
              <Wand2 className="w-3 h-3" />
              <span>Mock Simulator</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowMockPanel((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded border text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
              showMockPanel
                ? 'bg-[#A855F7]/15 border-[#A855F7]/40 text-[#C084FC]'
                : 'bg-[#050805] border-[#063D20] text-[#7D8B82] hover:text-[#C084FC] hover:border-[#A855F7]/30'
            }`}
            title="Toggle Mock Data Generator Workbench"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C084FC]" />
            <span className="hidden sm:inline">Mock Generator</span>
            {showMockPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Preset Pickers: Live & Mock presets */}
      <div className="bg-[#081009] border border-[#063D20] rounded-lg p-3 font-mono text-xs space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[#7D8B82] text-[11px] font-semibold">Live Presets:</span>
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => handleApplyPreset(p)}
              className="px-2 py-0.5 bg-[#050805] text-[#7D8B82] hover:text-[#00FF66] border border-[#063D20] hover:border-[#00FF66]/40 rounded text-[11px] transition-colors cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-[#063D20]/50">
          <span className="text-[#C084FC] text-[11px] font-semibold flex items-center gap-1">
            <Wand2 className="w-3 h-3" />
            <span>Mock Simulations:</span>
          </span>
          {mockPresets.map((mp) => (
            <button
              key={mp.label}
              onClick={() => handleApplyMockPreset(mp)}
              className="px-2 py-0.5 bg-[#0D0914] text-[#D8B4FE] hover:text-[#FFFFFF] border border-[#A855F7]/30 hover:border-[#A855F7] rounded text-[11px] transition-colors cursor-pointer"
            >
              {mp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dedicated Mock Generator Panel (when toggled or in mock mode) */}
      {showMockPanel && (
        <MockDataGenerator
          currentUrl={url}
          currentMethod={method}
          onSimulateResponse={(mockResult) => {
            setResult(mockResult);
            setError(null);
          }}
          onInjectBody={handleInjectMockBody}
        />
      )}

      {/* Main Request Form */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 space-y-4">
        {/* Active mode indicator banner */}
        {executionMode === 'mock' && (
          <div className="bg-[#120A1C] border border-[#A855F7]/40 rounded px-3 py-1.5 flex items-center justify-between text-xs font-mono text-[#D8B4FE]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#A855F7] animate-pulse" />
              <span>
                <strong>Mock Simulation Active:</strong> Requests will simulate realistic payloads offline without making network calls.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setExecutionMode('live')}
              className="text-[11px] text-[#A855F7] hover:underline cursor-pointer"
            >
              Switch to Live Mode
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="flex flex-col sm:flex-row items-stretch gap-2">
          {/* Method selector */}
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as any)}
            className="bg-[#050805] border border-[#063D20] rounded px-3 py-2 text-xs font-mono font-bold text-[#00FF66] focus:outline-none focus:border-[#00FF66] cursor-pointer"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>

          {/* URL Input */}
          <div className="relative flex-1">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter endpoint URL (e.g. /api/weather?city=London, /api/mock/users, or https://...)"
              className="w-full bg-[#050805] border border-[#063D20] rounded px-3 py-2 text-xs font-mono text-[#F5F5F5] placeholder-[#7D8B82] focus:outline-none focus:border-[#00FF66]"
            />
          </div>

          {/* Send / Simulate Button */}
          <button
            type="submit"
            disabled={loading}
            className={`px-5 py-2 font-mono font-bold text-xs rounded transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 shrink-0 ${
              executionMode === 'mock'
                ? 'bg-[#A855F7] hover:bg-[#9333EA] text-[#050805] shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                : 'bg-[#00FF66] hover:bg-[#00D655] text-[#050805] shadow-[0_0_12px_rgba(0,255,102,0.2)]'
            }`}
          >
            {loading ? (
              <div className="w-3.5 h-3.5 border-2 border-[#050805] border-t-transparent rounded-full animate-spin" />
            ) : executionMode === 'mock' ? (
              <Wand2 className="w-3.5 h-3.5" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>
              {loading
                ? 'EXECUTING...'
                : executionMode === 'mock'
                ? 'SIMULATE MOCK'
                : 'SEND REQUEST'}
            </span>
          </button>
        </form>

        {/* Tab Selection for Headers / Body */}
        <div className="border-t border-[#063D20] pt-3">
          <div className="flex items-center justify-between border-b border-[#063D20] pb-2">
            <div className="flex items-center gap-4 text-xs font-mono">
              <button
                type="button"
                onClick={() => setActiveTab('headers')}
                className={`pb-1 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'headers'
                    ? 'border-[#00FF66] text-[#00FF66] font-semibold'
                    : 'border-transparent text-[#7D8B82] hover:text-[#F5F5F5]'
                }`}
              >
                Headers ({headers.filter((h) => h.enabled && h.key).length})
              </button>

              {['POST', 'PUT'].includes(method) && (
                <button
                  type="button"
                  onClick={() => setActiveTab('body')}
                  className={`pb-1 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'body'
                      ? 'border-[#00FF66] text-[#00FF66] font-semibold'
                      : 'border-transparent text-[#7D8B82] hover:text-[#F5F5F5]'
                  }`}
                >
                  <span>Body (JSON)</span>
                  {bodyInjectedToast && (
                    <span className="text-[10px] text-[#00FF66] bg-[#00FF66]/20 px-1 rounded animate-pulse">
                      Updated!
                    </span>
                  )}
                </button>
              )}
            </div>

            {/* Quick action in Body Tab */}
            {['POST', 'PUT'].includes(method) && activeTab === 'body' && (
              <button
                type="button"
                onClick={() => setShowMockPanel(true)}
                className="text-xs font-mono text-[#C084FC] hover:text-[#E9D5FF] flex items-center gap-1 cursor-pointer transition-colors"
                title="Generate mock payload using generator"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Open Mock Payload Builder</span>
              </button>
            )}
          </div>

          {/* Headers Editor Tab */}
          {activeTab === 'headers' && (
            <div className="pt-3 space-y-2">
              {headers.map((h, idx) => (
                <div key={idx} className="flex items-center gap-2 font-mono text-xs">
                  <input
                    type="checkbox"
                    checked={h.enabled}
                    onChange={(e) => handleUpdateHeader(idx, 'enabled', e.target.checked)}
                    className="accent-[#00FF66] cursor-pointer"
                  />
                  <input
                    type="text"
                    placeholder="Header Key (e.g. Authorization)"
                    value={h.key}
                    onChange={(e) => handleUpdateHeader(idx, 'key', e.target.value)}
                    className="flex-1 bg-[#050805] border border-[#063D20] rounded px-2.5 py-1 text-[#F5F5F5] placeholder-[#7D8B82] focus:outline-none focus:border-[#00FF66]"
                  />
                  <input
                    type="text"
                    placeholder="Header Value"
                    value={h.value}
                    onChange={(e) => handleUpdateHeader(idx, 'value', e.target.value)}
                    className="flex-1 bg-[#050805] border border-[#063D20] rounded px-2.5 py-1 text-[#F5F5F5] placeholder-[#7D8B82] focus:outline-none focus:border-[#00FF66]"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveHeader(idx)}
                    className="text-[#7D8B82] hover:text-[#FF4D4D] p-1 transition-colors cursor-pointer"
                    title="Remove Header"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddHeader}
                className="mt-2 text-xs font-mono text-[#00FF66] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Header</span>
              </button>
            </div>
          )}

          {/* Body Editor Tab */}
          {activeTab === 'body' && (
            <div className="pt-3 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#7D8B82]">Raw JSON Payload:</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFormatJson}
                    className="px-2.5 py-0.5 bg-[#050805] text-[#00FF66] border border-[#063D20] hover:border-[#00FF66] rounded text-[11px] transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <FileCode className="w-3 h-3" />
                    <span>Format JSON</span>
                  </button>
                </div>
              </div>

              <textarea
                rows={6}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  setJsonError(null);
                }}
                className="w-full bg-[#050805] border border-[#063D20] rounded p-3 text-xs text-[#F5F5F5] focus:outline-none focus:border-[#00FF66] font-mono leading-relaxed"
              />

              {jsonError && (
                <div className="text-[#FF4D4D] text-[11px]">
                  Syntax Error: {jsonError}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-[#1C0F0F] border border-[#FF4D4D]/40 rounded-lg p-4 font-mono text-xs text-[#F5F5F5] space-y-2">
          <div className="flex items-center gap-2 text-[#FF4D4D] font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>TESTER REQUEST FAILED</span>
          </div>
          <p className="text-[#E0A8A8]">{error}</p>
        </div>
      )}

      {/* Response Results Section */}
      {result && (
        <div className="space-y-4">
          <JsonViewer
            data={result.data}
            statusCode={result.status}
            latencyMs={result.latencyMs}
            sizeBytes={result.sizeBytes}
            isMock={result.isMock}
            title={
              result.isMock
                ? `SIMULATED ${result.mockTemplate || 'MOCK'} RESPONSE`
                : `${method} ${result.status} RESPONSE BODY`
            }
          />

          {/* Response Headers Collapsible */}
          <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 font-mono text-xs">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[#7D8B82] font-semibold uppercase tracking-wider flex items-center gap-2">
                <span>Response Headers ({Object.keys(result.headers || {}).length})</span>
                {result.isMock && (
                  <span className="text-[10px] text-[#C084FC] bg-[#A855F7]/10 px-1.5 py-0.2 rounded border border-[#A855F7]/30">
                    Simulated Headers
                  </span>
                )}
              </div>
            </div>
            <div className="bg-[#050805] rounded p-3 border border-[#063D20]/60 max-h-48 overflow-y-auto space-y-1">
              {Object.entries(result.headers || {}).map(([hk, hv]) => (
                <div key={hk} className="flex gap-2">
                  <span className="text-[#00FF66]">{hk}:</span>
                  <span className="text-[#A8B6AD] break-all">{hv}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
