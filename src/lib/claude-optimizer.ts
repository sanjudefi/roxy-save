/**
 * Core optimization logic: caching + compression helpers.
 * This is a lightweight simulation; pair with the real "claude-cost-optimizer" npm package.
 */

import type { AppSettings } from '@/types';

interface OptimizationResult {
  cacheHit: boolean;
  compressed: boolean;
  tokenReduction: number;   // fraction saved (0–1)
  costMultiplier: number;   // multiply original cost by this
}

// Simple LRU-style in-memory cache keyed by prompt hash
const promptCache = new Map<string, { response: string; ts: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 min

function hashPrompt(prompt: string): string {
  let h = 5381;
  for (let i = 0; i < prompt.length; i++) h = ((h << 5) + h) ^ prompt.charCodeAt(i);
  return (h >>> 0).toString(16);
}

export function optimizeRequest(
  prompt: string,
  settings: AppSettings,
): OptimizationResult {
  const key = hashPrompt(prompt);
  const now = Date.now();

  // Caching
  if (settings.cachingEnabled) {
    const cached = promptCache.get(key);
    if (cached && now - cached.ts < CACHE_TTL_MS) {
      return { cacheHit: true, compressed: false, tokenReduction: 0.9, costMultiplier: 0.1 };
    }
    // Store placeholder
    promptCache.set(key, { response: '', ts: now });
    if (promptCache.size > 1000) {
      // Evict oldest
      const oldest = Array.from(promptCache.entries()).sort((a, b) => a[1].ts - b[1].ts)[0];
      promptCache.delete(oldest[0]);
    }
  }

  // Compression
  if (settings.compressionEnabled) {
    const reduction = 1 - settings.compressionRatio;
    return {
      cacheHit: false,
      compressed: true,
      tokenReduction: reduction,
      costMultiplier: settings.compressionRatio,
    };
  }

  return { cacheHit: false, compressed: false, tokenReduction: 0, costMultiplier: 1.0 };
}

export function clearCache(): void {
  promptCache.clear();
}
