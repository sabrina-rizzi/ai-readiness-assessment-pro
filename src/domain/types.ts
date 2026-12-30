export type Lang = 'it' | 'en';

/** Testo nelle due lingue. La lingua si sceglie solo al momento di mostrarlo. */
export interface Text {
  it: string;
  en: string;
}
export const tx = (it: string, en: string): Text => ({ it, en });

export type Role = 'deployer' | 'internal' | 'provider';
export type Area =
  | 'hiring' | 'workers' | 'credit' | 'insurance' | 'education' | 'publicServices' | 'emergency'
  | 'infrastructure' | 'biometricId' | 'biometricCategories' | 'emotion' | 'productSafety' | 'justice';
export type RedFlag =
  | 'manipulation' | 'socialScoring' | 'crimePrediction' | 'faceScraping' | 'emotionAtWork'
  | 'sensitiveBiometrics' | 'intimateContent';
export type Exposure = 'chat' | 'syntheticContent' | 'deepfake' | 'publicInterestText';
export type Decision = 'preparatory' | 'recommends' | 'decides';
export type Profiling = 'no' | 'yes' | 'unsure';
export type PersonalData = 'none' | 'personal' | 'special';
/** Risposta su scala 0-3: 0 è davvero il minimo, 3 il massimo. */
export type Score = 0 | 1 | 2 | 3;

export interface UseCase {
  id: string;
  name: string;
  role: Role | null;
  /** 'none' è una risposta esplicita: lista vuota significa "non ancora risposto". */
  areas: (Area | 'none')[];
  redFlags: (RedFlag | 'none')[];
  exposure: (Exposure | 'none')[];
  decision: Decision | null;
  profiling: Profiling | null;
  personalData: PersonalData | null;
  impact: Score | null;
  frequency: Score | null;
  dataReady: Score | null;
  simplicity: Score | null;
}

export type Pillar = 'strategy' | 'data' | 'process' | 'people' | 'systems' | 'governance';
export type Sector =
  | 'manufacturing' | 'construction' | 'commerce' | 'transport' | 'accommodation' | 'restaurants'
  | 'ict' | 'realEstate' | 'professional' | 'businessServices' | 'travel' | 'all';
export type Size = '<10' | '10-49' | '50-99' | '100-249' | '250+';

export interface Profile {
  sector: Sector | null;
  size: Size | null;
  answers: Record<Pillar, Score | null>;
}

export type Level = 'prohibited' | 'high' | 'transparency' | 'minimal';
export const LEVELS: Level[] = ['prohibited', 'high', 'transparency', 'minimal'];

export interface Source {
  label: string;
  url: string;
}

export interface Obligation {
  id: string;
  title: Text;
  detail: Text;
  source: Source;
  /** Data ISO da cui l'obbligo si applica. */
  from: string;
}

export interface TraceStep {
  level: Level;
  outcome: 'caught' | 'passed' | 'notReached';
  reason: Text;
  sources: Source[];
}

export interface Classification {
  level: Level;
  /** Il caso rientra nell'Allegato III ma potrebbe valere la deroga dell'art. 6(3). */
  possibleExemption: boolean;
  trace: TraceStep[];
  obligations: Obligation[];
  toVerify: Text[];
}
