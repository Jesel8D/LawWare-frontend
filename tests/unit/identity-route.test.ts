import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccessTokenError, AccessTokenErrorCode } from '@auth0/nextjs-auth0/errors';

const auth = vi.hoisted(() => ({ getSession: vi.fn(), getAccessToken: vi.fn() }));
const getIdentity = vi.hoisted(() => vi.fn());
vi.mock('@/lib/auth/auth0', () => ({ auth0: auth }));
vi.mock('@/lib/api/backend', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/api/backend')>(),
  getIdentity,
}));
import { BackendError } from '@/lib/api/backend';
import { GET } from '@/app/api/identity/route';

beforeEach(() => {
  auth.getSession.mockResolvedValue({ user: { sub: 'simulado' } });
  auth.getAccessToken.mockResolvedValue({ token: 'token-sintetico' });
});
afterEach(() => vi.resetAllMocks());
describe('adaptador de identidad de servidor', () => {
  it('requiere sesión y no obtiene un token cuando falta', async () => {
    auth.getSession.mockResolvedValueOnce(null);
    const response = await GET();
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'UNAUTHENTICATED' });
    expect(auth.getAccessToken).not.toHaveBeenCalled();
  });
  it('mantiene los estados del backend sin exponer detalles', async () => {
    for (const [status, code] of [[401, 'UNAUTHENTICATED'], [403, 'FORBIDDEN'], [500, 'BACKEND_ERROR'], [503, 'IDENTITY_UNAVAILABLE']] as const) {
      getIdentity.mockRejectedValueOnce(new BackendError(status, 'ERROR_INTERNO'));
      const response = await GET();
      expect(response.status).toBe(status);
      expect(response.headers.get('cache-control')).toBe('no-store');
      expect(await response.json()).toEqual({ error: code });
    }
  });
  it('devuelve la identidad interna del adaptador sin devolver el token', async () => {
    getIdentity.mockResolvedValueOnce({ id_usuario: '1b69ca3f-6847-49ca-9e68-9999cf6bff5e', estado: 'ACTIVO' });
    const response = await GET();
    expect(response.status).toBe(200);
    expect(getIdentity).toHaveBeenCalledWith('token-sintetico');
    expect(await response.json()).toEqual({ id_usuario: '1b69ca3f-6847-49ca-9e68-9999cf6bff5e', estado: 'ACTIVO' });
  });
  it('no confunde errores de sesión o servicio con un registro pendiente', async () => {
    auth.getAccessToken.mockRejectedValueOnce(new Error('detalle-interno'));
    const response = await GET();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: 'IDENTITY_UNAVAILABLE' });
  });
  it('pide autenticación cuando la sesión ha vencido', async () => {
    auth.getAccessToken.mockRejectedValueOnce(new AccessTokenError(AccessTokenErrorCode.SESSION_EXPIRED, 'fixture'));
    const response=await GET(); expect(response.status).toBe(401); expect(await response.json()).toEqual({error:'UNAUTHENTICATED'});
  });
});
