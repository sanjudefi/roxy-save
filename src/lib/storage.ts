/**
 * In-memory store for serverless API routes.
 * In production, replace with Redis/Upstash for persistence across instances.
 */

import type { RequestRecord, AppSettings } from '@/types';

function nanoid(): string {
  return Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
}

// Module-level singletons persist across hot-reload in dev but reset on cold starts.
declare global {
  // eslint-disable-next-line no-var
  var __store: Store | undefined;
}

interface Store {
  requests: RequestRecord[];
  settings: AppSettings;
  rateLimitMap: Map<string, { count: number; resetAt: number }>;
}

function createDefaultSettings(): AppSettings {
  return {
    cachingEnabled: true,
    compressionEnabled: true,
    cacheSize: 256,
    maxTokens: 4096,
    compressionRatio: 0.7,
    defaultModel: 'claude-sonnet-4-6',
    apiKeyConfigured: false,
  };
}

function getStore(): Store {
  if (!global.__store) {
    global.__store = {
      requests: generateMockData(),
      settings: createDefaultSettings(),
      rateLimitMap: new Map(),
    };
  }
  return global.__store;
}

// ─── Public API ──────────────────────────────────────────────────────────────

export function getRequests(): RequestRecord[] {
  return getStore().requests;
}

export function addRequest(req: Omit<RequestRecord, 'id'>): RequestRecord {
  const record: RequestRecord = { id: nanoid(), ...req };
  const store = getStore();
  store.requests.unshift(record);
  // Keep last 10 000 entries
  if (store.requests.length > 10_000) store.requests.length = 10_000;
  return record;
}

export function getSettings(): AppSettings {
  return getStore().settings;
}

export function saveSettings(partial: Partial<AppSettings>): AppSettings {
  const store = getStore();
  store.settings = { ...store.settings, ...partial };
  return store.settings;
}

export function resetAll(): void {
  const store = getStore();
  store.requests = [];
}

// ─── Rate Limiting ────────────────────────────────────────────────────────────

export function checkRateLimit(ip: string, maxRpm = 60): boolean {
  const store = getStore();
  const now = Date.now();
  const entry = store.rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    store.rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxRpm) return false;
  entry.count += 1;
  return true;
}

// ─── Mock seed data ───────────────────────────────────────────────────────────

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

const MODELS = [
  'claude-opus-4-6',
  'claude-sonnet-4-6',
  'claude-haiku-4-5',
  'claude-3-5-sonnet-20241022',
] as const;

function generateMockData(): RequestRecord[] {
  const records: RequestRecord[] = [];
  const now = Date.now();

  for (let i = 0; i < 120; i++) {
    const model = MODELS[Math.floor(Math.random() * MODELS.length)];
    const inputTokens = Math.floor(rand(200, 3000));
    const outputTokens = Math.floor(rand(100, 1500));
    const tokensUsed = inputTokens + outputTokens;
    const cacheHit = Math.random() > 0.45;
    const compressed = !cacheHit && Math.random() > 0.4;

    const pricing: Record<string, { input: number; output: number }> = {
      'claude-opus-4-6':            { input: 15,   output: 75   },
      'claude-sonnet-4-6':          { input: 3,    output: 15   },
      'claude-haiku-4-5':           { input: 0.25, output: 1.25 },
      'claude-3-5-sonnet-20241022': { input: 3,    output: 15   },
    };
    const p = pricing[model] ?? { input: 3, output: 15 };
    const costBefore = (inputTokens / 1e6) * p.input + (outputTokens / 1e6) * p.output;
    const discount = cacheHit ? 0.1 : compressed ? 0.7 : 1.0;
    const costAfter = costBefore * discount;

    records.push({
      id: `req_${i.toString().padStart(4, '0')}`,
      timestamp: new Date(now - i * rand(60_000, 600_000)).toISOString(),
      model: model as RequestRecord['model'],
      tokensUsed,
      inputTokens,
      outputTokens,
      costBefore,
      costAfter,
      savings: costBefore - costAfter,
      cacheHit,
      compressed,
      duration: Math.floor(rand(200, 3500)),
    });
  }

  return records;
}
