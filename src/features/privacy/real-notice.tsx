'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

type Notice = { version: string; tipo_aviso: string; contenido: string; fecha_vigencia: string | null; finalidades: { id_finalidad: string; nombre: string; descripcion: string; orden: number; es_necesaria_servicio: boolean; requiere_consentimiento: boolean }[] };
export function RealNotice({ demo }: { demo: boolean }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [state, setState] = useState<'loading'|'missing'|'unavailable'>('loading');
  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/lab-notice', { cache: 'no-store', signal: controller.signal }).then(async response => {
      if (!response.ok) { setState(response.status === 404 ? 'missing' : 'unavailable'); return; }
      setNotice(await response.json() as Notice);
    }).catch(() => { if (!controller.signal.aborted) setState('unavailable'); });
    return () => controller.abort();
  }, []);
  return <main id="contenido-principal" className="narrow-page">
    <span className="eyebrow">PRIVACIDAD</span><h1>Consulta del aviso</h1>
    {notice ? <article className="notice-card"><strong>CONTENIDO SINTÉTICO DE LABORATORIO</strong><h2>{notice.tipo_aviso} · versión {notice.version}</h2><p>Fecha de vigencia: {notice.fecha_vigencia ?? 'No indicada'}</p><p style={{ whiteSpace: 'pre-wrap' }}>{notice.contenido}</p><h3>Finalidades</h3>{notice.finalidades.map(purpose => <section key={purpose.id_finalidad}><h4>{purpose.orden}. {purpose.nombre}</h4><p>{purpose.descripcion}</p><p>{purpose.es_necesaria_servicio ? 'Necesaria para el servicio' : 'No necesaria para el servicio'} · {purpose.requiere_consentimiento ? 'Requiere decisión' : 'No requiere decisión'}</p></section>)}</article> : state === 'loading' ? <p role="status">Cargando aviso…</p> : state === 'missing' ? <p>No hay un aviso disponible.</p> : <div className="notice-banner"><strong>Servicio de privacidad pendiente</strong></div>}
    <p>No se ha registrado la presentación de un aviso ni se ha guardado consentimiento.</p>
    {demo && <p><Link className="inline-link" href="/demo/registro/aviso">Ver recorrido visual demostrativo</Link></p>}
    <p><Link className="inline-link" href="/cuenta">Volver a cuenta</Link></p>
  </main>;
}
