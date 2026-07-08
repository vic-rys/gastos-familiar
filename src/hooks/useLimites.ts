'use client';
import useSWR from 'swr';
import type { Limites } from '@/types';

const fetcher = (url: string) => fetch(url).then(r => r.json());

const FALLBACK: Limites = {
  global: 50000,
  buckets: { Amex: 30000, Nu: 20000 },
  porCategoria: {},
};

export function useLimites() {
  const { data, error, isLoading, mutate } = useSWR<Limites>('/api/limites', fetcher);
  const updateLimites = async (limites: Limites) => {
    await fetch('/api/limites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(limites),
    });
    mutate();
  };
  return { limites: data || FALLBACK, isLoading, isError: !!error, updateLimites };
}
