import { NextResponse, type NextRequest } from 'next/server';
import { BackendError } from '@/lib/api/backend';

const allowed = new Set(['sign-in/email', 'sign-up/email', 'sign-out', 'get-session']);

function backendOrigin() {
  const value = process.env.LAWWARE_BACKEND_URL;
  if (!value) throw new BackendError(503, 'BACKEND_NOT_CONFIGURED');
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash || (process.env.NODE_ENV === 'production' && url.protocol !== 'https:')) throw new BackendError(503, 'BACKEND_URL_INVALID');
  return url.origin;
}

async function proxy(request: NextRequest, context: { params: Promise<{ segments: string[] }> }) {
  const origin = process.env.APP_BASE_URL;
  const trustedOrigin = origin ? new URL(origin).origin : '';
  const suppliedOrigin = request.headers.get('origin');
  const sameOriginFetch = request.headers.get('sec-fetch-site') === 'same-origin' && request.nextUrl.origin === trustedOrigin;
  if (!trustedOrigin || request.headers.get('sec-fetch-site') === 'cross-site'
    || (suppliedOrigin ? suppliedOrigin !== trustedOrigin : !sameOriginFetch)
    || (request.method === 'POST' && !suppliedOrigin)) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }
  const { segments } = await context.params;
  const endpoint = segments.join('/');
  if (!allowed.has(endpoint)) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

  let body: ArrayBuffer | undefined;
  if (request.method === 'POST') {
    const contentLength = Number(request.headers.get('content-length') ?? 0);
    if (contentLength > 16384) return NextResponse.json({ error: 'PAYLOAD_TOO_LARGE' }, { status: 413 });
    body = await request.arrayBuffer();
    if (body.byteLength > 16384) return NextResponse.json({ error: 'PAYLOAD_TOO_LARGE' }, { status: 413 });
  }
  const headers = new Headers({ Origin: trustedOrigin, Accept: 'application/json' });
  const allowedCookies = request.cookies.getAll().filter(({name}) =>
    /^(__Secure-|__Host-)?better-auth\./i.test(name) || name === 'lawware_lab_legal_acceptance',
  );
  if (allowedCookies.length) headers.set('Cookie', allowedCookies.map(cookie => `${cookie.name}=${cookie.value}`).join('; '));
  const type = request.headers.get('content-type');
  if (type?.toLowerCase().startsWith('application/json')) headers.set('Content-Type', 'application/json');
  const preregistration = request.cookies.get('lawware_lab_preregistration')?.value;
  if (preregistration) headers.set('X-Lab-Session', preregistration);
  const url = new URL(`/api/v1/authentication/${endpoint}`, backendOrigin());
  try {
    const upstream = await fetch(url, { method: request.method, headers, ...(body ? { body } : {}), cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000) });
    const responseHeaders = new Headers({ 'Cache-Control': 'no-store', 'Content-Type': upstream.headers.get('content-type') ?? 'application/json' });
    for (const value of upstream.headers.getSetCookie()) responseHeaders.append('Set-Cookie', value);
    return new Response(await upstream.arrayBuffer(), { status: upstream.status, headers: responseHeaders });
  } catch {
    return NextResponse.json({ error: 'AUTH_SERVICE_UNAVAILABLE' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}

export const GET = proxy;
export const POST = proxy;
