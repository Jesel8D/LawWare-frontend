import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getPublicNotice } from '@/lib/api/backend';
import { apiError } from '@/lib/api/vertical';

export const dynamic = 'force-dynamic';
export async function GET(request: NextRequest) {
  const type = z.enum(['INTEGRAL','SIMPLIFICADO']).safeParse(request.nextUrl.searchParams.get('type'));
  if (!type.success) return NextResponse.json({ error:'INVALID_INPUT' }, { status:400, headers:{ 'Cache-Control':'no-store' } });
  try { return NextResponse.json(await getPublicNotice(type.data), { headers:{ 'Cache-Control':'no-store' } }); }
  catch (error) { return apiError(error); }
}
