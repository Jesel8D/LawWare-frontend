import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { LabRegistration } from '@/features/privacy/lab-registration';

afterEach(() => vi.unstubAllGlobals());

const initial = { estado:'PREPARADO' };
const session = (confirmed=false, decisions:{id_finalidad:string;autorizado:boolean}[]=[]) => ({
  entorno:'LABORATORIO' as const, confirmado:confirmed, decisiones_requeridas:true, decisiones:decisions,
  aviso:{ id_aviso:'00000000-0000-4000-8000-000000000001', tipo_aviso:'SIMPLIFICADO', version:'0-lab', contenido:'Aviso sintético', fecha_vigencia:null,
    finalidades:[{ id_finalidad:'00000000-0000-4000-8000-000000000002', nombre:'Finalidad A', descripcion:'Ejemplo sintético', orden:1, es_necesaria_servicio:false, requiere_consentimiento:true },{ id_finalidad:'00000000-0000-4000-8000-000000000003', nombre:'Finalidad B', descripcion:'Ejemplo sintético', orden:2, es_necesaria_servicio:false, requiere_consentimiento:true }] },
});
const response = (body:unknown, ok=true) => ({ ok, status:ok?200:403, json:async()=>body });

it('no preselecciona opciones y solo confirma una decisión persistida', async () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(response(initial))
    .mockResolvedValueOnce(response({estado:'PRESENTADO'}))
    .mockResolvedValueOnce(response(session()))
    .mockResolvedValueOnce(response({estado:'CONFIRMADO'}))
    .mockResolvedValueOnce(response(session(true,[{id_finalidad:'00000000-0000-4000-8000-000000000002',autorizado:true},{id_finalidad:'00000000-0000-4000-8000-000000000003',autorizado:false}]))));
  const user = userEvent.setup(); render(<LabRegistration/>);
  await user.click(await screen.findByRole('button',{name:'Comenzar registro'}));
  const a = await screen.findByRole('group',{name:'Ejercicio de desarrollo · 1'});
  const b = screen.getByRole('group',{name:'Ejercicio de desarrollo · 2'});
  expect(within(a).getByRole('radio',{name:'Aceptar en esta prueba local'})).not.toBeChecked();
  await user.click(screen.getByRole('button',{name:'Guardar mi decisión'}));
  expect(screen.getByRole('alert')).toHaveTextContent('Completa las decisiones requeridas');
  await user.click(within(a).getByRole('radio',{name:'Aceptar en esta prueba local'}));
  await user.click(within(b).getByRole('radio',{name:'Rechazar en esta prueba local'}));
  await user.click(screen.getByRole('button',{name:'Guardar mi decisión'}));
  expect(await screen.findByText('Tu decisión para este aviso quedó guardada.')).toBeInTheDocument();
  expect(screen.getByText('Ejercicio local · Aceptado')).toBeInTheDocument();
  expect(screen.getByText('Ejercicio local · Rechazado')).toBeInTheDocument();
  expect(screen.queryByText('Decisiones guardadas por el backend.')).not.toBeInTheDocument();
  const signup = screen.getByRole('link',{name:'Crear identidad o continuar con Auth0'});
  expect(signup.getAttribute('href')).toContain('screen_hint=signup');
  expect(decodeURIComponent(signup.getAttribute('href')??'')).toContain('/registro?auth0_callback=1');
});

it('no fabrica decisiones cuando no hay finalidades consentibles', async () => {
  const noChoices = { entorno:'LABORATORIO' as const, confirmado:true, decisiones_requeridas:false, decisiones:[], aviso:{ id_aviso:'00000000-0000-4000-8000-000000000001', tipo_aviso:'SIMPLIFICADO', version:'0-lab', contenido:'Aviso sintético', fecha_vigencia:null, finalidades:[{id_finalidad:'00000000-0000-4000-8000-000000000002',nombre:'Dato necesario local',descripcion:'Fixture de desarrollo',orden:1,es_necesaria_servicio:true,requiere_consentimiento:false}] } };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(initial)).mockResolvedValueOnce(response({estado:'PRESENTADO'})).mockResolvedValueOnce(response(noChoices)));
  const user = userEvent.setup(); render(<LabRegistration/>);
  await user.click(await screen.findByRole('button',{name:'Comenzar registro'}));
  expect(await screen.findByText('El aviso no tiene finalidades que requieran consentimiento; no se registró una decisión.')).toBeInTheDocument();
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Crear identidad o continuar con Auth0'})).toBeInTheDocument();
});

it('pausa el alta si no existe un aviso simplificado vigente', async () => {
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:false,status:404,json:async()=>({error:'NOT_FOUND'})}));
  render(<LabRegistration/>);
  expect(await screen.findByRole('alert')).toHaveTextContent('El registro de nuevas cuentas est? temporalmente pausado');
  expect(screen.getByRole('link',{name:'Ya tengo una cuenta'})).toHaveAttribute('href','/acceso');
  expect(screen.queryByRole('button',{name:'Comenzar registro'})).not.toBeInTheDocument();
});
