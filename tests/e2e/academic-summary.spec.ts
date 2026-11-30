import { test, expect } from '@playwright/test';

test('resumen, catálogo y cuenta muestran datos sintéticos del BFF en escritorio y móvil',async({page})=>{
  page.on('pageerror',error=>console.error('Error de aplicación:',error.message));
  page.on('response',response=>{if(response.status()>=400 && new URL(response.url()).pathname.startsWith('/_next/')) console.error('Recurso Next fallido:',response.status(),new URL(response.url()).pathname);});
  page.on('requestfailed',request=>{if(new URL(request.url()).pathname.startsWith('/_next/')) console.error('Recurso Next interrumpido:',new URL(request.url()).pathname,request.failure()?.errorText);});
  page.on('console',message=>{if(message.type()==='error') console.error('Consola del navegador:',message.text());});
  const mid='11111111-1111-4111-8111-111111111111', first='22222222-2222-4222-8222-222222222222', second='33333333-3333-4333-8333-333333333333';
  await page.route('**/api/vertical/bootstrap',route=>route.fulfill({json:{identity:{estado:'ACTIVO'},authorization:{roles:[],capabilities:['ACADEMIC_READ']},modules:[{id_modulo:mid,titulo:'Módulo sintético',descripcion:'Descripción de prueba',nivel:'BASICO'}],progress:[{id_leccion_version:first,estado:'COMPLETADA'},{id_leccion_version:second,estado:'EN_PROGRESO'}]}}));
  await page.route('**/api/vertical/modules/*',route=>route.fulfill({json:{items:[{id_leccion_version:first,titulo:'Primera'},{id_leccion_version:second,titulo:'Segunda'}]}}));
  await page.route('**/api/profile',route=>route.fulfill({json:{nombre:'Estudiante sintético',correo:'test@example.invalid',estado:'ACTIVO'}}));
  const origin=process.env.LAWWARE_TEST_FRONTEND_ORIGIN??'';
  await page.goto(`${origin}/dashboard`);
  await expect(page.getByRole('heading',{name:'Hola, Estudiante sintético'})).toBeVisible();
  await expect(page.getByLabel('Progreso: 50%')).toBeVisible();
  await expect(page.getByRole('link',{name:'Continuar: Segunda'})).toBeVisible();
  await page.goto(`${origin}/aprendizaje`);
  await expect(page.getByRole('heading',{name:'Módulo sintético'})).toBeVisible();
  await page.goto(`${origin}/aprendizaje/${mid}`);
  await expect(page.getByText('Descripción de prueba · BASICO')).toBeVisible();
  await page.goto(`${origin}/cuenta`);
  await expect(page.getByText('Nombre: Estudiante sintético')).toBeVisible();
  await expect(page.getByText('Correo: test@example.invalid')).toBeVisible();
  await page.setViewportSize({width:375,height:812});
  await page.goto(`${origin}/dashboard`);
  await expect(page.getByRole('heading',{name:'Hola, Estudiante sintético'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
