import { useState } from 'react';
import { LEVEL_NAME, PRODUCT_NAME, VERDICT } from '../content';
import { classify } from '../domain/classify';
import { buildPlan } from '../domain/plan';
import { prioritize, readiness } from '../domain/priority';
import { article, RULES_CHECKED_ON, rulesNeedReview } from '../domain/sources';
import type { Profile, UseCase } from '../domain/types';
import { localToday, useDate, useT } from '../i18n';
import { Context } from './Context';
import { Scores } from './Scores';
import { Sieve } from './Sieve';

export function Report({ useCase, profile, onRemove }: { useCase: UseCase; profile: Profile; onRemove: () => void }) {
  const t = useT();
  const date = useDate();
  const [confirming, setConfirming] = useState(false);
  const result = classify(useCase, profile.sector);
  const priority = prioritize(useCase, result.level, profile);
  const plan = buildPlan(useCase, result, priority, profile);
  const today = localToday();
  const obligations = [...result.obligations].sort((a, b) => a.from.localeCompare(b.from));
  const phases = [t('Primi 30 giorni', 'First 30 days'), t('Giorni 31-60', 'Days 31-60'), t('Giorni 61-90', 'Days 61-90')];
  const prohibited = result.level === 'prohibited';

  return (
    <article className="report">
      <header className="report-head">
        <p className="print-only"><strong>{PRODUCT_NAME}</strong> | {t(`Valutazione di un progetto AI, ${date(today)}`, `AI project assessment, ${date(today)}`)}</p>
        <p className="kicker">{t('Esito per', 'Outcome for')} “{useCase.name}”</p>
        <h1>{t(VERDICT[priority.verdict].name)}</h1>
        <p className="lead">{t(VERDICT[priority.verdict].why)}</p>
        <dl className="facts">
          <div className={result.level}><dt>{t('Rischio AI Act', 'AI Act risk')}</dt><dd>{t(LEVEL_NAME[result.level])}{result.possibleExemption && <small>{t('possibile deroga', 'possible exemption')}</small>}</dd></div>
          {!prohibited && <Scores useCase={useCase} profile={profile} priority={priority} />}
        </dl>
        {!prohibited && <a className="no-print" href="#/metodo">{t('Come si calcolano i punteggi', 'How the scores are calculated')}</a>}
        {!prohibited && priority.cappedBy.length > 0 && (
          <p className="note">
            {t('La facilità di avvio si ferma a 49:', 'Ease of starting stops at 49:')}{' '}
            {priority.cappedBy.map((b) => (b === 'dataReady'
              ? t('i dati necessari non ci sono ancora', 'the data you need does not exist yet')
              : t('il lavoro di oggi va ripensato', 'today’s work must be rethought'))).join(t(' e ', ' and '))}.{' '}
            {t('Le altre risposte non bastano a compensare.', 'The other answers cannot make up for it.')}
          </p>
        )}
        {priority.borderline && <p className="note">{t('Il risultato è vicino alla soglia: una sola risposta diversa può cambiare la priorità.', 'The result is close to the threshold: a single different answer could change the priority.')}</p>}
        {rulesNeedReview(today) && (
          <p className="note">{t(`Regole verificate l’ultima volta il ${date(RULES_CHECKED_ON)}: controlla se nel frattempo la legge è cambiata.`, `Rules last checked on ${date(RULES_CHECKED_ON)}: see whether the law has changed since.`)}</p>
        )}
        {!prohibited && readiness(profile) === null && (
          <p className="note">{t('La facilità di avvio non tiene ancora conto della tua azienda.', 'Ease of starting does not yet reflect your company.')} <a href="#/azienda">{t('Completa il profilo', 'Complete the profile')}</a></p>
        )}
        <div className="actions no-print">
          <button type="button" className="button" onClick={() => window.print()}>{t('Stampa o salva in PDF', 'Print or save as PDF')}</button>
          <a className="button quiet" href={`#/modifica/${useCase.id}`}>{t('Modifica le risposte', 'Edit answers')}</a>
        </div>
      </header>

      <section>
        <h2>{t('Perché questo livello di rischio', 'Why this risk level')}</h2>
        <Sieve trace={result.trace} shine={priority.verdict === 'start'} />
        {result.toVerify.length > 0 && (
          <div className="verify">
            <h3>{t('Da verificare', 'To check')}</h3>
            <ul>{result.toVerify.map((c) => <li key={c.it}>{t(c)}</li>)}</ul>
          </div>
        )}
      </section>

      <section className="plan-section">
        <h2>{t('Piano a 90 giorni', '90-day plan')}</h2>
        <div className="plan">
          {plan.map((tasks, i) => tasks.length > 0 && (
            <div key={phases[i]}>
              <h3>{prohibited ? t('Subito', 'Right now') : phases[i]}</h3>
              <ol>
                {tasks.map((task) => (
                  <li key={task.id}>
                    <strong>{t(task.title)}</strong>
                    <span>{t(task.done)}</span>
                    <small>{t(task.owner)}</small>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>{prohibited ? t('Che cosa dice la legge', 'What the law says') : t('Obblighi da tenere presenti', 'Obligations to keep in mind')}</h2>
        <ul className="obligations">
          {obligations.map((o) => (
            <li key={o.id}>
              <div>
                <h3>{t(o.title)}</h3>
                <p>{t(o.detail)}</p>
              </div>
              <p className="when">
                {o.from <= today ? t('Già in vigore', 'Already applies') : t(`Dal ${date(o.from)}`, `From ${date(o.from)}`)}
                <a href={o.source.url} target="_blank" rel="noreferrer">{o.source.label}</a>
              </p>
            </li>
          ))}
        </ul>
        {result.level !== 'minimal' && (
          <p className="help">
            {prohibited
              ? t('Sanzioni fino a 35 milioni di euro o al 7% del fatturato mondiale.', 'Fines of up to EUR 35 million or 7% of worldwide turnover.')
              : t('Per la maggior parte degli obblighi AI Act elencati le sanzioni arrivano a 15 milioni di euro o al 3% del fatturato mondiale.', 'For most of the AI Act obligations listed, fines go up to EUR 15 million or 3% of worldwide turnover.')}{' '}
            {t('Per le PMI vale l’importo più basso tra i due.', 'For SMEs, the lower of the two applies.')}{' '}
            <a href={article(99).url} target="_blank" rel="noreferrer">{article(99).label}</a>
          </p>
        )}
      </section>

      {!prohibited && <Context profile={profile} />}

      <p className="help">
        {t(`Regole verificate il ${date(RULES_CHECKED_ON)}. È un orientamento basato sulle tue risposte: prima di decidere, fallo confermare da un professionista.`,
          `Rules checked on ${date(RULES_CHECKED_ON)}. This is guidance based on your answers: have it confirmed by a professional before deciding.`)}
      </p>
      <div className="actions no-print">
        {confirming ? (
          <>
            <button type="button" className="button danger" onClick={onRemove}>{t('Sì, elimina', 'Yes, delete')}</button>
            <button type="button" className="button quiet" autoFocus onClick={() => setConfirming(false)}>{t('Annulla', 'Cancel')}</button>
          </>
        ) : (
          <button type="button" className="textlink" onClick={() => setConfirming(true)}>{t('Elimina questo progetto', 'Delete this project')}</button>
        )}
      </div>
    </article>
  );
}
