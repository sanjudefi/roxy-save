export type ClaudeModel =
  | 'claude-opus-4-7'
  | 'claude-opus-4-6'
  | 'claude-sonnet-4-6'
  | 'claude-haiku-4-5'
  | 'claude-3-5-sonnet-20241022'
  | 'claude-3-5-haiku-20241022';

export interface RequestRecord {
  id: string;
  timestamp: string;
  model: ClaudeModel;
  tokensUsed: number;
  inputTokens: number;
  outputTokens: number;
  costBefore: number;
  costAfter: number;
  savings: number;
  cacheHit: boolean;
  compressed: boolean;
  duration: number; // ms
}

export interface HourlyDataPoint {
  hour: string;       // "2024-01-15T14:00"
  requests: number;
  costBefore: number;
  costAfter: number;
  savings: number;
  cacheHits: number;
}

export interface DailyDataPoint {
  date: string;       // "2024-01-15"
  requests: number;
  costBefore: number;
  costAfter: number;
  savings: number;
  cacheHits: number;
}

export interface Statistics {
  totalRequests: number;
  cachedResponses: number;
  tokensCompressed: number;
  totalTokensUsed: number;
  costSavings: number;
  cacheHitRate: number;
  costWithoutOptimization: number;
  costWithOptimization: number;
  avgCostBefore: number;
  avgCostAfter: number;
  lastUpdated: string;
}

export interface DashboardData {
  stats: Statistics;
  requests: RequestRecord[];
  hourly: HourlyDataPoint[];
  daily: DailyDataPoint[];
}

export interface AppSettings {
  cachingEnabled: boolean;
  compressionEnabled: boolean;
  cacheSize: number;         // MB
  maxTokens: number;
  compressionRatio: number;  // 0.1 – 1.0
  defaultModel: ClaudeModel;
  apiKeyConfigured: boolean;
}

export interface PaginatedHistory {
  data: RequestRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type TimePeriod = '24h' | '7d' | '30d' | 'all';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  fill?: string;
}

export interface CostTrendPoint {
  time: string;
  before: number;
  after: number;
  savings: number;
}

export interface ModelUsage {
  model: string;
  requests: number;
  cost: number;
  percentage: number;
}
