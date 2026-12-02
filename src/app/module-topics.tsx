import Image from 'next/image';
import { ArrowRight, BookOpen, LockKeyhole, Scale, ShieldCheck } from 'lucide-react';
import styles from './home.module.css';

export const topics = [
  { title: 'Ética profesional', description: 'Toma decisiones responsables en situaciones del mundo laboral.', example: '¿Qué harías si entregar a tiempo implica omitir una prueba importante?', Icon: ShieldCheck, mascot: { src: '/warry/idea.webp', alt: 'Warry con una bombilla brillante', height: 359 } },
  { title: 'Privacidad digital', description: 'Protege los datos y comprende el impacto humano detrás de cada registro.', example: 'Antes de solicitar un dato, pregúntate si lo necesitas y quién tendrá acceso.', Icon: LockKeyhole },
  { title: 'Propiedad intelectual', description: 'Crea, comparte y reutiliza contenido con respeto por su autoría.', example: 'Revisa la licencia antes de incluir código, imágenes o texto de otra persona.', Icon: BookOpen },
  { title: 'Legislación TI', description: 'Identifica las normas y responsabilidades que se aplican a la tecnología.', example: 'Al iniciar un proyecto, identifica las obligaciones que afectan al equipo y a sus usuarios.', Icon: Scale, mascot: { src: '/warry/gafas.webp', alt: 'Warry con gafas pixeladas', height: 480 } },
];

export function ModuleTopics({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? 'h1' : 'h2';
  const TopicHeading = standalone ? 'h2' : 'h3';
  const ethicsMascot = topics[0]?.mascot;
  const legislationMascot = topics[3]?.mascot;
  return (
    <section className={`${styles.container} ${standalone ? styles.moduleTopics : styles.topics}`} id="experiencia" aria-labelledby="topics-title">
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.kicker}>Formación para el mundo real</p>
          <Heading id="topics-title">Domina los retos de la era digital</Heading>
        </div>
        <p>Comprende por qué existen las reglas y practica cómo aplicarlas en situaciones concretas.</p>
      </div>
      <div className={styles.topicGrid}>
        {topics.map(({ title, description, example, Icon }) => (
          <article key={title} className={styles.topic}>
            <span className={styles.topicIcon}><Icon size={22} aria-hidden="true" /></span>
            <TopicHeading>{title}</TopicHeading>
            <p>{description}</p>
            <details>
              <summary>Explorar tema <ArrowRight size={14} aria-hidden="true" /></summary>
              <p>{example}</p>
            </details>
          </article>
        ))}
      </div>
      {standalone && (ethicsMascot || legislationMascot) && (
        <div className={styles.warryRow} aria-hidden="true">
          <div className={styles.warrySlot}>
            {ethicsMascot && (
              <Image
                className={`${styles.warryImage} ${styles.warryImageEthics}`}
                src={ethicsMascot.src}
                alt=""
                width={480}
                height={ethicsMascot.height}
                sizes="(max-width: 900px) 45vw, 170px"
              />
            )}
          </div>
          <div className={styles.warrySlot} />
          <div className={styles.warrySlot} />
          <div className={styles.warrySlot}>
            {legislationMascot && (
              <Image
                className={`${styles.warryImage} ${styles.warryImageLegislation}`}
                src={legislationMascot.src}
                alt=""
                width={480}
                height={legislationMascot.height}
                sizes="(max-width: 900px) 45vw, 170px"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
