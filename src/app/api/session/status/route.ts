import { NextResponse } from 'next/server';
import { getAccountState } from '@/lib/api/backend';
import { accessToken, apiError } from '@/lib/api/vertical';

export async function GET() {
  try { return NextResponse.json(await getAccountState(await accessToken()), { headers: { 'Cache-Control': 'no-store' } }); }
  catch (error) { return apiError(error); }
}
