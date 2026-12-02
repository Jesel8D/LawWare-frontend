import { afterEach, expect, it, vi } from 'vitest';
import * as backend from '@/lib/api/backend';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('mantiene todas las operaciones desconectadas aunque exista una URL del backend', async () => {
  vi.stubEnv('LAWWARE_BACKEND_URL', 'http://127.0.0.1:3001');
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);

  const { BackendError, ...operations } = backend;
  for (const operation of Object.values(operations)) {
    await expect((operation as () => Promise<unknown>)()).rejects.toEqual(new BackendError(503, 'BACKEND_DISCONNECTED'));
  }
  expect(fetcher).not.toHaveBeenCalled();
});
