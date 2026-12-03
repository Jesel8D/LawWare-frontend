import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { labRegistration } from '@/lib/api/backend';
import { accessToken, apiError, validOrigin } from '@/lib/api/vertical';

const name = 'lawware_lab_preregistration';
const legalAcceptanceName = 'lawware_lab_legal_acceptance';
const termsVersion = '2026-10-30';
const enabled = () => process.env.NODE_ENV === 'development' && process.env.LAWWARE_PRIVACY_LAB === '1' && process.env.LAWWARE_OPEN_ACADEMIC_REGISTRATION === '1' && process.env.LAWWARE_LAB_ENV === 'integrado';
const unavailable = () => NextResponse.json({ error:'SERVICE_UNAVAILABLE' }, { status:503, headers:{ 'Cache-Control':'no-store' } });
type RegistrationSession = { confirmado?:boolean; aviso?:{id_aviso:string;version:string} };
type LegalAcceptance = { sessionHash:string; noticeId:string; noticeVersion:string; termsVersion:string; acceptedAt:number };
function acceptanceValue(secret:string, aviso:{id_aviso:string;version:string}) {
  const signingKey = process.env.LAWWARE_LEGAL_ACCEPTANCE_SECRET;
  if (!signingKey || signingKey.length < 32) throw new Error('LEGAL_ACCEPTANCE_SIGNING_UNAVAILABLE');
  const payload:LegalAcceptance = { sessionHash:createHash('sha256').update(secret).digest('hex'), noticeId:aviso.id_aviso, noticeVersion:aviso.version, termsVersion, acceptedAt:Date.now() };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', signingKey).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}
function hasValidAcceptance(value:string|undefined, secret:string, aviso:{id_aviso:string;version:string}|undefined) {
  const signingKey = process.env.LAWWARE_LEGAL_ACCEPTANCE_SECRET;
  if (!value || !signingKey || signingKey.length < 32 || !aviso) return false;
  const [encoded, signature, extra] = value.split('.');
  if (!encoded || !signature || extra !== undefined) return false;
  const expected = createHmac('sha256', signingKey).update(encoded).digest();
  let received:Buffer;
  try { received = Buffer.from(signature, 'base64url'); } catch { return false; }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as LegalAcceptance;
    return payload.sessionHash === createHash('sha256').update(secret).digest('hex')
      && payload.noticeId === aviso.id_aviso && payload.noticeVersion === aviso.version
      && payload.termsVersion === termsVersion && Number.isSafeInteger(payload.acceptedAt)
      && payload.acceptedAt <= Date.now() && Date.now() - payload.acceptedAt <= 86400_000;
  } catch { return false; }
}
export async function GET(request: NextRequest) {
  if (!enabled()) return unavailable();
  const secret = request.cookies.get(name)?.value;
  if (!secret && process.env.LAWWARE_LAB_ENV === 'integrado') {
    try { await labRegistration('readiness',''); } catch (error) { return apiError(error); }
  }
  if (!secret) {
    const response = NextResponse.json({ estado:'PREPARADO' }, { headers:{ 'Cache-Control':'no-store' } });
    response.cookies.set(name, randomBytes(32).toString('base64url'), { httpOnly:true, sameSite:'lax', secure:false, path:'/api', maxAge:86400 });
    return response;
  }
  try {
    const result = await labRegistration('session', secret) as RegistrationSession;
    return NextResponse.json({ ...result, ...(result.aviso ? { aceptacion_legal:hasValidAcceptance(request.cookies.get(legalAcceptanceName)?.value, secret, result.aviso) } : {}) }, { headers:{ 'Cache-Control':'no-store' } });
  }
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
  const parsed = z.discriminatedUnion('action', [z.object({ action:z.literal('start') }).strict(), z.object({ action:z.literal('link') }).strict(), z.object({ action:z.literal('decisions'), decisiones:z.array(z.object({ id:z.string().uuid(), aceptada:z.boolean() }).strict()).max(100) }).strict(), z.object({ action:z.literal('accept-legal'), acepta_aviso:z.literal(true), acepta_terminos:z.literal(true) }).strict()]).safeParse(input);
  if (!parsed.success) return NextResponse.json({ error:'INVALID_INPUT' }, { status:400 });
  try {
    if (parsed.data.action === 'accept-legal') {
      if (!process.env.LAWWARE_LEGAL_ACCEPTANCE_SECRET || process.env.LAWWARE_LEGAL_ACCEPTANCE_SECRET.length < 32) return unavailable();
      const current = await labRegistration('session', secret) as RegistrationSession;
      if (!current.confirmado || !current.aviso) return NextResponse.json({ error:'LEGAL_ACCEPTANCE_REQUIRED' }, { status:409 });
      const response = NextResponse.json({ estado:'ACEPTACION_REGISTRADA' }, { headers:{ 'Cache-Control':'no-store' } });
      response.cookies.set(legalAcceptanceName, acceptanceValue(secret, current.aviso), { httpOnly:true, sameSite:'lax', secure:false, path:'/api', maxAge:86400 });
      return response;
    }
    if (parsed.data.action === 'link') {
      const current = await labRegistration('session', secret) as RegistrationSession;
      if (!current.confirmado || !hasValidAcceptance(request.cookies.get(legalAcceptanceName)?.value, secret, current.aviso)) return NextResponse.json({ error:'LEGAL_ACCEPTANCE_REQUIRED' }, { status:409 });
      const result = await labRegistration('link', secret, { acepta_legal:true, aceptacion_firmada:request.cookies.get(legalAcceptanceName)?.value }, await accessToken());
      const response = NextResponse.json(result, { headers:{ 'Cache-Control':'no-store' } });
      response.cookies.delete(legalAcceptanceName);
      return response;
    }
    const result = parsed.data.action === 'start' ? await labRegistration('presentation', secret, { tipo:'SIMPLIFICADO' }) : await labRegistration('decisions', secret, { decisiones:parsed.data.decisiones });
    return NextResponse.json(result, { headers:{ 'Cache-Control':'no-store' } });
  } catch (error) { return apiError(error); }
}
