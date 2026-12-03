import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { labRegistrationMock, accessTokenMock, validOriginMock } = vi.hoisted(() => ({
  labRegistrationMock:vi.fn(), accessTokenMock:vi.fn(), validOriginMock:vi.fn(() => true),
}));

vi.mock('@/lib/api/backend', () => ({ labRegistration:labRegistrationMock }));
vi.mock('@/lib/api/vertical', () => ({ accessToken:accessTokenMock, apiError:() => Response.json({error:'ERROR'},{status:503}), validOrigin:validOriginMock }));

import { POST } from '@/app/api/lab-registration/route';

const token = 'a'.repeat(43);
const notice = { id_aviso:'00000000-0000-4000-8000-000000000001', version:'1.1' };
function request(body:unknown, cookie=`lawware_lab_preregistration=${token}`) {
  return new NextRequest('http://localhost/api/lab-registration', { method:'POST', headers:{ origin:'http://localhost', cookie, 'content-type':'application/json' }, body:JSON.stringify(body) });
}

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe('guardado de aceptación legal del registro', () => {
  it('no firma aceptaciones con un secreto débil', async () => {
    vi.stubEnv('NODE_ENV','development'); vi.stubEnv('LAWWARE_PRIVACY_LAB','1'); vi.stubEnv('LAWWARE_OPEN_ACADEMIC_REGISTRATION','1'); vi.stubEnv('LAWWARE_LAB_ENV','integrado'); vi.stubEnv('LAWWARE_LEGAL_ACCEPTANCE_SECRET','corto');
    const response=await POST(request({action:'accept-legal',acepta_aviso:true,acepta_terminos:true}));
    expect(response.status).toBe(503);
    expect(labRegistrationMock).not.toHaveBeenCalled();
  });

  it('rechaza la vinculación si la sesión no tiene aceptación firmada', async () => {
    vi.stubEnv('NODE_ENV','development'); vi.stubEnv('LAWWARE_PRIVACY_LAB','1'); vi.stubEnv('LAWWARE_OPEN_ACADEMIC_REGISTRATION','1'); vi.stubEnv('LAWWARE_LAB_ENV','integrado'); vi.stubEnv('LAWWARE_LEGAL_ACCEPTANCE_SECRET','test signing key with enough entropy for testing');
    labRegistrationMock.mockResolvedValue({ confirmado:true, aviso:notice });
    const response = await POST(request({action:'link'}));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({error:'LEGAL_ACCEPTANCE_REQUIRED'});
    expect(labRegistrationMock).toHaveBeenCalledTimes(1);
    expect(labRegistrationMock).not.toHaveBeenCalledWith('link',expect.anything(),expect.anything(),expect.anything());
  });

  it('firma la aceptación solo después de la confirmación del aviso y la usa al vincular', async () => {
    vi.stubEnv('NODE_ENV','development'); vi.stubEnv('LAWWARE_PRIVACY_LAB','1'); vi.stubEnv('LAWWARE_OPEN_ACADEMIC_REGISTRATION','1'); vi.stubEnv('LAWWARE_LAB_ENV','integrado'); vi.stubEnv('LAWWARE_LEGAL_ACCEPTANCE_SECRET','test signing key with enough entropy for testing');
    accessTokenMock.mockResolvedValue('access-token-test');
    labRegistrationMock.mockResolvedValueOnce({confirmado:true,aviso:notice}).mockResolvedValueOnce({confirmado:true,aviso:notice}).mockResolvedValueOnce({estado:'ACTIVO'});
    const accepted = await POST(request({action:'accept-legal',acepta_aviso:true,acepta_terminos:true}));
    expect(accepted.status).toBe(200);
    const setCookie = accepted.headers.getSetCookie().find(value => value.startsWith('lawware_lab_legal_acceptance='));
    expect(setCookie).toBeDefined();
    if (!setCookie) throw new Error('No se creó la cookie firmada de aceptación');
    expect(setCookie).toContain('HttpOnly');
    const cookie = `lawware_lab_preregistration=${token}; ${setCookie.split(';')[0]}`;
    const linked = await POST(request({action:'link'},cookie));
    expect(linked.status).toBe(200);
    const linkCall=labRegistrationMock.mock.calls.at(-1);
    expect(linkCall?.slice(0,2)).toEqual(['link',token]);
    expect(linkCall?.[2]).toMatchObject({acepta_legal:true,aceptacion_firmada:setCookie.split(';')[0]!.slice('lawware_lab_legal_acceptance='.length)});
    expect(linkCall?.[3]).toBe('access-token-test');
  });
});
