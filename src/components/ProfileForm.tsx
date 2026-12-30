import { PILLAR_QUESTIONS, SECTORS, SIZES } from '../content';
import { gaps, readiness } from '../domain/priority';
import type { Profile } from '../domain/types';
import { PILLARS } from '../domain/useCase';
import { useT } from '../i18n';
import { Choice } from './Fields';

export function ProfileForm({ profile, onChange }: { profile: Profile; onChange: (profile: Profile) => void }) {
  const t = useT();
  const ready = readiness(profile);
  const weak = gaps(profile);
  const done = PILLARS.filter((p) => profile.answers[p] !== null).length;

  return (
    <div className="wizard">
      <div>
        <h1>{t('La tua azienda', 'Your company')}</h1>
        <p className="lead">{t('Rispondi una volta sola: vale per tutti i progetti e rende più precisi la facilità di avvio e il piano. Le risposte si salvano da sole.', 'Answer once: it applies to every project and sharpens ease of starting and the plan. Answers save automatically.')}</p>
        <Choice legend={t('Settore', 'Sector')} options={SECTORS} value={profile.sector} onChange={(sector) => onChange({ ...profile, sector })} />
        <Choice legend={t('Numero di addetti', 'Number of employees')} options={SIZES} value={profile.size} onChange={(size) => onChange({ ...profile, size })} />
        {PILLARS.map((p) => (
          <Choice key={p} legend={t(PILLAR_QUESTIONS[p].question)} options={PILLAR_QUESTIONS[p].options} value={profile.answers[p]}
            onChange={(score) => onChange({ ...profile, answers: { ...profile.answers, [p]: score } })} />
        ))}
        <div className="actions"><a className="button" href="#/progetti">{t('Vai ai progetti', 'Go to projects')}</a></div>
      </div>
      <aside aria-label={t('Preparazione', 'Readiness')}>
        <h2>{t('Quanto siete pronti', 'How ready you are')}</h2>
        <p className="big" aria-live="polite">{ready === null ? <small>{t(`${done} risposte su 6`, `${done} of 6 answers`)}</small> : <>{Math.round(ready)}<small>/100</small></>}</p>
        <ul className="pillars">
          {PILLARS.map((p) => {
            const score = profile.answers[p];
            return (
              <li key={p}>
                <span>{t(PILLAR_QUESTIONS[p].name)}</span>
                <span className="dots" role="img" aria-label={score === null ? t('Senza risposta', 'Not answered') : t(`${score} su 3`, `${score} of 3`)}>
                  {[1, 2, 3].map((n) => <i key={n} data-on={(score ?? 0) >= n || undefined} />)}
                </span>
              </li>
            );
          })}
        </ul>
        {ready !== null && (
          <p>{weak.length > 0
            ? `${t('Da rafforzare per primi', 'Strengthen first')}: ${weak.slice(0, 2).map((p) => t(PILLAR_QUESTIONS[p].name).toLowerCase()).join(', ')}.`
            : t('Nessuna mancanza evidente.', 'No obvious gaps.')}</p>
        )}
      </aside>
    </div>
  );
}
