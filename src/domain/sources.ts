import { tx, type Source, type Text } from './types';

const AI_ACT = 'https://artificialintelligenceact.eu';

export const article = (n: number, detail = ''): Source => ({
  label: `AI Act, art. ${n}${detail}`,
  url: `${AI_ACT}/article/${n}/`,
});
export const annexIII = (point: string): Source => ({
  label: `AI Act, All. III, ${point}`,
  url: `${AI_ACT}/annex/3/`,
});
export const gdpr = (articles: string): Source => ({
  label: `GDPR, art. ${articles}`,
  url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
});
export const law132 = (n: number): Source => ({
  label: `L. 132/2025, art. ${n}`,
  url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2025-09-23;132',
});

/** Date dell'art. 113 AI Act, come modificato dal Regolamento (UE) 2026/1744. */
export const DATES = {
  gdpr: '2018-05-25',
  prohibitions: '2025-02-02',
  law132: '2025-10-10',
  transparency: '2026-08-02',
  intimateContent: '2026-12-02',
  highRiskAnnexIII: '2027-12-02',
  highRiskProducts: '2028-08-02',
} as const;

/** Ultima verifica delle fonti normative: va aggiornata insieme alle regole. */
export const RULES_CHECKED_ON = '2026-12-29';
/** Dopo circa tre mesi le regole vanno ricontrollate, anche se nessuno ha segnalato novità. */
export const REVIEW_AFTER_DAYS = 92;

/** Le date sono in formato AAAA-MM-GG. */
export const rulesNeedReview = (today: string): boolean =>
  (Date.parse(today) - Date.parse(RULES_CHECKED_ON)) / 86_400_000 > REVIEW_AFTER_DAYS;

export interface LawChange {
  date: string;
  title: Text;
  effect: Text;
  source: Source;
}
const reg2026: Source = { label: 'Reg. (UE) 2026/1744', url: 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj' };

/** Registro delle novità normative considerate dalle regole, dalla meno recente. */
export const LAW_CHANGES: LawChange[] = [
  {
    date: DATES.prohibitions, source: article(5),
    title: tx('Si applicano i primi divieti dell’AI Act', 'The first AI Act bans apply'),
    effect: tx('Il primo setaccio controlla le pratiche vietate.', 'The first sieve checks prohibited practices.'),
  },
  {
    date: DATES.law132, source: law132(11),
    title: tx('Entra in vigore la legge italiana sull’AI', 'The Italian AI law enters into force'),
    effect: tx('Il report ricorda di informare lavoratori e clienti degli studi professionali.', 'The report includes informing workers and clients of professional firms.'),
  },
  {
    date: '2026-07-24', source: reg2026,
    title: tx('Pubblicato il regolamento che modifica l’AI Act', 'The regulation amending the AI Act is published'),
    effect: tx('Date dell’alto rischio rinviate e obbligo di formazione riformulato.', 'High-risk dates are postponed and the training duty is reworded.'),
  },
  {
    date: DATES.transparency, source: article(50),
    title: tx('Si applicano gli obblighi di trasparenza', 'Transparency duties apply'),
    effect: tx('Chatbot e contenuti generati ricevono obblighi già in vigore.', 'Chatbots and generated content get duties that already apply.'),
  },
  {
    date: DATES.intimateContent, source: article(5, '(1)(ba)-(bb)'),
    title: tx('Si aggiungono i divieti sui contenuti intimi', 'Bans on intimate content are added'),
    effect: tx('Il questionario chiede se il sistema genera contenuti intimi senza consenso o che coinvolgono minori.', 'The questionnaire asks whether the system generates intimate content without consent or involving minors.'),
  },
  {
    date: DATES.highRiskAnnexIII, source: article(113),
    title: tx('Si applicano le regole per gli ambiti ad alto rischio', 'Rules for high-risk areas apply'),
    effect: tx('Riguarda per esempio selezione del personale, credito e istruzione.', 'This covers recruitment, credit and education, for example.'),
  },
  {
    date: DATES.highRiskProducts, source: article(113),
    title: tx('Si applicano le regole per l’AI nella sicurezza dei prodotti', 'Rules for AI in product safety apply'),
    effect: tx('Riguarda per esempio macchine e dispositivi medici.', 'This covers machinery and medical devices, for example.'),
  },
];
