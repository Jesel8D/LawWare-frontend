import { expect,test } from '@playwright/test';
test.skip(process.env.LAWWARE_RUN_ADMIN_VIEW!=='1','Requiere servidor de frontend aislado y BFF simulado');
test('gestiona borradores mediante un BFF simulado',async({page})=>{
  const id='11111111-1111-4111-8111-111111111111',vid='22222222-2222-4222-8222-222222222222';
  const caps=['ADMIN_CONTENT_READ','ADMIN_MODULE_CREATE','ADMIN_MODULE_EDIT','ADMIN_LESSON_CREATE','ADMIN_LESSON_EDIT','ADMIN_CONTENT_PUBLISH'];
  let modules:{id_modulo:string;titulo:string;descripcion:string;nivel:string;orden:number;estado:string;lecciones:number}[]=[];
  let lessons:{id_leccion_version:string;titulo:string;contenido:string;orden:number;estado:string}[]=[];
  await page.route('**/api/vertical/bootstrap',route=>route.fulfill({json:{authorization:{capabilities:caps}}}));
  await page.route('**/api/admin/**',async route=>{const req=route.request(),path=new URL(req.url()).pathname,method=req.method();
    if(path==='/api/admin/modules'&&method==='GET')return route.fulfill({json:{items:modules}});
    if(path==='/api/admin/modules'&&method==='POST'){modules=[{...req.postDataJSON(),id_modulo:id,estado:'BORRADOR',lecciones:0}];return route.fulfill({status:201,json:modules[0]});}
    if(path===`/api/admin/modules/${id}/lessons`&&method==='GET')return route.fulfill({json:{items:lessons}});
    if(path===`/api/admin/modules/${id}/lessons`&&method==='POST'){lessons=[{...req.postDataJSON(),id_leccion_version:vid,estado:'BORRADOR'}];modules[0].lecciones=1;return route.fulfill({status:201,json:lessons[0]});}
    if(path===`/api/admin/lessons/${vid}`&&method==='PATCH'){lessons=[{...lessons[0],...req.postDataJSON()}];return route.fulfill({json:lessons[0]});}
    return route.fulfill({status:404,json:{error:'NOT_FOUND'}});
  });
  const origin=process.env.LAWWARE_TEST_FRONTEND_ORIGIN??'http://127.0.0.1:3210';await page.goto(`${origin}/administracion`);
  await page.getByLabel('Título').fill('Módulo sintético');await page.getByLabel('Descripción').fill('Descripción de prueba');await page.getByRole('button',{name:'Guardar módulo'}).click();
  await expect(page.getByText('Operación guardada en PostgreSQL.')).toBeVisible();await page.getByRole('button',{name:'Consultar y gestionar'}).click();
  const lessonForm=page.locator('form').filter({has:page.getByRole('heading',{name:'Crear lección'})});await lessonForm.getByLabel('Título').fill('Lección sintética');await lessonForm.getByLabel('Contenido').fill('Contenido de prueba');await lessonForm.getByRole('button',{name:'Guardar lección'}).click();
  await expect(page.getByRole('button',{name:'Editar borrador'})).toBeVisible();await page.getByRole('button',{name:'Editar borrador'}).click();
  const editor=page.locator('form').filter({has:page.getByRole('heading',{name:'Editar lección'})});await editor.getByLabel('Contenido').fill('Contenido actualizado');await editor.getByRole('button',{name:'Guardar lección'}).click();await expect(page.locator('article').filter({has:page.getByRole('heading',{name:'1. Lección sintética'})}).getByText('Contenido actualizado')).toBeVisible();
});
