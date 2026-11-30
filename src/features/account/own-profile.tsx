'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

type Profile = { nombre: string; correo: string; estado: 'ACTIVO' };
export function OwnProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/profile', { cache: 'no-store', signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('unavailable');
      setProfile(await response.json() as Profile);
    }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, []);
  return <section className="workspace-card" aria-label="Perfil propio">
    <h2>Perfil</h2>
    {profile ? <><p>Nombre: {profile.nombre}</p><p>Correo: {profile.correo}</p><p>Estado: Activo</p></> : error ? <p role="alert">No fue posible consultar el perfil.</p> : <p role="status">Cargando perfil…</p>}
    <p>El historial y la revocación de decisiones siguen pendientes.</p>
    <p><Link className="inline-link" href="/cuenta/aviso">Consultar aviso de privacidad</Link></p>
    <p><Link className="inline-link" href="/cuenta/registro">Consultar estado de registro</Link></p>
  </section>;
}
