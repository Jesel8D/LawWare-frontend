import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const cookieJar = vi.hoisted(() => ({ getAll: vi.fn() }));
const getIdentity = vi.hoisted(() => vi.fn());
vi.mock('next/headers', () => ({ cookies: async () => cookieJar }));
vi.mock('@/lib/api/backend', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/api/backend')>(),
  getIdentity,
}));
import { BackendError } from '@/lib/api/backend';
import { GET } from '@/app/api/identity/route';

beforeEach(() => {
  cookieJar.getAll.mockReturnValue([{name:'better-auth.session_token',value:'token-sintetico'}]);
});
afterEach(() => vi.resetAllMocks());
describe('adaptador de identidad de servidor', () => {
  it('no reenvía cookies ajenas al backend', async () => {
    cookieJar.getAll.mockReturnValue([{name:'lawware_lab_preregistration',value:'no-debe-enviarse'}]);
    const response = await GET();
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'UNAUTHENTICATED' });
    expect(getIdentity).not.toHaveBeenCalled();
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
    expect(getIdentity).toHaveBeenCalledWith('better-auth.session_token=token-sintetico');
    expect(await response.json()).toEqual({ id_usuario: '1b69ca3f-6847-49ca-9e68-9999cf6bff5e', estado: 'ACTIVO' });
  });
});
