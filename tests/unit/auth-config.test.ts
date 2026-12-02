import { afterEach, expect, it, vi } from 'vitest';
import { auth0, authConfigured } from '@/lib/auth/auth0';

afterEach(() => vi.unstubAllEnvs());

it('deja Auth0 deshabilitado aunque existan variables de configuración', () => {
  vi.stubEnv('AUTH0_DOMAIN', 'tenant.example.invalid');
  vi.stubEnv('AUTH0_CLIENT_ID', 'cliente-prueba');
  vi.stubEnv('AUTH0_CLIENT_SECRET', 'secreto-sintetico');
  vi.stubEnv('AUTH0_SECRET', 'secreto-sintetico');
  vi.stubEnv('AUTH0_AUDIENCE', 'https://api.example.invalid');
  vi.stubEnv('APP_BASE_URL', 'http://localhost:3000');
  expect(authConfigured()).toBe(false);
  expect(auth0).toBeNull();
});
