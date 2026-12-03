'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Brand } from '@/components/layout/site-header';
import { AuthDemoForm } from './auth-demo-form';
import styles from './auth-screen.module.css';

export function AuthScreen({ mode, demo }: { mode: 'login' | 'register'; demo: boolean }) {
  const register = mode === 'register';
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/auth/sign-in/email', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:email.trim().toLowerCase(),password}), cache:'no-store' });
      if (!response.ok) { setMessage(response.status===401?'El correo o la contraseña no son correctos.':'No se pudo iniciar sesión. Inténtalo de nuevo.'); return; }
      const stateResponse = await fetch('/api/session/status', {cache:'no-store'});
      if (!stateResponse.ok) { setMessage('No pudimos consultar el estado de tu cuenta. Inténtalo de nuevo.'); return; }
      const {estado} = await stateResponse.json() as {estado:string};
      if (estado === 'ACTIVO') { router.replace('/dashboard'); router.refresh(); }
      else if (estado === 'PENDIENTE_REGISTRO') router.replace('/cuenta/registro');
      else setMessage('La cuenta no está habilitada. Contacta a la persona administradora.');
    } catch { setMessage('No pudimos conectar con LawWare. Revisa tu conexión e inténtalo de nuevo.'); }
    finally { setBusy(false); }
  }

  return (
    <main id="contenido-principal" className={styles.screen}>
      <aside className={styles.brandPanel} aria-label="Acerca de LawWare">
        <Brand />
        <div className={styles.message}>
          <p className={styles.kicker}>Tu próxima decisión empieza aquí</p>
          <p className={styles.tagline}>Aprende a construir tecnología con criterio.</p>
          <p>Explora historias, resuelve dilemas y transforma tu forma de pensar el mundo digital.</p>
        </div>
        <Image
          className={styles.mascot}
          src={register ? '/warry/bienvenida.webp' : '/warry/nucleo.webp'}
          width={960}
          height={960}
          sizes="(max-width: 760px) 220px, (max-width: 1200px) 40vw, 520px"
          alt={register ? 'Warry te da la bienvenida a LawWare' : 'Warry, el armadillo robótico con núcleo brillante'}
          loading="eager"
        />
      </aside>

      <section className={styles.formPanel} aria-labelledby="auth-title">
        <div className={styles.content}>
          <Link href="/" className={styles.backLink}><ArrowLeft size={14} aria-hidden="true" /> Volver al inicio</Link>
          <h1 id="auth-title">{register ? 'Crea tu cuenta' : 'Qué bueno verte de nuevo'}</h1>
          <p className={styles.description}>
            {register ? 'Empieza hoy tu ruta de aprendizaje.' : 'Continúa construyendo tu criterio digital.'}
          </p>

          {demo ? <AuthDemoForm register={register} /> : register ? (
            <p className={styles.demoNotice} role="status">
              Para crear una cuenta, primero revisa el aviso de privacidad y las condiciones de uso.
            </p>
          ) : (
            <form className={styles.form} onSubmit={signIn}>
              <label htmlFor="lawware-email">Correo electrónico</label>
              <input id="lawware-email" type="email" autoComplete="email" maxLength={320} required value={email} onChange={event=>setEmail(event.target.value)} />
              <label htmlFor="lawware-password">Contraseña</label>
              <input id="lawware-password" type="password" autoComplete="current-password" minLength={12} maxLength={128} required value={password} onChange={event=>setPassword(event.target.value)} />
              {message && <p role="alert" className={styles.demoNotice}>{message}</p>}
              <button className="button button-primary" type="submit" disabled={busy}>{busy?'Iniciando sesión…':'Iniciar sesión'}</button>
            </form>
          )}

          <div className={styles.switchPanel}>
            <p>
              {register ? '¿Ya tienes una cuenta?' : '¿Aún no tienes una cuenta?'}{' '}
              <Link href={register ? '/acceso' : '/registro'}>{register ? 'Inicia sesión' : 'Regístrate gratis'}</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
