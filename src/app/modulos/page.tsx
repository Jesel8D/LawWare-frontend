import { Footer, SiteHeader } from '@/components/layout/site-header';
import { ModuleTopics } from '../module-topics';
import styles from '../home.module.css';

export default function ModulesPage() {
  return (
    <div className={styles.modulesPage}>
      <div className={styles.modulesHeader}><SiteHeader /></div>
      <main id="contenido-principal" className={styles.main}>
        <ModuleTopics standalone />
      </main>
      <Footer />
    </div>
  );
}
