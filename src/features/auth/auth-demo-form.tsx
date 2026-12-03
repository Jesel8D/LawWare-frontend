'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import styles from './auth-screen.module.css';

export function AuthDemoForm({ register }: { register: boolean }) {
  const router = useRouter();
  const password = useRef<HTMLInputElement>(null);
  const confirmation = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (register && password.current?.value !== confirmation.current?.value) {
      setError('Las contraseñas deben coincidir.');
      confirmation.current?.focus();
      return;
    }

    event.currentTarget.reset();
    router.push(register ? '/demo/registro/aviso' : '/demo/inicio');
  }

  return (
    <form className={styles.form} onSubmit={submit} autoComplete="off" aria-describedby="demo-form-notice">
      <p className={styles.demoNotice} id="demo-form-notice">Modo demo: no uses datos personales ni contraseñas reales. Este formulario no crea cuentas ni guarda los datos; al continuar, los campos se borran.</p>
      {register && (
        <div className={styles.fieldRow}>
          <label>Nombre<input required placeholder="Alex" /></label>
          <label>Apellidos<input required placeholder="Morales" /></label>
        </div>
      )}
      <label>Correo electrónico<input type="email" required placeholder="tu@correo.com" /></label>
      <label>Contraseña<input ref={password} type="password" required placeholder="••••••••" onChange={() => setError('')} /></label>
      {register && (
        <label>
          Confirmar contraseña
          <input
            ref={confirmation}
            type="password"
            required
            placeholder="••••••••"
            onChange={() => setError('')}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'password-error' : undefined}
          />
        </label>
      )}
      {error && <p className={styles.error} id="password-error" role="alert">{error}</p>}
      {register && (
        <div className={styles.legalChecks}>
          <div>
            <input type="checkbox" id="demo-terms" aria-labelledby="demo-terms-text" required />
            <span id="demo-terms-text">
              <label htmlFor="demo-terms">Acepto los</label>{' '}
              <Link href="/terminos-y-condiciones" target="_blank" rel="noopener">Términos y condiciones</Link>.
            </span>
          </div>
          <div>
            <input type="checkbox" id="demo-privacy" aria-labelledby="demo-privacy-text" required />
            <span id="demo-privacy-text">
              <label htmlFor="demo-privacy">He leído el</label>{' '}
              <Link href="/privacidad/aviso" target="_blank" rel="noopener">Aviso de privacidad</Link>.
            </span>
          </div>
        </div>
      )}
      <button type="submit" className="button button-primary">
        {register ? 'Continuar al aviso' : 'Entrar a LawWare'} <ArrowRight size={17} aria-hidden="true" />
      </button>
    </form>
  );
}
