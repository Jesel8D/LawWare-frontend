import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { OwnProfile } from '@/features/account/own-profile';

afterEach(() => vi.unstubAllGlobals());
it('muestra el perfil obtenido y no lo inventa si el servicio falla', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ nombre: 'Usuario ficticio', correo: 'ejemplo@example.invalid', estado: 'ACTIVO' }) }).mockResolvedValueOnce({ ok: false }));
  const first = render(<OwnProfile/>);
  expect(await screen.findByText('Nombre: Usuario ficticio')).toBeInTheDocument();
  first.unmount();
  render(<OwnProfile/>);
  expect(await screen.findByRole('alert')).toHaveTextContent('No fue posible consultar el perfil.');
});
