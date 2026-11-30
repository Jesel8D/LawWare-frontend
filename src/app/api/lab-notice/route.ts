import { NextResponse } from 'next/server';
import { getLabNotice } from '@/lib/api/backend';
import { apiError } from '@/lib/api/vertical';

export async function GET() {
  if (process.env.NODE_ENV !== 'development' || process.env.LAWWARE_PRIVACY_LAB !== '1') return NextResponse.json({ error: 'SERVICE_UNAVAILABLE' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  try { return NextResponse.json(await getLabNotice(), { headers: { 'Cache-Control': 'no-store' } }); }
  catch (error) { return apiError(error); }
}
