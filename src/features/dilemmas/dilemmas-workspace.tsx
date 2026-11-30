'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Brand } from '@/components/layout/site-header';

type Dilemma = { id_dilema_version: string; titulo: string; descripcion: string };
type Session = {
  id_sesion: string;
  estado: string;
  secuencia: number;
  nodo: { id: string; contenido: string; tipo: string; final: boolean };
  opciones: { id: string; texto: string }[];
  decisiones: { secuencia: number; texto: string }[];
};

async function api<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const r = await fetch(url, {
    method,
    cache: 'no-store',
    ...(body !== undefined ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  });
  if (!r.ok) {
    const payload = await r.json().catch(() => null) as { error?: string } | null;
    throw new Error(payload?.error ?? String(r.status));
  }
  return r.json() as Promise<T>;
}

function errorText(error: string): string {
  if (error === 'DILEMMA_CONSENT_REQUIRED') return 'No se guard\u00f3 la respuesta individual porque no hay consentimiento vigente para conservarla. El resto de las funciones acad\u00e9micas sigue disponible.';
  if (error === '401') return 'Inicia sesión para continuar.';
  if (error === '403') return 'No tienes autorización para esta operación.';
  if (error === '404') return 'No se encontró el caso publicado.';
  if (error === '409') return 'La decisión ya cambió; vuelve a abrir el caso.';
  return 'No fue posible consultar el servicio.';
}

export function DilemmasWorkspace({ initialId }: { initialId?: string } = {}) {
  const sessionPanel = useRef<HTMLElement | null>(null);
  const requested = useRef('');
  const locked = useRef(false);
  const [caps, setCaps] = useState<string[]>([]);
  const [items, setItems] = useState<Dilemma[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [current, setCurrent] = useState<Dilemma | null>(null);
  const [choice, setChoice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const b = await api<{ authorization: { capabilities: string[] } }>('/api/vertical/bootstrap');
        if (!active) return;
        setCaps(b.authorization.capabilities);
        if (b.authorization.capabilities.includes('DILEMMA_READ')) {
          const list = await api<{ items: Dilemma[] }>('/api/dilemmas');
          if (!active) return;
          setItems(list.items);
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : '503');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (session) sessionPanel.current?.scrollIntoView?.({ block: 'start' });
  }, [session]);

  const start = useCallback(async (d: Dilemma) => {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      setSession(await api<Session>(`/api/dilemmas/${encodeURIComponent(d.id_dilema_version)}/start`, 'POST', {}));
      setCurrent(d);
      setChoice('');
    } catch (e) {
      requested.current = '';
      setError(e instanceof Error ? e.message : '503');
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!initialId || !caps.includes('DILEMMA_RESPOND') || requested.current === initialId) return;
    const d = items.find(item => item.id_dilema_version === initialId);
    if (d) {
      requested.current = initialId;
      void Promise.resolve().then(() => start(d));
    }
  }, [initialId, caps, items, start]);

  async function decide() {
    if (!session || !choice || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      setSession(await api<Session>(`/api/dilemmas/sessions/${session.id_sesion}/decisions`, 'POST', {
        opcion: choice,
        secuencia: session.secuencia,
      }));
      setChoice('');
    } catch (e) {
      setError(e instanceof Error ? e.message : '503');
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  const targetDilemma = initialId ? items.find(item => item.id_dilema_version === initialId) : undefined;
  const navLinks: [string, string][] = [
    ['dashboard', 'Resumen'],
    ...(caps.includes('ACADEMIC_READ') ? [['aprendizaje', 'Mi aprendizaje'] as [string, string]] : []),
    ['dilemas', 'Dilemas'],
    ...(caps.includes('ADMIN_CONTENT_READ') ? [['administracion', 'Administración'] as [string, string]] : []),
    ...(caps.includes('ADMIN_DILEMMA_READ') ? [['administracion/dilemas', 'Gestión de dilemas'] as [string, string]] : []),
    ...(caps.includes('ADMIN_USERS_READ') ? [['administracion/usuarios', 'Usuarios'] as [string, string]] : []),
    ['cuenta', 'Cuenta'],
  ];

  return (
    <div className="workspace">
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-label">MI ESPACIO</div>
        <nav aria-label="Navegación académica">
          <ul>
            {navLinks.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={`/${href}`}
                  className={href === 'dilemas' ? 'nav-current' : undefined}
                  aria-current={href === 'dilemas' ? 'page' : undefined}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="workspace-body">
        <header className="workspace-header">
          <span>LAWWare / DILEMAS DE LABORATORIO</span>
          <Link prefetch={false} href="/auth/logout">Cerrar sesión</Link>
        </header>
        <main id="contenido-principal" className="workspace-main">
          <h1>Dilemas éticos</h1>
          <p>Casos provisionales para reflexionar; sujetos a revisión académica.</p>
          {loading && <p role="status">Cargando…</p>}
          {error && (
            <div className="alert" role="alert">
              {errorText(error)}
              {initialId && targetDilemma && caps.includes('DILEMMA_RESPOND') && !busy && (
                <> <button type="button" className="button button-secondary" onClick={() => void start(targetDilemma)}>Reintentar</button></>
              )}
            </div>
          )}
          {!loading && !caps.includes('DILEMMA_READ') && !error && (
            <p>No tienes permiso para consultar dilemas.</p>
          )}
          {caps.includes('DILEMMA_READ') && (
            <>
              {initialId && <p><Link className="inline-link" href="/dilemas">← Volver a los dilemas</Link></p>}
              {!initialId && (
                <div className="workspace-grid">
                  {items.map(d => (
                    <article key={d.id_dilema_version} className="workspace-card">
                      <h2>{d.titulo}</h2>
                      <p>{d.descripcion}</p>
                      {caps.includes('DILEMMA_RESPOND') && (
                        <Link className="button button-primary" href={`/dilemas/${d.id_dilema_version}`}>Abrir caso</Link>
                      )}
                    </article>
                  ))}
                </div>
              )}
              {initialId && busy && <p role="status">Abriendo el caso…</p>}
              {initialId && !loading && !busy && !session && !error && !targetDilemma && (
                <p>No se encontró el caso publicado.</p>
              )}
              {initialId && !loading && !busy && !session && !error && targetDilemma && !caps.includes('DILEMMA_RESPOND') && (
                <p>No tienes autorización para responder este dilema.</p>
              )}
              {!initialId && !loading && items.length === 0 && <p>No hay dilemas publicados.</p>}
              {session && current && (
                <section ref={sessionPanel} className="workspace-card admin-section">
                  <h2>{current.titulo}</h2>
                  <p style={{ whiteSpace: 'pre-wrap' }}>{session.nodo.contenido}</p>
                  {session.estado === 'COMPLETADA' ? (
                    <>
                      <h3>Reflexión registrada</h3>
                      <ul>
                        {session.decisiones.map(d => <li key={d.secuencia}>{d.texto}</li>)}
                      </ul>
                      <p role="status">Decisión guardada; puedes recuperarla al abrir el caso de nuevo.</p>
                    </>
                  ) : (
                    <>
                      <fieldset>
                        <legend>¿Qué alternativa eliges?</legend>
                        {session.opciones.map(o => (
                          <label key={o.id} style={{ display: 'block' }}>
                            <input
                              type="radio"
                              name="opcion"
                              value={o.id}
                              checked={choice === o.id}
                              onChange={() => setChoice(o.id)}
                            />{' '}
                            {o.texto}
                          </label>
                        ))}
                      </fieldset>
                      <button className="button button-primary" disabled={!choice || busy} onClick={() => void decide()}>
                        Confirmar decisión
                      </button>
                    </>
                  )}
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
