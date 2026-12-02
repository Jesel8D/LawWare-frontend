import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Brand } from '@/components/layout/site-header';
import { AuthDemoForm } from './auth-demo-form';
import styles from './auth-screen.module.css';

export function AuthScreen({ mode, demo }: { mode: 'login' | 'register'; demo: boolean }) {
  const register = mode === 'register';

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

          {demo ? <AuthDemoForm register={register} /> : <p className={styles.demoNotice}>El acceso y el registro están deshabilitados.</p>}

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
