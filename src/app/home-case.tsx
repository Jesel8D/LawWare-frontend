'use client';

import { useState } from 'react';
import { ChevronRight, Clock } from 'lucide-react';
import styles from './home.module.css';

const choices = [
  { id: 'A', label: 'Informar al equipo y pausar el lanzamiento', feedback: 'Pausar el lanzamiento da tiempo para contener el incidente y evaluar quién pudo verse afectado. ¿A quién le corresponde decidir si es seguro continuar?' },
  { id: 'B', label: 'Resolverlo después del lanzamiento', feedback: 'El lanzamiento seguiría a tiempo, pero el retraso puede prolongar la exposición. ¿Qué información necesitas para estimar ese riesgo?' },
] as const;

export function HomeCase() {
  const [choice, setChoice] = useState<(typeof choices)[number] | null>(null);

  return (
    <article className={styles.caseCard} id="caso" tabIndex={-1} aria-labelledby="case-title">
      <div className={styles.caseMeta}><span>Caso de ejemplo</span><span>Privacidad digital</span></div>
      <h3 id="case-title">Una decisión urgente</h3>
      <p>Tu equipo detectó una filtración. El lanzamiento es mañana y reportarla podría retrasarlo.</p>
      <div className={styles.caseChoices}>
        {choices.map(option => (
          <button type="button" key={option.id} aria-pressed={choice === option} onClick={() => setChoice(option)}>
            <span aria-hidden="true">{option.id}</span>{option.label}<ChevronRight size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className={styles.caseFeedback} role="status">{choice?.feedback}</div>
      <p className={styles.caseTime}><Clock size={15} aria-hidden="true" /> 3 min</p>
    </article>
  );
}
