import cases from '../../evals/cases.json';
import istat from '../data/istat2026.json';
import { WEIGHTS } from '../domain/priority';
import { LAW_CHANGES, RULES_CHECKED_ON, rulesNeedReview, type LawChange } from '../domain/sources';
import { localToday, percent as pct, useDate, useT } from '../i18n';

export function Method() {
  const t = useT();
  const date = useDate();
  const { value, feasibility } = WEIGHTS;
  const today = localToday();
  const example = Math.round((2 / 3) * value.impact * 100 + value.frequency * 100);
  const changes = (list: LawChange[]) => (
    <ul className="law">
      {list.map((c) => (
        <li key={c.date}>
          <time dateTime={c.date}>{date(c.date)}</time>
          <div><strong>{t(c.title)}</strong><p>{t(c.effect)} <a href={c.source.url} target="_blank" rel="noreferrer">{c.source.label}</a></p></div>
        </li>
      ))}
    </ul>
  );
  return (
    <article className="prose">
      <h1>{t('Come arriva al risultato', 'How it reaches a result')}</h1>
      <p className="lead">{t('Nessuna AI prende la decisione: sono regole leggibili, applicate nell’ordine in cui le vedi.', 'No AI makes the decision: these are readable rules, applied in the order you see them.')}</p>
      <h2>{t('Il rischio', 'Risk')}</h2>
      <p>{t(
        'Si controllano prima le pratiche vietate (art. 5), poi gli ambiti ad alto rischio (art. 6 e Allegato III), poi gli obblighi di trasparenza (art. 50). Il primo controllo che trova qualcosa decide il livello. Le regole tengono conto del Regolamento (UE) 2026/1744, che ha modificato l’AI Act.',
        'Prohibited practices are checked first (Art. 5), then high-risk areas (Art. 6 and Annex III), then transparency duties (Art. 50). The first check that finds something sets the level. The rules take into account Regulation (EU) 2026/1744, which amended the AI Act.')}</p>
      <p>{t(`${cases.length} casi di riferimento vengono ricontrollati a ogni modifica del codice. Li ho scritti insieme alle regole: verificano che restino coerenti, non che un giurista sarebbe d’accordo.`,
        `${cases.length} reference cases are re-checked on every code change. I wrote them alongside the rules: they verify consistency, not that a lawyer would agree.`)}</p>
      <h2>{t('La priorità', 'Priority')}</h2>
      <p>{t(`Il beneficio atteso dice quanto ti conviene il progetto, se funziona: unisce impatto (${pct(value.impact)}) e frequenza (${pct(value.frequency)}). La facilità di avvio dice quanto è semplice partire adesso: unisce dati disponibili (${pct(feasibility.dataReady)}), semplicità (${pct(feasibility.simplicity)}) e preparazione dell’azienda (${pct(feasibility.readiness)}). La soglia è 50 su 100. Finché non completi il profilo dell’azienda, contano solo dati e semplicità.`,
        `Expected benefit says how much you gain if the project works: it combines impact (${pct(value.impact)}) and frequency (${pct(value.frequency)}). Ease of starting says how easy it is to begin now: it combines available data (${pct(feasibility.dataReady)}), simplicity (${pct(feasibility.simplicity)}) and company readiness (${pct(feasibility.readiness)}). The threshold is 50 out of 100. Until you complete the company profile, only data and simplicity count.`)}</p>
      <p>{t(`Ogni risposta vale da 0 a 3 punti. Per esempio, 2 su 3 di impatto e 3 su 3 di frequenza danno ${example} su 100 di beneficio atteso.`,
        `Each answer is worth 0 to 3 points. For example, 2 out of 3 for impact and 3 out of 3 for frequency give an expected benefit of ${example} out of 100.`)}</p>
      <p>{t('Due risposte fermano da sole la facilità di avvio a 49: i dati non ci sono, oppure il lavoro va ripensato del tutto. Il resto non può compensarle.',
        'Two answers alone stop ease of starting at 49: the data does not exist, or the work must be completely rethought. Nothing else can make up for them.')}</p>
      <p>{t('Pesi e soglia sono una mia scelta di progetto, non uno standard. Quando un punteggio è vicino alla soglia, il report lo segnala.', 'Weights and threshold are my own design choice, not a standard. When a score is close to the threshold, the report says so.')}</p>
      <h2>{t('Gli aggiornamenti della legge', 'Changes in the law')}</h2>
      <p>{t(`Fonti normative verificate il ${date(RULES_CHECKED_ON)}. Le novità si leggono e si inseriscono a mano: nessun aggiornamento è automatico.`, `Legal sources checked on ${date(RULES_CHECKED_ON)}. Changes are read and entered by hand: no update is automatic.`)}</p>
      {rulesNeedReview(today) && <p className="note">{t('Sono passati più di tre mesi dall’ultima verifica: controlla se nel frattempo la legge è cambiata.', 'More than three months have passed since the last check: see whether the law has changed since.')}</p>}
      <h3>{t('Già considerati', 'Already included')}</h3>
      {changes(LAW_CHANGES.filter((c) => c.date <= today).reverse())}
      <h3>{t('Prossime date', 'Upcoming dates')}</h3>
      {changes(LAW_CHANGES.filter((c) => c.date > today))}
      <h2>{t('I dati sulle imprese', 'Company data')}</h2>
      <p>{t('Vengono dalle tavole pubbliche', 'They come from the public tables')} <a href={istat.url}>{istat.source}</a>. {t('Descrivono quante imprese usano una tecnologia, non quanto sono mature: per questo non diventano un voto di confronto.', 'They describe how many companies use a technology, not how mature they are, so they never become a comparison score.')}</p>
      <h2>{t('I limiti', 'Limits')}</h2>
      <ul>
        <li>{t('Copre le situazioni più comuni per una piccola o media impresa, non ogni eccezione della legge.', 'It covers the most common situations for a small or medium company, not every exception in the law.')}</li>
        <li>{t('Non copre i modelli AI per finalità generali, né le norme specifiche di sanità, finanza o pubblica sicurezza.', 'It does not cover general-purpose AI models, or the specific rules for healthcare, finance or public security.')}</li>
        <li>{t('Dipende dalle tue risposte e non sostituisce un parere legale.', 'It depends on your answers and does not replace legal advice.')}</li>
      </ul>
    </article>
  );
}
