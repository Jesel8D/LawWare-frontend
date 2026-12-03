import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { AuthScreen } from '@/features/auth/auth-screen';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }) }));

it('muestra un formulario accesible de correo y contraseña', () => {
  render(<AuthScreen mode="login" demo={false} />);
  expect(screen.getByRole('textbox', { name: 'Correo electrónico' })).toBeRequired();
  expect(screen.getByLabelText('Contraseña')).toHaveAttribute('minLength', '12');
  expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeEnabled();
});

it('mantiene el registro detrás de la revisión del aviso legal', () => {
  render(<AuthScreen mode="register" demo={false} />);
  expect(screen.getByRole('status')).toHaveTextContent('primero revisa el aviso de privacidad');
});
