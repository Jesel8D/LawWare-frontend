import { afterEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/auth/[...segments]/route';

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it('reenvía solo cookies de autenticación y el token temporal legal', async () => {
  vi.stubEnv('APP_BASE_URL','http://localhost:3000');
  vi.stubEnv('LAWWARE_BACKEND_URL','http://127.0.0.1:3001');
  const upstream=vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({user:{id:'uuid'}}),{status:200,headers:{'content-type':'application/json','set-cookie':'better-auth.session_token=fresh; Path=/; HttpOnly'}}));
  vi.stubGlobal('fetch',upstream);
  const request=new NextRequest('http://localhost:3000/api/auth/sign-up/email',{method:'POST',headers:{origin:'http://localhost:3000','sec-fetch-site':'same-origin','content-type':'application/json',cookie:'better-auth.session_token=old; lawware_lab_legal_acceptance=signed; lawware_lab_preregistration=secret; analytics=personal'},body:JSON.stringify({email:'a@example.invalid'})});
  const response=await POST(request,{params:Promise.resolve({segments:['sign-up','email']})});
  expect(response.status).toBe(200);
  const options=upstream.mock.calls[0]?.[1];
  const headers=new Headers(options?.headers);
  expect(headers.get('cookie')).toBe('better-auth.session_token=old; lawware_lab_legal_acceptance=signed');
  expect(headers.get('x-lab-session')).toBe('secret');
  expect(headers.has('user-agent')).toBe(false);
  expect(response.headers.getSetCookie()[0]).toContain('better-auth.session_token=fresh');
});

it('rechaza origen ajeno y rutas no permitidas antes de llamar al backend', async () => {
  vi.stubEnv('APP_BASE_URL','http://localhost:3000');
  vi.stubEnv('LAWWARE_BACKEND_URL','http://127.0.0.1:3001');
  const upstream=vi.fn(); vi.stubGlobal('fetch',upstream);
  const crossSite=new NextRequest('http://localhost:3000/api/auth/sign-in/email',{method:'POST',headers:{origin:'https://evil.example','sec-fetch-site':'cross-site','content-type':'application/json'},body:'{}'});
  expect((await POST(crossSite,{params:Promise.resolve({segments:['sign-in','email']})})).status).toBe(403);
  const unsupported=new NextRequest('http://localhost:3000/api/auth/delete-all',{method:'POST',headers:{origin:'http://localhost:3000','sec-fetch-site':'same-origin','content-type':'application/json'},body:'{}'});
  expect((await POST(unsupported,{params:Promise.resolve({segments:['delete-all']})})).status).toBe(404);
  expect(upstream).not.toHaveBeenCalled();
});
