import { fireEvent,render,screen,waitFor } from '@testing-library/react';
import { afterEach,expect,it,vi } from 'vitest';
import { DilemmasEditor } from '@/features/administration/dilemmas-editor';
afterEach(()=>vi.unstubAllGlobals());
it('carga un borrador y guarda la edición sin editar versiones publicadas',async()=>{
  const id='11111111-1111-4111-8111-111111111111',mid='22222222-2222-4222-8222-222222222222';
  const fetcher=vi.fn(async(input:RequestInfo|URL,init?:RequestInit)=>{const p=String(input);if(p==='/api/vertical/bootstrap')return {ok:true,json:async()=>({authorization:{capabilities:['ADMIN_DILEMMA_READ','ADMIN_DILEMMA_EDIT','ADMIN_CONTENT_READ']}})};if(p==='/api/admin/modules')return {ok:true,json:async()=>({items:[{id_modulo:mid,titulo:'Módulo',estado:'PUBLICADO'}]})};if(p==='/api/admin/dilemmas')return {ok:true,json:async()=>({items:[{id_dilema_version:id,titulo:'Caso',descripcion:'Ejemplo',estado:'BORRADOR'}]})};if(init?.method==='PATCH')return {ok:true,json:async()=>({estado:'BORRADOR'})};return {ok:true,json:async()=>({id_modulo:mid,titulo:'Caso',descripcion:'Ejemplo',escenario:'Antes',opciones:[{texto:'A',retroalimentacion:'RA'},{texto:'B',retroalimentacion:'RB'}]})};});vi.stubGlobal('fetch',fetcher);
  render(<DilemmasEditor/>);fireEvent.click(await screen.findByRole('button',{name:'Editar borrador'}));const scenario=await screen.findByLabelText('Escenario y pregunta');expect(scenario).toHaveValue('Antes');fireEvent.change(scenario,{target:{value:'Después'}});fireEvent.click(screen.getByRole('button',{name:'Guardar borrador'}));await waitFor(()=>expect(fetcher).toHaveBeenCalledWith(`/api/admin/dilemmas/${id}`,expect.objectContaining({method:'PATCH'})));expect(await screen.findByRole('status')).toHaveTextContent('confirmada');
});
