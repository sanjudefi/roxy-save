import type { NextApiRequest, NextApiResponse } from 'next';
import type { ApiResponse, DashboardData, HourlyDataPoint, DailyDataPoint } from '@/types';
import { getRequests } from '@/lib/storage';
import { computeStats } from '@/utils/calculations';
import { methodGuard, withRateLimit, ok, err } from '@/lib/api-helpers';

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<DashboardData>>,
) {
  if (!methodGuard(req, res, ['GET'])) return;
  if (!withRateLimit(req, res)) return;

  try {
    const period = (req.query.period as string) ?? '24h';
    const allRequests = getRequests();

    const cutoff = getCutoff(period);
    const requests = cutoff
      ? allRequests.filter((r) => new Date(r.timestamp).getTime() >= cutoff)
      : allRequests;

    const stats = computeStats(requests);
    const hourly = buildHourly(requests);
    const daily = buildDaily(requests);

    ok(res, { stats, requests: requests.slice(0, 200), hourly, daily });
  } catch (e) {
    err(res, 'Failed to compute statistics', 500);
  }
}

function getCutoff(period: string): number | null {
  const now = Date.now();
  if (period === '24h') return now - 24 * 60 * 60 * 1000;
  if (period === '7d')  return now - 7  * 24 * 60 * 60 * 1000;
  if (period === '30d') return now - 30 * 24 * 60 * 60 * 1000;
  return null;
}

function buildHourly(requests: typeof ReturnType<typeof getRequests>): HourlyDataPoint[] {
  const map = new Map<string, HourlyDataPoint>();
  requests.forEach((r) => {
    const d = new Date(r.timestamp);
    d.setMinutes(0, 0, 0);
    const key = d.toISOString();
    const entry = map.get(key) ?? {
      hour: key,
      requests: 0,
      costBefore: 0,
      costAfter: 0,
      savings: 0,
      cacheHits: 0,
    };
    entry.requests += 1;
    entry.costBefore += r.costBefore;
    entry.costAfter += r.costAfter;
    entry.savings += r.savings;
    if (r.cacheHit) entry.cacheHits += 1;
    map.set(key, entry);
  });
  return [...map.values()].sort((a, b) => a.hour.localeCompare(b.hour));
}

function buildDaily(requests: typeof ReturnType<typeof getRequests>): DailyDataPoint[] {
  const map = new Map<string, DailyDataPoint>();
  requests.forEach((r) => {
    const key = r.timestamp.slice(0, 10);
    const entry = map.get(key) ?? {
      date: key,
      requests: 0,
      costBefore: 0,
      costAfter: 0,
      savings: 0,
      cacheHits: 0,
    };
    entry.requests += 1;
    entry.costBefore += r.costBefore;
    entry.costAfter += r.costAfter;
    entry.savings += r.savings;
    if (r.cacheHit) entry.cacheHits += 1;
    map.set(key, entry);
  });
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}
