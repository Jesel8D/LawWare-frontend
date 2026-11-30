import { fireEvent,render,screen,waitFor } from '@testing-library/react';
import { afterEach,expect,it,vi } from 'vitest';
import { UsersWorkspace } from '@/features/administration/users-workspace';
import { DilemmasWorkspace } from '@/features/dilemmas/dilemmas-workspace';
afterEach(()=>{vi.unstubAllGlobals();vi.restoreAllMocks();});
it('consulta cuentas y exige confirmación antes de activar',async()=>{
  vi.spyOn(window,'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
  const fetcher=vi.fn(async(input:RequestInfo|URL,init?:RequestInit)=>{const path=String(input);if(path==='/api/vertical/bootstrap')return {ok:true,json:async()=>({authorization:{capabilities:['ADMIN_USERS_READ','ADMIN_USERS_ACTIVATE']}})};if(init?.method==='POST')return {ok:true,json:async()=>({estado:'ACTIVO'})};return {ok:true,json:async()=>({items:[{id_usuario:'11111111-1111-4111-8111-111111111111',nombre:'Cuenta sintética',correo:'test@example.invalid',estado:'PENDIENTE_REGISTRO',fecha_registro:'2025-01-01T00:00:00Z',vinculada:true,roles:[]}],hasMore:false})};});vi.stubGlobal('fetch',fetcher);
  render(<UsersWorkspace/>);const button=await screen.findByRole('button',{name:'Activar cuenta'});fireEvent.click(button);expect(fetcher.mock.calls.some(([,init])=>init?.method==='POST')).toBe(false);fireEvent.click(button);await waitFor(()=>expect(fetcher.mock.calls.some(([,init])=>init?.method==='POST')).toBe(true));
});
it('muestra retroalimentación únicamente después de confirmar la decisión',async()=>{
  const id='11111111-1111-4111-8111-111111111111',sid='22222222-2222-4222-8222-222222222222',oid='33333333-3333-4333-8333-333333333333';
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL,init?:RequestInit)=>{const path=String(input);if(path==='/api/vertical/bootstrap')return {ok:true,json:async()=>({authorization:{capabilities:['DILEMMA_READ','DILEMMA_RESPOND']}})};if(path==='/api/dilemmas')return {ok:true,json:async()=>({items:[{id_dilema_version:id,titulo:'Caso sintético',descripcion:'Prueba'}]})};if(path.endsWith('/start'))return {ok:true,json:async()=>({id_sesion:sid,estado:'EN_PROGRESO',secuencia:1,nodo:{contenido:'Escenario'},opciones:[{id:oid,texto:'Revisar'}],decisiones:[]})};if(init?.method==='POST')return {ok:true,json:async()=>({id_sesion:sid,estado:'COMPLETADA',secuencia:2,nodo:{contenido:'Reflexión de prueba'},opciones:[],decisiones:[{secuencia:1,texto:'Revisar'}]})};return {ok:false,status:404};}));
  const first=render(<DilemmasWorkspace/>);expect(await screen.findByRole('link',{name:'Abrir caso'})).toHaveAttribute('href',`/dilemas/${id}`);first.unmount();render(<DilemmasWorkspace initialId={id}/>);expect(await screen.findByText('Escenario')).toBeInTheDocument();expect(screen.queryByText('Reflexión de prueba')).not.toBeInTheDocument();fireEvent.click(screen.getByRole('radio',{name:'Revisar'}));fireEvent.click(screen.getByRole('button',{name:'Confirmar decisión'}));expect(await screen.findByText('Reflexión de prueba')).toBeInTheDocument();
});
it('muestra rechazo claro sin DILEMMA_RESPOND y permite reintentar tras fallo al abrir',async()=>{
  const id='11111111-1111-4111-8111-111111111111',sid='22222222-2222-4222-8222-222222222222';
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const path=String(input);if(path==='/api/vertical/bootstrap')return {ok:true,json:async()=>({authorization:{capabilities:['DILEMMA_READ']}})};if(path==='/api/dilemmas')return {ok:true,json:async()=>({items:[{id_dilema_version:id,titulo:'Caso',descripcion:'Solo lectura'}]})};return {ok:false,status:404};}));
  const view=render(<DilemmasWorkspace initialId={id}/>);
  expect(await screen.findByText('No tienes autorización para responder este dilema.')).toBeInTheDocument();
  view.unmount();
  let attempt=0;
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const path=String(input);if(path==='/api/vertical/bootstrap')return {ok:true,json:async()=>({authorization:{capabilities:['DILEMMA_READ','DILEMMA_RESPOND']}})};if(path==='/api/dilemmas')return {ok:true,json:async()=>({items:[{id_dilema_version:id,titulo:'Caso',descripcion:'Prueba'}]})};if(path.endsWith('/start')){attempt+=1;if(attempt===1)return {ok:false,status:503};return {ok:true,json:async()=>({id_sesion:sid,estado:'EN_PROGRESO',secuencia:1,nodo:{id:'n1',contenido:'Escenario recuperado',tipo:'DECISION',final:false},opciones:[{id:'o1',texto:'Elegir'}],decisiones:[]})};}return {ok:false,status:404};}));
  render(<DilemmasWorkspace initialId={id}/>);
  expect(await screen.findByRole('alert')).toHaveTextContent('No fue posible consultar el servicio.');
  fireEvent.click(screen.getByRole('button',{name:'Reintentar'}));
  expect(await screen.findByText('Escenario recuperado')).toBeInTheDocument();
});
