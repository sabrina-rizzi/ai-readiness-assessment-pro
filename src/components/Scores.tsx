import { CASE_SCORES, SCORE_NAME } from '../content';
import { readiness, type Priority } from '../domain/priority';
import type { Profile, UseCase } from '../domain/types';
import { useT } from '../i18n';

/** I due punteggi con il loro significato e le risposte da cui nascono. */
export function Scores({ useCase, profile, priority }: { useCase: UseCase; profile: Profile; priority: Priority }) {
  const t = useT();
  const ready = readiness(profile);
  const answer = (key: (typeof CASE_SCORES)[number]['key']) => {
    const option = CASE_SCORES.find((q) => q.key === key)!.options.find((o) => o.value === useCase[key]);
    return option ? t(option.label) : t('senza risposta', 'not answered');
  };
  const scores = [
    {
      ...SCORE_NAME.value, score: priority.value,
      reasons: [
        [t('Impatto', 'Impact'), answer('impact')],
        [t('Frequenza', 'Frequency'), answer('frequency')],
      ],
    },
    {
      ...SCORE_NAME.feasibility, score: priority.feasibility,
      reasons: [
        [t('Dati pronti', 'Data ready'), answer('dataReady')],
        [t('Inserimento nel lavoro', 'Fit with today’s work'), answer('simplicity')],
        [t('Preparazione dell’azienda', 'Company readiness'), ready === null ? t('non ancora indicata', 'not provided yet') : `${Math.round(ready)}/100`],
      ],
    },
  ];
  return scores.map(({ name, meaning, score, reasons }) => (
    <div key={name.it}>
      <dt>{t(name)}</dt>
      <dd>{score}<small>/100</small></dd>
      <dd className="why">
        <p>{t(meaning)}</p>
        <ul>{reasons.map(([label, text]) => <li key={label}>{label}: <strong>{text}</strong></li>)}</ul>
      </dd>
    </div>
  ));
}
