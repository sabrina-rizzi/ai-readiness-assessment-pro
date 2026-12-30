import type { Obstacle, Verdict } from './domain/priority';
import {
  tx, type Area, type Decision, type Exposure, type Level, type PersonalData, type Pillar, type Profiling,
  type RedFlag, type Role, type Score, type Sector, type Size, type Text, type UseCase,
} from './domain/types';
import { emptyUseCase } from './domain/useCase';

export interface Option<T extends string | number> {
  value: T;
  label: Text;
  hint?: Text;
}

export const PRODUCT_NAME = 'Pepita';

export const LEVEL_NAME: Record<Level, Text> = {
  prohibited: tx('Vietato', 'Prohibited'),
  high: tx('Alto rischio', 'High risk'),
  transparency: tx('Obbligo di trasparenza', 'Transparency duty'),
  minimal: tx('Rischio minimo', 'Minimal risk'),
};

export const SCORE_NAME: Record<'value' | 'feasibility', { name: Text; meaning: Text }> = {
  value: { name: tx('Beneficio atteso', 'Expected benefit'), meaning: tx('Quanto ti conviene, se funziona.', 'How much you gain if it works.') },
  feasibility: { name: tx('Facilità di avvio', 'Ease of starting'), meaning: tx('Quanto è semplice partire adesso.', 'How easy it is to start now.') },
};

export const OBSTACLE: Record<Obstacle, Text> = {
  dataReady: tx('i dati non sono pronti', 'the data is not ready'),
  simplicity: tx('l’inserimento nel lavoro di oggi', 'fitting it into today’s work'),
  readiness: tx('la preparazione dell’azienda', 'company readiness'),
};

export const VERDICT: Record<Verdict, { name: Text; why: Text }> = {
  start: { name: tx('Avvia una prova', 'Start a trial'), why: tx('Vale la pena e hai le basi per farlo ora.', 'It is worth doing and you have what you need now.') },
  prepare: { name: tx('Prepara il terreno', 'Prepare the ground'), why: tx('L’idea vale, ma prima vanno colmate alcune mancanze.', 'The idea is worth it, but some gaps come first.') },
  comply: { name: tx('Procedi solo con garanzie', 'Proceed only with safeguards'), why: tx('Può valere molto, ma incide sulle persone: prima le verifiche, poi la prova.', 'It may be worth a lot, but it affects people: checks first, trial second.') },
  light: { name: tx('Fallo solo se costa poco', 'Do it only if it is cheap'), why: tx('È semplice, ma il beneficio è limitato: evita grandi investimenti.', 'It is simple, but the benefit is limited: avoid large investments.') },
  park: { name: tx('Rimanda', 'Postpone'), why: tx('Oggi lo sforzo supera il beneficio.', 'Today the effort outweighs the benefit.') },
  stop: { name: tx('Fermati', 'Stop'), why: tx('In questa forma il progetto non si può fare.', 'The project cannot go ahead in this form.') },
};

export const ROLES: Option<Role>[] = [
  { value: 'deployer', label: tx('Usiamo uno strumento di altri', 'We use someone else’s tool'), hint: tx('Acquistato, in abbonamento o gratuito', 'Bought, subscribed to or free') },
  { value: 'internal', label: tx('Lo sviluppiamo per uso interno', 'We build it for internal use'), hint: tx('Direttamente o affidandolo a qualcuno', 'Ourselves or by commissioning it') },
  { value: 'provider', label: tx('Lo offriamo ai clienti', 'We offer it to customers'), hint: tx('Con il nostro nome o marchio', 'Under our own name or brand') },
];

export const AREAS: Option<Area | 'none'>[] = [
  { value: 'hiring', label: tx('Selezione del personale', 'Recruitment'), hint: tx('Annunci mirati, filtro CV, valutazione candidati', 'Targeted ads, CV filtering, candidate evaluation') },
  { value: 'workers', label: tx('Gestione dei lavoratori', 'Managing workers'), hint: tx('Compiti, promozioni, controllo o valutazione', 'Tasks, promotions, monitoring or evaluation') },
  { value: 'credit', label: tx('Credito a persone fisiche', 'Credit to individuals'), hint: tx('Escluso il rilevamento delle frodi finanziarie', 'Excluding financial fraud detection') },
  { value: 'insurance', label: tx('Polizze vita o salute', 'Life or health insurance'), hint: tx('Calcolo di rischio o prezzo per le persone', 'Risk or pricing for individuals') },
  { value: 'education', label: tx('Istruzione e formazione', 'Education and training'), hint: tx('Ammissioni, voti, sorveglianza degli esami', 'Admissions, grading, exam monitoring') },
  { value: 'publicServices', label: tx('Prestazioni pubbliche', 'Public benefits'), hint: tx('Anche per conto di un ente pubblico', 'Including on behalf of a public body') },
  { value: 'emergency', label: tx('Emergenze e triage', 'Emergencies and triage') },
  { value: 'infrastructure', label: tx('Infrastrutture critiche', 'Critical infrastructure'), hint: tx('Sicurezza di acqua, gas, energia, traffico, reti', 'Safety of water, gas, energy, traffic, networks') },
  { value: 'productSafety', label: tx('Sicurezza di un prodotto', 'Product safety'), hint: tx('Macchine, dispositivi medici, giocattoli, ascensori', 'Machinery, medical devices, toys, lifts') },
  { value: 'biometricId', label: tx('Identificare persone a distanza', 'Identifying people remotely'), hint: tx('Non vale per lo sblocco con il proprio volto', 'Does not cover unlocking with your own face') },
  { value: 'biometricCategories', label: tx('Dividere le persone in categorie dal corpo o dal volto', 'Sorting people by body or face') },
  { value: 'emotion', label: tx('Riconoscere le emozioni', 'Recognising emotions'), hint: tx('Da volto, voce o altri segnali fisici', 'From face, voice or other physical signals') },
  { value: 'justice', label: tx('Polizia, confini, giustizia, elezioni', 'Police, borders, justice, elections') },
  { value: 'none', label: tx('Nessuno di questi', 'None of these') },
];

export const RED_FLAGS: Option<RedFlag | 'none'>[] = [
  { value: 'manipulation', label: tx('Spinge le persone a scelte dannose con l’inganno o sfruttandone le fragilità', 'Pushes people into harmful choices by deception or by exploiting vulnerabilities') },
  { value: 'socialScoring', label: tx('Dà un punteggio sociale e penalizza in contesti non collegati o in modo sproporzionato', 'Gives a social score and penalises people in unrelated contexts or disproportionately') },
  { value: 'emotionAtWork', label: tx('Legge le emozioni di lavoratori o studenti, senza motivi medici o di sicurezza', 'Reads the emotions of workers or students, without medical or safety reasons') },
  { value: 'sensitiveBiometrics', label: tx('Deduce opinioni, religione, orientamento o origine da volto o corpo', 'Infers opinions, religion, orientation or race from face or body') },
  { value: 'faceScraping', label: tx('Raccoglie volti in massa da internet o telecamere', 'Collects faces in bulk from the internet or cameras') },
  { value: 'crimePrediction', label: tx('Prevede chi commetterà reati solo dal suo profilo', 'Predicts who will commit crimes from their profile alone') },
  { value: 'intimateContent', label: tx('Genera contenuti intimi di persone reali senza consenso, o che coinvolgono minori', 'Generates intimate content of real people without consent, or involving minors') },
  { value: 'none', label: tx('Niente di tutto questo', 'None of these') },
];

export const EXPOSURES: Option<Exposure | 'none'>[] = [
  { value: 'chat', label: tx('Dialoga con le persone', 'Talks with people'), hint: tx('Chatbot, assistenti vocali', 'Chatbots, voice assistants') },
  { value: 'syntheticContent', label: tx('Genera testi, immagini, audio o video', 'Generates text, images, audio or video') },
  { value: 'deepfake', label: tx('Crea immagini, audio o video che sembrano veri', 'Creates images, audio or video that look real'), hint: tx('Persone, luoghi o eventi riconoscibili', 'Recognisable people, places or events') },
  { value: 'publicInterestText', label: tx('Pubblica notizie o informazioni senza revisione umana', 'Publishes news or information without human review') },
  { value: 'none', label: tx('Niente di tutto questo', 'None of these') },
];

export const DECISIONS: Option<Decision>[] = [
  { value: 'preparatory', label: tx('Prepara il lavoro', 'Prepares the work'), hint: tx('Riordina, converte o migliora qualcosa di già fatto', 'Sorts, converts or improves something already done') },
  { value: 'recommends', label: tx('Suggerisce', 'Recommends'), hint: tx('Propone, e una persona decide', 'It proposes and a person decides') },
  { value: 'decides', label: tx('Decide o agisce da solo', 'Decides or acts on its own'), hint: tx('Senza conferma umana ogni volta', 'Without human confirmation each time') },
];

export const PROFILING: Option<Profiling>[] = [
  { value: 'no', label: tx('No', 'No') },
  { value: 'yes', label: tx('Sì', 'Yes') },
  { value: 'unsure', label: tx('Non lo so', 'I don’t know') },
];

export const PERSONAL_DATA: Option<PersonalData>[] = [
  { value: 'none', label: tx('No', 'No') },
  { value: 'personal', label: tx('Sì, comuni', 'Yes, ordinary'), hint: tx('Nomi, contatti, acquisti, CV', 'Names, contacts, purchases, CVs') },
  { value: 'special', label: tx('Sì, anche sensibili', 'Yes, including sensitive'), hint: tx('Salute, biometria, opinioni, religione', 'Health, biometrics, opinions, religion') },
];

const scale = (...labels: [Text, Text, Text, Text]): Option<Score>[] => labels.map((label, i) => ({ value: i as Score, label }));

export const CASE_SCORES: { key: 'impact' | 'frequency' | 'dataReady' | 'simplicity'; question: Text; options: Option<Score>[] }[] = [
  { key: 'impact', question: tx('Se funziona, quanto cambia le cose?', 'If it works, how much does it change?'), options: scale(tx('Quasi nulla', 'Almost nothing'), tx('Qualche ora risparmiata', 'A few hours saved'), tx('Migliora un’attività importante', 'Improves an important activity'), tx('Incide su ricavi, costi o qualità', 'Affects revenue, costs or quality')) },
  { key: 'frequency', question: tx('Quanto spesso si svolge questa attività?', 'How often does this activity happen?'), options: scale(tx('Poche volte l’anno', 'A few times a year'), tx('Ogni mese', 'Monthly'), tx('Ogni settimana', 'Weekly'), tx('Ogni giorno', 'Daily')) },
  { key: 'dataReady', question: tx('I dati o i documenti necessari ci sono già?', 'Do the data or documents already exist?'), options: scale(tx('No', 'No'), tx('Sparsi o incompleti', 'Scattered or incomplete'), tx('Quasi tutti, da sistemare', 'Mostly, needing cleanup'), tx('Sì, pronti (o non servono)', 'Yes, ready (or not needed)')) },
  { key: 'simplicity', question: tx('Quanto è semplice inserirlo nel lavoro di oggi?', 'How easy is it to fit into today’s work?'), options: scale(tx('Va ripensato tutto', 'Everything must be rethought'), tx('Servono più integrazioni', 'Several integrations needed'), tx('Basta un collegamento', 'One connection is enough'), tx('Si usa subito, da solo', 'Usable right away, standalone')) },
];

export const PILLAR_QUESTIONS: Record<Pillar, { name: Text; question: Text; options: Option<Score>[] }> = {
  strategy: { name: tx('Obiettivi', 'Goals'), question: tx('Sapete che cosa volete ottenere dall’AI?', 'Do you know what you want from AI?'), options: scale(tx('Non ancora', 'Not yet'), tx('Idee generali', 'General ideas'), tx('Obiettivi definiti', 'Defined goals'), tx('Obiettivi, budget e misure', 'Goals, budget and metrics')) },
  data: { name: tx('Dati', 'Data'), question: tx('Come sono i dati dell’azienda?', 'What is your company data like?'), options: scale(tx('Su carta o file personali', 'On paper or personal files'), tx('Digitali ma sparsi', 'Digital but scattered'), tx('Centralizzati in buona parte', 'Mostly centralised'), tx('Centralizzati, puliti, con un referente', 'Centralised, clean, with an owner')) },
  process: { name: tx('Processi', 'Processes'), question: tx('I processi sono descritti da qualche parte?', 'Are your processes written down?'), options: scale(tx('Sono nella testa delle persone', 'They live in people’s heads'), tx('Solo alcuni', 'Only some'), tx('I principali', 'The main ones'), tx('Descritti e misurati', 'Documented and measured')) },
  people: { name: tx('Persone', 'People'), question: tx('Quanto sono pronte le persone a usare l’AI?', 'How ready are people to use AI?'), options: scale(tx('Nessuna esperienza', 'No experience'), tx('Qualcuno la usa per conto suo', 'Some use it on their own'), tx('Formazione avviata', 'Training under way'), tx('Uso regolare e referenti interni', 'Regular use and internal champions')) },
  systems: { name: tx('Sistemi', 'Systems'), question: tx('I vostri software si parlano tra loro?', 'Do your software systems talk to each other?'), options: scale(tx('No, tutto a mano', 'No, everything by hand'), tx('Con esportazioni manuali', 'Through manual exports'), tx('Alcuni sono collegati', 'Some are connected'), tx('Sì, con API o piattaforme cloud', 'Yes, via APIs or cloud platforms')) },
  governance: { name: tx('Regole', 'Rules'), question: tx('Avete regole per usare l’AI in azienda?', 'Do you have rules for using AI at work?'), options: scale(tx('No', 'No'), tx('Indicazioni a voce', 'Verbal guidance'), tx('Una policy scritta', 'A written policy'), tx('Policy, registro strumenti e responsabile', 'Policy, tool register and owner')) },
};

export const SECTORS: Option<Sector>[] = [
  { value: 'accommodation', label: tx('Alloggio', 'Accommodation') },
  { value: 'restaurants', label: tx('Ristorazione', 'Restaurants') },
  { value: 'travel', label: tx('Agenzie di viaggio', 'Travel agencies') },
  { value: 'commerce', label: tx('Commercio', 'Wholesale and retail') },
  { value: 'manufacturing', label: tx('Manifattura', 'Manufacturing') },
  { value: 'construction', label: tx('Costruzioni', 'Construction') },
  { value: 'transport', label: tx('Trasporti e magazzini', 'Transport and storage') },
  { value: 'professional', label: tx('Attività professionali e tecniche', 'Professional and technical services') },
  { value: 'businessServices', label: tx('Servizi alle imprese', 'Business support services') },
  { value: 'realEstate', label: tx('Immobiliare', 'Real estate') },
  { value: 'ict', label: tx('Informatica', 'IT services') },
  { value: 'all', label: tx('Altro settore', 'Other sector') },
];

export const SIZES: Option<Size>[] = [
  { value: '<10', label: tx('Meno di 10', 'Fewer than 10') },
  { value: '10-49', label: tx('10-49', '10-49') },
  { value: '50-99', label: tx('50-99', '50-99') },
  { value: '100-249', label: tx('100-249', '100-249') },
  { value: '250+', label: tx('250 o più', '250 or more') },
];

export interface Example {
  label: Text;
  useCase: UseCase;
}
const example = (id: string, label: Text, rest: Partial<UseCase>): Example => ({
  label,
  useCase: { ...emptyUseCase(id), areas: ['none'], redFlags: ['none'], exposure: ['none'], profiling: 'no', ...rest },
});

/** Esempi inventati, usati nella home e come punto di partenza per un nuovo progetto. */
export const EXAMPLES: Example[] = [
  example('ex-chatbot', tx('Un chatbot che risponde agli ospiti dell’hotel', 'A chatbot answering hotel guests'), { role: 'deployer', exposure: ['chat'], decision: 'recommends', personalData: 'personal', impact: 2, frequency: 3, dataReady: 2, simplicity: 2 }),
  example('ex-cv', tx('Un software che ordina i CV dei candidati', 'Software that ranks candidates’ CVs'), { role: 'deployer', areas: ['hiring'], decision: 'recommends', profiling: 'yes', personalData: 'personal', impact: 2, frequency: 2, dataReady: 2, simplicity: 2 }),
  example('ex-stock', tx('Una previsione delle scorte di magazzino', 'A stock level forecast'), { role: 'deployer', decision: 'recommends', personalData: 'none', impact: 3, frequency: 2, dataReady: 2, simplicity: 1 }),
  example('ex-mood', tx('Una telecamera che legge l’umore del personale', 'A camera reading staff moods'), { role: 'deployer', areas: ['emotion', 'workers'], redFlags: ['emotionAtWork'], decision: 'recommends', profiling: 'yes', personalData: 'special', impact: 1, frequency: 3, dataReady: 1, simplicity: 1 }),
];
