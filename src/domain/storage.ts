import type { Lang, Profile, UseCase } from './types';
import { emptyProfile, emptyUseCase, isScore, PILLARS } from './useCase';
import * as content from '../content';

export interface AppState {
  lang: Lang;
  profile: Profile;
  cases: UseCase[];
}

const KEY = 'vaglio:v1';
export const initialState = (): AppState => ({ lang: 'it', profile: emptyProfile(), cases: [] });

const oneOf = <T extends string | number>(options: content.Option<T>[], v: unknown): T | null =>
  options.find((o) => o.value === v)?.value ?? null;
const manyOf = <T extends string>(options: content.Option<T>[], v: unknown): T[] =>
  Array.isArray(v) ? options.map((o) => o.value).filter((value) => v.includes(value)) : [];
const record = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {});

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
    cases: (Array.isArray(root.cases) ? root.cases : []).map(record).flatMap((c) => {
      if (typeof c.id !== 'string' || typeof c.name !== 'string' || seen.has(c.id)) return [];
      seen.add(c.id);
      const useCase: UseCase = {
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
      return missingSteps(useCase).length === 0 ? [useCase] : [];
    }),
  };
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
