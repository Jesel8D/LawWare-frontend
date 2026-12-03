import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { AuthScreen } from '@/features/auth/auth-screen';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }) }));

it('muestra un formulario accesible de correo y contraseña', () => {
  render(<AuthScreen />);
  expect(screen.getByRole('textbox', { name: 'Correo electrónico' })).toBeRequired();
  expect(screen.getByLabelText('Contraseña')).toHaveAttribute('minLength', '12');
  expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeEnabled();
  expect(screen.queryByText(/Modo demo:/)).not.toBeInTheDocument();
});
