'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Purpose = { id_finalidad:string; nombre:string; descripcion:string; orden:number; es_necesaria_servicio:boolean; requiere_consentimiento:boolean };
type Session = { aviso:{ id_aviso:string; version:string; tipo_aviso:string; contenido:string; fecha_vigencia:string|null; finalidades:Purpose[] }; confirmado:boolean; decisiones_requeridas:boolean; decisiones:{ id_finalidad:string; autorizado:boolean }[]; entorno:'DESARROLLO_LOCAL'; aceptacion_legal?:boolean };
type AccountState = 'NO_VINCULADA'|'PENDIENTE_REGISTRO'|'ACTIVO'|'BLOQUEADO'|'INACTIVO'|'ANONIMIZADO';
type ViewState = 'loading'|'ready'|'error'|'conflict'|'expired'|'unauthenticated'|'incomplete'|'legal-required'|'active'|'pending'|'linked'|'permissions'|'notices';

export function LabRegistration() {
  const [session,setSession] = useState<Session|null>(null);
  const [status,setStatus] = useState<ViewState>('loading');
  const [account,setAccount] = useState<AccountState|null>(null);
  const [choices,setChoices] = useState<Record<string,boolean>>({});
  const [privacyAccepted,setPrivacyAccepted] = useState(false);
  const [termsAccepted,setTermsAccepted] = useState(false);
  const [confirmedMessage,setConfirmedMessage] = useState(false);
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [passwordConfirm,setPasswordConfirm] = useState('');

  const read = useCallback(async () => {
    const response = await fetch('/api/lab-registration', { cache:'no-store' });
    if (response.status === 404) { setStatus('notices'); setSession(null); return null; }
    if (!response.ok) throw new Error('REGISTRATION_UNAVAILABLE');
    const data = await response.json() as Session & { estado?:string };
    if (data.estado === 'PREPARADO') { setStatus('ready'); setSession(null); return null; }
    if (data.estado === 'VINCULADO') {
      const accountResponse = await fetch('/api/lab-registration/account', { cache:'no-store' });
      if (!accountResponse.ok) throw new Error('ACCOUNT_STATE_UNAVAILABLE');
      const result = await accountResponse.json() as {estado:AccountState};
      setAccount(result.estado); setSession(null);
      setStatus(result.estado === 'ACTIVO' ? 'active' : result.estado === 'PENDIENTE_REGISTRO' ? 'pending' : 'linked');
      return null;
    }
    const next = data as Session;
    setSession(next);
    if (next.aceptacion_legal) { setPrivacyAccepted(true); setTermsAccepted(true); }
    setChoices(Object.fromEntries(next.decisiones.map(item => [item.id_finalidad,item.autorizado])));
    setConfirmedMessage(next.confirmado && next.decisiones_requeridas);
    setStatus('ready');
    return next;
  }, []);

  async function verifyAcademicAccess() {
    const [identityResponse, bootstrapResponse] = await Promise.all([
      fetch('/api/identity', {cache:'no-store'}),
      fetch('/api/vertical/bootstrap', {cache:'no-store'}),
    ]);
    if (!identityResponse.ok || !bootstrapResponse.ok) { setStatus(identityResponse.status === 403 || bootstrapResponse.status === 403 ? 'permissions' : 'error'); return; }
    const bootstrap = await bootstrapResponse.json() as {identity:{estado:string};authorization:{capabilities:string[]}};
    const permissions = new Set(bootstrap.authorization?.capabilities ?? []);
    if (bootstrap.identity?.estado !== 'ACTIVO' || !permissions.has('ACADEMIC_READ') || !permissions.has('ACADEMIC_PROGRESS')) { setStatus('permissions'); return; }
    window.location.replace('/dashboard');
  }

  async function finishAuthRegistration() {
    setStatus('loading');
    try {
      if (!session?.confirmado) { setStatus('incomplete'); return; }
      if (!session.aceptacion_legal) { setStatus('legal-required'); return; }
      if (name.trim().length < 2 || !email.trim() || password.length < 12 || password.length > 128 || password !== passwordConfirm) { setStatus('incomplete'); return; }
      const existingSession = await fetch('/api/auth/get-session', {cache:'no-store'});
      if (!existingSession.ok) { setStatus('error'); return; }
      const currentSession = await existingSession.json() as {user?:{id:string}}|null;
      if (!currentSession?.user) {
        const created = await fetch('/api/auth/sign-up/email', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:name.trim(),email:email.trim().toLowerCase(),password}), cache:'no-store' });
        if (!created.ok) { setStatus(created.status === 409 ? 'conflict' : 'error'); return; }
      }
      const linked = await fetch('/api/lab-registration', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'link'}) });
      if (!linked.ok) {
        if (linked.status === 401) { setStatus('unauthenticated'); return; }
        if (linked.status === 409) { setStatus('conflict'); return; }
        if (linked.status === 410) { setStatus('expired'); return; }
        setStatus('error'); return;
      }
      const result = await linked.json() as {estado:AccountState};
      setAccount(result.estado);
      if (result.estado !== 'ACTIVO') { setStatus(result.estado === 'PENDIENTE_REGISTRO' ? 'pending' : 'linked'); return; }
      await verifyAcademicAccess();
    } catch { setStatus('error'); }
  }

  useEffect(() => {
    void Promise.resolve().then(() => read()).catch(() => setStatus('error'));
  // The preregistration and acceptance cookies are server-managed.
  }, [read]);

  async function submit(action:'start'|'decisions'|'accept-legal') {
    setStatus('loading'); setConfirmedMessage(false);
    try {
      const consentible = session?.aviso.finalidades.filter(p => p.requiere_consentimiento) ?? [];
      if (action === 'decisions' && consentible.some(p => choices[p.id_finalidad] === undefined)) { setStatus('incomplete'); return; }
      if (action === 'accept-legal' && (!privacyAccepted || !termsAccepted)) { setStatus('legal-required'); return; }
      const body = action === 'decisions' ? { action, decisiones:consentible.map(p => ({ id:p.id_finalidad, aceptada:choices[p.id_finalidad] })) } : action === 'accept-legal' ? { action, acepta_aviso:true, acepta_terminos:true } : { action };
      const response = await fetch('/api/lab-registration', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
      if (!response.ok) { setStatus(response.status === 401 ? 'unauthenticated' : response.status === 409 ? 'conflict' : response.status === 410 ? 'expired' : 'error'); return; }
      const result = await response.json() as {estado?:string};
      if (action === 'decisions' && !['CONFIRMADO','SIN_DECISIONES_REQUERIDAS'].includes(result.estado ?? '')) { setStatus('error'); return; }
      const current = await read();
      if (action === 'decisions' && result.estado === 'CONFIRMADO' && current?.confirmado) setConfirmedMessage(true);
    } catch { setStatus('error'); }
  }

  const consentible = session?.aviso.finalidades.filter(p => p.requiere_consentimiento) ?? [];
  return <main id="contenido-principal" className="narrow-page"><span className="eyebrow">REGISTRO ACADÉMICO</span><h1>Crear cuenta</h1>
    <div className="notice-banner"><strong>Registro en desarrollo local.</strong></div>
    {status === 'loading' && <p role="status">Procesando tu registro…</p>}
    {status === 'error' && <p role="alert">No se pudo confirmar este paso. Puedes volver a intentarlo; la solicitud conserva su protección contra duplicados.</p>}
    {status === 'conflict' && <p role="alert">El registro ya está vinculado o las decisiones no coinciden con las guardadas. Actualiza el estado para continuar.</p>}
    {status === 'expired' && <p role="alert">La sesión provisional venció. Inicia un registro nuevo.</p>}
    {status === 'unauthenticated' && <p role="alert">No se pudo confirmar la sesión de LawWare. Inicia sesión o vuelve a intentar.</p>}
    {status === 'incomplete' && <p role="alert">Completa las decisiones requeridas antes de continuar.</p>}
    {status === 'legal-required' && <p role="alert">Acepta el aviso de privacidad y los términos de uso para continuar con la creación de tu cuenta.</p>}
    {status === 'permissions' && <p role="alert">La cuenta está activa, pero no tiene el conjunto mínimo de permisos académicos. No se concedieron permisos desde el navegador; solicita revisión del estado de la cuenta.</p>}
    {status === 'notices' && <div role="alert"><p>No hay un aviso vigente disponible en esta instancia. La creaci&oacute;n de cuentas est&aacute; pausada hasta restablecer la versi&oacute;n aprobada.</p><p><Link className="inline-link" href="/privacidad">Consultar el estado del aviso</Link> · <Link className="inline-link" href="/acceso">Ya tengo una cuenta</Link></p></div>}
    {status === 'active' && <p role="status">Cuenta activa. Comprobamos identidad y permisos académicos; puedes continuar al dashboard.</p>}
    {status === 'pending' && <p role="status">La identidad quedó vinculada, pero la cuenta sigue pendiente de activación.</p>}
    {status === 'linked' && <p role="status">El registro se vinculó. Revisa el estado de cuenta antes de volver a intentarlo.</p>}
    {account && <Link className="inline-link" href="/cuenta/registro">Estado de cuenta: {account}</Link>}
    {!session && status === 'ready' && <><p>Consulta el aviso simplificado que se presentará y sus decisiones aplicables antes de verificar tu identidad.</p><Link className="inline-link" href="/privacidad">Leer aviso integral</Link><p><button className="button button-primary" onClick={() => void submit('start')}>Comenzar registro</button></p></>}
    {session && <><article className="notice-card"><strong>{/^0-lab$/i.test(session.aviso.version) ? 'Aviso histórico de laboratorio' : 'Aviso vigente en desarrollo local'}</strong><h2>{session.aviso.tipo_aviso} · versión {session.aviso.version}</h2><p>Vigencia registrada: {session.aviso.fecha_vigencia ?? 'No indicada'}</p><p style={{whiteSpace:'pre-wrap'}}>{session.aviso.contenido}</p><p>Esta operación confirma la presentación de esta versión; por sí sola no confirma lectura ni consentimiento.</p><Link className="inline-link" href="/privacidad">Consultar aviso integral</Link></article>
      {consentible.length > 0 && <section aria-labelledby="purpose-heading"><h2 id="purpose-heading">Decisiones por finalidad</h2><p>Elige aceptar o rechazar cada finalidad opcional. Rechazar una finalidad opcional no bloquea el acceso acad&eacute;mico necesario.</p>{consentible.map(p => <fieldset className="choice-card" key={p.id_finalidad}><legend>Finalidad {p.orden}</legend><p>{p.nombre}</p><p>{p.descripcion}</p><label><input type="radio" name={p.id_finalidad} checked={choices[p.id_finalidad] === true} onChange={() => setChoices({...choices,[p.id_finalidad]:true})}/> Aceptar</label> <label><input type="radio" name={p.id_finalidad} checked={choices[p.id_finalidad] === false} onChange={() => setChoices({...choices,[p.id_finalidad]:false})}/> Rechazar</label></fieldset>)}</section>}
      {!session.confirmado ? <button className="button button-primary" disabled={status === 'loading'} onClick={() => void submit('decisions')}>{consentible.length ? 'Guardar mi decisión' : 'Confirmar que no se requieren decisiones'}</button> : <><p role="status">{session.decisiones_requeridas ? (confirmedMessage ? 'Tu decisión para este aviso quedó guardada.' : 'El backend confirma que este aviso ya tiene una decisión registrada.') : 'El aviso no tiene finalidades que requieran consentimiento; no se registró una decisión.'}</p>{session.decisiones.map(d => <p key={d.id_finalidad}>Ejercicio local · {d.autorizado ? 'Aceptado' : 'Rechazado'}</p>)}{!session.aceptacion_legal ? <section className="choice-card" aria-labelledby="legal-acceptance-heading"><h2 id="legal-acceptance-heading">Aceptación para crear tu cuenta</h2><p>Revisa ambos documentos. Debes aceptar los dos para continuar con el registro.</p><label><input type="checkbox" required checked={privacyAccepted} onChange={event => setPrivacyAccepted(event.target.checked)}/> He leído y acepto el <Link className="inline-link" href="/privacidad/aviso" target="_blank" rel="noreferrer">Aviso de privacidad</Link>.</label><br/><label><input type="checkbox" required checked={termsAccepted} onChange={event => setTermsAccepted(event.target.checked)}/> He leído y acepto los <Link className="inline-link" href="/terminos-y-condiciones" target="_blank" rel="noreferrer">Términos y condiciones de uso</Link>.</label><p><button className="button button-primary" disabled={status === 'loading' || !privacyAccepted || !termsAccepted} onClick={() => void submit('accept-legal')}>Aceptar y continuar</button></p></section> : <><p role="status">Aceptación registrada para esta sesión. Crea tu cuenta con correo y una contraseña segura.</p><form className="choice-card" onSubmit={event=>{event.preventDefault();void finishAuthRegistration();}}><label htmlFor="registro-nombre">Nombre<input id="registro-nombre" autoComplete="name" maxLength={150} minLength={2} required value={name} onChange={event=>setName(event.target.value)}/></label><label htmlFor="registro-correo">Correo electrónico<input id="registro-correo" type="email" autoComplete="email" maxLength={320} required value={email} onChange={event=>setEmail(event.target.value)}/></label><label htmlFor="registro-contrasena">Contraseña (mínimo 12 caracteres)<input id="registro-contrasena" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={password} onChange={event=>setPassword(event.target.value)}/></label><label htmlFor="registro-confirmar">Confirma tu contraseña<input id="registro-confirmar" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={passwordConfirm} onChange={event=>setPasswordConfirm(event.target.value)}/></label><button className="button button-primary" type="submit" disabled={status === 'loading' || password !== passwordConfirm}>Crear cuenta</button></form></>}</>}
    </>}
  </main>;
}
