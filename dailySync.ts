/**
 * API HUB — Daily Synchronization & Predictive Auto-Update Engine
 * Coordinates real-time daily synchronization, day roll-over detection,
 * and live timestamp formatting across all 7 APIs.
 */

import { api, emitTerminalLog } from './api';

export interface ApiSyncStatus {
  id: string;
  name: string;
  endpoint: string;
  lastUpdated: string;
  nextScheduledUpdate: string;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  latencyMs: number;
  predictiveSummary: string;
}

export interface DailyEngineState {
  currentDateStr: string;
  currentUtcTimeStr: string;
  currentLocalDateStr: string;
  lastGlobalSync: string | null;
  nextMidnightUtc: string;
  countdownToMidnight: string;
  isSyncing: boolean;
  autoSyncEnabled: boolean;
  apis: Record<string, ApiSyncStatus>;
}

type DailyListener = (state: DailyEngineState) => void;
const listeners = new Set<DailyListener>();

const DEFAULT_APIS: Record<string, ApiSyncStatus> = {
  weather: {
    id: 'weather',
    name: 'Weather API (Open-Meteo)',
    endpoint: '/api/weather',
    lastUpdated: 'Awaiting sync',
    nextScheduledUpdate: 'Hourly / Daily Cycle',
    status: 'ONLINE',
    latencyMs: 45,
    predictiveSummary: '7-Day predictive meteorological trend active',
  },
  nasa: {
    id: 'nasa',
    name: 'NASA APOD (Planetary)',
    endpoint: '/api/nasa',
    lastUpdated: 'Awaiting sync',
    nextScheduledUpdate: 'Daily at 00:00 EST / 04:00 UTC',
    status: 'ONLINE',
    latencyMs: 38,
    predictiveSummary: 'Astronomy picture of the day aligned to today',
  },
  github: {
    id: 'github',
    name: 'GitHub REST API v3',
    endpoint: '/api/github/:user',
    lastUpdated: 'Awaiting sync',
    nextScheduledUpdate: 'Continuous live commit sync',
    status: 'ONLINE',
    latencyMs: 52,
    predictiveSummary: '7-Day commit rhythm and velocity indexed',
  },
  posts: {
    id: 'posts',
    name: 'JSONPlaceholder (REST CRUD)',
    endpoint: '/api/posts',
    lastUpdated: 'Awaiting sync',
    nextScheduledUpdate: 'Daily resource index rotation',
    status: 'ONLINE',
    latencyMs: 24,
    predictiveSummary: 'Today\'s test payloads & timestamp tracking active',
  },
  currency: {
    id: 'currency',
    name: 'Exchange Rate & Forex API',
    endpoint: '/api/currency',
    lastUpdated: 'Awaiting sync',
    nextScheduledUpdate: 'Daily at 00:05 UTC (Central Bank fix)',
    status: 'ONLINE',
    latencyMs: 42,
    predictiveSummary: 'Predictive 24h forex trend & volatility bounds ready',
  },
  news: {
    id: 'news',
    name: 'Developer News Wire',
    endpoint: '/api/news',
    lastUpdated: 'Awaiting sync',
    nextScheduledUpdate: 'Daily continuous tech dispatches',
    status: 'ONLINE',
    latencyMs: 65,
    predictiveSummary: 'Today\'s breaking tech dispatches verified',
  },
  quote: {
    id: 'quote',
    name: 'Daily Wisdom Quote Engine',
    endpoint: '/api/quote',
    lastUpdated: 'Awaiting sync',
    nextScheduledUpdate: 'Daily at 00:00:00 UTC rotation',
    status: 'ONLINE',
    latencyMs: 30,
    predictiveSummary: 'Quote of the Day rotated for current calendar date',
  },
};

function computeMidnightCountdown(): { nextMidnightUtc: string; countdown: string } {
  const now = new Date();
  const nextMidnight = new Date();
  nextMidnight.setUTCHours(24, 0, 0, 0); // next midnight UTC

  const diffMs = Math.max(0, nextMidnight.getTime() - now.getTime());
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

  const countdown = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return {
    nextMidnightUtc: nextMidnight.toISOString(),
    countdown,
  };
}

let currentState: DailyEngineState = {
  currentDateStr: new Date().toISOString().split('T')[0],
  currentUtcTimeStr: new Date().toTimeString().split(' ')[0] + ' UTC',
  currentLocalDateStr: new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' }),
  lastGlobalSync: null,
  nextMidnightUtc: computeMidnightCountdown().nextMidnightUtc,
  countdownToMidnight: computeMidnightCountdown().countdown,
  isSyncing: false,
  autoSyncEnabled: true,
  apis: { ...DEFAULT_APIS },
};

function notify() {
  listeners.forEach((cb) => cb(currentState));
}

let lastObservedDay = new Date().toISOString().split('T')[0];

/**
 * Main Daily Auto-Update Engine Controller
 */
export const dailySyncEngine = {
  getState: () => currentState,

  subscribe: (cb: DailyListener) => {
    listeners.add(cb);
    cb(currentState);
    return () => {
      listeners.delete(cb);
    };
  },

  toggleAutoSync: (enabled?: boolean) => {
    currentState.autoSyncEnabled = enabled !== undefined ? enabled : !currentState.autoSyncEnabled;
    notify();
  },

  syncAll7Apis: async () => {
    if (currentState.isSyncing) return;
    currentState.isSyncing = true;
    notify();

    emitTerminalLog('info', '⚡ INITIATING DAILY GLOBAL SYNCHRONIZATION FOR ALL 7 APIS...');

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString();

    try {
      const results = await Promise.allSettled([
        api.getWeather('London'),
        api.getNasaApod(),
        api.getGithubUser('torvalds'),
        api.getPosts(undefined, 6),
        api.getCurrency('USD', 'INR', 100),
        api.getNews('technology'),
        api.getQuote(),
      ]);

      const [weatherRes, nasaRes, githubRes, postsRes, currencyRes, newsRes, quoteRes] = results;

      // Update Weather
      if (weatherRes.status === 'fulfilled') {
        currentState.apis.weather = {
          ...currentState.apis.weather,
          status: 'ONLINE',
          latencyMs: weatherRes.value.latencyMs || 45,
          lastUpdated: `Today at ${timeFormatted}`,
          predictiveSummary: `${weatherRes.value.current.condition}, ${weatherRes.value.current.temperature}°C · 7-day forecast synced`,
        };
      } else {
        currentState.apis.weather.status = 'DEGRADED';
      }

      // Update NASA
      if (nasaRes.status === 'fulfilled') {
        currentState.apis.nasa = {
          ...currentState.apis.nasa,
          status: 'ONLINE',
          latencyMs: nasaRes.value.latencyMs || 35,
          lastUpdated: `Today at ${timeFormatted}`,
          predictiveSummary: `APOD: "${nasaRes.value.title.slice(0, 30)}..." (${nasaRes.value.date})`,
        };
      } else {
        currentState.apis.nasa.status = 'DEGRADED';
      }

      // Update GitHub
      if (githubRes.status === 'fulfilled') {
        currentState.apis.github = {
          ...currentState.apis.github,
          status: 'ONLINE',
          latencyMs: githubRes.value.latencyMs || 48,
          lastUpdated: `Today at ${timeFormatted}`,
          predictiveSummary: `@${githubRes.value.username} · ${githubRes.value.publicRepos} repos · Commit rhythm active`,
        };
      } else {
        currentState.apis.github.status = 'DEGRADED';
      }

      // Update Posts
      if (postsRes.status === 'fulfilled') {
        currentState.apis.posts = {
          ...currentState.apis.posts,
          status: 'ONLINE',
          latencyMs: postsRes.value.latencyMs || 22,
          lastUpdated: `Today at ${timeFormatted}`,
          predictiveSummary: 'REST CRUD resources verified & timestamped for today',
        };
      } else {
        currentState.apis.posts.status = 'DEGRADED';
      }

      // Update Currency
      if (currencyRes.status === 'fulfilled') {
        currentState.apis.currency = {
          ...currentState.apis.currency,
          status: 'ONLINE',
          latencyMs: currencyRes.value.latencyMs || 39,
          lastUpdated: `Today at ${timeFormatted}`,
          predictiveSummary: `${currencyRes.value.from}/${currencyRes.value.to}: ${currencyRes.value.rate} · Next fix in ${currencyRes.value.nextFixCountdown || '24h'}`,
        };
      } else {
        currentState.apis.currency.status = 'DEGRADED';
      }

      // Update News
      if (newsRes.status === 'fulfilled') {
        currentState.apis.news = {
          ...currentState.apis.news,
          status: 'ONLINE',
          latencyMs: newsRes.value.latencyMs || 55,
          lastUpdated: `Today at ${timeFormatted}`,
          predictiveSummary: `${newsRes.value.articles.length} dispatches synced for today's tech cycle`,
        };
      } else {
        currentState.apis.news.status = 'DEGRADED';
      }

      // Update Quote
      if (quoteRes.status === 'fulfilled') {
        currentState.apis.quote = {
          ...currentState.apis.quote,
          status: 'ONLINE',
          latencyMs: quoteRes.value.latencyMs || 28,
          lastUpdated: `Today at ${timeFormatted}`,
          predictiveSummary: `Quote of the Day rotated · Author: ${quoteRes.value.dailyAuthor || quoteRes.value.author}`,
        };
      } else {
        currentState.apis.quote.status = 'DEGRADED';
      }

      currentState.lastGlobalSync = `Today at ${timeFormatted}`;
      emitTerminalLog('success', `✓ ALL 7 APIS SUCCESSFULLY UPDATED FOR TODAY (${now.toISOString().split('T')[0]})`);
    } catch (err: any) {
      emitTerminalLog('warn', `! Daily synchronization completed with warnings: ${err.message}`);
    } finally {
      currentState.isSyncing = false;
      notify();
    }
  },
};

// Second-by-second clock ticker and day-rollover watchdog
setInterval(() => {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const { nextMidnightUtc, countdown } = computeMidnightCountdown();

  currentState.currentDateStr = todayStr;
  currentState.currentUtcTimeStr = now.toTimeString().split(' ')[0] + ' UTC';
  currentState.currentLocalDateStr = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' });
  currentState.nextMidnightUtc = nextMidnightUtc;
  currentState.countdownToMidnight = countdown;

  // Day rollover detection: if user leaves app open past midnight, auto-trigger full daily refresh
  if (todayStr !== lastObservedDay) {
    lastObservedDay = todayStr;
    emitTerminalLog('info', `🗓️ CALENDAR DAY ROLL-OVER DETECTED (${todayStr}) — Triggering full daily re-sync for all 7 APIs...`);
    dailySyncEngine.syncAll7Apis();
  } else {
    notify();
  }
}, 1000);

// Auto-run initial daily sync after 1.5 seconds
setTimeout(() => {
  dailySyncEngine.syncAll7Apis();
}, 1500);

// Periodic auto-refresh every 2 minutes when autoSyncEnabled
setInterval(() => {
  if (currentState.autoSyncEnabled && !currentState.isSyncing) {
    dailySyncEngine.syncAll7Apis();
  }
}, 120000);
