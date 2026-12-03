import { NextResponse, type NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const base = process.env.LAWWARE_BACKEND_URL;
  const app = process.env.APP_BASE_URL;
  if (!base || !app || request.headers.get('sec-fetch-site') === 'cross-site') return NextResponse.redirect(new URL('/acceso', request.url));
  try {
    const backend = new URL(base);
    const origin = new URL(app).origin;
    const response = await fetch(new URL('/api/v1/authentication/sign-out', backend), {
      method: 'POST', headers: { Origin: origin, Cookie: request.headers.get('cookie') ?? '' },
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000),
    });
    const redirect = NextResponse.redirect(new URL('/acceso', request.url));
    for (const cookie of response.headers.getSetCookie()) redirect.headers.append('Set-Cookie', cookie);
    return redirect;
  } catch { return NextResponse.redirect(new URL('/acceso', request.url)); }
}
