/**
 * API HUB — Latency Graph
 * Section 26: Real measured response-time graph with tabular numbers
 */

import React from 'react';
import { LatencyRecord } from '../types';

interface LatencyGraphProps {
  history: LatencyRecord[];
  averageLatencyMs: number;
}

export const LatencyGraph: React.FC<LatencyGraphProps> = ({ history, averageLatencyMs }) => {
  const points = history.length > 0 ? history : [];
  const maxLatency = Math.max(100, ...points.map((p) => p.latencyMs), 400);

  const width = 500;
  const height = 120;
  const padding = 28;

  const getCoordinates = () => {
    if (points.length < 2) {
      return '';
    }
    return points
      .map((p, idx) => {
        const x = padding + (idx / (points.length - 1)) * (width - padding * 2);
        const y = height - padding - (p.latencyMs / maxLatency) * (height - padding * 2);
        return `${x},${y}`;
      })
      .join(' ');
  };

  const polylineCoords = getCoordinates();

  return (
    <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 font-mono">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00FF66] animate-pulse" />
          <span className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider">
            Live Response-Time Monitor
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="text-[#7D8B82]">
            Avg: <strong className="text-[#00FF66] tabular-nums font-bold">{averageLatencyMs}ms</strong>
          </span>
          <span className="text-[#7D8B82]">
            Peak: <strong className="text-[#F5F5F5] tabular-nums">{maxLatency}ms</strong>
          </span>
          <span className="text-[#7D8B82]">
            Samples: <strong className="text-[#F5F5F5] tabular-nums">{points.length}</strong>
          </span>
        </div>
      </div>

      <div className="relative w-full h-[120px] bg-[#050805] rounded border border-[#063D20]/60 p-2 overflow-hidden">
        {points.length < 2 ? (
          <div className="h-full flex items-center justify-center text-xs text-[#7D8B82]">
            Gathering live latency samples from API requests...
          </div>
        ) : (
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
            {/* Grid lines */}
            <line
              x1={padding}
              y1={padding}
              x2={width - padding}
              y2={padding}
              stroke="#0D2413"
              strokeDasharray="3,3"
            />
            <line
              x1={padding}
              y1={height / 2}
              x2={width - padding}
              y2={height / 2}
              stroke="#0D2413"
              strokeDasharray="3,3"
            />
            <line
              x1={padding}
              y1={height - padding}
              x2={width - padding}
              y2={height - padding}
              stroke="#0D2413"
            />

            {/* Threshold line at 300ms if applicable */}
            <text x={padding - 6} y={padding + 4} fill="#7D8B82" fontSize="9" textAnchor="end">
              {maxLatency}ms
            </text>
            <text x={padding - 6} y={height / 2 + 3} fill="#7D8B82" fontSize="9" textAnchor="end">
              {Math.round(maxLatency / 2)}ms
            </text>
            <text x={padding - 6} y={height - padding + 4} fill="#7D8B82" fontSize="9" textAnchor="end">
              0ms
            </text>

            {/* Polyline */}
            <polyline
              fill="none"
              stroke="#00FF66"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylineCoords}
            />

            {/* Render data nodes */}
            {points.map((p, idx) => {
              const cx = padding + (idx / (points.length - 1)) * (width - padding * 2);
              const cy = height - padding - (p.latencyMs / maxLatency) * (height - padding * 2);
              const isError = p.status >= 400;
              return (
                <g key={idx}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={idx === points.length - 1 ? 4 : 2.5}
                    fill={isError ? '#FF4D4D' : '#00FF66'}
                    stroke="#050805"
                    strokeWidth="1"
                  />
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <div className="flex items-center justify-between text-[10px] text-[#7D8B82] mt-2">
        <span>Oldest sample</span>
        <span className="text-[#00FF66]">● Real client-to-gateway telemetry</span>
        <span>Latest ping</span>
      </div>
    </div>
  );
};
