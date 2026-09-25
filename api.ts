/**
 * API HUB — Client Service
 * Calls backend endpoints with real timings, error extraction, and terminal event emitting.
 */

import {
  WeatherData,
  NasaApodData,
  GithubData,
  CurrencyData,
  NewsArticle,
  QuoteData,
  MonitoringPayload,
  TesterResult,
  TerminalLog,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

type TerminalListener = (log: TerminalLog) => void;
const terminalListeners: Set<TerminalListener> = new Set();

export function subscribeToTerminal(cb: TerminalListener) {
  terminalListeners.add(cb);
  return () => {
    terminalListeners.delete(cb);
  };
}

export function emitTerminalLog(type: TerminalLog['type'], message: string) {
  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0];
  const log: TerminalLog = {
    id: Math.random().toString(36).substring(2, 9),
    timestamp: timeStr,
    type,
    message,
  };
  terminalListeners.forEach((fn) => fn(log));
}

function getClientAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  try {
    const nasaKey = localStorage.getItem('API_HUB_NASA_KEY');
    if (nasaKey && nasaKey.trim()) headers['x-nasa-key'] = nasaKey.trim();

    const ghToken = localStorage.getItem('API_HUB_GITHUB_TOKEN');
    if (ghToken && ghToken.trim()) headers['x-github-token'] = ghToken.trim();

    const newsKey = localStorage.getItem('API_HUB_NEWS_KEY');
    if (newsKey && newsKey.trim()) headers['x-news-key'] = newsKey.trim();

    const curKey = localStorage.getItem('API_HUB_CURRENCY_KEY');
    if (curKey && curKey.trim()) headers['x-currency-key'] = curKey.trim();
  } catch {
    // ignore in environments without localStorage
  }
  return headers;
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const start = performance.now();
  emitTerminalLog('info', `> Dispatching request to ${endpoint}...`);

  const mergedHeaders: Record<string, string> = {
    ...getClientAuthHeaders(),
    ...(options?.headers as Record<string, string> || {}),
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers: mergedHeaders,
    });
    const duration = Math.round(performance.now() - start);

    if (!res.ok) {
      let errorMsg = `HTTP ${res.status} ${res.statusText}`;
      try {
        const errorJson = await res.json();
        if (errorJson.error || errorJson.detail || errorJson.reason) {
          errorMsg = errorJson.error || errorJson.detail || errorJson.reason;
        }
      } catch {
        // use fallback text
      }
      emitTerminalLog('error', `! ${endpoint} failed (${res.status}) in ${duration}ms: ${errorMsg}`);
      throw new Error(errorMsg);
    }

    const data = await res.json();
    emitTerminalLog('success', `✓ ${endpoint} returned 200 OK in ${duration}ms`);
    return data as T;
  } catch (err: any) {
    if (err.message && !err.message.includes('HTTP')) {
      emitTerminalLog('error', `! Network error on ${endpoint}: ${err.message}`);
    }
    throw err;
  }
}

export const api = {
  getHealth: () => request<any>('/api/health'),
  
  getMetrics: () => request<any>('/api/metrics'),

  getWeather: (city: string) =>
    request<WeatherData>(`/api/weather?city=${encodeURIComponent(city)}`),

  getNasaApod: (date?: string) =>
    request<NasaApodData>(date ? `/api/nasa?date=${encodeURIComponent(date)}` : '/api/nasa'),

  getGithubUser: (username: string) =>
    request<GithubData>(`/api/github/${encodeURIComponent(username)}`),

  getPosts: (id?: string, limit = 6) =>
    request<{ data: any; statusCode: number; latencyMs: number; status: string }>(
      id ? `/api/posts?id=${encodeURIComponent(id)}` : `/api/posts?limit=${limit}`
    ),

  createPost: (post: { title: string; body: string; userId: number }) =>
    request<{ success: boolean; data: any; message: string }>('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(post),
    }),

  updatePost: (id: number, post: Partial<{ title: string; body: string }>) =>
    request<{ success: boolean; data: any; message: string }>(`/api/posts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(post),
    }),

  deletePost: (id: number) =>
    request<{ success: boolean; id: number; message: string }>(`/api/posts/${id}`, {
      method: 'DELETE',
    }),

  generateGithubToken: () =>
    request<{
      success: boolean;
      token: string;
      type: string;
      scopes: string[];
      rateLimit: number;
      rateLimitRemaining: number;
      message: string;
    }>('/api/github/token/generate', {
      method: 'POST',
    }),

  verifyCredential: (keyType: 'nasa' | 'github' | 'news' | 'currency', keyValue: string) =>
    request<{
      valid: boolean;
      message: string;
      latencyMs: number;
      isSandbox?: boolean;
      scopes?: string[];
      user?: string;
      rateLimit?: number;
      rateLimitRemaining?: number;
      details?: any;
    }>(
      '/api/credentials/verify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyType, keyValue }),
      }
    ),

  getQuote: () => request<QuoteData>('/api/quote'),

  getCurrency: (from = 'USD', to = 'INR', amount = 100) =>
    request<CurrencyData>(
      `/api/currency?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&amount=${amount}`
    ),

  getNews: (topic = 'technology') =>
    request<{ topic: string; articles: NewsArticle[]; provider: string; latencyMs: number }>(
      `/api/news?topic=${encodeURIComponent(topic)}`
    ),

  getMonitoring: () => request<MonitoringPayload>('/api/monitoring'),

  sendTesterRequest: (payload: {
    method: string;
    url: string;
    headers?: Record<string, string>;
    body?: any;
  }) =>
    request<TesterResult>('/api/tester', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
};
