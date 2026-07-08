import { NextRequest, NextResponse } from 'next/server';
import { getGastosBySlug, getPeriodos, getGastos } from '@/lib/notion';
export const dynamic = 'force-dynamic';
export async function GET(request: NextRequest) {
  try {
    const slug = request.nextUrl.searchParams.get('periodo');
    if (!slug) {
      const periodos = await getPeriodos();
      if (periodos.length === 0) return NextResponse.json({ gastos: [], periodo: null });
      const latest = periodos[periodos.length - 1];
      const gastos = await getGastos(latest.databaseId);
      return NextResponse.json({ gastos, periodo: latest });
    }
    const result = await getGastosBySlug(slug);
    if (!result) return NextResponse.json({ error: 'Periodo no encontrado' }, { status: 404 });
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
