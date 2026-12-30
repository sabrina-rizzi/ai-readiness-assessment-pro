import type { Lang, Profile, UseCase } from './types';
import { emptyProfile, emptyUseCase, isScore, PILLARS } from './useCase';
import * as content from '../content';

export interface AppState {
  lang: Lang;
  profile: Profile;
  cases: UseCase[];
}

// Il prefisso è il vecchio nome dell'app: cambiarlo farebbe perdere i progetti già salvati.
const KEY = 'vaglio:v1';
const DRAFT_KEY = 'vaglio:bozza';
/** Limiti per i file importati: ben oltre l'uso normale, ma evitano di bloccare la pagina. */
export const MAX_IMPORT_BYTES = 1_000_000;
export const MAX_IMPORT_CASES = 200;
const VALID_ID = /^[\w-]{1,64}$/;
export const initialState = (): AppState => ({ lang: 'it', profile: emptyProfile(), cases: [] });

const oneOf = <T extends string | number>(options: content.Option<T>[], v: unknown): T | null =>
  options.find((o) => o.value === v)?.value ?? null;
const manyOf = <T extends string>(options: content.Option<T>[], v: unknown): T[] =>
  Array.isArray(v) ? options.map((o) => o.value).filter((value) => v.includes(value)) : [];
const record = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {});

/** Legge un progetto, anche incompleto. Restituisce null se manca un identificativo valido. */
function parseUseCase(raw: unknown): UseCase | null {
  const c = record(raw);
  if (typeof c.id !== 'string' || !VALID_ID.test(c.id) || typeof c.name !== 'string') return null;
  return {
    ...emptyUseCase(c.id),
    name: c.name.slice(0, 120),
    role: oneOf(content.ROLES, c.role),
    areas: manyOf(content.AREAS, c.areas),
    redFlags: manyOf(content.RED_FLAGS, c.redFlags),
    exposure: manyOf(content.EXPOSURES, c.exposure),
    decision: oneOf(content.DECISIONS, c.decision),
    profiling: oneOf(content.PROFILING, c.profiling),
    personalData: oneOf(content.PERSONAL_DATA, c.personalData),
    impact: isScore(c.impact) ? c.impact : null,
    frequency: isScore(c.frequency) ? c.frequency : null,
    dataReady: isScore(c.dataReady) ? c.dataReady : null,
    simplicity: isScore(c.simplicity) ? c.simplicity : null,
  };
}

/** Legge dati salvati o importati scartando tutto ciò che non è riconosciuto. */
export function parseState(raw: unknown): AppState {
  const root = record(raw);
  const profile = record(root.profile);
  const answers = record(profile.answers);
  const clean = initialState();
  const seen = new Set<string>();
  return {
    lang: root.lang === 'en' ? 'en' : 'it',
    profile: {
      sector: oneOf(content.SECTORS, profile.sector),
      size: oneOf(content.SIZES, profile.size),
      answers: PILLARS.reduce((acc, p) => ({ ...acc, [p]: isScore(answers[p]) ? answers[p] : null }), clean.profile.answers),
    },
    cases: (Array.isArray(root.cases) ? root.cases : []).flatMap((raw) => {
      const useCase = parseUseCase(raw);
      if (!useCase || seen.has(useCase.id) || missingSteps(useCase).length > 0) return [];
      seen.add(useCase.id);
      return [useCase];
    }),
  };
}

export interface ImportResult {
  state: AppState;
  cases: number;
  /** Il profilo del file, se è diverso da quello già compilato: decide la persona se sostituirlo. */
  otherProfile: Profile | null;
  profileRestored: boolean;
}
const same = (a: Profile, b: Profile) => JSON.stringify(a) === JSON.stringify(b);

/** Unisce un file esportato ai dati presenti. Restituisce null se non contiene nulla di utile o è troppo grande. */
export function mergeImport(state: AppState, raw: unknown): ImportResult | null {
  const list = record(raw).cases;
  if (Array.isArray(list) && list.length > MAX_IMPORT_CASES) return null;
  const imported = parseState(raw);
  const hasProfile = !same(imported.profile, emptyProfile());
  if (imported.cases.length === 0 && !hasProfile) return null;
  const profileRestored = hasProfile && same(state.profile, emptyProfile());
  const ids = new Set(imported.cases.map((c) => c.id));
  return {
    state: {
      ...state,
      profile: profileRestored ? imported.profile : state.profile,
      cases: [...state.cases.filter((c) => !ids.has(c.id)), ...imported.cases],
    },
    cases: imported.cases.length,
    otherProfile: hasProfile && !profileRestored && !same(imported.profile, state.profile) ? imported.profile : null,
    profileRestored,
  };
}

/** Bozza del questionario in corso. "slot" distingue un progetto nuovo da una modifica. */
export interface Draft {
  useCase: UseCase;
  step: number;
}
export function loadDraft(slot: string): Draft | null {
  try {
    const raw = record(JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null'));
    const useCase = raw.slot === slot ? parseUseCase(raw.useCase) : null;
    if (!useCase) return null;
    const lastReachable = Math.min(...missingSteps(useCase), 3);
    const step = typeof raw.step === 'number' && Number.isInteger(raw.step) && raw.step >= 0 ? raw.step : 0;
    return { useCase, step: Math.min(step, lastReachable) };
  } catch {
    return null;
  }
}
export function saveDraft(slot: string, draft: Draft): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ slot, ...draft }));
  } catch {
    // Senza spazio la bozza si perde, ma il questionario continua a funzionare.
  }
}
export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Niente da cancellare se il browser blocca il salvataggio.
  }
}

export function load(): AppState {
  try {
    return parseState(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return initialState();
  }
}
/** Restituisce false se il browser non permette di salvare (es. spazio esaurito). */
export function save(state: AppState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/** Indici (0-3) dei passaggi del questionario ancora incompleti. */
export function missingSteps(c: UseCase): number[] {
  const highArea = c.areas.some((a) => a !== 'none' && a !== 'productSafety');
  const complete = [
    c.name.trim() !== '' && c.role !== null,
    c.areas.length > 0 && c.redFlags.length > 0,
    c.exposure.length > 0 && c.decision !== null && c.personalData !== null && (!highArea || c.profiling !== null),
    [c.impact, c.frequency, c.dataReady, c.simplicity].every((s) => s !== null),
  ];
  return complete.flatMap((ok, i) => (ok ? [] : [i]));
}
