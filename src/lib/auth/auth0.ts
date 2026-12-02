import type { Auth0Client } from '@auth0/nextjs-auth0/server';

export const auth0 = null as Auth0Client | null;

export function authConfigured() {
  return false;
}
