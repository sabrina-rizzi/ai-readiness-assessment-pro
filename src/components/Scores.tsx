import { CASE_SCORES, SCORE_NAME } from '../content';
import { feasibilityWeights, readiness, WEIGHTS, type Priority } from '../domain/priority';
import type { Profile, UseCase } from '../domain/types';
import { percent, useT } from '../i18n';

/** I due punteggi con il loro significato, i parametri considerati e quanto pesa ciascuno. */
export function Scores({ useCase, profile, priority }: { useCase: UseCase; profile: Profile; priority: Priority }) {
  const t = useT();
  const ready = readiness(profile);
  const answer = (key: (typeof CASE_SCORES)[number]['key']) => {
    const option = CASE_SCORES.find((q) => q.key === key)!.options.find((o) => o.value === useCase[key]);
    return option
      ? { text: t(option.label), points: t(`${option.value} su 3`, `${option.value} out of 3`) }
      : { text: t('senza risposta', 'not answered'), points: '' };
  };
  const w = feasibilityWeights(ready !== null);
  const scores = [
    {
      ...SCORE_NAME.value, score: priority.value,
      reasons: [
        { label: t('Impatto', 'Impact'), weight: WEIGHTS.value.impact, ...answer('impact') },
        { label: t('Frequenza', 'Frequency'), weight: WEIGHTS.value.frequency, ...answer('frequency') },
      ],
    },
    {
      ...SCORE_NAME.feasibility, score: priority.feasibility,
      reasons: [
        { label: t('Dati pronti', 'Data ready'), weight: w.dataReady, ...answer('dataReady') },
        { label: t('Inserimento nel lavoro', 'Fit with today’s work'), weight: w.simplicity, ...answer('simplicity') },
        { label: t('Preparazione dell’azienda', 'Company readiness'), weight: w.readiness, points: '', text: ready === null ? t('non ancora indicata', 'not provided yet') : t(`${Math.round(ready)} su 100`, `${Math.round(ready)} out of 100`) },
      ],
    },
  ];
  return scores.map(({ name, meaning, score, reasons }) => (
    <div key={name.it}>
      <dt>{t(name)}</dt>
      <dd>{score}<small>/100</small></dd>
      <dd className="why">
        <p>{t(meaning)}</p>
        <ul>
          {reasons.map(({ label, weight, text, points }) => (
            <li key={label}>
              {label}{weight > 0 && ` (${t('peso', 'weight')} ${percent(weight)})`}: <strong>{text}</strong>{points && `, ${points}`}
            </li>
          ))}
        </ul>
      </dd>
    </div>
  ));
}
