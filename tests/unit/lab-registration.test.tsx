import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { LabRegistration } from '@/features/privacy/lab-registration';

afterEach(() => vi.unstubAllGlobals());
it('no preselecciona decisiones y confirma solo tras respuesta persistida', async () => {
  const session = { entorno:'LABORATORIO', confirmado:false, decisiones:[], aviso:{ tipo_aviso:'INTEGRAL', version:'0-lab', contenido:'Aviso sintético', finalidades:[{ id_finalidad:'a', nombre:'Finalidad A', descripcion:'Ejemplo', orden:1, es_necesaria_servicio:false, requiere_consentimiento:true },{ id_finalidad:'b', nombre:'Finalidad B', descripcion:'Ejemplo', orden:2, es_necesaria_servicio:false, requiere_consentimiento:true }] } };
  const json = (body:unknown) => ({ ok:true, json:async () => body });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(json({ estado:'PREPARADO' })).mockResolvedValueOnce(json({ estado:'PRESENTADO' })).mockResolvedValueOnce(json(session)).mockResolvedValueOnce(json({ estado:'CONFIRMADO' })).mockResolvedValueOnce(json({ ...session, confirmado:true, decisiones:[{id_finalidad:'a',autorizado:true},{id_finalidad:'b',autorizado:false}] })));
  const user = userEvent.setup(); render(<LabRegistration/>);
  await user.click(await screen.findByRole('button', { name:'Iniciar y presentar aviso' }));
  const a = await screen.findByRole('group', { name:'1. Finalidad A' });
  const b = screen.getByRole('group', { name:'2. Finalidad B' });
  expect(within(a).getByRole('radio', { name:'Aceptar' })).not.toBeChecked();
  await user.click(screen.getByRole('button', { name:'Confirmar decisiones' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Responde cada finalidad');
  await user.click(within(a).getByRole('radio', { name:'Aceptar' }));
  await user.click(within(b).getByRole('radio', { name:'Rechazar' }));
  await user.click(screen.getByRole('button', { name:'Confirmar decisiones' }));
  expect(await screen.findByText('Decisiones guardadas y confirmadas por el backend.')).toBeInTheDocument();
  expect(screen.getByText('Finalidad A: Aceptada')).toBeInTheDocument();
  expect(screen.getByText('Finalidad B: Rechazada')).toBeInTheDocument();
});
