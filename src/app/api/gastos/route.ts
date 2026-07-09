import { NextRequest, NextResponse } from 'next/server';
import { getGastosBySlug, getPeriodos, getGastos, updateGastoProperties } from '@/lib/notion';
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

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ids, cuenta, categoria, titular } = body;
    
    const targetIds = ids || (id ? [id] : []);
    if (targetIds.length === 0 || (cuenta === undefined && categoria === undefined && titular === undefined)) {
      return NextResponse.json({ error: 'Faltan datos' }, { status: 400 });
    }
    
    await Promise.all(targetIds.map((targetId: string) => updateGastoProperties(targetId, { cuenta, categoria, titular })));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
