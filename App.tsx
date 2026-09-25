/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DotGridBackground } from './components/DotGridBackground';
import { BootScreen } from './components/BootScreen';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardOverview } from './components/DashboardOverview';
import { WeatherModule } from './components/modules/WeatherModule';
import { NasaModule } from './components/modules/NasaModule';
import { GithubModule } from './components/modules/GithubModule';
import { JsonPlaceholderModule } from './components/modules/JsonPlaceholderModule';
import { CurrencyModule } from './components/modules/CurrencyModule';
import { NewsModule } from './components/modules/NewsModule';
import { QuoteModule } from './components/modules/QuoteModule';
import { ApiTesterModule } from './components/modules/ApiTesterModule';
import { MonitoringModule } from './components/modules/MonitoringModule';
import { SettingsModule } from './components/modules/SettingsModule';
import { DocsModule } from './components/modules/DocsModule';
import { TerminalPanel } from './components/TerminalPanel';
import { CommandPalette } from './components/CommandPalette';
import { TerminalLog } from './types';
import { subscribeToTerminal, emitTerminalLog, api } from './services/api';
import { exportTerminalLogs } from './utils/exportLogs';
import { ChevronRight, ArrowLeft } from 'lucide-react';

export default function App() {
  const [bootCompleted, setBootCompleted] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedApi, setSelectedApi] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [logs, setLogs] = useState<TerminalLog[]>([
    {
      id: 'init-1',
      timestamp: new Date().toTimeString().split(' ')[0],
      type: 'info',
      message: 'API HUB developer console initialized.',
    },
    {
      id: 'init-2',
      timestamp: new Date().toTimeString().split(' ')[0],
      type: 'success',
      message: 'Connected to local gateway on port 3000.',
    },
  ]);
  const [systemStatus, setSystemStatus] = useState<'ONLINE' | 'DEGRADED' | 'OFFLINE'>('ONLINE');
  const [averageLatencyMs, setAverageLatencyMs] = useState(128);
  const [totalRequests, setTotalRequests] = useState(12);

  // Subscribe to real API terminal events
  useEffect(() => {
    const unsubscribe = subscribeToTerminal((newLog) => {
      setLogs((prev) => [...prev.slice(-150), newLog]);
      setTotalRequests((prev) => prev + 1);
    });
    return unsubscribe;
  }, []);

  // Poll system health metrics periodically
  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        const metrics = await api.getMetrics();
        if (metrics.averageLatencyMs) {
          setAverageLatencyMs(metrics.averageLatencyMs);
        }
        if (metrics.requestStats && metrics.requestStats.total) {
          setTotalRequests((prev) => Math.max(prev, metrics.requestStats.total));
        }
        setSystemStatus('ONLINE');
      } catch {
        setSystemStatus('DEGRADED');
      }
    };

    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 25000);
    return () => clearInterval(interval);
  }, []);

  // Global keyboard shortcut: Cmd+K (Mac) or Ctrl+K (Windows/Linux)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleClearLogs = () => {
    setLogs([]);
    emitTerminalLog('info', 'Terminal activity buffer cleared.');
  };

  const getApiModuleName = (id: string | null) => {
    switch (id) {
      case 'weather':
        return 'Weather API (Open-Meteo)';
      case 'nasa':
        return 'NASA APOD (Planetary)';
      case 'github':
        return 'GitHub Public REST v3';
      case 'posts':
        return 'JSONPlaceholder (GET /posts)';
      case 'currency':
        return 'Exchange Rate & Forex';
      case 'news':
        return 'Developer News Wire';
      case 'quote':
        return 'Quote of the Moment';
      default:
        return 'API Module';
    }
  };

  return (
    <div className="min-h-screen bg-[#050805] text-[#F5F5F5] font-sans relative selection:bg-[#00FF66] selection:text-[#050805]">
      {/* Interactive Dot-Grid Canvas Background */}
      <DotGridBackground />

      {/* Boot screen on cold start */}
      {!bootCompleted && <BootScreen onComplete={() => setBootCompleted(true)} />}

      {/* Main Application Shell */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Fixed Top Bar */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedApi(null);
          }}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          systemStatus={systemStatus}
          averageLatencyMs={averageLatencyMs}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        />

        {/* Global Command Palette (Cmd+K / Ctrl+K) */}
        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          onSelectSection={(sec) => {
            setActiveTab(sec);
            setSelectedApi(null);
          }}
          onSelectApi={(apiId) => {
            setSelectedApi(apiId);
            setActiveTab('overview');
          }}
          onClearLogs={handleClearLogs}
          onDownloadLogs={(format) => exportTerminalLogs(logs, format)}
        />

        {/* Console Workspace with Sidebar */}
        <div className="flex-1 flex w-full max-w-[1600px] mx-auto">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            selectedApi={selectedApi}
            setSelectedApi={setSelectedApi}
            totalRequests={totalRequests}
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          />

          {/* Dynamic Content Canvas */}
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">
            {/* Breadcrumb strip when inside an API module */}
            {selectedApi && (
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#063D20] font-mono text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedApi(null)}
                    className="text-[#7D8B82] hover:text-[#00FF66] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Dashboard</span>
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-[#063D20]" />
                  <span className="text-[#00FF66] font-semibold">{getApiModuleName(selectedApi)}</span>
                </div>

                <button
                  onClick={() => setSelectedApi(null)}
                  className="px-2.5 py-1 bg-[#0B110C] border border-[#063D20] text-[#7D8B82] hover:text-[#F5F5F5] rounded text-[11px] transition-colors cursor-pointer"
                >
                  Return to Overview
                </button>
              </div>
            )}

            {/* View Switching */}
            {selectedApi === 'weather' && <WeatherModule />}
            {selectedApi === 'nasa' && <NasaModule />}
            {selectedApi === 'github' && <GithubModule />}
            {selectedApi === 'posts' && <JsonPlaceholderModule />}
            {selectedApi === 'currency' && <CurrencyModule />}
            {selectedApi === 'news' && <NewsModule />}
            {selectedApi === 'quote' && <QuoteModule />}

            {!selectedApi && activeTab === 'overview' && (
              <DashboardOverview
                onSelectApi={(id) => setSelectedApi(id)}
                searchQuery={searchQuery}
                logs={logs}
                onClearLogs={handleClearLogs}
              />
            )}

            {!selectedApi && activeTab === 'tester' && <ApiTesterModule />}
            {!selectedApi && activeTab === 'monitoring' && <MonitoringModule />}
            {!selectedApi && activeTab === 'terminal' && (
              <div className="space-y-4">
                <TerminalPanel logs={logs} onClear={handleClearLogs} />
              </div>
            )}
            {!selectedApi && activeTab === 'docs' && <DocsModule />}
            {!selectedApi && activeTab === 'settings' && <SettingsModule />}
          </main>
        </div>
      </div>
    </div>
  );
}
