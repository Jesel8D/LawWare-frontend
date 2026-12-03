import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { LabRegistration } from '@/features/privacy/lab-registration';

afterEach(() => vi.unstubAllGlobals());

const initial = { estado:'PREPARADO' };
const session = (confirmed=false, decisions:{id_finalidad:string;autorizado:boolean}[]=[]) => ({
  entorno:'DESARROLLO_LOCAL' as const, confirmado:confirmed, decisiones_requeridas:true, decisiones:decisions, aceptacion_legal:false,
  aviso:{ id_aviso:'00000000-0000-4000-8000-000000000001', tipo_aviso:'SIMPLIFICADO', version:'1.1', contenido:'Aviso de prueba', fecha_vigencia:null,
    finalidades:[{ id_finalidad:'00000000-0000-4000-8000-000000000002', nombre:'Finalidad A', descripcion:'Ejemplo sintético', orden:1, es_necesaria_servicio:false, requiere_consentimiento:true },{ id_finalidad:'00000000-0000-4000-8000-000000000003', nombre:'Finalidad B', descripcion:'Ejemplo sintético', orden:2, es_necesaria_servicio:false, requiere_consentimiento:true }] },
});
const response = (body:unknown, ok=true) => ({ ok, status:ok?200:403, json:async()=>body });

it('no preselecciona opciones y solo confirma una decisión persistida', async () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(response(initial))
    .mockResolvedValueOnce(response({estado:'PRESENTADO'}))
    .mockResolvedValueOnce(response(session()))
    .mockResolvedValueOnce(response({estado:'CONFIRMADO'}))
    .mockResolvedValueOnce(response(session(true,[{id_finalidad:'00000000-0000-4000-8000-000000000002',autorizado:true},{id_finalidad:'00000000-0000-4000-8000-000000000003',autorizado:false}])))
    .mockResolvedValueOnce(response({estado:'ACEPTACION_REGISTRADA'}))
    .mockResolvedValueOnce(response({...session(true,[{id_finalidad:'00000000-0000-4000-8000-000000000002',autorizado:true},{id_finalidad:'00000000-0000-4000-8000-000000000003',autorizado:false}]),aceptacion_legal:true})));
  const user = userEvent.setup(); render(<LabRegistration/>);
  await user.click(await screen.findByRole('button',{name:'Comenzar registro'}));
  const a = await screen.findByRole('group',{name:'Finalidad 1'});
  const b = screen.getByRole('group',{name:'Finalidad 2'});
  expect(within(a).getByRole('radio',{name:'Aceptar'})).not.toBeChecked();
  await user.click(screen.getByRole('button',{name:'Guardar mi decisión'}));
  expect(screen.getByRole('alert')).toHaveTextContent('Completa las decisiones requeridas');
  await user.click(within(a).getByRole('radio',{name:'Aceptar'}));
  await user.click(within(b).getByRole('radio',{name:'Rechazar'}));
  await user.click(screen.getByRole('button',{name:'Guardar mi decisión'}));
  expect(await screen.findByText('Tu decisión para este aviso quedó guardada.')).toBeInTheDocument();
  expect(screen.getByText('Ejercicio local · Aceptado')).toBeInTheDocument();
  expect(screen.getByText('Ejercicio local · Rechazado')).toBeInTheDocument();
  expect(screen.queryByText('Decisiones guardadas por el backend.')).not.toBeInTheDocument();
  expect(screen.queryByRole('link',{name:'Crear identidad o continuar con Auth0'})).not.toBeInTheDocument();
  const continueButton = screen.getByRole('button',{name:'Aceptar y continuar'});
  expect(continueButton).toBeDisabled();
  await user.click(screen.getByRole('checkbox',{name:/Aviso de privacidad/}));
  expect(continueButton).toBeDisabled();
  await user.click(screen.getByRole('checkbox',{name:/Términos y condiciones de uso/}));
  await user.click(continueButton);
  expect(await screen.findByText(/Aceptación registrada para esta sesión/)).toBeInTheDocument();
  expect(screen.getByLabelText('Nombre')).toBeRequired();
  expect(screen.getByLabelText('Correo electrónico')).toBeRequired();
  expect(screen.getByLabelText(/Contraseña \(mínimo 12 caracteres\)/)).toHaveAttribute('minLength','12');
  expect(screen.getByRole('button',{name:'Crear cuenta'})).toBeEnabled();
});

it('crea la identidad únicamente después de persistir la aceptación legal', async () => {
  const confirmed={...session(true,[]),decisiones_requeridas:false};
  const accepted={...confirmed,aceptacion_legal:true};
  const fetchMock=vi.fn()
    .mockResolvedValueOnce(response(confirmed))
    .mockResolvedValueOnce(response({estado:'ACEPTACION_REGISTRADA'}))
    .mockResolvedValueOnce(response(accepted))
    .mockResolvedValueOnce(response(null))
    .mockResolvedValueOnce(response({user:{id:'00000000-0000-4000-8000-000000000009'}}))
    .mockResolvedValueOnce(response({estado:'PENDIENTE_REGISTRO'}));
  vi.stubGlobal('fetch',fetchMock);
  const user=userEvent.setup(); render(<LabRegistration/>);
  await screen.findByText('El aviso no tiene finalidades que requieran consentimiento; no se registró una decisión.');
  await user.click(screen.getByRole('checkbox',{name:/Aviso de privacidad/}));
  await user.click(screen.getByRole('checkbox',{name:/Términos y condiciones/}));
  await user.click(screen.getByRole('button',{name:'Aceptar y continuar'}));
  await screen.findByLabelText('Nombre');
  await user.type(screen.getByLabelText('Nombre'),'Estudiante de prueba');
  await user.type(screen.getByLabelText('Correo electrónico'),'estudiante@example.invalid');
  await user.type(screen.getByLabelText(/Contraseña \(mínimo 12 caracteres\)/),'ContrasenaSegura123!');
  await user.type(screen.getByLabelText('Confirma tu contraseña'),'ContrasenaSegura123!');
  await user.click(screen.getByRole('button',{name:'Crear cuenta'}));
  expect(await screen.findByText('La identidad quedó vinculada, pero la cuenta sigue pendiente de activación.')).toHaveAttribute('role','status');
  expect(fetchMock.mock.calls.map(call=>String(call[0]))).toContain('/api/auth/sign-up/email');
  expect(fetchMock.mock.calls.map(call=>String(call[0]))).toContain('/api/lab-registration');
});

it('no fabrica decisiones cuando no hay finalidades consentibles', async () => {
  const noChoices = { entorno:'DESARROLLO_LOCAL' as const, confirmado:true, aceptacion_legal:false, decisiones_requeridas:false, decisiones:[], aviso:{ id_aviso:'00000000-0000-4000-8000-000000000001', tipo_aviso:'SIMPLIFICADO', version:'1.1', contenido:'Aviso de prueba', fecha_vigencia:null, finalidades:[{id_finalidad:'00000000-0000-4000-8000-000000000002',nombre:'Dato necesario local',descripcion:'Fixture de desarrollo',orden:1,es_necesaria_servicio:true,requiere_consentimiento:false}] } };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(initial)).mockResolvedValueOnce(response({estado:'PRESENTADO'})).mockResolvedValueOnce(response(noChoices)));
  const user = userEvent.setup(); render(<LabRegistration/>);
  await user.click(await screen.findByRole('button',{name:'Comenzar registro'}));
  expect(await screen.findByText('El aviso no tiene finalidades que requieran consentimiento; no se registró una decisión.')).toBeInTheDocument();
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  expect(screen.queryByRole('textbox',{name:'Correo electrónico'})).not.toBeInTheDocument();
  expect(screen.getByRole('button',{name:'Aceptar y continuar'})).toBeDisabled();
});

it('pausa el alta si no existe un aviso simplificado vigente', async () => {
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:false,status:404,json:async()=>({error:'NOT_FOUND'})}));
  render(<LabRegistration/>);
  expect(await screen.findByRole('alert')).toHaveTextContent('La creación de cuentas está pausada hasta restablecer la versión aprobada.');
  expect(screen.getByRole('link',{name:'Ya tengo una cuenta'})).toHaveAttribute('href','/acceso');
  expect(screen.queryByRole('button',{name:'Comenzar registro'})).not.toBeInTheDocument();
});
