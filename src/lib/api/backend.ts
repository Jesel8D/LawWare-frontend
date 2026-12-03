import { z } from 'zod';

const health = z.object({ status: z.literal('ok') });
const identity = z.object({ id_usuario: z.string().uuid(), estado: z.literal('ACTIVO') });
export type Identity = z.infer<typeof identity>;
export class BackendError extends Error {
  constructor(public readonly status: number, public readonly code: string) { super(code); }
}
function baseUrl() {
  const raw = process.env.LAWWARE_BACKEND_URL;
  if (!raw) throw new BackendError(503, 'BACKEND_NOT_CONFIGURED');
  const url = new URL(raw);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new BackendError(503, 'INVALID_BACKEND_URL');
  if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:') throw new BackendError(503, 'INVALID_BACKEND_URL');
  return url.origin;
}
async function verifyLab() {
  const expected = process.env.LAWWARE_LAB_ENV;
  if (!expected) return;
  if (!['academico', 'registro','administracion','usuarios-dilemas','integrado'].includes(expected) || process.env.NODE_ENV !== 'development') throw new BackendError(503, 'LAB_CONFIGURATION_INVALID');
  const response = await fetch(`${baseUrl()}/health`, { cache:'no-store', redirect:'error', signal:AbortSignal.timeout(5000) });
  const health = await response.json() as { lab?:string };
  if (!response.ok || health.lab !== expected) throw new BackendError(503, 'LAB_MISMATCH');
}
async function request(path: string, token?: string, body?: object) {
  let response: Response;
  try { await verifyLab(); response = await fetch(`${baseUrl()}${path}`, { method: body ? 'POST' : 'GET', headers: { ...(token ? { Cookie: token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000) }); }
  catch (error) { if (error instanceof BackendError) throw error; throw new BackendError(503, 'BACKEND_UNAVAILABLE'); }
  if (!response.ok) throw new BackendError(response.status, 'BACKEND_REJECTED');
  try { return await response.json(); } catch { throw new BackendError(502, 'INVALID_BACKEND_RESPONSE'); }
}
export async function getHealth() { const parsed = health.safeParse(await request('/health')); if (!parsed.success) throw new BackendError(502, 'INVALID_BACKEND_RESPONSE'); return parsed.data; }
export async function getIdentity(token: string): Promise<Identity> { const parsed = identity.safeParse(await request('/api/v1/auth/me', token)); if (!parsed.success) throw new BackendError(502, 'INVALID_BACKEND_RESPONSE'); return parsed.data; }
export async function getAccountState(token: string) { const schema=z.object({estado:z.enum(['PENDIENTE_REGISTRO','ACTIVO','BLOQUEADO','INACTIVO','ANONIMIZADO'])}); const parsed=schema.safeParse(await request('/api/v1/auth/status',token)); if(!parsed.success)throw new BackendError(502,'INVALID_BACKEND_RESPONSE');return parsed.data; }
export async function getOwnProfile(token: string) {
  const schema = z.object({ nombre: z.string(), correo: z.string(), estado: z.literal('ACTIVO') });
  const result = schema.safeParse(await request('/api/v1/users/me', token));
  if (!result.success) throw new BackendError(502, 'INVALID_BACKEND_RESPONSE');
  return result.data;
}
const cap = z.object({ roles: z.array(z.string()), capabilities: z.array(z.enum(['ACADEMIC_READ','ACADEMIC_PROGRESS','CONTENT_MANAGE','ADMIN_ACCESS','PRIVACY_NOTICE_READ','ADMIN_CONTENT_READ','ADMIN_MODULE_CREATE','ADMIN_MODULE_EDIT','ADMIN_LESSON_CREATE','ADMIN_LESSON_EDIT','ADMIN_CONTENT_PUBLISH','ADMIN_USERS_READ','ADMIN_USERS_ACTIVATE','ADMIN_ROLES_READ','DILEMMA_READ','DILEMMA_RESPOND','ADMIN_DILEMMA_READ','ADMIN_DILEMMA_CREATE','ADMIN_DILEMMA_EDIT','ADMIN_DILEMMA_PUBLISH'])) });
const moduleSchema = z.object({ id_modulo: z.string().uuid(), titulo: z.string(), descripcion: z.string(), nivel: z.string(), orden: z.number() });
const lessonSchema = z.object({ id_leccion_version: z.string().uuid(), id_leccion: z.string().uuid(), titulo: z.string(), orden: z.number().optional(), id_modulo: z.string().uuid().optional(), contenido: z.string().optional() });
const progressSchema = z.object({ id_leccion_version: z.string().uuid(), estado: z.enum(['EN_PROGRESO','COMPLETADA']), fecha_inicio: z.string().nullable(), fecha_completado: z.string().nullable() });
function parse<T>(schema: z.ZodType<T>, value: unknown): T { const parsed = schema.safeParse(value); if (!parsed.success) throw new BackendError(502, 'INVALID_BACKEND_RESPONSE'); return parsed.data; }
export async function getCapabilities(token: string) { return parse(cap, await request('/api/v1/auth/capabilities', token)); }
export async function getModules(token: string) { return parse(z.object({ items: z.array(moduleSchema) }), await request('/api/v1/academic/modules', token)); }
export async function getLessons(token: string, id: string) { return parse(z.object({ items: z.array(lessonSchema) }), await request(`/api/v1/academic/modules/${encodeURIComponent(id)}/lessons`, token)); }
export async function getLesson(token: string, id: string) { return parse(lessonSchema.extend({ contenido: z.string(), id_modulo: z.string().uuid() }), await request(`/api/v1/academic/lessons/${encodeURIComponent(id)}`, token)); }
export async function getProgress(token: string) { return parse(z.object({ items: z.array(progressSchema) }), await request('/api/v1/academic/progress', token)); }
export async function setProgress(token: string, id: string, estado: 'EN_PROGRESO' | 'COMPLETADA') { return parse(progressSchema, await request(`/api/v1/academic/lessons/${encodeURIComponent(id)}/progress`, token, { estado })); }
const evaluationSchema = z.object({ id_evaluacion_version:z.string().uuid(), id_evaluacion:z.string().uuid(), numero_version:z.number().int(), titulo:z.string(), descripcion:z.string().nullable() });
const evaluationQuestionSchema = z.object({ id_pregunta:z.string().uuid(), texto:z.string(), tipo_pregunta:z.enum(['OPCION_MULTIPLE','COMPLETAR']), orden:z.number().int(), opciones:z.array(z.object({ id_opcion_pregunta:z.string().uuid(), texto:z.string(), orden:z.number().int() })) });
const evaluationAnswerSchema = z.union([
  z.object({ id_pregunta:z.string().uuid(), id_opcion_pregunta:z.string().uuid() }).strict(),
  z.object({ id_pregunta:z.string().uuid(), respuesta_texto:z.string().trim().min(1).max(2000) }).strict(),
]);
export type EvaluationAnswer = z.infer<typeof evaluationAnswerSchema>;
export async function getEvaluations(token:string) { return parse(z.object({items:z.array(evaluationSchema)}),await request('/api/v1/academic/evaluations',token)); }
export async function getEvaluationQuestions(token:string,id:string) { return parse(evaluationSchema.extend({preguntas:z.array(evaluationQuestionSchema)}),await request(`/api/v1/academic/evaluations/${encodeURIComponent(id)}/questions`,token)); }
export async function submitEvaluation(token:string,id:string,respuestas:EvaluationAnswer[]) {
  const body={respuestas:evaluationAnswerSchema.array().min(1).max(100).parse(respuestas)};
  return parse(z.object({id_intento:z.string().uuid(),estado:z.literal('FINALIZADO'),puntuacion_obtenida:z.number(),puntaje_total:z.number()}),await request(`/api/v1/academic/evaluations/${encodeURIComponent(id)}/submit`,token,body));
}
const noticeSchema = z.object({ id_aviso:z.string().uuid(), tipo_aviso:z.string(), version:z.string(), contenido:z.string(), fecha_vigencia:z.string().nullable(), finalidades:z.array(z.object({ id_finalidad:z.string().uuid(), nombre:z.string(), descripcion:z.string(), es_necesaria_servicio:z.boolean(), requiere_consentimiento:z.boolean(), orden:z.number() })) });
export async function getNotice(token: string, type: 'INTEGRAL'|'SIMPLIFICADO'|'CORTO') { return parse(noticeSchema, await request(`/api/v1/privacy/notices/current?type=${encodeURIComponent(type)}`, token)); }
export async function getPublicNotice(type: 'INTEGRAL'|'SIMPLIFICADO'|'CORTO') { return parse(noticeSchema.extend({ entorno:z.enum(['LABORATORIO','PUBLICADO']) }), await request(`/api/v1/privacy/notices/current?type=${encodeURIComponent(type)}`)); }
export async function getLabNotice() {
  return getPublicNotice('INTEGRAL');
}
export async function getLabAccount(token:string) {
  return parse(z.object({estado:z.enum(['NO_VINCULADA','PENDIENTE_REGISTRO','ACTIVO','BLOQUEADO','INACTIVO','ANONIMIZADO'])}),await request('/api/v1/privacy/lab/account',token));
}
export async function labRegistration(path: 'presentation'|'session'|'decisions'|'link'|'readiness', secret: string, body?: object, token?: string) {
  let response: Response;
  try {
    await verifyLab();
    response = await fetch(`${baseUrl()}/api/v1/privacy/lab/${path}`, { method: body ? 'POST' : 'GET', headers: { 'X-Lab-Session': secret, ...(token ? { Cookie:token } : {}), ...(body ? { 'Content-Type':'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), cache:'no-store', redirect:'error', signal:AbortSignal.timeout(5000) });
  } catch (error) { if (error instanceof BackendError) throw error; throw new BackendError(503, 'BACKEND_UNAVAILABLE'); }
  if (!response.ok) throw new BackendError(response.status, 'BACKEND_REJECTED');
  try { return await response.json() as unknown; } catch { throw new BackendError(502, 'INVALID_BACKEND_RESPONSE'); }
}
export async function adminRequest(path:string, method:'GET'|'POST'|'PATCH', token:string, body?:unknown, query='') {
  if (!/^session-state$|^modules(?:\/summary|\/[0-9a-f-]{36}(?:\/lessons|\/publish)?)?$|^lessons\/[0-9a-f-]{36}(?:\/publish)?$|^users(?:\/summary|\/[0-9a-f-]{36}(?:\/roles|\/activate)?)?$|^dilemmas(?:\/[0-9a-f-]{36}(?:\/publish)?)?$/i.test(path) || (query && path!=='users')) throw new BackendError(400,'INVALID_INPUT');
  let response:Response;
  try { await verifyLab(); response=await fetch(`${baseUrl()}/api/v1/admin/${path}${query}`,{method,headers:{Cookie:token,...(body!==undefined?{'Content-Type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)}); }
  catch(error){if(error instanceof BackendError)throw error;throw new BackendError(503,'BACKEND_UNAVAILABLE');}
  if(!response.ok)throw new BackendError(response.status,'BACKEND_REJECTED');
  try{return await response.json() as unknown;}catch{throw new BackendError(502,'INVALID_BACKEND_RESPONSE');}
}
export async function dilemmaRequest(path:string,method:'GET'|'POST',token:string,body?:unknown) {
  if(!/^(?:|[0-9a-f-]{36}\/start|sessions\/[0-9a-f-]{36}(?:\/decisions)?)$/i.test(path))throw new BackendError(400,'INVALID_INPUT');
  let response:Response;
  try{await verifyLab();response=await fetch(`${baseUrl()}/api/v1/dilemmas${path?'/'+path:''}`,{method,headers:{Cookie:token,...(body!==undefined?{'Content-Type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});}catch(error){if(error instanceof BackendError)throw error;throw new BackendError(503,'BACKEND_UNAVAILABLE');}
  if(!response.ok){
    const payload=await response.json().catch(()=>null) as {error?:string}|null;
    const code=payload?.error==='DILEMMA_CONSENT_REQUIRED'?'DILEMMA_CONSENT_REQUIRED':'BACKEND_REJECTED';
    throw new BackendError(response.status,code);
  }
  try{return await response.json() as unknown;}catch{throw new BackendError(502,'INVALID_BACKEND_RESPONSE');}
}
