import { useEffect, useId, useRef, useState } from 'react';
import { AREAS, CASE_SCORES, DECISIONS, EXPOSURES, PERSONAL_DATA, PROFILING, RED_FLAGS, ROLES } from '../content';
import { classify } from '../domain/classify';
import { clearDraft, loadDraft, missingSteps, saveDraft } from '../domain/storage';
import { tx, type Profile, type UseCase } from '../domain/types';
import { hasHighRiskArea } from '../domain/useCase';
import { useT } from '../i18n';
import { Choice, MultiChoice } from './Fields';
import { Sieve } from './Sieve';

const STEPS = [
  tx('Il progetto', 'The project'),
  tx('Dove si usa', 'Where it is used'),
  tx('Come funziona', 'How it works'),
  tx('Quanto conviene', 'Is it worth it'),
];

export function Wizard({ initial, slot, profile, onSave }: { initial: UseCase; slot: string; profile: Profile; onSave: (useCase: UseCase) => void }) {
  const t = useT();
  const nameId = useId();
  const [saved] = useState(() => loadDraft(slot));
  const [resumed, setResumed] = useState(saved !== null);
  const [draft, setDraft] = useState(saved?.useCase ?? initial);
  const [step, setStep] = useState(saved?.step ?? 0);
  const [showErrors, setShowErrors] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: 'center' });
  }, [step]);
  useEffect(() => {
    if (showErrors) form.current?.querySelector<HTMLElement>('[data-invalid] input')?.focus();
  }, [showErrors]);

  const update = (patch: Partial<UseCase>) => {
    const useCase = { ...draft, ...patch };
    setShowErrors(false);
    setDraft(useCase);
    saveDraft(slot, { useCase, step });
  };
  const goTo = (target: number) => { setShowErrors(false); setStep(target); saveDraft(slot, { useCase: draft, step: target }); };
  const restart = () => { clearDraft(); setResumed(false); setShowErrors(false); setDraft(initial); setStep(0); };
  const next = () => {
    if (missingSteps(draft).includes(step)) { setShowErrors(true); return; }
    if (step < STEPS.length - 1) goTo(step + 1);
    else { clearDraft(); onSave({ ...draft, name: draft.name.trim() }); }
  };
  const trace = draft.areas.length > 0 || draft.redFlags.length > 0 ? classify(draft, profile.sector).trace : null;

  return (
    <div className="wizard">
      <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
        <p className="progress">{t(`Passaggio ${step + 1} di ${STEPS.length}`, `Step ${step + 1} of ${STEPS.length}`)}</p>
        <progress value={step + 1} max={STEPS.length} aria-hidden="true" />
        <h1 ref={heading} tabIndex={-1}>{t(STEPS[step]!)}</h1>

        {resumed && (
          <p className="note">{t('Abbiamo ripreso le risposte non ancora salvate.', 'We picked up your unsaved answers.')}{' '}
            <button type="button" className="textlink" onClick={restart}>{t('Ricomincia', 'Start over')}</button></p>
        )}
        {step === 0 && (
          <>
            <div className="field" data-invalid={(showErrors && !draft.name.trim()) || undefined}>
              <label className="label" htmlFor={nameId}>{t('Che cosa vorresti fare con l’AI?', 'What would you like to do with AI?')}</label>
              <p className="help">{t('Una frase basta, senza dati riservati. Per esempio: rispondere alle email dei clienti.', 'One sentence is enough, with no confidential data. For example: answer customer emails.')}</p>
              {showErrors && !draft.name.trim() && <p className="error">{t('Scrivi un nome per il progetto.', 'Give the project a name.')}</p>}
              <input id={nameId} type="text" maxLength={120} value={draft.name} onChange={(e) => update({ name: e.target.value })} />
            </div>
            <Choice legend={t('Da dove arriva il sistema?', 'Where does the system come from?')} options={ROLES} value={draft.role}
              invalid={showErrors && draft.role === null} onChange={(role) => update({ role })} />
          </>
        )}
        {step === 1 && (
          <>
            <MultiChoice legend={t('Il sistema si usa in uno di questi ambiti?', 'Is the system used in any of these areas?')}
              help={t('Sono quelli che l’AI Act tratta con più attenzione. Puoi sceglierne più di uno.', 'These are the ones the AI Act treats most carefully. You can choose more than one.')}
              options={AREAS} value={draft.areas} invalid={showErrors && draft.areas.length === 0} onChange={(areas) => update({ areas })} />
            <MultiChoice legend={t('Fa una di queste cose?', 'Does it do any of these things?')}
              help={t('Sono in sintesi le pratiche vietate nell’Unione europea.', 'In short, these are the practices banned in the European Union.')}
              options={RED_FLAGS} value={draft.redFlags} invalid={showErrors && draft.redFlags.length === 0} onChange={(redFlags) => update({ redFlags })} />
          </>
        )}
        {step === 2 && (
          <>
            <Choice legend={t('Che ruolo ha nelle decisioni?', 'What part does it play in decisions?')} options={DECISIONS} value={draft.decision}
              invalid={showErrors && draft.decision === null} onChange={(decision) => update({ decision })} />
            {hasHighRiskArea(draft) && (
              <Choice legend={t('Profila le persone?', 'Does it profile people?')}
                help={t('Cioè usa i loro dati per valutarne o prevederne rendimento, affidabilità, interessi o comportamento.', 'That is, it uses their data to assess or predict performance, reliability, interests or behaviour.')}
                options={PROFILING} value={draft.profiling} invalid={showErrors && draft.profiling === null} onChange={(profiling) => update({ profiling })} />
            )}
            <MultiChoice legend={t('Che cosa vedono le persone?', 'What do people see?')} options={EXPOSURES} value={draft.exposure}
              invalid={showErrors && draft.exposure.length === 0} onChange={(exposure) => update({ exposure })} />
            <Choice legend={t('Usa dati personali?', 'Does it use personal data?')} options={PERSONAL_DATA} value={draft.personalData}
              invalid={showErrors && draft.personalData === null} onChange={(personalData) => update({ personalData })} />
          </>
        )}
        {step === 3 && CASE_SCORES.map(({ key, question, options }) => (
          <Choice key={key} legend={t(question)} options={options} value={draft[key]}
            invalid={showErrors && draft[key] === null} onChange={(score) => update({ [key]: score })} />
        ))}

        <div className="actions">
          <button type="submit" className="button">{step === STEPS.length - 1 ? t('Vedi il risultato', 'See the result') : t('Continua', 'Continue')}</button>
          {step > 0 && <button type="button" className="button quiet" onClick={() => goTo(step - 1)}>{t('Indietro', 'Back')}</button>}
        </div>
      </form>
      <aside aria-label={t('Esito provvisorio', 'Provisional outcome')}>
        <h2>{t('Esito provvisorio', 'Provisional outcome')}</h2>
        <p className="help">{trace ? t('Cambia mentre rispondi.', 'It changes as you answer.') : t('Compare quando indichi dove si usa il sistema.', 'It appears once you say where the system is used.')}</p>
        <Sieve trace={trace} compact />
      </aside>
    </div>
  );
}
