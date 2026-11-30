'use client';
import { useEffect,useState } from 'react';
import Link from 'next/link';
export function RegistrationStatus(){
 const [estado,setEstado]=useState('CARGANDO');
 useEffect(()=>{let active=true;void fetch('/api/lab-registration/account',{cache:'no-store'}).then(async r=>{if(!r.ok)throw new Error(String(r.status));return r.json() as Promise<{estado:string}>;}).then(x=>{if(active)setEstado(x.estado);}).catch(e=>{if(active)setEstado(e instanceof Error?e.message:'503');});return()=>{active=false;};},[]);
 const messages:Record<string,string>={CARGANDO:'Consultando estado…',NO_VINCULADA:'Tu identidad aún no está vinculada a un registro.',PENDIENTE_REGISTRO:'Tu cuenta está pendiente de activación administrativa.',ACTIVO:'Tu cuenta está activa.',BLOQUEADO:'Tu cuenta está bloqueada.',INACTIVO:'Tu cuenta está inactiva.',ANONIMIZADO:'La cuenta está anonimizada.','401':'Tu sesión no está disponible.','503':'No fue posible consultar el estado.'};
 return <main id="contenido-principal" className="narrow-page"><h1>Estado de registro</h1><p role="status">{messages[estado]??'No fue posible consultar el estado.'}</p>{estado==='ACTIVO'&&<Link className="button button-primary" href="/dashboard">Ir al dashboard</Link>}{estado==='NO_VINCULADA'&&<Link className="inline-link" href="/registro">Continuar registro</Link>}{estado==='401'&&<Link className="inline-link" href="/acceso">Iniciar sesión</Link>}<p><Link prefetch={false} href="/auth/logout">Cerrar sesión</Link></p></main>;
}
