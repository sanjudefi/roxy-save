import { useState, useCallback } from 'react';
import type { ApiResponse } from '@/types';

interface UseAPIState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useAPI<T>() {
  const [state, setState] = useState<UseAPIState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const request = useCallback(
    async (url: string, options?: RequestInit): Promise<T | null> => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await fetch(url, {
          headers: { 'Content-Type': 'application/json' },
          ...options,
        });
        const json: ApiResponse<T> = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error ?? `HTTP ${res.status}`);
        }
        setState({ data: json.data ?? null, loading: false, error: null });
        return json.data ?? null;
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error';
        setState((s) => ({ ...s, loading: false, error: msg }));
        return null;
      }
    },
    [],
  );

  return { ...state, request };
}
