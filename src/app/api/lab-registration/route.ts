import { randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { labRegistration } from '@/lib/api/backend';
import { accessToken, apiError, validOrigin } from '@/lib/api/vertical';
import { authConfigured } from '@/lib/auth/auth0';

const name = 'lawware_lab_preregistration';
const enabled = () => process.env.NODE_ENV === 'development' && process.env.LAWWARE_PRIVACY_LAB === '1' && process.env.LAWWARE_OPEN_ACADEMIC_REGISTRATION === '1' && process.env.LAWWARE_LAB_ENV === 'integrado';
const unavailable = () => NextResponse.json({ error:'SERVICE_UNAVAILABLE' }, { status:503, headers:{ 'Cache-Control':'no-store' } });
export async function GET(request: NextRequest) {
  if (!enabled()) return unavailable();
  const secret = request.cookies.get(name)?.value;
  if (!secret && process.env.LAWWARE_LAB_ENV === 'integrado') {
    if(!authConfigured())return unavailable();
    try { await labRegistration('readiness',''); } catch (error) { return apiError(error); }
  }
  if (!secret) {
    const response = NextResponse.json({ estado:'PREPARADO' }, { headers:{ 'Cache-Control':'no-store' } });
    response.cookies.set(name, randomBytes(32).toString('base64url'), { httpOnly:true, sameSite:'lax', secure:false, path:'/api/lab-registration', maxAge:86400 });
    return response;
  }
  try { return NextResponse.json(await labRegistration('session', secret), { headers:{ 'Cache-Control':'no-store' } }); }
  catch (error) { return apiError(error); }
}
export async function POST(request: NextRequest) {
  if (!enabled()) return unavailable();
  if (!validOrigin(request)) return NextResponse.json({ error:'FORBIDDEN' }, { status:403 });
  const secret = request.cookies.get(name)?.value;
  if (!secret) return NextResponse.json({ error:'SESSION_REQUIRED' }, { status:400 });
  const reader = request.body?.getReader();
  if (!reader) return NextResponse.json({ error:'INVALID_INPUT' }, { status:400 });
  const chunks: Uint8Array[] = []; let size = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > 16384) { await reader.cancel(); return NextResponse.json({ error:'PAYLOAD_TOO_LARGE' }, { status:413 }); } chunks.push(value); }
  const bytes = new Uint8Array(size); let offset = 0; for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  let input: unknown; try { input = JSON.parse(new TextDecoder().decode(bytes)); } catch { input = null; }
  const parsed = z.discriminatedUnion('action', [z.object({ action:z.literal('start') }).strict(), z.object({ action:z.literal('link') }).strict(), z.object({ action:z.literal('decisions'), decisiones:z.array(z.object({ id:z.string().uuid(), aceptada:z.boolean() }).strict()).max(100) }).strict()]).safeParse(input);
  if (!parsed.success) return NextResponse.json({ error:'INVALID_INPUT' }, { status:400 });
  try {
    const result = parsed.data.action === 'start' ? await labRegistration('presentation', secret, { tipo:'SIMPLIFICADO' }) : parsed.data.action === 'link' ? await labRegistration('link', secret, {}, await accessToken()) : await labRegistration('decisions', secret, { decisiones:parsed.data.decisiones });
    return NextResponse.json(result, { headers:{ 'Cache-Control':'no-store' } });
  } catch (error) { return apiError(error); }
}
