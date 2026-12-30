import type { Level, Pillar, Profile, Score, UseCase } from './types';

/** Pesi dichiarati: sono una scelta di progetto, non uno standard di settore. */
export const WEIGHTS = {
  value: { impact: 0.6, frequency: 0.4 },
  feasibility: { dataReady: 0.35, simplicity: 0.25, readiness: 0.4 },
} as const;
export const THRESHOLD = 50;
const BORDERLINE = 5;

export type Verdict = 'start' | 'prepare' | 'comply' | 'light' | 'park' | 'stop';

export interface Priority {
  value: number;
  feasibility: number;
  verdict: Verdict;
  /** Almeno un punteggio è così vicino alla soglia che una risposta diversa cambierebbe l'esito. */
  borderline: boolean;
}

/** Pesi usati davvero: senza profilo aziendale quello della preparazione si ridistribuisce sulle altre due voci. */
export function feasibilityWeights(hasProfile: boolean) {
  const w = WEIGHTS.feasibility;
  if (hasProfile) return w;
  const rest = w.dataReady + w.simplicity;
  return { dataReady: w.dataReady / rest, simplicity: w.simplicity / rest, readiness: 0 };
}

const percent = (score: Score | null): number => ((score ?? 0) / 3) * 100;

/** Media dei sei pilastri, 0-100. Restituisce null finché il profilo non è completo. */
export function readiness(profile: Profile): number | null {
  const scores = Object.values(profile.answers);
  if (scores.some((s) => s === null)) return null;
  return scores.reduce<number>((sum, s) => sum + percent(s), 0) / scores.length;
}

/** I pilastri più deboli (0 o 1 su 3), dal peggiore. */
export function gaps(profile: Profile): Pillar[] {
  return (Object.entries(profile.answers) as [Pillar, Score | null][])
    .filter((entry): entry is [Pillar, Score] => entry[1] !== null && entry[1] <= 1)
    .sort((a, b) => a[1] - b[1])
    .map(([pillar]) => pillar);
}

export function prioritize(useCase: UseCase, level: Level, profile: Profile): Priority {
  const value = percent(useCase.impact) * WEIGHTS.value.impact + percent(useCase.frequency) * WEIGHTS.value.frequency;

  const ready = readiness(profile);
  const w = feasibilityWeights(ready !== null);
  const feasibility = percent(useCase.dataReady) * w.dataReady + percent(useCase.simplicity) * w.simplicity + (ready ?? 0) * w.readiness;

  const worthIt = value >= THRESHOLD;
  const feasible = feasibility >= THRESHOLD;
  const verdict: Verdict =
    level === 'prohibited' ? 'stop'
    : level === 'high' ? (worthIt ? 'comply' : 'park')
    : worthIt ? (feasible ? 'start' : 'prepare')
    : feasible ? 'light' : 'park';

  const near = (n: number) => Math.abs(Math.round(n) - THRESHOLD) <= BORDERLINE;
  return {
    value: Math.round(value),
    feasibility: Math.round(feasibility),
    verdict,
    borderline: level !== 'prohibited' && (near(value) || (level !== 'high' && near(feasibility))),
  };
}
