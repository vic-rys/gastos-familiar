import { NextRequest, NextResponse } from 'next/server';
import { getLimites, setLimites } from '@/lib/limites';
export async function GET() {
  return NextResponse.json(getLimites());
}
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    setLimites(body);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
