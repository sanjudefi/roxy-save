import { useState, useEffect, useCallback, useRef } from 'react';
import type { DashboardData, TimePeriod } from '@/types';

export function useStats(refreshInterval = 10_000) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<TimePeriod>('24h');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetch = useCallback(async (p: TimePeriod) => {
    try {
      const res = await window.fetch(`/api/stats?period=${p}`);
      const json = await res.json();
      if (json.success) setData(json.data);
      else setError(json.error ?? 'Failed to load stats');
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(period);
    timerRef.current = setInterval(() => fetch(period), refreshInterval);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [fetch, period, refreshInterval]);

  return { data, loading, error, period, setPeriod, refresh: () => fetch(period) };
}
