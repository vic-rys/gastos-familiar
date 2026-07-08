import { NextResponse } from 'next/server';
import { getPeriodos } from '@/lib/notion';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const periodos = await getPeriodos();
    return NextResponse.json(periodos);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
