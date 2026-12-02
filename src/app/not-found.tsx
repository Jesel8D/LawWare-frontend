import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="contenido-principal" className="container warry-error">
      <Image src="/warry/404.webp" alt="" width={960} height={960} sizes="(max-width: 650px) 80vw, 450px" loading="eager" />
      <div>
        <h1>No encontramos esta página.</h1>
        <p>Puede que el enlace ya no esté disponible.</p>
        <Link className="button button-primary" href="/">Volver al inicio</Link>
      </div>
    </main>
  );
}
