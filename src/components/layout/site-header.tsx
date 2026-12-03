import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
export function Brand({ href = '/' }: { href?: string }) { return <Link href={href} className="brand"><span aria-hidden="true" className="brand-mark">LW</span><span>LawWare</span></Link>; }
export function SiteHeader() {
  return <header className="site-header"><div className="container header-inner"><Brand/><nav className="header-nav" aria-label="Navegación principal"><Link href="/#experiencia">Inicio</Link><Link href="/#metodo">Cómo funciona</Link><Link href="/privacidad/aviso">Privacidad</Link></nav><div className="header-actions"><Link className="access-link" href="/acceso">Acceder</Link><Link className="button button-primary button-small" href="/registro">Comenzar <ArrowUpRight size={15}/></Link></div></div></header>;
}
export function Footer() { return <footer className="site-footer"><div className="container footer-inner"><Brand/><p>Ética y legislación para quienes construyen tecnología.</p><Link href="/privacidad/aviso">Privacidad</Link><span>Una experiencia educativa en desarrollo.</span></div></footer>; }
