import { afterEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/lab-registration/route';

const labRegistration = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api/backend', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/api/backend')>(),
  labRegistration,
}));

const keys = ['LAWWARE_PRIVACY_LAB','LAWWARE_OPEN_ACADEMIC_REGISTRATION','LAWWARE_LAB_ENV','APP_BASE_URL'] as const;
const original = Object.fromEntries(keys.map(key => [key,process.env[key]]));
afterEach(() => { for(const key of keys) { const value=original[key]; if(value===undefined) delete process.env[key]; else process.env[key]=value; } vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it('rechaza un rol enviado por el visitante antes de llamar servicios', async () => {
  vi.stubEnv('NODE_ENV','development'); process.env.LAWWARE_PRIVACY_LAB='1'; process.env.LAWWARE_OPEN_ACADEMIC_REGISTRATION='1'; process.env.LAWWARE_LAB_ENV='integrado'; process.env.APP_BASE_URL='http://localhost:3000';
  const fetcher=vi.fn(); vi.stubGlobal('fetch',fetcher);
  const request=new NextRequest('http://localhost:3000/api/lab-registration',{method:'POST',headers:{origin:'http://localhost:3000','sec-fetch-site':'same-origin','content-type':'application/json',cookie:`lawware_lab_preregistration=${'x'.repeat(43)}`},body:JSON.stringify({action:'start',role:'ADMIN'})});
  const response=await POST(request);
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({error:'INVALID_INPUT'});
  expect(fetcher).not.toHaveBeenCalled();
  expect(labRegistration).not.toHaveBeenCalled();
});

it('permite reanudar la presentación guardada aunque ya no haya aviso vigente', async () => {
<<<<<<< HEAD
  vi.stubEnv('NODE_ENV','development'); process.env.LAWWARE_PRIVACY_LAB='1'; process.env.LAWWARE_OPEN_ACADEMIC_REGISTRATION='1'; process.env.LAWWARE_LAB_ENV='integrado'; process.env.LAWWARE_BACKEND_URL='http://127.0.0.1:3001';
  const session={aviso:{id_aviso:'00000000-0000-4000-8000-000000000001',version:'1.1'},confirmado:true,decisiones_requeridas:true,decisiones:[],entorno:'DESARROLLO_LOCAL',aceptacion_legal:false};
  const fetcher=vi.fn().mockResolvedValueOnce(Response.json({status:'ok',lab:'integrado'})).mockResolvedValueOnce(Response.json(session)); vi.stubGlobal('fetch',fetcher);
=======
  vi.stubEnv('NODE_ENV','development'); process.env.LAWWARE_PRIVACY_LAB='1'; process.env.LAWWARE_OPEN_ACADEMIC_REGISTRATION='1'; process.env.LAWWARE_LAB_ENV='integrado';
  const session={aviso:{version:'0-lab'},confirmado:true,decisiones_requeridas:true,decisiones:[],entorno:'LABORATORIO'};
  labRegistration.mockResolvedValueOnce(session);
>>>>>>> ecf6a10 (Frontend)
  const request=new NextRequest('http://localhost:3000/api/lab-registration',{headers:{cookie:`lawware_lab_preregistration=${'x'.repeat(43)}`}});
  const result=await GET(request);
  expect(result.status).toBe(200); expect(await result.json()).toEqual(session);
  expect(labRegistration).toHaveBeenCalledExactlyOnceWith('session', 'x'.repeat(43));
});
