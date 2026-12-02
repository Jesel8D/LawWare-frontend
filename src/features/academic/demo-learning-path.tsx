import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, BriefcaseBusiness, Check, ClipboardCheck, Compass, Flame, Home, LockKeyhole, ShieldCheck, Star, UserRound } from 'lucide-react';
import { Brand } from '@/components/layout/site-header';
import styles from './demo-learning-path.module.css';

const worlds = [
  { title: 'Fundamentos Éticos', state: 'complete', lessons: 6, cases: 2, sample: 'Identifica a quién afecta una decisión tecnológica antes de comparar alternativas.', Icon: Check },
  { title: 'Responsabilidad Profesional', state: 'current', lessons: 5, cases: 3, sample: 'Practica cómo informar un riesgo cuando una entrega está a punto de salir.', Icon: BriefcaseBusiness },
  { title: 'Privacidad y Datos', state: 'available', lessons: 7, cases: 2, sample: 'Examina qué información necesitas para prestar un servicio y quién debe acceder a ella.', Icon: ShieldCheck },
  { title: 'Propiedad Intelectual', state: 'locked', lessons: 6, cases: 3, Icon: LockKeyhole },
  { title: 'Legislación en TI', state: 'locked', lessons: 8, cases: 4, Icon: LockKeyhole },
  { title: 'Normativas Internacionales', state: 'locked', lessons: 6, cases: 3, Icon: LockKeyhole },
] as const;

export function DemoLearningPath({ scenario }: { scenario: string }) {
  const base = `/demo/${scenario}`;
  const home = scenario === 'estudiante' ? '/demo/inicio' : `${base}/dashboard`;
  const navigation = [
    { href: home, label: 'Inicio', Icon: Home },
    { href: `${base}/aprendizaje`, label: 'Ruta de aprendizaje', Icon: BookOpen, current: true },
    { href: `${base}/dilemas`, label: 'Dilemas', Icon: Compass },
    { href: `${base}/evaluaciones`, label: 'Evaluaciones', Icon: ClipboardCheck },
    { href: `${base}/cuenta`, label: 'Mi perfil', Icon: UserRound },
  ];

  return (
    <div className={styles.workspace}>
      <aside className={styles.sidebar}>
        <Brand href={home} />
        <nav aria-label="Navegación de aprendizaje">
          {navigation.map(({ href, label, Icon, current }) => (
            <Link key={href} href={href} aria-current={current ? 'page' : undefined}>
              <Icon size={17} aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
        <div className={styles.sidebarMeta}>
          <p><Flame size={18} aria-hidden="true" /><span><strong>7 días</strong><small>Racha de ejemplo</small></span></p>
          <Link href={`${base}/cuenta`}><span className={styles.avatar} aria-hidden="true">AM</span><span><strong>Alex Morales</strong><small>Estudiante de ejemplo</small></span></Link>
        </div>
      </aside>
      <div className={styles.body}>
        <header className={styles.topbar}>
          <strong>Ruta de aprendizaje</strong>
          <span><Star size={16} aria-hidden="true" /> 1,840 XP de ejemplo</span>
        </header>
        <main id="contenido-principal" className={styles.content}>
          <header className={styles.intro}>
            <div>
              <p className={styles.kicker}>Tu recorrido</p>
              <h1>Construye tu criterio, mundo a mundo</h1>
              <p>Explora los desafíos de cada etapa. El avance que ves es de ejemplo.</p>
            </div>
            <div className={styles.total}><strong>24%</strong><span>Progreso total</span></div>
          </header>

          <div className={styles.path}>
            <ol className={styles.worlds} aria-label="Mundos de aprendizaje">
              {worlds.map((world, index) => {
                const { title, state, lessons, cases, Icon } = world;
                const current = state === 'current';
                const summary = <>
                  <span className={styles.worldMeta}>
                    <span>Mundo {String(index + 1).padStart(2, '0')}</span>
                    {state === 'complete' && <strong>Completado</strong>}
                    {current && <strong>En curso</strong>}
                    {state === 'locked' && <span>Bloqueado</span>}
                  </span>
                  <strong className={styles.worldTitle}>{title}</strong>
                  <span className={styles.worldCount}>{lessons} lecciones · {cases} casos</span>
                  {current && <progress aria-label="Avance de ejemplo en Responsabilidad Profesional" value={68} max={100} />}
                </>;
                return (
                  <li key={title} className={styles.world} data-state={state} id={`mundo-${index + 1}`}>
                    <span className={styles.marker}><Icon size={19} aria-hidden="true" /></span>
                    {state === 'locked' ? (
                      <div className={styles.worldCard}>{summary}</div>
                    ) : (
                      <details className={styles.worldCard}>
                        <summary>{summary}</summary>
                        <p id={current ? 'mundo-en-curso' : undefined}>{world.sample}</p>
                        {current && <Link href="/demo/inicio#caso">Probar un caso <ArrowRight size={15} aria-hidden="true" /></Link>}
                      </details>
                    )}
                  </li>
                );
              })}
            </ol>
            <aside className={styles.guide} aria-labelledby="warry-guide">
              <Image src="/warry/nucleo.webp" alt="Warry, el armadillo robótico con núcleo brillante" width={960} height={960} sizes="(max-width: 700px) 190px, 265px" loading="eager" />
              <p className={styles.kicker}>Warry dice</p>
              <h2 id="warry-guide">¡Vas por buen camino!</h2>
              <p>Cada mundo se construye sobre el anterior. Avanza a tu ritmo y vuelve cuando quieras.</p>
              <a className="button button-primary" href="#mundo-en-curso">Continuar ruta <ArrowRight size={16} aria-hidden="true" /></a>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
