/**
 * API HUB — Monitoring Module
 * Section 14 & 26: Live API Monitoring & Health Diagnostics
 * Complete sortable and filterable table columns with real-time probe actions
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  Play,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Server,
  RefreshCw,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Download,
  Filter,
} from 'lucide-react';
import { api } from '../../services/api';
import { MonitoringPayload, ServiceStatus } from '../../types';
import { LatencyGraph } from '../LatencyGraph';

type SortColumn = 'name' | 'endpoint' | 'status' | 'latencyMs' | 'lastChecked';
type SortDirection = 'asc' | 'desc';

export const MonitoringModule: React.FC = () => {
  const [data, setData] = useState<MonitoringPayload | null>(null);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Column controls: sorting, filtering, searching
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ONLINE' | 'DEGRADED' | 'OFFLINE'>('ALL');
  const [sortColumn, setSortColumn] = useState<SortColumn>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [probingServiceId, setProbingServiceId] = useState<string | null>(null);

  const runDiagnostics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [monRes, metRes] = await Promise.all([
        api.getMonitoring(),
        api.getMetrics(),
      ]);
      setData(monRes);
      setMetrics(metRes);
    } catch (err: any) {
      setError(err.message || 'Diagnostics execution failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runDiagnostics();
    const interval = setInterval(runDiagnostics, 30000); // 30s poll
    return () => clearInterval(interval);
  }, []);

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Interactive probe single service action in column
  const probeSingleService = async (serviceId: string, endpoint: string) => {
    setProbingServiceId(serviceId);
    try {
      const start = Date.now();
      const testRes = await api.sendTesterRequest({
        method: 'GET',
        url: window.location.origin + (endpoint.includes(':') ? endpoint.replace(':user', 'torvalds') : endpoint),
      });
      const latency = Date.now() - start;

      setData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          services: prev.services.map(svc => {
            if (svc.id === serviceId) {
              return {
                ...svc,
                latencyMs: testRes.latencyMs || latency,
                status: testRes.status >= 200 && testRes.status < 400 ? 'ONLINE' : 'DEGRADED',
                statusCode: testRes.status,
                lastChecked: new Date().toISOString(),
              };
            }
            return svc;
          }),
        };
      });
    } catch {
      // ignore
    } finally {
      setProbingServiceId(null);
    }
  };

  const filteredAndSortedServices = useMemo(() => {
    if (!data?.services) return [];

    let list = data.services.filter(svc => {
      const matchesSearch =
        svc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        svc.endpoint.toLowerCase().includes(searchQuery.toLowerCase()) ||
        svc.id.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'ALL' || svc.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    list.sort((a, b) => {
      let aVal = a[sortColumn];
      let bVal = b[sortColumn];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = (bVal as string).toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [data, searchQuery, statusFilter, sortColumn, sortDirection]);

  const totalServices = data?.services.length || 7;
  const onlineCount = data?.services.filter((s) => s.status === 'ONLINE').length || 0;
  const healthPercent = totalServices > 0 ? Math.round((onlineCount / totalServices) * 100) : 100;

  const exportTableData = () => {
    const jsonStr = JSON.stringify(filteredAndSortedServices, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `api-hub-monitoring-matrix-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderSortIndicator = (column: SortColumn) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="w-3 h-3 text-[#7D8B82] opacity-40 group-hover:opacity-100" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-[#00FF66]" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#00FF66]" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">LIVE API MONITOR & HEALTH WATCHDOG</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              {data?.overallStatus || 'ALL SYSTEMS OPERATIONAL'}
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1">
            Real-time ping probes, column-sorting diagnostics, and individual service health evaluation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportTableData}
            title="Export column matrix to JSON"
            className="px-3 py-2 bg-[#081009] hover:bg-[#0E1710] border border-[#063D20] text-[#7D8B82] hover:text-[#F5F5F5] font-mono text-xs rounded transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            onClick={runDiagnostics}
            disabled={loading}
            className="px-4 py-2 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-mono font-bold text-xs rounded transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'PROBING...' : 'RUN DIAGNOSTICS'}</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
          <div className="text-[#7D8B82] flex items-center justify-between">
            <span>SERVICE HEALTH</span>
            <CheckCircle2 className="w-4 h-4 text-[#00FF66]" />
          </div>
          <div className="text-2xl font-bold text-[#F5F5F5] mt-2 tabular-nums">
            {healthPercent}%
          </div>
          <div className="text-[11px] text-[#7D8B82] mt-1">
            {onlineCount} of {totalServices} upstream healthy
          </div>
        </div>

        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
          <div className="text-[#7D8B82] flex items-center justify-between">
            <span>AVG ROUNDTRIP</span>
            <Clock className="w-4 h-4 text-[#00FF66]" />
          </div>
          <div className="text-2xl font-bold text-[#00FF66] mt-2 tabular-nums">
            {metrics?.averageLatencyMs || 0}ms
          </div>
          <div className="text-[11px] text-[#7D8B82] mt-1">
            Measured across real requests
          </div>
        </div>

        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
          <div className="text-[#7D8B82] flex items-center justify-between">
            <span>TOTAL TRANSACTIONS</span>
            <Server className="w-4 h-4 text-[#00FF66]" />
          </div>
          <div className="text-2xl font-bold text-[#F5F5F5] mt-2 tabular-nums">
            {metrics?.requestStats?.total || 0}
          </div>
          <div className="text-[11px] text-[#00FF66] mt-1">
            {metrics?.requestStats?.success || 0} successful
          </div>
        </div>

        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
          <div className="text-[#7D8B82] flex items-center justify-between">
            <span>GATEWAY UPTIME</span>
            <Activity className="w-4 h-4 text-[#00FF66]" />
          </div>
          <div className="text-2xl font-bold text-[#F5F5F5] mt-2 tabular-nums">
            {metrics?.uptimeSeconds ? `${Math.floor(metrics.uptimeSeconds / 60)}m ${metrics.uptimeSeconds % 60}s` : 'Active'}
          </div>
          <div className="text-[11px] text-[#7D8B82] mt-1">Process runtime</div>
        </div>
      </div>

      {/* Latency History Graph */}
      <LatencyGraph
        history={metrics?.history || []}
        averageLatencyMs={metrics?.averageLatencyMs || 0}
      />

      {/* Service Status Table with Working Sortable Columns & Filter Tools */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg overflow-hidden font-mono">
        {/* Table Toolbar */}
        <div className="bg-[#081009] px-4 py-3 border-b border-[#063D20] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#F5F5F5] tracking-wider uppercase">
              Upstream Service Matrix
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#063D20] text-[#00FF66]">
              {filteredAndSortedServices.length} Services
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#7D8B82] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter services or endpoints..."
                className="bg-[#050805] border border-[#063D20] rounded pl-8 pr-3 py-1 text-xs text-[#F5F5F5] focus:outline-none focus:border-[#00FF66] w-48 sm:w-60"
              />
            </div>

            {/* Status Filter Buttons */}
            <div className="flex items-center bg-[#050805] border border-[#063D20] rounded p-0.5 text-[10px]">
              {(['ALL', 'ONLINE', 'DEGRADED', 'OFFLINE'] as const).map(status => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#00FF66] text-[#050805] font-bold'
                      : 'text-[#7D8B82] hover:text-[#F5F5F5]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* The Working Sortable Columns Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#063D20] text-[#7D8B82] bg-[#050805] select-none">
                {/* Column: SERVICE */}
                <th
                  onClick={() => handleSort('name')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-[#F5F5F5] group"
                >
                  <div className="flex items-center gap-1.5">
                    <span>SERVICE</span>
                    {renderSortIndicator('name')}
                  </div>
                </th>

                {/* Column: TARGET ENDPOINT */}
                <th
                  onClick={() => handleSort('endpoint')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-[#F5F5F5] group"
                >
                  <div className="flex items-center gap-1.5">
                    <span>TARGET ENDPOINT</span>
                    {renderSortIndicator('endpoint')}
                  </div>
                </th>

                {/* Column: STATUS */}
                <th
                  onClick={() => handleSort('status')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-[#F5F5F5] group"
                >
                  <div className="flex items-center gap-1.5">
                    <span>STATUS</span>
                    {renderSortIndicator('status')}
                  </div>
                </th>

                {/* Column: LATENCY */}
                <th
                  onClick={() => handleSort('latencyMs')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-[#F5F5F5] group"
                >
                  <div className="flex items-center gap-1.5">
                    <span>LATENCY</span>
                    {renderSortIndicator('latencyMs')}
                  </div>
                </th>

                {/* Column: LAST PROBE */}
                <th
                  onClick={() => handleSort('lastChecked')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-[#F5F5F5] group"
                >
                  <div className="flex items-center gap-1.5">
                    <span>LAST PROBE</span>
                    {renderSortIndicator('lastChecked')}
                  </div>
                </th>

                {/* Column: ACTIONS */}
                <th className="px-4 py-3 font-semibold text-right">
                  ACTIONS
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#063D20]/50">
              {filteredAndSortedServices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#7D8B82]">
                    No services match the filter query "{searchQuery}"
                  </td>
                </tr>
              ) : (
                filteredAndSortedServices.map((svc) => {
                  const isOnline = svc.status === 'ONLINE';
                  const isDegraded = svc.status === 'DEGRADED';
                  const isProbing = probingServiceId === svc.id;

                  return (
                    <tr key={svc.id} className="hover:bg-[#0E1710] transition-colors">
                      {/* SERVICE cell */}
                      <td className="px-4 py-3 font-medium text-[#F5F5F5]">
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00FF66]" />
                          <span>{svc.name}</span>
                        </div>
                      </td>

                      {/* TARGET ENDPOINT cell */}
                      <td className="px-4 py-3 text-[#7D8B82] font-mono text-[11px]">
                        <code className="text-[#A8B6AD] bg-[#050805] px-1.5 py-0.5 rounded border border-[#063D20]">
                          {svc.endpoint}
                        </code>
                      </td>

                      {/* STATUS cell */}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-bold ${
                            isOnline
                              ? 'bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]/30'
                              : isDegraded
                              ? 'bg-[#FFC857]/15 text-[#FFC857] border border-[#FFC857]/30'
                              : 'bg-[#FF4D4D]/15 text-[#FF4D4D] border border-[#FF4D4D]/30'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isOnline ? 'bg-[#00FF66] animate-pulse' : isDegraded ? 'bg-[#FFC857]' : 'bg-[#FF4D4D]'
                            }`}
                          />
                          {svc.status}
                        </span>
                      </td>

                      {/* LATENCY cell */}
                      <td className="px-4 py-3 text-[#F5F5F5] tabular-nums font-bold">
                        {svc.latencyMs > 0 ? (
                          <span className={svc.latencyMs > 400 ? 'text-[#FFC857]' : 'text-[#00FF66]'}>
                            {svc.latencyMs} ms
                          </span>
                        ) : (
                          <span className="text-[#7D8B82]">—</span>
                        )}
                      </td>

                      {/* LAST PROBE cell */}
                      <td className="px-4 py-3 text-[#7D8B82] text-[11px]">
                        {new Date(svc.lastChecked).toLocaleTimeString()}
                      </td>

                      {/* ACTIONS cell */}
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => probeSingleService(svc.id, svc.endpoint)}
                          disabled={isProbing}
                          className="px-2.5 py-1 bg-[#050805] hover:bg-[#00FF66]/10 text-[#00FF66] border border-[#063D20] hover:border-[#00FF66] rounded text-[11px] font-mono transition-colors disabled:opacity-50 cursor-pointer inline-flex items-center gap-1"
                        >
                          <RefreshCw className={`w-3 h-3 ${isProbing ? 'animate-spin' : ''}`} />
                          <span>{isProbing ? 'Testing...' : 'Test'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
