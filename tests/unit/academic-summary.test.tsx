import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { RealWorkspace } from '@/features/academic/real-workspace';

afterEach(() => vi.unstubAllGlobals());
const moduleId='11111111-1111-4111-8111-111111111111';
const lessons=[{id_leccion_version:'22222222-2222-4222-8222-222222222222',titulo:'Primera'}, {id_leccion_version:'33333333-3333-4333-8333-333333333333',titulo:'Segunda'}];
const bootstrap={identity:{estado:'ACTIVO'},authorization:{roles:[],capabilities:['ACADEMIC_READ']},modules:[{id_modulo:moduleId,titulo:'Módulo de prueba',descripcion:'Descripción',nivel:'BASICO'}],progress:[{id_leccion_version:lessons[0].id_leccion_version,estado:'COMPLETADA'},{id_leccion_version:lessons[1].id_leccion_version,estado:'EN_PROGRESO'}]};
function mockApi() { vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>({ok:true,json:async()=>String(input)==='/api/vertical/bootstrap'?bootstrap:String(input)==='/api/profile'?{nombre:'Estudiante sintético',correo:'test@example.invalid',estado:'ACTIVO'}:{items:lessons}}))); }
it('calcula el resumen sobre lecciones publicadas y ofrece continuar la iniciada',async()=>{mockApi();render(<RealWorkspace section="dashboard"/>);expect(await screen.findByRole('heading',{name:'Hola, Estudiante sintético'})).toBeInTheDocument();expect(screen.getByLabelText('Progreso: 50%')).toHaveValue(50);expect(screen.getByRole('link',{name:'Continuar: Segunda'})).toBeInTheDocument();});
it('presenta el perfil dentro de Cuenta con datos del endpoint',async()=>{mockApi();render(<RealWorkspace section="cuenta"/>);expect(await screen.findByText('Nombre: Estudiante sintético')).toBeInTheDocument();expect(screen.getByText('Correo: test@example.invalid')).toBeInTheDocument();expect(screen.queryByText('Identidad confirmada por el backend.')).not.toBeInTheDocument();});
