import { NextRequest, NextResponse } from 'next/server';
import { getExclusiones, setExclusiones } from '@/lib/exclusiones';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('periodo') || '_default';
  return NextResponse.json({ ids: getExclusiones(slug) });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const slug = body.periodo || '_default';
    const ids: string[] = Array.isArray(body.ids) ? body.ids : [];
    setExclusiones(slug, ids);
    return NextResponse.json({ success: true, ids });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
