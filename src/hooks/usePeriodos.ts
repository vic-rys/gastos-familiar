'use client';
import useSWR from 'swr';
import type { Periodo } from '@/types';
const fetcher = (url: string) => fetch(url).then(r => r.json());
export function usePeriodos() {
  const { data, error, isLoading } = useSWR<Periodo[]>('/api/periodos', fetcher, { refreshInterval: 300000 });
  return { periodos: Array.isArray(data) ? data : [], isLoading, isError: !!error || (data && !Array.isArray(data)) };
}
