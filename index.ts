/**
 * API HUB — Type Definitions
 */

export interface WeatherData {
  location: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    pressure: number;
    isDay: boolean;
    condition: string;
    weatherCode: number;
  };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
  hourlyForecast?: Array<{
    time: string;
    temp: number;
    weatherCode: number;
    condition: string;
    rainProb?: number;
  }>;
  observationTime?: string;
  lastUpdated?: string;
  predictedTrends?: {
    tempDirection: 'rising' | 'falling' | 'stable';
    rainChanceTomorrow: number;
    pressureTrend: string;
  };
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  statusCode: number;
  latencyMs: number;
  provider: string;
}

export interface NasaApodData {
  title: string;
  date: string;
  explanation: string;
  mediaType: string;
  url: string;
  hdurl?: string;
  copyright?: string;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  statusCode: number;
  latencyMs: number;
  provider: string;
  observationTime?: string;
  utcTime?: string;
  julianDate?: number;
  solarTime?: string;
  constellation?: string;
  missionElapsed?: string;
  nextReleaseUtc?: string;
  nextReleaseCountdown?: string;
  lastUpdated?: string;
  isCachedFallback?: boolean;
}

export interface GithubRepo {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  htmlUrl: string;
  updatedAt: string;
  relativeUpdated?: string;
}

export interface GithubData {
  username: string;
  name: string;
  avatarUrl: string;
  bio: string;
  location: string | null;
  company: string | null;
  blog: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  htmlUrl: string;
  createdAt: string;
  repositories: GithubRepo[];
  activityRhythm7d?: Array<{
    day: string;
    date: string;
    commits: number;
  }>;
  predictedWeeklyCommits?: number;
  lastActiveToday?: string;
  lastUpdated?: string;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  statusCode: number;
  latencyMs: number;
  provider: string;
}

export interface PostItem {
  userId: number;
  id: number;
  title: string;
  body: string;
  createdAt?: string;
  updatedAt?: string;
  relativeTime?: string;
  category?: string;
}

export interface CurrencyData {
  from: string;
  to: string;
  amount: number;
  rate: number;
  convertedAmount: number;
  formattedResult: string;
  lastUpdateUtc?: string;
  nextUpdateUtc?: string;
  nextFixCountdown?: string;
  trend7d?: Array<{
    date: string;
    day: string;
    rate: number;
  }>;
  predictedNextRate?: number;
  predictedChangePercent?: number;
  volatility?: 'LOW' | 'MODERATE' | 'HIGH';
  lastUpdated?: string;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  statusCode: number;
  latencyMs: number;
  provider: string;
}

export interface NewsArticle {
  title: string;
  source: string;
  publishedAt: string;
  relativeTime?: string;
  readTimeMin?: number;
  url: string;
  author: string;
  description: string;
  positiveReactionsCount?: number;
  tags?: string[];
}

export interface QuoteData {
  quote: string;
  author: string;
  quoteOfTheDay?: string;
  dailyAuthor?: string;
  dailyDate?: string;
  nextRotationCountdown?: string;
  dailyHistory?: Array<{
    date: string;
    day: string;
    quote: string;
    author: string;
  }>;
  lastUpdated?: string;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  statusCode: number;
  latencyMs: number;
  provider: string;
}

export interface ServiceStatus {
  id: string;
  name: string;
  endpoint: string;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  statusCode: number;
  latencyMs: number;
  lastChecked: string;
  error?: string;
}

export interface MonitoringPayload {
  timestamp: string;
  services: ServiceStatus[];
  overallStatus: string;
}

export interface LatencyRecord {
  timestamp: string;
  endpoint: string;
  latencyMs: number;
  status: number;
}

export interface TesterResult {
  status: number;
  statusText?: string;
  ok: boolean;
  latencyMs: number;
  sizeBytes: number;
  headers: Record<string, string>;
  data: any;
  isMock?: boolean;
  mockTemplate?: string;
}

export interface TerminalLog {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warn' | 'error';
  message: string;
  endpoint?: string;
  statusCode?: number;
  latencyMs?: number;
}
