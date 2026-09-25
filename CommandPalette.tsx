/**
 * API HUB — Global Command Palette (Cmd+K / Ctrl+K)
 * Fast keyboard-driven command center for jumping to API modules, dashboard sections, and developer tools
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  Code2,
  Activity,
  Terminal,
  BookOpen,
  Settings,
  CloudSun,
  Sparkles,
  Github,
  Database,
  ArrowRightLeft,
  Newspaper,
  Quote,
  ExternalLink,
  Trash2,
  CornerDownLeft,
  Command,
  FileCode,
  FileText,
  Download,
  X,
  Zap,
  Wand2,
} from 'lucide-react';

export interface CommandItem {
  id: string;
  category: 'API Modules' | 'Dashboard Sections' | 'Quick Actions';
  title: string;
  subtitle?: string;
  badge?: string;
  badgeType?: 'method' | 'tag' | 'action';
  icon: React.ComponentType<{ className?: string }>;
  keywords?: string[];
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSection: (sectionId: string) => void;
  onSelectApi: (apiId: string) => void;
  onClearLogs?: () => void;
  onDownloadLogs?: (format: 'txt' | 'json') => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectSection,
  onSelectApi,
  onClearLogs,
  onDownloadLogs,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Detect OS for keyboard hint (Cmd vs Ctrl)
  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);

  const commandItems: CommandItem[] = [
    // API Modules
    {
      id: 'mod-weather',
      category: 'API Modules',
      title: 'Weather API (Open-Meteo)',
      subtitle: 'Global forecast, temperature, humidity, and 5-day daily outlook',
      badge: 'GET /api/weather',
      badgeType: 'method',
      icon: CloudSun,
      keywords: ['weather', 'meteo', 'temperature', 'forecast', 'climate', 'wind', 'city'],
      action: () => {
        onSelectApi('weather');
        onClose();
      },
    },
    {
      id: 'mod-nasa',
      category: 'API Modules',
      title: 'NASA APOD (Planetary)',
      subtitle: 'Astronomy Picture of the Day with deep-space photography',
      badge: 'GET /api/nasa',
      badgeType: 'method',
      icon: Sparkles,
      keywords: ['nasa', 'space', 'astronomy', 'apod', 'cosmos', 'planet', 'galaxy', 'hubble'],
      action: () => {
        onSelectApi('nasa');
        onClose();
      },
    },
    {
      id: 'mod-github',
      category: 'API Modules',
      title: 'GitHub Public REST v3',
      subtitle: 'Developer profile lookup, star metrics, repositories, and languages',
      badge: 'GET /api/github',
      badgeType: 'method',
      icon: Github,
      keywords: ['github', 'git', 'profile', 'repo', 'stars', 'forks', 'developer', 'torvalds'],
      action: () => {
        onSelectApi('github');
        onClose();
      },
    },
    {
      id: 'mod-posts',
      category: 'API Modules',
      title: 'JSONPlaceholder (Posts)',
      subtitle: 'Mock REST entities, benchmarking, and latency validation',
      badge: 'GET /api/posts',
      badgeType: 'method',
      icon: Database,
      keywords: ['posts', 'jsonplaceholder', 'crud', 'rest', 'benchmark', 'testing', 'mock'],
      action: () => {
        onSelectApi('posts');
        onClose();
      },
    },
    {
      id: 'mod-currency',
      category: 'API Modules',
      title: 'Exchange Rate & Forex',
      subtitle: 'Spot foreign exchange rates, conversion calculations, and spreads',
      badge: 'GET /api/currency',
      badgeType: 'method',
      icon: ArrowRightLeft,
      keywords: ['currency', 'forex', 'exchange', 'usd', 'eur', 'inr', 'gbp', 'money', 'rates'],
      action: () => {
        onSelectApi('currency');
        onClose();
      },
    },
    {
      id: 'mod-news',
      category: 'API Modules',
      title: 'Developer News Wire',
      subtitle: 'Real-time software engineering articles and tech dispatches',
      badge: 'GET /api/news',
      badgeType: 'method',
      icon: Newspaper,
      keywords: ['news', 'dev', 'developer', 'articles', 'python', 'javascript', 'ai', 'devops'],
      action: () => {
        onSelectApi('news');
        onClose();
      },
    },
    {
      id: 'mod-quote',
      category: 'API Modules',
      title: 'Quote of the Moment',
      subtitle: 'Computer science wisdom and software philosophy quotes',
      badge: 'GET /api/quote',
      badgeType: 'method',
      icon: Quote,
      keywords: ['quote', 'inspiration', 'philosophy', 'dijkstra', 'wisdom', 'motivational'],
      action: () => {
        onSelectApi('quote');
        onClose();
      },
    },

    // Dashboard Sections
    {
      id: 'sec-overview',
      category: 'Dashboard Sections',
      title: 'Dashboard Overview',
      subtitle: 'Gateway summary, service health matrix, and live telemetry',
      badge: 'VIEW',
      badgeType: 'tag',
      icon: LayoutDashboard,
      keywords: ['dashboard', 'home', 'overview', 'summary', 'gateway', 'matrix', 'stats'],
      action: () => {
        onSelectSection('overview');
        onClose();
      },
    },
    {
      id: 'sec-tester',
      category: 'Dashboard Sections',
      title: 'API Tester Workbench',
      subtitle: 'Custom HTTP client for GET, POST, PUT, DELETE with headers and payload debugger',
      badge: 'WORKBENCH',
      badgeType: 'tag',
      icon: Code2,
      keywords: ['tester', 'postman', 'http', 'client', 'bench', 'headers', 'post', 'get', 'put', 'delete'],
      action: () => {
        onSelectSection('tester');
        onClose();
      },
    },
    {
      id: 'sec-monitoring',
      category: 'Dashboard Sections',
      title: 'Live Watchdog Monitor',
      subtitle: 'Synthetic ping probes, average roundtrip, and service uptime diagnostics',
      badge: 'DIAGNOSTICS',
      badgeType: 'tag',
      icon: Activity,
      keywords: ['monitor', 'monitoring', 'health', 'watchdog', 'latency', 'probes', 'uptime', 'pings'],
      action: () => {
        onSelectSection('monitoring');
        onClose();
      },
    },
    {
      id: 'sec-terminal',
      category: 'Dashboard Sections',
      title: 'Terminal Activity Logs',
      subtitle: 'Real-time gateway event bus and HTTP status stream with blinking cursor',
      badge: 'CONSOLE',
      badgeType: 'tag',
      icon: Terminal,
      keywords: ['terminal', 'logs', 'console', 'events', 'stream', 'stdout', 'history'],
      action: () => {
        onSelectSection('terminal');
        onClose();
      },
    },
    {
      id: 'sec-docs',
      category: 'Dashboard Sections',
      title: 'API Reference & Documentation',
      subtitle: 'Complete OpenAPI 3.0 catalog, route parameters, and schema examples',
      badge: 'CATALOG',
      badgeType: 'tag',
      icon: BookOpen,
      keywords: ['docs', 'documentation', 'openapi', 'swagger', 'reference', 'endpoints', 'schemas'],
      action: () => {
        onSelectSection('docs');
        onClose();
      },
    },
    {
      id: 'sec-settings',
      category: 'Dashboard Sections',
      title: 'Credential Vault & Settings',
      subtitle: 'Upstream API tokens (NASA, GitHub, News) and production .env guide',
      badge: 'SECURITY',
      badgeType: 'tag',
      icon: Settings,
      keywords: ['settings', 'credentials', 'keys', 'tokens', 'vault', 'nasa_api_key', 'github_token', 'env'],
      action: () => {
        onSelectSection('settings');
        onClose();
      },
    },

    // Quick Actions
    {
      id: 'act-mock-generator',
      category: 'Quick Actions',
      title: 'Mock Data Generator & API Simulator',
      subtitle: 'Simulate API responses offline with custom schemas, HTTP statuses, and latency',
      badge: 'SIMULATOR',
      badgeType: 'action',
      icon: Wand2,
      keywords: ['mock', 'simulate', 'generator', 'fake', 'stub', 'schema', 'offline', 'tester'],
      action: () => {
        onSelectSection('tester');
        onClose();
      },
    },
    {
      id: 'act-swagger',
      category: 'Quick Actions',
      title: 'Open Swagger UI Interactive Console',
      subtitle: 'Launch full OpenAPI visual playground in a new tab (/docs)',
      badge: 'EXTERNAL',
      badgeType: 'action',
      icon: ExternalLink,
      keywords: ['swagger', 'ui', 'interactive', 'api/docs', 'curl', 'browser'],
      action: () => {
        window.open('/docs', '_blank');
        onClose();
      },
    },
    {
      id: 'act-openapi-json',
      category: 'Quick Actions',
      title: 'View Raw OpenAPI JSON Specification',
      subtitle: 'Inspect machine-readable API contract at /api/openapi.json',
      badge: 'JSON',
      badgeType: 'action',
      icon: FileCode,
      keywords: ['openapi.json', 'json', 'spec', 'contract', 'schema'],
      action: () => {
        window.open('/api/openapi.json', '_blank');
        onClose();
      },
    },
    {
      id: 'act-download-txt',
      category: 'Quick Actions',
      title: 'Download Terminal Logs (.txt)',
      subtitle: 'Export active terminal session stream as formatted text file',
      badge: 'EXPORT',
      badgeType: 'action',
      icon: Download,
      keywords: ['download', 'logs', 'export', 'save', 'txt', 'text', 'terminal', 'file'],
      action: () => {
        if (onDownloadLogs) onDownloadLogs('txt');
        onClose();
      },
    },
    {
      id: 'act-download-json',
      category: 'Quick Actions',
      title: 'Download Terminal Logs (.json)',
      subtitle: 'Export active terminal session as structured JSON data',
      badge: 'EXPORT',
      badgeType: 'action',
      icon: Download,
      keywords: ['download', 'logs', 'export', 'save', 'json', 'data', 'terminal', 'file'],
      action: () => {
        if (onDownloadLogs) onDownloadLogs('json');
        onClose();
      },
    },
    {
      id: 'act-clear-terminal',
      category: 'Quick Actions',
      title: 'Clear Terminal Activity Buffer',
      subtitle: 'Reset active session log lines in the terminal stream',
      badge: 'RESET',
      badgeType: 'action',
      icon: Trash2,
      keywords: ['clear', 'reset', 'clean', 'flush', 'logs', 'terminal'],
      action: () => {
        if (onClearLogs) onClearLogs();
        onClose();
      },
    },
  ];

  // Filter items according to search query
  const filteredItems = commandItems.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase().trim();
    const titleMatch = item.title.toLowerCase().includes(q);
    const subtitleMatch = item.subtitle?.toLowerCase().includes(q);
    const categoryMatch = item.category.toLowerCase().includes(q);
    const badgeMatch = item.badge?.toLowerCase().includes(q);
    const keywordMatch = item.keywords?.some((k) => k.toLowerCase().includes(q));
    return titleMatch || subtitleMatch || categoryMatch || badgeMatch || keywordMatch;
  });

  // Keep selected index in range
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, isOpen]);

  // Focus search input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Scroll selected element into view
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // Keyboard navigation within the opened modal
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filteredItems.length > 0 ? (prev + 1) % filteredItems.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (filteredItems.length > 0 ? (prev - 1 + filteredItems.length) % filteredItems.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  // Group filtered items by category
  const categories = ['API Modules', 'Dashboard Sections', 'Quick Actions'] as const;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#050805]/80 backdrop-blur-md transition-all animate-fadeIn"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="w-full max-w-2xl bg-[#0B110C] border border-[#00FF66]/40 rounded-xl shadow-[0_0_30px_rgba(0,255,102,0.15)] overflow-hidden flex flex-col font-mono"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#063D20] bg-[#070D08] gap-3">
          <Search className="w-5 h-5 text-[#00FF66] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, API name, or action (e.g. weather, tester, docs)..."
            className="flex-1 bg-transparent text-[#F5F5F5] placeholder-[#7D8B82] text-sm focus:outline-none font-mono"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-[#7D8B82] hover:text-[#00FF66] p-1 cursor-pointer transition-colors"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <div className="flex items-center gap-1.5 pl-2 border-l border-[#063D20] text-[10px] text-[#7D8B82]">
            <kbd className="px-1.5 py-0.5 rounded bg-[#050805] border border-[#063D20] text-[#00FF66]">
              ESC
            </kbd>
            <span>to close</span>
          </div>
        </div>

        {/* Results Container */}
        <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-[#7D8B82] space-y-2">
              <Zap className="w-8 h-8 text-[#063D20] mx-auto" />
              <div className="text-sm font-semibold text-[#F5F5F5]">No matching endpoints or commands</div>
              <div className="text-xs">
                Try searching for <span className="text-[#00FF66]">"weather"</span>, <span className="text-[#00FF66]">"github"</span>, or <span className="text-[#00FF66]">"tester"</span>
              </div>
            </div>
          ) : (
            categories.map((cat) => {
              const catItems = filteredItems.filter((i) => i.category === cat);
              if (catItems.length === 0) return null;

              return (
                <div key={cat} className="space-y-1">
                  <div className="px-3 py-1 text-[10px] font-bold text-[#7D8B82] tracking-wider uppercase flex items-center justify-between">
                    <span>{cat}</span>
                    <span className="text-[9px] text-[#063D20]">{catItems.length}</span>
                  </div>

                  <div className="space-y-0.5">
                    {catItems.map((item) => {
                      const itemGlobalIndex = filteredItems.indexOf(item);
                      const isSelected = itemGlobalIndex === selectedIndex;
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.id}
                          data-index={itemGlobalIndex}
                          onClick={item.action}
                          onMouseEnter={() => setSelectedIndex(itemGlobalIndex)}
                          className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-[#00FF66]/15 border border-[#00FF66]/40 text-[#F5F5F5]'
                              : 'bg-transparent hover:bg-[#070D08] border border-transparent text-[#A8B6AD]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 pr-2">
                            <div
                              className={`p-1.5 rounded shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-[#00FF66]/20 text-[#00FF66]'
                                  : 'bg-[#050805] text-[#7D8B82] border border-[#063D20]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>

                            <div className="truncate">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-xs font-semibold truncate ${
                                    isSelected ? 'text-[#00FF66]' : 'text-[#F5F5F5]'
                                  }`}
                                >
                                  {item.title}
                                </span>
                              </div>
                              {item.subtitle && (
                                <p className="text-[11px] text-[#7D8B82] font-sans truncate mt-0.5">
                                  {item.subtitle}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {item.badge && (
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded border uppercase tracking-wider font-mono ${
                                  item.badgeType === 'method'
                                    ? 'bg-[#00FF66]/10 text-[#00FF66] border-[#00FF66]/30'
                                    : item.badgeType === 'action'
                                    ? 'bg-[#4DEEEA]/10 text-[#4DEEEA] border-[#4DEEEA]/30'
                                    : 'bg-[#050805] text-[#7D8B82] border-[#063D20]'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}

                            {isSelected && (
                              <span className="flex items-center gap-1 text-[10px] text-[#00FF66] font-semibold bg-[#050805] px-1.5 py-0.5 rounded border border-[#00FF66]/30">
                                <span>SELECT</span>
                                <CornerDownLeft className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="px-4 py-2.5 bg-[#070D08] border-t border-[#063D20] flex items-center justify-between text-[11px] text-[#7D8B82]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 rounded bg-[#050805] border border-[#063D20] text-[#F5F5F5]">↑</kbd>
              <kbd className="px-1 py-0.5 rounded bg-[#050805] border border-[#063D20] text-[#F5F5F5]">↓</kbd>
              <span className="ml-0.5">to navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[#050805] border border-[#063D20] text-[#00FF66]">↵</kbd>
              <span className="ml-0.5">to execute</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[#050805] border border-[#063D20] text-[#F5F5F5]">esc</kbd>
              <span className="ml-0.5">to dismiss</span>
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1 text-[10px]">
            <span className="text-[#00FF66]">API HUB</span>
            <span>CLI Palette</span>
          </div>
        </div>
      </div>
    </div>
  );
};
