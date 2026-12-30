import { blockers, gaps, type Blocker, type Priority } from './priority';
import { tx, type Classification, type Pillar, type Profile, type Text, type UseCase } from './types';

export interface Task {
  id: string;
  title: Text;
  /** Il risultato concreto che dice se l'attività è finita. */
  done: Text;
  owner: Text;
}
export type Plan = [Task[], Task[], Task[]];

const OWNER = {
  lead: tx('Responsabile del progetto', 'Project lead'),
  management: tx('Direzione', 'Management'),
  it: tx('IT o fornitore', 'IT or vendor'),
  privacy: tx('Privacy o legale', 'Privacy or legal'),
};

const GAP_TASK: Record<Pillar, Omit<Task, 'id'>> = {
  strategy: { owner: OWNER.management, title: tx('Scegli un obiettivo misurabile', 'Choose a measurable goal'), done: tx('Un numero da migliorare, con un budget e una scadenza', 'One number to improve, with a budget and a deadline') },
  data: { owner: OWNER.it, title: tx('Riunisci i dati che servono', 'Bring together the data you need'), done: tx('Un’unica fonte aggiornata, con un referente', 'A single up-to-date source with a named owner') },
  process: { owner: OWNER.lead, title: tx('Descrivi il processo com’è oggi', 'Describe the process as it is today'), done: tx('Una pagina con passaggi, tempi ed eccezioni', 'One page with steps, timings and exceptions') },
  people: { owner: OWNER.management, title: tx('Coinvolgi chi farà il lavoro', 'Involve the people doing the work'), done: tx('Due persone formate e i loro dubbi raccolti', 'Two people trained and their concerns collected') },
  systems: { owner: OWNER.it, title: tx('Verifica i collegamenti con i tuoi software', 'Check the links with your software'), done: tx('Elenco di API o esportazioni disponibili', 'A list of available APIs or exports') },
  governance: { owner: OWNER.management, title: tx('Fai un elenco degli strumenti AI già in uso', 'List the AI tools already in use'), done: tx('Un registro e una pagina di regole condivise', 'A register and one page of shared rules') },
};

/** Che cosa fare per prima cosa quando una risposta impedisce di partire. */
const BLOCKER_GAP: Record<Blocker, Pillar> = { dataReady: 'data', simplicity: 'process' };

export function buildPlan(useCase: UseCase, result: Classification, priority: Priority, profile: Profile): Plan {
  if (result.level === 'prohibited') {
    return [[
      { id: 'halt', owner: OWNER.management, title: tx('Ferma acquisti e sviluppo', 'Stop purchases and development'), done: tx('Decisione scritta e comunicata a chi è coinvolto', 'A written decision shared with everyone involved') },
      { id: 'rethink', owner: OWNER.lead, title: tx('Riparti dal problema da risolvere', 'Go back to the problem to solve'), done: tx('Un’alternativa senza la funzione vietata', 'An alternative without the prohibited feature') },
      { id: 'counsel', owner: OWNER.privacy, title: tx('Chiedi un parere legale', 'Get legal advice'), done: tx('Parere ricevuto prima di qualsiasi nuovo test', 'Advice received before any new test') },
    ], [], []];
  }

  const high = result.level === 'high';
  const has = (id: string) => result.obligations.some((o) => o.id === id);
  const first: Task[] = [
    { id: 'baseline', owner: OWNER.lead, title: tx('Misura la situazione di partenza', 'Measure the starting point'), done: tx('Tempo, costo o errori attuali, rilevati per due settimane', 'Current time, cost or errors, tracked for two weeks') },
  ];
  if (high) first.push({ id: 'legalCheck', owner: OWNER.privacy, title: tx('Fai confermare la classificazione', 'Have the classification confirmed'), done: tx('Esito scritto di un legale o consulente', 'Written outcome from a lawyer or adviser') });
  if (useCase.role === 'deployer') first.push({ id: 'vendor', owner: OWNER.it, title: tx('Chiedi i documenti al fornitore', 'Ask the vendor for documentation'), done: tx('Istruzioni, uso dei dati, sede dei server e ruolo AI Act', 'Instructions, data use, server location and AI Act role') });
  const urgent = blockers(useCase).map((b) => BLOCKER_GAP[b]);
  for (const pillar of [...new Set([...urgent, ...gaps(profile)])].slice(0, 2)) first.push({ id: `gap-${pillar}`, ...GAP_TASK[pillar] });

  const second: Task[] = [
    { id: 'literacy', owner: OWNER.lead, title: tx('Forma chi partecipa alla prova', 'Train the people in the trial'), done: tx('Sessione svolta su limiti, errori tipici e dati da non inserire', 'Session held on limits, typical errors and data not to enter') },
  ];
  if (has('dpia')) second.push({ id: 'dpia', owner: OWNER.privacy, title: tx('Completa la valutazione d’impatto privacy', 'Complete the privacy impact assessment'), done: tx('Rischi e misure approvati prima di usare dati reali', 'Risks and measures approved before using real data') });
  if (has('chatNotice') || has('disclosure') || has('marking')) second.push({ id: 'notices', owner: OWNER.it, title: tx('Metti gli avvisi di trasparenza', 'Add the transparency notices'), done: tx('Avviso visibile al primo contatto, provato con tre persone', 'Notice visible at first contact, tested with three people') });
  if (priority.verdict === 'park') {
    second.push({ id: 'review', owner: OWNER.management, title: tx('Confronta il progetto con le alternative', 'Compare the project with alternatives'), done: tx('Decisione motivata: rimandare, ridurre o chiudere', 'A reasoned decision: postpone, shrink or close') });
  } else if (high) {
    second.push({ id: 'shadow', owner: OWNER.lead, title: tx('Prova in parallelo, senza effetti sulle persone', 'Test in parallel, with no effect on people'), done: tx('Esiti confrontati con le decisioni umane su casi passati', 'Outputs compared with human decisions on past cases') });
  } else {
    second.push({ id: 'pilot', owner: OWNER.lead, title: tx('Avvia una prova limitata', 'Run a limited trial'), done: tx('Un solo gruppo o processo, per quattro settimane', 'One team or process, for four weeks') });
  }

  const third: Task[] = [
    { id: 'measure', owner: OWNER.lead, title: tx('Confronta i risultati con la partenza', 'Compare results with the starting point'), done: tx('Gli stessi numeri del primo mese, più gli errori trovati', 'The same numbers as month one, plus the errors found') },
    { id: 'decide', owner: OWNER.management, title: tx('Decidi se estendere, correggere o chiudere', 'Decide whether to extend, fix or close'), done: tx('Decisione scritta, con il nome di chi la prende', 'A written decision, naming who made it') },
  ];
  if (high) third.push({ id: 'roadmap', owner: OWNER.privacy, title: tx('Pianifica gli obblighi per l’alto rischio', 'Plan the high-risk obligations'), done: tx('Responsabile e data per ogni obbligo di questo report', 'An owner and date for every obligation in this report') });
  return [first, second, third];
}
