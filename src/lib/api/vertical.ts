import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { BackendError } from '@/lib/api/backend';

export async function accessToken(): Promise<string> {
  const sessionCookie = (await cookies()).getAll()
    .filter(cookie => cookie.name.toLowerCase().includes('better-auth'))
    .map(cookie => `${cookie.name}=${cookie.value}`).join('; ');
  if (!sessionCookie) throw new BackendError(401, 'UNAUTHENTICATED');
  return sessionCookie;
}
export function apiError(error: unknown) {
  const status = error instanceof BackendError && [400,401,403,404,409,410,500,502,503].includes(error.status) ? error.status : 503;
  const codes: Record<number,string> = { 400:'INVALID_INPUT',401:'UNAUTHENTICATED',403:'FORBIDDEN',404:'NOT_FOUND',409:'OPERATION_CONFLICT',410:'PREREGISTRATION_EXPIRED',500:'BACKEND_ERROR',502:'INVALID_BACKEND_RESPONSE',503:'SERVICE_UNAVAILABLE' };
  const code = error instanceof BackendError && error.code === 'DILEMMA_CONSENT_REQUIRED' ? error.code : codes[status];
  return NextResponse.json({ error: code }, { status, headers: { 'Cache-Control':'no-store' } });
}
export function validOrigin(request: Request) {
  try { const allowed = new URL(process.env.APP_BASE_URL ?? ''); return request.headers.get('origin') === allowed.origin && request.headers.get('sec-fetch-site') !== 'cross-site'; }
  catch { return false; }
}
