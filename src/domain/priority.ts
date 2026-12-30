import type { Level, Pillar, Profile, Score, UseCase } from './types';

/** Pesi dichiarati: sono una scelta di progetto, non uno standard di settore. */
export const WEIGHTS = {
  value: { impact: 0.6, frequency: 0.4 },
  feasibility: { dataReady: 0.35, simplicity: 0.25, readiness: 0.4 },
} as const;
export const THRESHOLD = 50;
const BORDERLINE = 5;

/** Risposte che da sole impediscono di partire: con uno 0 qui la facilità di avvio resta sotto la soglia. */
export type Blocker = 'dataReady' | 'simplicity';
export const blockers = (useCase: UseCase): Blocker[] =>
  (['dataReady', 'simplicity'] as const).filter((key) => useCase[key] === 0);

export type Verdict = 'start' | 'prepare' | 'comply' | 'light' | 'park' | 'stop';

export interface Priority {
  value: number;
  feasibility: number;
  verdict: Verdict;
  /** Ostacoli che hanno abbassato la facilità di avvio sotto la soglia. Vuoto se non hanno cambiato nulla. */
  cappedBy: Blocker[];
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

export type Obstacle = Blocker | 'readiness';
/** La voce che toglie più punti alla facilità di avvio. Una risposta che blocca viene sempre prima. */
export function mainObstacle(useCase: UseCase, profile: Profile): Obstacle {
  const [blocker] = blockers(useCase);
  if (blocker) return blocker;
  const ready = readiness(profile);
  const w = feasibilityWeights(ready !== null);
  const lost: [Obstacle, number][] = [
    ['dataReady', (100 - percent(useCase.dataReady)) * w.dataReady],
    ['simplicity', (100 - percent(useCase.simplicity)) * w.simplicity],
    ['readiness', (100 - (ready ?? 0)) * w.readiness],
  ];
  return lost.reduce((worst, item) => (item[1] > worst[1] ? item : worst))[0];
}

export function prioritize(useCase: UseCase, level: Level, profile: Profile): Priority {
  // Si arrotonda prima del confronto: chi legge 50 deve trovare l'esito di chi raggiunge la soglia.
  const value = Math.round(percent(useCase.impact) * WEIGHTS.value.impact + percent(useCase.frequency) * WEIGHTS.value.frequency);

  const ready = readiness(profile);
  const w = feasibilityWeights(ready !== null);
  const computed = Math.round(percent(useCase.dataReady) * w.dataReady + percent(useCase.simplicity) * w.simplicity + (ready ?? 0) * w.readiness);

  // Le altre risposte non compensano dati assenti o un lavoro tutto da ripensare.
  const cappedBy = computed >= THRESHOLD ? blockers(useCase) : [];
  const feasibility = cappedBy.length > 0 ? THRESHOLD - 1 : computed;

  const worthIt = value >= THRESHOLD;
  const feasible = feasibility >= THRESHOLD;
  const verdict: Verdict =
    level === 'prohibited' ? 'stop'
    : level === 'high' ? (worthIt ? 'comply' : 'park')
    : worthIt ? (feasible ? 'start' : 'prepare')
    : feasible ? 'light' : 'park';

  const near = (n: number) => Math.abs(n - THRESHOLD) <= BORDERLINE;
  return {
    value,
    feasibility,
    verdict,
    cappedBy,
    borderline: level !== 'prohibited' && (near(value) || (level !== 'high' && cappedBy.length === 0 && near(feasibility))),
  };
}
