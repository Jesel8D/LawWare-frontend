import { afterEach, expect, it, vi } from 'vitest';
import { getHealth, BackendError } from '@/lib/api/backend';

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it('consulta el estado del backend configurado', async () => {
  vi.stubEnv('LAWWARE_BACKEND_URL', 'http://127.0.0.1:3001');
  const fetcher=vi.fn().mockResolvedValue(Response.json({status:'ok'}));
  vi.stubGlobal('fetch',fetcher);
  await expect(getHealth()).resolves.toEqual({status:'ok'});
  expect(fetcher).toHaveBeenCalledWith('http://127.0.0.1:3001/health',expect.objectContaining({cache:'no-store',redirect:'error'}));
});

it('informa cuando falta la URL de backend', async () => {
  vi.stubEnv('LAWWARE_BACKEND_URL', '');
  await expect(getHealth()).rejects.toEqual(new BackendError(503,'BACKEND_NOT_CONFIGURED'));
});
