'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

type Notice = { version: string; tipo_aviso: string; contenido: string; fecha_vigencia: string | null; entorno:'DESARROLLO_LOCAL'|'LABORATORIO'|'PUBLICADO'; pendientes_despliegue?: string[]; finalidades: { id_finalidad: string; nombre: string; descripcion: string; orden: number; es_necesaria_servicio: boolean; requiere_consentimiento: boolean }[] };
export function RealNotice({ demo = false, type = 'INTEGRAL' }: { demo?: boolean; type?: 'INTEGRAL'|'SIMPLIFICADO' }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [state, setState] = useState<'loading'|'missing'|'unavailable'>('loading');
  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/privacy/notices?type=${type}`, { cache: 'no-store', signal: controller.signal }).then(async response => {
      if (!response.ok) { setState(response.status === 404 ? 'missing' : 'unavailable'); return; }
      setNotice(await response.json() as Notice);
    }).catch(() => { if (!controller.signal.aborted) setState('unavailable'); });
    return () => controller.abort();
  }, [type]);
  return <main id="contenido-principal" className="narrow-page">
    <span className="eyebrow">PRIVACIDAD</span><h1>{type === 'INTEGRAL' ? 'Aviso integral' : 'Aviso simplificado'}</h1>
    {notice ? <><div className="notice-banner"><strong>{/^0-lab$/i.test(notice.version) ? 'Aviso hist&oacute;rico de laboratorio' : notice.entorno === 'DESARROLLO_LOCAL' ? 'Aviso aprobado para desarrollo local' : 'Aviso de privacidad'}</strong></div><article className="notice-card"><h2>{notice.tipo_aviso} &middot; versi&oacute;n {notice.version}</h2><p>Fecha de vigencia: {notice.fecha_vigencia ?? 'No indicada'}</p><p style={{ whiteSpace: 'pre-wrap' }}>{notice.contenido}</p><h3>Finalidades</h3>{notice.finalidades.map(purpose => <section key={purpose.id_finalidad}><h4>{purpose.orden}. {purpose.nombre}</h4><p>{purpose.descripcion}</p>{purpose.requiere_consentimiento && <p>{purpose.es_necesaria_servicio ? 'Requiere decisi&oacute;n para el servicio' : 'Opcional; requiere decisi&oacute;n expresa'}</p>}</section>)}</article>{notice.pendientes_despliegue?.length ? <p>Antes del despliegue se confirmar&aacute;n proveedores contratados, entidades, regiones efectivas, subencargados y transferencias. Esta instancia local no representa una aprobaci&oacute;n de producci&oacute;n.</p> : null}</> : state === 'loading' ? <p role="status">Cargando aviso&hellip;</p> : state === 'missing' ? <p>No hay una versi&oacute;n vigente disponible.</p> : <div className="notice-banner"><strong>Servicio de privacidad pendiente</strong></div>}
    <p>No se ha registrado la presentación de un aviso ni se ha guardado consentimiento.</p>
    {demo && <p><Link className="inline-link" href="/demo/registro/aviso">Ver recorrido visual demostrativo</Link></p>}
    <p><Link className="inline-link" href="/registro">Volver a cuenta</Link></p>
  </main>;
}
