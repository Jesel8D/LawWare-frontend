'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

type Purpose = { id_finalidad:string; nombre:string; descripcion:string; orden:number; es_necesaria_servicio:boolean; requiere_consentimiento:boolean };
type Session = { aviso:{ version:string; tipo_aviso:string; contenido:string; finalidades:Purpose[] }; confirmado:boolean; decisiones:{ id_finalidad:string; autorizado:boolean }[]; entorno:'LABORATORIO' };
export function LabRegistration() {
  const [session,setSession] = useState<Session|null>(null), [status,setStatus] = useState('loading'), [choices,setChoices] = useState<Record<string,boolean>>({});
  async function read() {
    const response = await fetch('/api/lab-registration', { cache:'no-store' });
    if (response.status === 404) { setStatus('ready'); return; }
    if (!response.ok) { setStatus('error'); return; }
    const data = await response.json();
    if (data.estado === 'PREPARADO') { setStatus('ready'); return; }
    if (data.estado === 'VINCULADO') { setSession(null); setStatus('linked'); return; }
    setSession(data as Session); setStatus('ready');
  }
  useEffect(() => { void Promise.resolve().then(read).catch(() => setStatus('error')); }, []);
  async function submit(action:'start'|'decisions'|'link') {
    setStatus('loading');
    try {
      const consentible = session?.aviso.finalidades.filter(p => p.requiere_consentimiento) ?? [];
      if (action === 'decisions' && consentible.some(p => choices[p.id_finalidad] === undefined)) { setStatus('incomplete'); return; }
      const body = action === 'decisions' ? { action, decisiones:consentible.map(p => ({ id:p.id_finalidad, aceptada:choices[p.id_finalidad] })) } : { action };
      const response = await fetch('/api/lab-registration', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
      if (!response.ok) { setStatus(response.status === 401 ? 'unauthenticated' : response.status === 409 ? 'conflict' : response.status === 410 ? 'expired' : 'error'); return; }
      const result = await response.json();
      if (action === 'link') { setStatus('linked'); return; }
      await read();
      if (result.estado === 'SIN_DECISIONES_REQUERIDAS') setStatus('no-decisions');
    } catch { setStatus('error'); }
  }
  return <main id="contenido-principal" className="narrow-page"><span className="eyebrow">LABORATORIO LOCAL</span><h1>Registro experimental</h1>
    <div className="notice-banner"><strong>Contenido sintético; no usar para usuarios reales.</strong></div>
    {status === 'loading' && <p role="status">Procesando…</p>}
    {status === 'error' && <p role="alert">El servicio no está disponible. No se confirmó ninguna operación.</p>}
    {status === 'conflict' && <p role="alert">La solicitud difiere de la decisión ya registrada.</p>}
    {status === 'expired' && <p role="alert">La sesión provisional ha expirado.</p>}
    {status === 'unauthenticated' && <p role="alert">Inicia sesión en Auth0 antes de vincular el registro.</p>}
    {status === 'incomplete' && <p role="alert">Responde cada finalidad que requiere una decisión.</p>}
    {status === 'linked' && <><p role="status">Vinculación confirmada. El acceso académico requiere activación administrativa.</p><Link className="inline-link" href="/cuenta/registro">Consultar estado de mi cuenta</Link></>}
    {!session && status === 'ready' && <button className="button button-primary" onClick={() => void submit('start')}>Iniciar y presentar aviso</button>}
    {session && <><article className="notice-card"><h2>{session.aviso.tipo_aviso} · versión {session.aviso.version}</h2><p style={{whiteSpace:'pre-wrap'}}>{session.aviso.contenido}</p></article><p>La presentación se registró; eso no significa lectura ni aceptación.</p>
      {session.confirmado ? <><p role="status">Decisiones guardadas y confirmadas por el backend.</p><ul>{session.decisiones.map(d => <li key={d.id_finalidad}>{session.aviso.finalidades.find(p=>p.id_finalidad===d.id_finalidad)?.nombre}: {d.autorizado ? 'Aceptada' : 'Rechazada'}</li>)}</ul></> : <><h2>Finalidades</h2>{session.aviso.finalidades.map(p => <fieldset className="choice-card" key={p.id_finalidad}><legend>{p.orden}. {p.nombre}</legend><p>{p.descripcion}</p><p>{p.es_necesaria_servicio ? 'Necesaria para el servicio' : 'No necesaria para el servicio'}</p>{p.requiere_consentimiento ? <><label><input type="radio" name={p.id_finalidad} checked={choices[p.id_finalidad] === true} onChange={() => setChoices({...choices,[p.id_finalidad]:true})}/> Aceptar</label> <label><input type="radio" name={p.id_finalidad} checked={choices[p.id_finalidad] === false} onChange={() => setChoices({...choices,[p.id_finalidad]:false})}/> Rechazar</label></> : <p>No requiere decisión de consentimiento.</p>}</fieldset>)}<button className="button button-primary" disabled={status === 'loading'} onClick={() => void submit('decisions')}>Confirmar decisiones</button>{status === 'no-decisions' && <p role="status">No hay decisiones de consentimiento que registrar.</p>}</>}
    </>}
    {session?.confirmado && status !== 'linked' && <><p>Continúa con Auth0 y regresa a esta página para vincular tu registro.</p><Link prefetch={false} className="button button-secondary" href="/auth/login?screen_hint=signup&returnTo=/registro">Continuar con Auth0</Link> <button className="button button-primary" onClick={() => void submit('link')}>Vincular registro</button></>}
    <p>La activación requiere intervención administrativa.</p>
  </main>;
}
