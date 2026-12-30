import { useRef, useState } from 'react';
import { LEVEL_NAME, VERDICT, OBSTACLE } from '../content';
import { classify } from '../domain/classify';
import { mainObstacle, prioritize, type Verdict } from '../domain/priority';
import { clearDraft, initialState, MAX_IMPORT_BYTES, mergeImport, type AppState } from '../domain/storage';
import type { Profile } from '../domain/types';
import { useT } from '../i18n';

const ORDER: Verdict[] = ['start', 'comply', 'prepare', 'light', 'park', 'stop'];

export function Portfolio({ state, onReplace }: { state: AppState; onReplace: (state: AppState) => void }) {
  const t = useT();
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [otherProfile, setOtherProfile] = useState<Profile | null>(null);

  const rows = state.cases
    .map((useCase) => {
      const { level } = classify(useCase, state.profile.sector);
      return { useCase, level, priority: prioritize(useCase, level, state.profile) };
    })
    .sort((a, b) => ORDER.indexOf(a.priority.verdict) - ORDER.indexOf(b.priority.verdict) || b.priority.value + b.priority.feasibility - a.priority.value - a.priority.feasibility);
  // I progetti vietati non si confrontano sulla matrice. Quelli sovrapposti si affiancano.
  const points = rows.flatMap((row, i) => (row.level === 'prohibited' ? [] : [{ ...row, number: i + 1 }]));
  const overlap = (i: number) => points.slice(0, i).filter((p) => Math.abs(p.priority.value - points[i]!.priority.value) < 6 && Math.abs(p.priority.feasibility - points[i]!.priority.feasibility) < 6).length;

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pepita-progetti.json';
    link.click();
    URL.revokeObjectURL(url);
  };
  const importData = async (selected: File | undefined) => {
    if (!selected) return;
    setOtherProfile(null);
    try {
      if (selected.size > MAX_IMPORT_BYTES) throw new Error('size');
      const result = mergeImport(state, JSON.parse(await selected.text()));
      if (!result) throw new Error('empty');
      onReplace(result.state);
      setOtherProfile(result.otherProfile);
      setMessage(t(`Progetti importati: ${result.cases}.`, `Projects imported: ${result.cases}.`)
        + (result.profileRestored ? t(' Ripristinato anche il profilo dell’azienda.', ' The company profile was restored too.') : ''));
    } catch {
      setMessage(t('File non valido o troppo grande. Scegli un file esportato da questa pagina, con al massimo 200 progetti.', 'Invalid or oversized file. Choose a file exported from this page, with at most 200 projects.'));
    }
  };
  const importButton = (
    <>
      <button type="button" className="textlink" onClick={() => file.current?.click()}>{t('Importa da file', 'Import from file')}</button>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void importData(e.target.files?.[0]); e.target.value = ''; }} />
    </>
  );

  const feedback = (
    <>
      <p role="status">{message}</p>
      {otherProfile && (
        <div className="note">
          <p>{t('Il file contiene un profilo dell’azienda diverso dal tuo. Quale vuoi tenere?', 'The file contains a company profile that differs from yours. Which one do you want to keep?')}</p>
          <div className="actions">
            <button type="button" className="textlink" onClick={() => setOtherProfile(null)}>{t('Tieni il mio', 'Keep mine')}</button>
            <button type="button" className="textlink" onClick={() => { onReplace({ ...state, profile: otherProfile }); setOtherProfile(null); }}>{t('Usa quello del file', 'Use the one in the file')}</button>
          </div>
        </div>
      )}
    </>
  );

  if (rows.length === 0) {
    return (
      <section className="empty">
        <h1>{t('Quale progetto valuti per primo?', 'Which project will you assess first?')}</h1>
        <p className="lead">{t('Aggiungine almeno due o tre: qui potrai confrontarli e scegliere da dove partire.', 'Add at least two or three: here you can compare them and choose where to start.')}</p>
        <div className="actions"><a className="button" href="#/nuovo">{t('Valuta un progetto', 'Assess a project')}</a>{importButton}</div>
        {feedback}
      </section>
    );
  }

  return (
    <section className="portfolio">
      <div className="title-row">
        <h1>{t('I tuoi progetti, in ordine di priorità', 'Your projects, by priority')}</h1>
        <a className="button" href="#/nuovo">{t('Valuta un progetto', 'Assess a project')}</a>
      </div>
      <div className="split">
        <ol className="cases">
          {rows.map(({ useCase, level, priority }, i) => (
            <li key={useCase.id}>
              <span className={`num ${level}`}>{i + 1}</span>
              <a href={`#/progetto/${useCase.id}`}>{useCase.name}</a>
              <strong>{t(VERDICT[priority.verdict].name)}</strong>
              <small>{t(LEVEL_NAME[level])}{level !== 'prohibited' && t(`, beneficio ${priority.value}, facilità di avvio ${priority.feasibility}`, `, benefit ${priority.value}, ease of starting ${priority.feasibility}`)}</small>
              {priority.verdict === 'prepare' && <small>{t('Frena soprattutto: ', 'Main obstacle: ')}{t(OBSTACLE[mainObstacle(useCase, state.profile)])}</small>}
            </li>
          ))}
        </ol>
        {points.length > 0 && (
          <figure className="matrix">
            <div className="plot" aria-hidden="true">
              <span className="q tl">{t('Prepara il terreno', 'Prepare the ground')}</span>
              <span className="q tr">{t('Parti da qui', 'Start here')}</span>
              <span className="q bl">{t('Rimanda', 'Postpone')}</span>
              <span className="q br">{t('Solo se costa poco', 'Only if cheap')}</span>
              <div className="points">
                {points.map((p, i) => (
                  <span key={p.useCase.id} className={`num ${p.level}`}
                    style={{ left: `${p.priority.feasibility}%`, bottom: `${p.priority.value}%`, marginLeft: overlap(i) * 34 }}>{p.number}</span>
                ))}
              </div>
            </div>
            <figcaption>{t('Più in alto: porta più beneficio. Più a destra: è più facile da avviare. I progetti ad alto rischio richiedono sempre le garanzie prima della prova.', 'Higher: more benefit. Further right: easier to start. High-risk projects always need safeguards before a trial.')}</figcaption>
          </figure>
        )}
      </div>
      <div className="actions data-actions">
        <button type="button" className="textlink" onClick={exportData}>{t('Esporta in un file', 'Export to file')}</button>
        {importButton}
        {confirming ? (
          <>
            <button type="button" className="button danger" onClick={() => { clearDraft(); setConfirming(false); onReplace({ ...initialState(), lang: state.lang }); }}>{t('Sì, cancella progetti e profilo', 'Yes, delete projects and profile')}</button>
            <button type="button" className="button quiet" autoFocus onClick={() => setConfirming(false)}>{t('Annulla', 'Cancel')}</button>
          </>
        ) : (
          <button type="button" className="textlink" onClick={() => setConfirming(true)}>{t('Cancella tutti i dati', 'Delete all data')}</button>
        )}
      </div>
      {feedback}
    </section>
  );
}
