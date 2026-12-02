import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DemoBanner } from '@/components/feedback/demo-banner';
import { SiteHeader } from '@/components/layout/site-header';
import { demoEnabled, permittedSections, registrationSteps, scenarios } from '@/lib/demo';

export const dynamic = 'force-dynamic';

export default function DemoIndex() {
  if (!demoEnabled()) notFound();

  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main id="contenido-principal" className="container workspace-main">
        <h1>Flujos de demostración</h1>
        <p>El registro se puede recorrer de principio a fin. Cada escenario muestra las pantallas que tendría disponible ese tipo de cuenta.</p>

        <section aria-labelledby="demo-registro">
          <h2 id="demo-registro">Registro y privacidad</h2>
          <ol>
            {registrationSteps.map(step => (
              <li key={step.id}><Link className="inline-link" href={`/demo/registro/${step.id}`}>{step.label}</Link></li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="demo-escenarios">
          <h2 id="demo-escenarios">Escenarios de cuenta</h2>
          <div className="workspace-grid">
            {Object.entries(scenarios).map(([id, scenario]) => (
              <article className="workspace-card" key={id}>
                <h3>{scenario.label}</h3>
                <ul>
                  {permittedSections(scenario).map(section => (
                    <li key={section.href}><Link className="inline-link" href={`/demo/${id}/${section.href}`}>{section.label}</Link></li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
