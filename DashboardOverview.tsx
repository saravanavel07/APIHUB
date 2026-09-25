/**
 * API HUB — Dashboard Overview
 * Sections 4, 14, 17, 26: Developer Command Center Master View
 * Features real-time color-coded health indicators (green/yellow/red pulse) across all configured API modules
 */

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Server,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  CloudSun,
  Sparkles,
  Github,
  Database,
  ArrowRightLeft,
  Newspaper,
  Quote,
  ArrowRight,
  RefreshCw,
  Radio,
  Zap,
} from 'lucide-react';
import { api } from '../services/api';
import { MonitoringPayload, ServiceStatus, TerminalLog } from '../types';
import { LatencyGraph } from './LatencyGraph';
import { TerminalPanel } from './TerminalPanel';

interface DashboardOverviewProps {
  onSelectApi: (apiId: string) => void;
  searchQuery: string;
  logs: TerminalLog[];
  onClearLogs: () => void;
}

/**
 * Color-Coded Animated Pulse Beacon
 * - Green (#00FF66): Online / Healthy (200 OK)
 * - Yellow (#FFC857): Degraded / Rate-limited (429 / High Latency)
 * - Red (#FF4D4D): Offline / Unreachable (5xx / Timeout)
 */
export const StatusPulse: React.FC<{
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  size?: 'sm' | 'md' | 'lg';
  showPing?: boolean;
}> = ({ status, size = 'md', showPing = true }) => {
  const sizeClasses = size === 'sm' ? 'w-2 h-2' : size === 'lg' ? 'w-3 h-3' : 'w-2.5 h-2.5';

  if (status === 'ONLINE') {
    return (
      <span className={`relative flex ${sizeClasses} shrink-0 items-center justify-center`}>
        {showPing && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00FF66] opacity-75 duration-1000" />
        )}
        <span
          className={`relative inline-flex rounded-full ${sizeClasses} bg-[#00FF66] shadow-[0_0_8px_#00FF66]`}
        />
      </span>
    );
  }

  if (status === 'DEGRADED') {
    return (
      <span className={`relative flex ${sizeClasses} shrink-0 items-center justify-center`}>
        {showPing && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFC857] opacity-80 duration-700" />
        )}
        <span
          className={`relative inline-flex rounded-full ${sizeClasses} bg-[#FFC857] shadow-[0_0_8px_#FFC857]`}
        />
      </span>
    );
  }

  return (
    <span className={`relative flex ${sizeClasses} shrink-0 items-center justify-center`}>
      {showPing && (
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF4D4D] opacity-80 duration-500" />
      )}
      <span
        className={`relative inline-flex rounded-full ${sizeClasses} bg-[#FF4D4D] shadow-[0_0_8px_#FF4D4D]`}
      />
    </span>
  );
};

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  onSelectApi,
  searchQuery,
  logs,
  onClearLogs,
}) => {
  const [monitoring, setMonitoring] = useState<MonitoringPayload | null>(null);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [lastProbedTime, setLastProbedTime] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const [mon, met] = await Promise.all([api.getMonitoring(), api.getMetrics()]);
      setMonitoring(mon);
      setMetrics(met);
      setLastProbedTime(new Date().toLocaleTimeString());
    } catch {
      // handled in logger
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const timer = setInterval(fetchStatus, 20000); // 20s real-time poll
    return () => clearInterval(timer);
  }, []);

  const apiCards = [
    {
      id: 'weather',
      title: 'Weather API',
      provider: 'Open-Meteo REST',
      desc: 'High-res global forecasts, temperatures, surface pressures & coordinates.',
      icon: CloudSun,
      category: 'Meteorological',
      badge: 'GET /api/weather',
    },
    {
      id: 'nasa',
      title: 'NASA APOD',
      provider: 'NASA Planetary Data',
      desc: 'Official Astronomy Picture of the Day with deep-space imagery and scientific notes.',
      icon: Sparkles,
      category: 'Astrophysics',
      badge: 'GET /api/nasa',
    },
    {
      id: 'github',
      title: 'GitHub Public v3',
      provider: 'GitHub REST API',
      desc: 'Developer profile inspection, repository stars, forks, and language telemetry.',
      icon: Github,
      category: 'Version Control',
      badge: 'GET /api/github/:user',
    },
    {
      id: 'posts',
      title: 'JSONPlaceholder',
      provider: 'Mock REST Platform',
      desc: 'Standard REST benchmarking, CRUD validation, and test payload response timing.',
      icon: Database,
      category: 'Prototyping',
      badge: 'GET /api/posts',
    },
    {
      id: 'currency',
      title: 'Exchange Rate',
      provider: 'Open Exchange Rates',
      desc: 'Spot foreign exchange benchmark calculations, currency conversions, and spreads.',
      icon: ArrowRightLeft,
      category: 'Financial',
      badge: 'GET /api/currency',
    },
    {
      id: 'news',
      title: 'Developer News',
      provider: 'DEV Community Wire',
      desc: 'Real-time engineering headlines, architectural writeups, and tech releases.',
      icon: Newspaper,
      category: 'Publishing',
      badge: 'GET /api/news',
    },
    {
      id: 'quote',
      title: 'Quote Engine',
      provider: 'Quotation Service',
      desc: 'Philosophical and engineering wisdom dispatches with millisecond telemetry.',
      icon: Quote,
      category: 'Inspiration',
      badge: 'GET /api/quote',
    },
  ];

  /**
   * Helper to retrieve real-time service health from monitoring probe results
   */
  const getServiceHealth = (apiId: string) => {
    if (!monitoring || !monitoring.services) {
      return {
        status: 'ONLINE' as const,
        statusCode: 200,
        latencyMs: 0,
        isProbing: loading,
      };
    }

    const found = monitoring.services.find(
      (s: ServiceStatus) => s.id === apiId || (apiId === 'posts' && s.id === 'jsonplaceholder')
    );

    if (!found) {
      return {
        status: 'ONLINE' as const,
        statusCode: 200,
        latencyMs: 0,
        isProbing: loading,
      };
    }

    return {
      status: found.status as 'ONLINE' | 'DEGRADED' | 'OFFLINE',
      statusCode: found.statusCode,
      latencyMs: found.latencyMs,
      error: found.error,
      lastChecked: found.lastChecked,
      isProbing: loading,
    };
  };

  // Filter based on search query
  const filteredCards = apiCards.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Compute live system health tallies
  const totalConfigured = apiCards.length;
  const onlineCount = apiCards.filter((c) => getServiceHealth(c.id).status === 'ONLINE').length;
  const degradedCount = apiCards.filter((c) => getServiceHealth(c.id).status === 'DEGRADED').length;
  const offlineCount = apiCards.filter((c) => getServiceHealth(c.id).status === 'OFFLINE').length;
  const systemStatus: 'ONLINE' | 'DEGRADED' | 'OFFLINE' =
    offlineCount > 0 ? 'OFFLINE' : degradedCount > 0 ? 'DEGRADED' : 'ONLINE';

  return (
    <div className="space-y-5">
      {/* Top Banner & Telemetry Row */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <StatusPulse status={systemStatus} size="md" />
            <h1 className="text-lg font-bold font-mono text-[#F5F5F5]">
              API HUB GATEWAY CONSOLE
            </h1>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1 font-sans">
            Centralized developer integration, millisecond latency tracking, and REST endpoint diagnostics.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          {lastProbedTime && (
            <span className="text-[11px] text-[#7D8B82] hidden sm:inline">
              Last probed: <span className="text-[#F5F5F5]">{lastProbedTime}</span>
            </span>
          )}
          <button
            onClick={fetchStatus}
            disabled={loading}
            className="px-3 py-1.5 bg-[#050805] hover:bg-[#0E1B10] text-[#7D8B82] hover:text-[#00FF66] border border-[#063D20] hover:border-[#00FF66]/50 rounded flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin text-[#00FF66]' : ''}`} />
            <span>{loading ? 'Probing...' : 'Poll Health'}</span>
          </button>
        </div>
      </div>

      {/* 4 Key Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
          <div className="text-[#7D8B82] flex items-center justify-between">
            <span>TOTAL TRANSACTIONS</span>
            <Server className="w-4 h-4 text-[#00FF66]" />
          </div>
          <div className="text-2xl font-bold text-[#F5F5F5] mt-2 tabular-nums">
            {metrics?.requestStats?.total || 0}
          </div>
          <div className="text-[11px] text-[#00FF66] mt-1">
            {metrics?.requestStats?.success || 0} succeeded
          </div>
        </div>

        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
          <div className="text-[#7D8B82] flex items-center justify-between">
            <span>AVERAGE LATENCY</span>
            <Clock className="w-4 h-4 text-[#00FF66]" />
          </div>
          <div className="text-2xl font-bold text-[#00FF66] mt-2 tabular-nums">
            {metrics?.averageLatencyMs || 0}ms
          </div>
          <div className="text-[11px] text-[#7D8B82] mt-1">
            Real upstream roundtrip
          </div>
        </div>

        {/* Dynamic Active Gateways Card */}
        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
          <div className="text-[#7D8B82] flex items-center justify-between">
            <span>ACTIVE GATEWAYS</span>
            <CheckCircle2
              className={`w-4 h-4 ${
                offlineCount > 0
                  ? 'text-[#FF4D4D]'
                  : degradedCount > 0
                  ? 'text-[#FFC857]'
                  : 'text-[#00FF66]'
              }`}
            />
          </div>
          <div className="text-2xl font-bold text-[#F5F5F5] mt-2 tabular-nums flex items-center gap-2">
            <span>
              {onlineCount} / {totalConfigured}
            </span>
            <StatusPulse status={systemStatus} size="sm" />
          </div>
          <div
            className={`text-[11px] mt-1 ${
              offlineCount > 0
                ? 'text-[#FF4D4D]'
                : degradedCount > 0
                ? 'text-[#FFC857]'
                : 'text-[#00FF66]'
            }`}
          >
            {offlineCount > 0
              ? `${offlineCount} service(s) offline`
              : degradedCount > 0
              ? `${degradedCount} service(s) degraded`
              : 'All 7 endpoints operational'}
          </div>
        </div>

        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
          <div className="text-[#7D8B82] flex items-center justify-between">
            <span>SECURITY LEVEL</span>
            <Activity className="w-4 h-4 text-[#00FF66]" />
          </div>
          <div className="text-2xl font-bold text-[#F5F5F5] mt-2">
            SSRF-SHIELD
          </div>
          <div className="text-[11px] text-[#7D8B82] mt-1">
            Credentials masked & protected
          </div>
        </div>
      </div>

      {/* Dedicated Real-Time Health Indicator Matrix */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 space-y-3 font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#063D20]/70">
          <div className="flex items-center gap-2.5">
            <Radio className="w-4 h-4 text-[#00FF66] animate-pulse" />
            <span className="font-bold text-xs text-[#F5F5F5] uppercase tracking-wider">
              Real-Time Module Health Watchdog
            </span>
            <span className="text-[10px] text-[#7D8B82] hidden md:inline">
              (Continuous Synthetic Probes)
            </span>
          </div>

          {/* Color-Coded Status Legend */}
          <div className="flex items-center gap-4 text-[10px] text-[#7D8B82] bg-[#050805] px-2.5 py-1 rounded border border-[#063D20]">
            <div className="flex items-center gap-1.5">
              <StatusPulse status="ONLINE" size="sm" />
              <span className="text-[#00FF66] font-medium">Online</span>
            </div>
            <div className="flex items-center gap-1.5">
              <StatusPulse status="DEGRADED" size="sm" />
              <span className="text-[#FFC857] font-medium">Degraded (429)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <StatusPulse status="OFFLINE" size="sm" />
              <span className="text-[#FF4D4D] font-medium">Offline (5xx)</span>
            </div>
          </div>
        </div>

        {/* 7 Module Live Status Board */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
          {apiCards.map((card) => {
            const health = getServiceHealth(card.id);
            const isOnline = health.status === 'ONLINE';
            const isDegraded = health.status === 'DEGRADED';
            const isOffline = health.status === 'OFFLINE';

            return (
              <button
                key={card.id}
                onClick={() => onSelectApi(card.id)}
                className={`p-2.5 rounded border transition-all text-left flex flex-col justify-between cursor-pointer group ${
                  isOnline
                    ? 'bg-[#050805] border-[#063D20] hover:border-[#00FF66]/50 hover:bg-[#09150B]'
                    : isDegraded
                    ? 'bg-[#120F05] border-[#FFC857]/40 hover:border-[#FFC857] hover:bg-[#1C1708]'
                    : 'bg-[#140707] border-[#FF4D4D]/40 hover:border-[#FF4D4D] hover:bg-[#200A0A]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[11px] font-bold text-[#F5F5F5] group-hover:text-[#00FF66] truncate transition-colors">
                      {card.title.replace(' API', '')}
                    </span>
                    <StatusPulse status={health.status} size="sm" />
                  </div>

                  <div className="text-[9px] text-[#7D8B82] truncate font-sans mb-1.5">
                    {card.provider.split(' ')[0]}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-[#063D20]/40">
                  <span
                    className={`font-semibold tracking-wider ${
                      isOnline
                        ? 'text-[#00FF66]'
                        : isDegraded
                        ? 'text-[#FFC857]'
                        : 'text-[#FF4D4D]'
                    }`}
                  >
                    {health.status}
                  </span>
                  <span className="text-[#A4B3A8] tabular-nums font-mono">
                    {health.latencyMs > 0 ? `${health.latencyMs}ms` : '—'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Latency History Chart */}
      <LatencyGraph
        history={metrics?.history || []}
        averageLatencyMs={metrics?.averageLatencyMs || 0}
      />

      {/* Integrated APIs Catalog Grid */}
      <div>
        <div className="flex items-center justify-between mb-3 font-mono text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#F5F5F5] uppercase tracking-wider">
              Integrated APIs Catalog
            </span>
            <span className="text-[#7D8B82]">({filteredCards.length})</span>
          </div>
          <span className="text-[#7D8B82] text-[11px]">Click card to test endpoint</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredCards.map((card) => {
            const Icon = card.icon;
            const health = getServiceHealth(card.id);
            const isOnline = health.status === 'ONLINE';
            const isDegraded = health.status === 'DEGRADED';
            const isOffline = health.status === 'OFFLINE';

            return (
              <div
                key={card.id}
                onClick={() => onSelectApi(card.id)}
                className={`bg-[#0B110C] rounded-lg p-4 transition-all flex flex-col justify-between cursor-pointer group shadow-sm ${
                  isOnline
                    ? 'border border-[#063D20] hover:border-[#00FF66]/50 hover:bg-[#0E160F] hover:shadow-[0_0_12px_rgba(0,255,102,0.08)]'
                    : isDegraded
                    ? 'border border-[#FFC857]/40 hover:border-[#FFC857] hover:bg-[#141208] hover:shadow-[0_0_12px_rgba(255,200,87,0.1)]'
                    : 'border border-[#FF4D4D]/40 hover:border-[#FF4D4D] hover:bg-[#170909] hover:shadow-[0_0_12px_rgba(255,77,77,0.1)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded bg-[#050805] border border-[#063D20] group-hover:border-[#00FF66]/40 transition-colors">
                        <Icon className="w-4 h-4 text-[#00FF66]" />
                      </div>
                      <span className="font-bold text-[#F5F5F5] font-mono group-hover:text-[#00FF66] transition-colors">
                        {card.title}
                      </span>
                    </div>

                    {/* Real-Time Health Indicator Badge with Color-Coded Pulse */}
                    <div
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono border ${
                        isOnline
                          ? 'bg-[#00FF66]/10 text-[#00FF66] border-[#00FF66]/30'
                          : isDegraded
                          ? 'bg-[#FFC857]/10 text-[#FFC857] border-[#FFC857]/30'
                          : 'bg-[#FF4D4D]/10 text-[#FF4D4D] border-[#FF4D4D]/30'
                      }`}
                    >
                      <StatusPulse status={health.status} size="sm" />
                      <span className="font-semibold">{health.status}</span>
                      {health.latencyMs > 0 && (
                        <span className="text-[9px] opacity-75 border-l border-current/30 pl-1 ml-0.5 tabular-nums">
                          {health.latencyMs}ms
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-[#A8B6AD] font-sans mt-2 line-clamp-2 leading-relaxed">
                    {card.desc}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-[#7D8B82] pt-2 border-t border-[#063D20]/40">
                    <span>Provider: <span className="text-[#C5D0C9]">{card.provider}</span></span>
                    {health.statusCode > 0 && (
                      <span className="tabular-nums">HTTP {health.statusCode}</span>
                    )}
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-[#063D20]/60 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#7D8B82]">{card.badge}</span>
                  <span className="text-[#00FF66] group-hover:translate-x-1 transition-transform flex items-center gap-1 font-semibold">
                    <span>Inspect</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Terminal Live Activity Panel */}
      <TerminalPanel logs={logs} onClear={onClearLogs} />
    </div>
  );
};
