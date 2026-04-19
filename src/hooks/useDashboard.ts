import { useState, useCallback } from 'react';
import { useStats } from './useStats';
import type { AppSettings, TimePeriod } from '@/types';

export function useDashboard() {
  const stats = useStats();
  const [resetting, setResetting] = useState(false);
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  const resetStats = useCallback(async () => {
    setResetting(true);
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setResetMsg('Statistics reset!');
        stats.refresh();
      }
    } finally {
      setResetting(false);
      setTimeout(() => setResetMsg(null), 3000);
    }
  }, [stats]);

  const saveSettings = useCallback(async (settings: Partial<AppSettings>) => {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    return res.json();
  }, []);

  const loadSettings = useCallback(async (): Promise<AppSettings | null> => {
    const res = await fetch('/api/settings');
    const json = await res.json();
    return json.success ? json.data : null;
  }, []);

  return { ...stats, resetting, resetMsg, resetStats, saveSettings, loadSettings };
}
