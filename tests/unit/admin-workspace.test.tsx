import { fireEvent,render,screen,waitFor } from '@testing-library/react';
import { afterEach,expect,it,vi } from 'vitest';
import { AdminWorkspace } from '@/features/administration/admin-workspace';

afterEach(()=>vi.unstubAllGlobals());
it('presenta rechazo sin permiso y no consulta el catálogo administrativo',async()=>{
  const fetcher=vi.fn(async()=>({ok:true,json:async()=>({authorization:{capabilities:['ACADEMIC_READ']}})}));vi.stubGlobal('fetch',fetcher);
  render(<AdminWorkspace/>);expect(await screen.findByText('No tienes autorización para consultar este espacio.')).toBeInTheDocument();expect(fetcher).toHaveBeenCalledTimes(1);
});
it('envía un módulo y confirma solo tras respuesta satisfactoria',async()=>{
  const fetcher=vi.fn(async(input:RequestInfo|URL,init?:RequestInit)=>{if(String(input)==='/api/vertical/bootstrap')return {ok:true,json:async()=>({authorization:{capabilities:['ADMIN_CONTENT_READ','ADMIN_MODULE_CREATE']}})};if(init?.method==='POST')return {ok:true,json:async()=>({})};return {ok:true,json:async()=>({items:[]})};});vi.stubGlobal('fetch',fetcher);
  render(<AdminWorkspace/>);await screen.findByRole('heading',{name:'Crear módulo'});fireEvent.change(screen.getByLabelText('Título'),{target:{value:'Módulo sintético'}});fireEvent.change(screen.getByLabelText('Descripción'),{target:{value:'Contenido de prueba'}});fireEvent.click(screen.getByRole('button',{name:'Guardar módulo'}));
  await waitFor(()=>expect(fetcher).toHaveBeenCalledWith('/api/admin/modules',expect.objectContaining({method:'POST'})));expect(await screen.findByText('Operación guardada en PostgreSQL.')).toBeInTheDocument();
});
