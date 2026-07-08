'use client';
import useSWR from 'swr';
import type { Gasto, Periodo } from '@/types';
const fetcher = (url: string) => fetch(url).then(r => r.json());
export function useGastos(periodoSlug?: string) {
  const url = periodoSlug ? `/api/gastos?periodo=${periodoSlug}` : '/api/gastos';
  const { data, error, isLoading, mutate } = useSWR<{ gastos: Gasto[]; periodo: Periodo }>(
    url, fetcher, { refreshInterval: 30000 }
  );
  return { gastos: data?.gastos || [], periodo: data?.periodo || null, isLoading, isError: !!error, mutate };
}
