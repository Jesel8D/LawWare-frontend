import { NextResponse } from 'next/server';
import { getOwnProfile } from '@/lib/api/backend';
import { accessToken, apiError } from '@/lib/api/vertical';

export async function GET() {
  try {
    return NextResponse.json(await getOwnProfile(await accessToken()), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return apiError(error); }
}
