'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useExclusiones(periodoSlug?: string) {
  const slug = periodoSlug || '_default';
  const { data, mutate } = useSWR<{ ids: string[] }>(
    `/api/exclusiones?periodo=${slug}`,
    fetcher
  );
  const ids = data?.ids || [];

  const toggle = async (id: string) => {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    // Optimistic
    mutate({ ids: next }, false);
    await fetch('/api/exclusiones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ periodo: slug, ids: next }),
    });
    mutate();
  };

  const setMany = async (newIds: string[]) => {
    mutate({ ids: newIds }, false);
    await fetch('/api/exclusiones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ periodo: slug, ids: newIds }),
    });
    mutate();
  };

  return { excluidos: ids, toggle, setMany, mutate };
}
