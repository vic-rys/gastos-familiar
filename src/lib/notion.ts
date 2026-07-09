import type { Gasto, Periodo } from '@/types';

const NOTION_API_KEY = process.env.NOTION_API_KEY!;
const HEADERS = {
  'Authorization': `Bearer ${NOTION_API_KEY}`,
  'Notion-Version': '2022-06-28',
  'Content-Type': 'application/json',
};

let periodosCache: Periodo[] | null = null;
let periodosCacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000;

async function notionFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { ...options, headers: HEADERS });
  if (!res.ok) throw new Error(`Notion API error: ${res.status} ${res.statusText}`);
  return res.json();
}

export async function getPeriodos(): Promise<Periodo[]> {
  const now = Date.now();
  if (periodosCache && now - periodosCacheTime < CACHE_TTL) return periodosCache;

  const data = await notionFetch('https://api.notion.com/v1/search', {
    method: 'POST',
    body: JSON.stringify({ filter: { value: 'database', property: 'object' } }),
  });

  const MESES: Record<string, number> = {
    enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6,
    julio: 7, agosto: 8, septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
  };

  // Deriva una clave cronológica ordenable (YYYYMM) a partir del nombre del periodo.
  // Toma el ÚLTIMO mes mencionado (p.ej. "Mayo - Junio 2026" -> junio 2026).
  function claveCronologica(nombre: string): number {
    const lower = nombre.toLowerCase();
    const anioMatch = lower.match(/(\d{4})/);
    const anio = anioMatch ? parseInt(anioMatch[1]) : 0;
    let mes = 0;
    for (const [nombreMes, num] of Object.entries(MESES)) {
      if (lower.includes(nombreMes)) mes = num; // se queda con el último encontrado
    }
    return anio * 100 + mes;
  }

  const periodos: Periodo[] = data.results
    .filter((r: any) => {
      const title = r.title?.[0]?.plain_text || '';
      return title.includes('Gastos de');
    })
    .map((r: any) => {
      const nombre = (r.title?.[0]?.plain_text || 'Sin nombre').replace('💸 ', '').replace('Gastos de ', '');
      const slug = nombre.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      return { id: r.id, databaseId: r.id, nombre, slug };
    })
    .sort((a: Periodo, b: Periodo) => claveCronologica(a.nombre) - claveCronologica(b.nombre));

  periodosCache = periodos;
  periodosCacheTime = now;
  return periodos;
}

export async function getGastos(databaseId: string): Promise<Gasto[]> {
  const allResults: any[] = [];
  let hasMore = true;
  let startCursor: string | undefined;

  while (hasMore) {
    const body: any = {
      sorts: [{ property: 'Fecha', direction: 'descending' }],
    };
    if (startCursor) body.start_cursor = startCursor;

    const data = await notionFetch(`https://api.notion.com/v1/databases/${databaseId}/query`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    allResults.push(...data.results);
    hasMore = data.has_more;
    startCursor = data.next_cursor ?? undefined;
  }

  return allResults.map((page: any) => {
    const p = page.properties;
    return {
      id: page.id,
      descripcion: p['Descripción']?.title?.[0]?.plain_text || '',
      total: p['Total']?.number || 0,
      categoria: p['Categoría']?.select?.name || 'Sin categoría',
      titular: p['Titular']?.select?.name || 'Sin asignar',
      cuenta: p['Cuenta']?.select?.name || 'Sin asignar',
      formaPago: p['Forma de Pago']?.select?.name || '',
      fecha: p['Fecha']?.date?.start || '',
      destino: p['Destino']?.select?.name || 'Sin asignar',
      moneda: p['Moneda']?.select?.name || 'MXN',
      iva: p['IVA']?.number || 0,
      tienda: p['Tienda']?.rich_text?.[0]?.plain_text || '',
      facturado: p['Facturado ✓']?.checkbox || false,
      notas: p['Notas']?.rich_text?.[0]?.plain_text || '',
      ticket: p['No. Ticket']?.rich_text?.[0]?.plain_text || '',
    };
  });
}

export async function getGastosBySlug(slug: string) {
  const periodos = await getPeriodos();
  const periodo = periodos.find(p => p.slug === slug);
  if (!periodo) return null;
  const gastos = await getGastos(periodo.databaseId);
  return { periodo, gastos };
}

export async function updateGastoProperties(pageId: string, updates: { cuenta?: string, categoria?: string, titular?: string }) {
  const properties: any = {};
  if (updates.cuenta !== undefined) {
    properties['Cuenta'] = { select: updates.cuenta === 'Sin asignar' || updates.cuenta === 'Sin categoría' ? null : { name: updates.cuenta } };
  }
  if (updates.categoria !== undefined) {
    properties['Categoría'] = { select: updates.categoria === 'Sin categoría' || updates.categoria === 'Sin asignar' ? null : { name: updates.categoria } };
  }
  if (updates.titular !== undefined) {
    properties['Titular'] = { select: updates.titular === 'Sin asignar' ? null : { name: updates.titular } };
  }
  return notionFetch(`https://api.notion.com/v1/pages/${pageId}`, {
    method: 'PATCH',
    body: JSON.stringify({ properties }),
  });
}
