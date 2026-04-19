import type { RequestRecord, Statistics, ModelUsage } from '@/types';

// Pricing per 1M tokens (input / output) as of 2024
const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'claude-opus-4-7':              { input: 15,   output: 75  },
  'claude-opus-4-6':              { input: 15,   output: 75  },
  'claude-sonnet-4-6':            { input: 3,    output: 15  },
  'claude-haiku-4-5':             { input: 0.25, output: 1.25 },
  'claude-3-5-sonnet-20241022':   { input: 3,    output: 15  },
  'claude-3-5-haiku-20241022':    { input: 0.8,  output: 4   },
};

export function calculateCost(
  model: string,
  inputTokens: number,
  outputTokens: number,
): number {
  const pricing = MODEL_PRICING[model] ?? { input: 3, output: 15 };
  return (inputTokens / 1_000_000) * pricing.input +
         (outputTokens / 1_000_000) * pricing.output;
}

export function computeStats(requests: RequestRecord[]): Statistics {
  const total = requests.length;
  if (total === 0) {
    return {
      totalRequests: 0,
      cachedResponses: 0,
      tokensCompressed: 0,
      totalTokensUsed: 0,
      costSavings: 0,
      cacheHitRate: 0,
      costWithoutOptimization: 0,
      costWithOptimization: 0,
      avgCostBefore: 0,
      avgCostAfter: 0,
      lastUpdated: new Date().toISOString(),
    };
  }

  const cached = requests.filter((r) => r.cacheHit).length;
  const totalTokens = requests.reduce((s, r) => s + r.tokensUsed, 0);
  const tokensCompressed = requests.filter((r) => r.compressed).reduce((s, r) => s + r.tokensUsed, 0);
  const costBefore = requests.reduce((s, r) => s + r.costBefore, 0);
  const costAfter = requests.reduce((s, r) => s + r.costAfter, 0);

  return {
    totalRequests: total,
    cachedResponses: cached,
    tokensCompressed,
    totalTokensUsed: totalTokens,
    costSavings: costBefore - costAfter,
    cacheHitRate: (cached / total) * 100,
    costWithoutOptimization: costBefore,
    costWithOptimization: costAfter,
    avgCostBefore: costBefore / total,
    avgCostAfter: costAfter / total,
    lastUpdated: new Date().toISOString(),
  };
}

export function projectMonthlyCost(
  requests: RequestRecord[],
  periodHours: number,
): { projected: number; savings: number } {
  if (requests.length === 0) return { projected: 0, savings: 0 };
  const hoursInMonth = 24 * 30;
  const scale = hoursInMonth / periodHours;
  const totalCostAfter = requests.reduce((s, r) => s + r.costAfter, 0);
  const totalCostBefore = requests.reduce((s, r) => s + r.costBefore, 0);
  return {
    projected: totalCostAfter * scale,
    savings: (totalCostBefore - totalCostAfter) * scale,
  };
}

export function getModelUsage(requests: RequestRecord[]): ModelUsage[] {
  const map = new Map<string, { requests: number; cost: number }>();
  requests.forEach((r) => {
    const entry = map.get(r.model) ?? { requests: 0, cost: 0 };
    entry.requests += 1;
    entry.cost += r.costAfter;
    map.set(r.model, entry);
  });
  const total = requests.length || 1;
  return Array.from(map.entries())
    .map(([model, v]) => ({
      model,
      requests: v.requests,
      cost: v.cost,
      percentage: (v.requests / total) * 100,
    }))
    .sort((a, b) => b.requests - a.requests);
}
