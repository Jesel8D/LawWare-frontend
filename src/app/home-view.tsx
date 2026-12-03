import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Flame, Play } from 'lucide-react';
import { Brand } from '@/components/layout/site-header';
import { registrationSteps, scenarios } from '@/lib/demo';
import { HomeCase } from './home-case';
import { ModuleTopics, topics } from './module-topics';
import styles from './home.module.css';

export function HomeView({ demo, student = false }: { demo: boolean; student?: boolean }) {
  const homeHref = student ? '/demo/inicio' : '/';
  const modulesHref = student ? '/demo/estudiante/aprendizaje' : '/modulos';
  const primaryHref = student ? modulesHref : '/registro';
  const stats = [
    [topics.length, 'Áreas temáticas'],
    ...(demo ? [[Object.keys(scenarios).length, 'Escenarios visuales'] as const] : []),
    [registrationSteps.length, 'Pasos de registro'],
    [1, 'Caso interactivo'],
  ] as const;

  return (
    <>
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.navigation}`}>
          <Brand href={homeHref} />
          <nav aria-label="Navegación principal">
            <Link href={homeHref} aria-current="page">Inicio</Link>
            <Link href={modulesHref}>Módulos</Link>
            <a href="#metodo">Acerca de</a>
          </nav>
          <div className={styles.headerActions}>
            <Link href={student ? '/' : '/acceso'}>{student ? 'Salir de la demo' : 'Iniciar sesión'}</Link>
            <Link className="button button-primary button-small" href={student ? '/demo/estudiante/dashboard' : '/registro'}>
              {student ? 'Mi panel' : 'Comenzar'}
            </Link>
          </div>
        </div>
      </header>
      <main id="contenido-principal" className={styles.main}>
        <section className={styles.hero}>
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div>
              <p className={styles.eyebrow}>Aprende. Decide. Transforma.</p>
              <h1>La ética digital se aprende <em>tomando decisiones</em></h1>
              <p className={styles.lead}>Explora dilemas tecnológicos y desarrolla tu criterio para tomar decisiones en el mundo digital.</p>
              <div className={styles.actions}>
                <Link className="button button-primary" href={primaryHref}>
                  {student ? 'Continuar aprendiendo' : 'Comenzar experiencia'} <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link className="button button-secondary" href={modulesHref}>Explorar módulos <Play size={14} aria-hidden="true" /></Link>
              </div>
              {demo && <Link className={styles.demoLink} href="/demo">Ver todos los flujos <ArrowRight size={14} aria-hidden="true" /></Link>}
            </div>
            <div className={styles.mascot}>
              <Image src="/warry/bienvenida.webp" alt="Warry, el armadillo robótico de LawWare, da la bienvenida" width={960} height={960} sizes="(max-width: 720px) 86vw, (max-width: 1250px) 46vw, 550px" preload />
              {student && <>
                <div className={`${styles.floatCard} ${styles.xp}`}>
                  <Flame size={22} aria-hidden="true" /><div><strong>+120 XP</strong><small>Racha de ejemplo</small></div>
                </div>
                <div className={`${styles.floatCard} ${styles.progress}`}>
                  <span>74%</span><div><strong>Tu progreso</strong><small>Vista de ejemplo</small></div>
                </div>
              </>}
            </div>
          </div>
        </section>

        {!student && <ul className={`${styles.container} ${styles.stats}`} aria-label="Contenido de la experiencia">
          {stats.map(([value, label]) => <li key={label}><strong>{value}</strong><span>{label}</span></li>)}
        </ul>}

        <ModuleTopics />

        <section className={styles.method} id="metodo" aria-labelledby="method-title">
          <div className={`${styles.container} ${styles.methodGrid}`}>
            <div>
              <p className={styles.kicker}>Tu guía en cada decisión</p>
              <h2 id="method-title">Aprende junto a Warry</h2>
              <p>Warry te plantea preguntas para que explores las consecuencias de cada alternativa y formes tu propio criterio.</p>
              <ul>
                {['Situaciones inspiradas en el mundo real', 'Dos alternativas para comparar', 'Retroalimentación para cada decisión'].map(item => (
                  <li key={item}><Check size={17} aria-hidden="true" />{item}</li>
                ))}
              </ul>
              <a className="button button-dark" href="#caso">Probar un caso <ArrowRight size={16} aria-hidden="true" /></a>
            </div>
            <HomeCase />
          </div>
        </section>

        <section className={`${styles.container} ${styles.cta}`}>
          <h2>El futuro digital necesita mejores decisiones.</h2>
          <Link href={primaryHref} className="button button-primary">
            {student ? 'Ver mi ruta de aprendizaje' : 'Crear mi ruta de aprendizaje'} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerGrid}`}>
          <Brand href={homeHref} />
          <p>Formación en ética y legislación para un mundo digital más responsable.</p>
          <Link href="/privacidad/aviso">Privacidad</Link>
        </div>
      </footer>
    </>
  );
}
