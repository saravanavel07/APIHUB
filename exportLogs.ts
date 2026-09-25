/**
 * API HUB — Log Export Utility
 * Exports terminal session activity stream as formatted .txt or structured .json
 */

import { TerminalLog } from '../types';

export function exportTerminalLogs(logs: TerminalLog[], format: 'txt' | 'json'): void {
  const timestampStr = new Date().toISOString().replace(/[:.]/g, '-');
  const dateStr = new Date().toISOString().slice(0, 10);
  let blob: Blob;
  let filename: string;

  if (format === 'txt') {
    const header = [
      '================================================================',
      'API HUB — TERMINAL SESSION LOGS',
      `Exported At : ${new Date().toISOString()}`,
      `Total Logs  : ${logs.length}`,
      'Format      : Plain Text Activity Stream',
      'Architecture: Unified Developer API Gateway',
      '================================================================\n',
    ].join('\n');

    const body =
      logs.length === 0
        ? '> Terminal buffer initialized. No logs recorded.'
        : logs
            .map(
              (l) =>
                `[${l.timestamp}] [${(l.type || 'INFO').toUpperCase().padEnd(7)}] ${l.message}`
            )
            .join('\n');

    const footer = '\n\n========================= END OF LOGS =========================\n';
    blob = new Blob([header + '\n' + body + footer], { type: 'text/plain;charset=utf-8' });
    filename = `api-hub-logs-${dateStr}-${timestampStr.slice(11, 19)}.txt`;
  } else {
    const payload = {
      source: 'API HUB Gateway Console',
      exportedAt: new Date().toISOString(),
      totalLogs: logs.length,
      logs: logs.map((l) => ({
        id: l.id,
        timestamp: l.timestamp,
        type: l.type,
        message: l.message,
        ...(l.endpoint ? { endpoint: l.endpoint } : {}),
        ...(l.statusCode ? { statusCode: l.statusCode } : {}),
        ...(l.latencyMs ? { latencyMs: l.latencyMs } : {}),
      })),
    };
    blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    filename = `api-hub-logs-${dateStr}-${timestampStr.slice(11, 19)}.json`;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
