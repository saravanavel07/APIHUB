/**
 * API HUB — Mock Data Generator & Response Simulator
 * Allows developers to generate realistic mock API responses, simulate latency/status codes,
 * and test frontend consumption without hitting live endpoints.
 */

import React, { useState, useMemo } from 'react';
import {
  Wand2,
  Sparkles,
  Play,
  RotateCw,
  Copy,
  Check,
  Plus,
  Trash2,
  Layers,
  Clock,
  ArrowRight,
  Database,
  FileCode,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import {
  MOCK_TEMPLATES,
  MockTemplate,
  MockSchemaField,
  generateFromCustomFields,
  generateMockHeaders,
} from '../../utils/mockDataGenerator';
import { TesterResult } from '../../types';
import { emitTerminalLog } from '../../services/api';

interface MockDataGeneratorProps {
  currentUrl?: string;
  currentMethod?: string;
  onSimulateResponse: (result: TesterResult) => void;
  onInjectBody?: (jsonBody: string) => void;
}

export const MockDataGenerator: React.FC<MockDataGeneratorProps> = ({
  currentUrl = '/api/mock-endpoint',
  currentMethod = 'GET',
  onSimulateResponse,
  onInjectBody,
}) => {
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('user_profile');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [itemCount, setItemCount] = useState<number>(4);
  const [statusCode, setStatusCode] = useState<number>(200);
  const [simulatedLatency, setSimulatedLatency] = useState<number>(120);
  const [copied, setCopied] = useState<boolean>(false);
  const [injected, setInjected] = useState<boolean>(false);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [seed, setSeed] = useState<number>(0);

  // Custom schema builder state
  const [customFields, setCustomFields] = useState<MockSchemaField[]>([
    { name: 'id', type: 'uuid' },
    { name: 'name', type: 'name' },
    { name: 'email', type: 'email' },
    { name: 'role', type: 'status' },
    { name: 'balance', type: 'price' },
    { name: 'isActive', type: 'boolean' },
    { name: 'createdAt', type: 'date' },
  ]);
  const [customAsArray, setCustomAsArray] = useState<boolean>(false);
  const [customCount, setCustomCount] = useState<number>(3);

  // Current selected template
  const currentTemplate = useMemo(() => {
    return MOCK_TEMPLATES.find((t) => t.id === selectedTemplateId) || MOCK_TEMPLATES[0];
  }, [selectedTemplateId]);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set(MOCK_TEMPLATES.map((t) => t.category));
    return ['all', ...Array.from(set)];
  }, []);

  // Filtered templates
  const filteredTemplates = useMemo(() => {
    if (selectedCategory === 'all') return MOCK_TEMPLATES;
    return MOCK_TEMPLATES.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  // Handle template selection
  const handleSelectTemplate = (template: MockTemplate) => {
    setSelectedTemplateId(template.id);
    setStatusCode(template.defaultStatus);
    setSeed((prev) => prev + 1);
  };

  // Generate the current mock data object
  const generatedData = useMemo(() => {
    // dependency on seed triggers re-generation
    void seed;

    if (activeTab === 'presets') {
      return currentTemplate.generate(itemCount);
    } else {
      return generateFromCustomFields(customFields, customCount, customAsArray);
    }
  }, [activeTab, currentTemplate, itemCount, customFields, customCount, customAsArray, seed]);

  const formattedJson = useMemo(() => {
    try {
      return JSON.stringify(generatedData, null, 2);
    } catch {
      return String(generatedData);
    }
  }, [generatedData]);

  // Re-roll seed
  const handleReroll = () => {
    setSeed((prev) => prev + 1);
  };

  // Copy to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(formattedJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Inject into request body
  const handleInject = () => {
    if (onInjectBody) {
      onInjectBody(formattedJson);
      setInjected(true);
      setTimeout(() => setInjected(false), 2500);
    }
  };

  // Add custom schema field
  const handleAddField = () => {
    setCustomFields([
      ...customFields,
      { name: `field_${customFields.length + 1}`, type: 'sentence' },
    ]);
  };

  // Remove custom field
  const handleRemoveField = (index: number) => {
    setCustomFields(customFields.filter((_, idx) => idx !== index));
  };

  // Update custom field
  const handleUpdateField = (
    index: number,
    key: keyof MockSchemaField,
    val: any
  ) => {
    const updated = [...customFields];
    updated[index] = { ...updated[index], [key]: val };
    setCustomFields(updated);
  };

  // Run the full simulation
  const handleSimulate = async () => {
    setSimulating(true);

    const targetUrl = currentUrl.trim() || '/api/mock/simulation';
    const methodStr = currentMethod.toUpperCase();
    const isError = statusCode >= 400;

    emitTerminalLog(
      'info',
      `> [MOCK SIMULATOR] Intercepting ${methodStr} ${targetUrl} (offline mode, latency: ${simulatedLatency}ms)...`
    );

    // Artificial latency delay
    if (simulatedLatency > 0) {
      await new Promise((resolve) => setTimeout(resolve, simulatedLatency));
    }

    const sizeBytes = new Blob([formattedJson]).size;
    const sizeKb = (sizeBytes / 1024).toFixed(2);

    const headers = generateMockHeaders({
      status: statusCode,
      latencyMs: simulatedLatency,
      templateId: activeTab === 'presets' ? currentTemplate.id : 'custom-schema-builder',
    });

    const mockResult: TesterResult = {
      status: statusCode,
      statusText:
        statusCode === 200
          ? 'OK'
          : statusCode === 201
          ? 'Created'
          : statusCode === 204
          ? 'No Content'
          : statusCode === 400
          ? 'Bad Request'
          : statusCode === 401
          ? 'Unauthorized'
          : statusCode === 403
          ? 'Forbidden'
          : statusCode === 404
          ? 'Not Found'
          : statusCode === 429
          ? 'Too Many Requests'
          : statusCode === 500
          ? 'Internal Server Error'
          : 'Simulated Status',
      ok: statusCode >= 200 && statusCode < 300,
      latencyMs: simulatedLatency,
      sizeBytes,
      headers,
      data: generatedData,
      isMock: true,
      mockTemplate: activeTab === 'presets' ? currentTemplate.name : 'Custom Schema',
    };

    if (isError) {
      emitTerminalLog(
        'error',
        `! [MOCK SIMULATOR] ${targetUrl} returned simulated HTTP ${statusCode} (${sizeKb} KB) in ${simulatedLatency}ms`
      );
    } else {
      emitTerminalLog(
        'success',
        `✓ [MOCK SIMULATOR] ${targetUrl} returned simulated HTTP ${statusCode} (${sizeKb} KB) in ${simulatedLatency}ms`
      );
    }

    setSimulating(false);
    onSimulateResponse(mockResult);
  };

  // Status code chips
  const commonStatusCodes = [
    { code: 200, label: '200 OK' },
    { code: 201, label: '201 Created' },
    { code: 204, label: '204 No Content' },
    { code: 400, label: '400 Bad Request' },
    { code: 401, label: '401 Unauthorized' },
    { code: 403, label: '403 Forbidden' },
    { code: 404, label: '404 Not Found' },
    { code: 429, label: '429 Rate Limit' },
    { code: 500, label: '500 Server Error' },
  ];

  // Latency presets
  const latencyPresets = [
    { value: 0, label: '0ms (Instant)' },
    { value: 45, label: '45ms (Ultra Fast)' },
    { value: 140, label: '140ms (Typical)' },
    { value: 450, label: '450ms (3G / Mobile)' },
    { value: 1200, label: '1.2s (High Latency)' },
  ];

  return (
    <div className="bg-[#081009] border border-[#063D20] rounded-lg p-4 font-mono space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
      {/* Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#063D20] gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded bg-[#A855F7]/10 border border-[#A855F7]/30 text-[#C084FC]">
            <Wand2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#F5F5F5] tracking-wide">
                MOCK DATA GENERATOR & SIMULATOR
              </span>
              <span className="text-[10px] bg-[#A855F7]/20 text-[#D8B4FE] px-2 py-0.5 rounded border border-[#A855F7]/40 font-bold uppercase tracking-wider">
                Offline Mode
              </span>
            </div>
            <p className="text-[11px] text-[#7D8B82] mt-0.5">
              Simulate realistic API schemas, HTTP statuses, and network latency without calling live servers.
            </p>
          </div>
        </div>

        {/* Tab switch between Pre-made Schemas & Custom Schema Builder */}
        <div className="flex items-center gap-1 bg-[#050805] p-1 rounded border border-[#063D20] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`px-2.5 py-1 text-xs rounded transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'presets'
                ? 'bg-[#00FF66]/20 text-[#00FF66] font-semibold border border-[#00FF66]/30'
                : 'text-[#7D8B82] hover:text-[#C5D0C9]'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Preset Schemas</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`px-2.5 py-1 text-xs rounded transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'custom'
                ? 'bg-[#00FF66]/20 text-[#00FF66] font-semibold border border-[#00FF66]/30'
                : 'text-[#7D8B82] hover:text-[#C5D0C9]'
            }`}
          >
            <Sliders className="w-3 h-3" />
            <span>Custom Builder</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Configuration Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          {activeTab === 'presets' ? (
            <div className="space-y-3">
              {/* Category Filter */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#00FF66] text-[#050805]'
                        : 'bg-[#050805] text-[#7D8B82] hover:text-[#00FF66] border border-[#063D20]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Template Selector Grid */}
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {filteredTemplates.map((t) => {
                  const isSelected = t.id === selectedTemplateId;
                  const isErrorTemplate = t.category === 'Error Envelopes';
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectTemplate(t)}
                      className={`w-full text-left p-2.5 rounded border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                        isSelected
                          ? 'bg-[#0B1A0E] border-[#00FF66] shadow-[0_0_10px_rgba(0,255,102,0.15)]'
                          : 'bg-[#050805] border-[#063D20] hover:border-[#00FF66]/40 text-[#7D8B82]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-semibold truncate ${
                              isSelected ? 'text-[#00FF66]' : 'text-[#C5D0C9]'
                            }`}
                          >
                            {t.name}
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                              isErrorTemplate
                                ? 'bg-[#FF4D4D]/20 text-[#FF8585] border border-[#FF4D4D]/30'
                                : 'bg-[#00FF66]/10 text-[#00FF66] border border-[#00FF66]/20'
                            }`}
                          >
                            {t.defaultStatus}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#7D8B82] truncate mt-0.5">
                          {t.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Item count slider for list schemas */}
              {['users_list', 'product_catalog', 'blog_posts'].includes(selectedTemplateId) && (
                <div className="bg-[#050805] p-2.5 rounded border border-[#063D20] space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#7D8B82]">Record Generation Count:</span>
                    <span className="text-[#00FF66] font-bold">{itemCount} items</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    value={itemCount}
                    onChange={(e) => setItemCount(Number(e.target.value))}
                    className="w-full accent-[#00FF66] cursor-pointer"
                  />
                </div>
              )}
            </div>
          ) : (
            /* Custom Schema Builder */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#C5D0C9] font-semibold">Schema Fields ({customFields.length})</span>
                <button
                  type="button"
                  onClick={handleAddField}
                  className="px-2 py-0.5 bg-[#050805] text-[#00FF66] border border-[#063D20] hover:border-[#00FF66] rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Field</span>
                </button>
              </div>

              {/* Fields List */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {customFields.map((field, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 bg-[#050805] p-1.5 rounded border border-[#063D20]">
                    <input
                      type="text"
                      value={field.name}
                      placeholder="Field Name"
                      onChange={(e) => handleUpdateField(idx, 'name', e.target.value)}
                      className="w-28 bg-[#081009] border border-[#063D20] rounded px-2 py-1 text-xs text-[#F5F5F5] focus:outline-none focus:border-[#00FF66]"
                    />
                    <select
                      value={field.type}
                      onChange={(e) => handleUpdateField(idx, 'type', e.target.value as any)}
                      className="flex-1 bg-[#081009] border border-[#063D20] rounded px-2 py-1 text-xs text-[#00FF66] font-bold focus:outline-none focus:border-[#00FF66] cursor-pointer"
                    >
                      <option value="uuid">UUID v4</option>
                      <option value="name">Full Name</option>
                      <option value="email">Email Address</option>
                      <option value="number">Integer</option>
                      <option value="price">Price / Decimal</option>
                      <option value="boolean">Boolean</option>
                      <option value="date">ISO Timestamp</option>
                      <option value="status">Status Badge</option>
                      <option value="sentence">Text / Description</option>
                      <option value="url">Asset URL</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveField(idx)}
                      disabled={customFields.length <= 1}
                      className="text-[#7D8B82] hover:text-[#FF4D4D] p-1 disabled:opacity-30 cursor-pointer"
                      title="Remove Field"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Output Array Toggle */}
              <div className="bg-[#050805] p-2 rounded border border-[#063D20] flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-[#C5D0C9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customAsArray}
                    onChange={(e) => setCustomAsArray(e.target.checked)}
                    className="accent-[#00FF66] cursor-pointer"
                  />
                  <span>Wrap in Array</span>
                </label>
                {customAsArray && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#7D8B82] text-[11px]">Count:</span>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={customCount}
                      onChange={(e) => setCustomCount(Math.max(1, Math.min(20, Number(e.target.value))))}
                      className="w-12 bg-[#081009] border border-[#063D20] rounded px-1.5 py-0.5 text-center text-xs text-[#00FF66] font-bold focus:outline-none focus:border-[#00FF66]"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Response Simulation Options (Status Code & Latency) */}
          <div className="pt-2 border-t border-[#063D20] space-y-3">
            {/* Status Code Selector */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="text-[#7D8B82]">Simulated Status Code:</span>
                <span
                  className={`text-[11px] font-bold px-1.5 py-0.2 rounded ${
                    statusCode < 300
                      ? 'text-[#00FF66] bg-[#00FF66]/10'
                      : statusCode < 500
                      ? 'text-[#FFC857] bg-[#FFC857]/10'
                      : 'text-[#FF4D4D] bg-[#FF4D4D]/10'
                  }`}
                >
                  {statusCode}
                </span>
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                {commonStatusCodes.map((sc) => (
                  <button
                    key={sc.code}
                    type="button"
                    onClick={() => setStatusCode(sc.code)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                      statusCode === sc.code
                        ? 'bg-[#00FF66] text-[#050805]'
                        : 'bg-[#050805] text-[#7D8B82] hover:text-[#F5F5F5] border border-[#063D20]'
                    }`}
                  >
                    {sc.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Latency */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="text-[#7D8B82] flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#00FF66]" />
                  <span>Artificial Latency Delay:</span>
                </span>
                <span className="text-[#00FF66] font-bold text-[11px] tabular-nums">
                  {simulatedLatency}ms
                </span>
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                {latencyPresets.map((lp) => (
                  <button
                    key={lp.value}
                    type="button"
                    onClick={() => setSimulatedLatency(lp.value)}
                    className={`px-2 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                      simulatedLatency === lp.value
                        ? 'bg-[#A855F7] text-[#050805] font-bold'
                        : 'bg-[#050805] text-[#7D8B82] hover:text-[#C084FC] border border-[#063D20]'
                    }`}
                  >
                    {lp.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Mock Data Preview & Action Bar (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-3 bg-[#050805] p-3 rounded-lg border border-[#063D20]">
          {/* Header of preview box */}
          <div className="flex items-center justify-between pb-2 border-b border-[#063D20]">
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-[#00FF66]" />
              <span className="text-xs font-semibold text-[#F5F5F5]">
                MOCK PAYLOAD PREVIEW
              </span>
              <span className="text-[10px] text-[#7D8B82]">
                ({(new Blob([formattedJson]).size / 1024).toFixed(2)} KB)
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleReroll}
                className="px-2 py-1 bg-[#081009] hover:bg-[#0E1C0F] text-[#7D8B82] hover:text-[#00FF66] border border-[#063D20] hover:border-[#00FF66]/30 rounded text-[11px] transition-colors cursor-pointer flex items-center gap-1"
                title="Regenerate random values"
              >
                <RotateCw className="w-3 h-3" />
                <span className="hidden sm:inline">Re-roll</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="px-2 py-1 bg-[#081009] hover:bg-[#0E1C0F] text-[#7D8B82] hover:text-[#00FF66] border border-[#063D20] hover:border-[#00FF66]/30 rounded text-[11px] transition-colors cursor-pointer flex items-center gap-1"
                title="Copy JSON"
              >
                {copied ? <Check className="w-3 h-3 text-[#00FF66]" /> : <Copy className="w-3 h-3" />}
                <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* JSON View container */}
          <div className="relative flex-1 bg-[#081009] border border-[#063D20]/80 rounded p-2.5 max-h-72 overflow-y-auto font-mono text-[11px] text-[#A8E6CF] leading-relaxed select-all">
            <pre className="whitespace-pre">{formattedJson}</pre>
          </div>

          {/* Action Trigger Buttons */}
          <div className="pt-2 border-t border-[#063D20] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            {/* Inject into Body Button */}
            {onInjectBody && (
              <button
                type="button"
                onClick={handleInject}
                className="px-3 py-2 bg-[#081009] hover:bg-[#0E1F11] text-[#C5D0C9] hover:text-[#00FF66] border border-[#063D20] hover:border-[#00FF66]/40 rounded text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                title="Inject current mock data into request body"
              >
                {injected ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#00FF66]" />
                    <span className="text-[#00FF66]">Injected into Body!</span>
                  </>
                ) : (
                  <>
                    <FileCode className="w-3.5 h-3.5" />
                    <span>Inject into Request Body</span>
                  </>
                )}
              </button>
            )}

            {/* Simulate as Response Button */}
            <button
              type="button"
              onClick={handleSimulate}
              disabled={simulating}
              className="flex-1 sm:flex-initial px-5 py-2 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-bold text-xs rounded transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_14px_rgba(0,255,102,0.25)] disabled:opacity-50"
            >
              {simulating ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-[#050805] border-t-transparent rounded-full animate-spin" />
                  <span>SIMULATING ({simulatedLatency}ms)...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-[#050805]" />
                  <span>SIMULATE & INSPECT RESPONSE</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
