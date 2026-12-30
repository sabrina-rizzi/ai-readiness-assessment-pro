import { describe, expect, it } from 'vitest';
import cases from '../../evals/cases.json';
import { classify } from './classify';
import { buildPlan } from './plan';
import { mainObstacle, feasibilityWeights, prioritize, readiness } from './priority';
import { LAW_CHANGES, REVIEW_AFTER_DAYS, RULES_CHECKED_ON, rulesNeedReview } from './sources';
import type { Level, Profile, Score, UseCase } from './types';
import { emptyProfile, emptyUseCase } from './useCase';

const make = (input: object): UseCase => ({
  ...emptyUseCase('test'), areas: ['none'], redFlags: ['none'], exposure: ['none'], ...input,
});
const profileWith = (score: Score): Profile => ({
  sector: 'all', size: '10-49',
  answers: { strategy: score, data: score, process: score, people: score, systems: score, governance: score },
});

describe('classificazione: casi di riferimento', () => {
  it.each(cases)('$id', ({ input, expected }) => {
    const result = classify(make(input));
    const ids = result.obligations.map((o) => o.id);
    expect(result.level).toBe(expected.level);
    expect(result.possibleExemption).toBe(expected.exemption);
    expect(ids).toEqual(expect.arrayContaining(expected.obligations ?? []));
    if (expected.from) expect(result.obligations.map((o) => o.from)).toContain(expected.from);
  });
});

describe('classificazione: proprietà generali', () => {
  it('il percorso si ferma in un solo punto e cita una fonte', () => {
    for (const { input } of cases) {
      const caught = classify(make(input)).trace.filter((s) => s.outcome === 'caught');
      expect(caught).toHaveLength(1);
      expect(caught[0]!.sources.length).toBeGreaterThan(0);
    }
  });
  it('un segnale di divieto prevale su tutto il resto', () => {
    for (const { input } of cases) {
      expect(classify(make({ ...input, redFlags: ['manipulation'] })).level).toBe('prohibited');
    }
  });
  it('la deroga non vale mai per i componenti di sicurezza', () => {
    const c = make({ areas: ['hiring', 'productSafety'], decision: 'preparatory', profiling: 'no' });
    expect(classify(c).possibleExemption).toBe(false);
  });
  it('gli obblighi non hanno duplicati', () => {
    for (const { input } of cases) {
      const ids = classify(make(input)).obligations.map((o) => o.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
  it('gli studi professionali devono informare i clienti', () => {
    expect(classify(make({ role: 'deployer' }), 'professional').obligations.map((o) => o.id)).toContain('italianProfessions');
  });
});

describe('priorità', () => {
  const scored = (score: Score) => make({ impact: score, frequency: score, dataReady: score, simplicity: score });

  it('la scala va davvero da 0 a 100', () => {
    expect(readiness(profileWith(0))).toBe(0);
    expect(readiness(profileWith(3))).toBe(100);
    expect(prioritize(scored(0), 'minimal', profileWith(0))).toMatchObject({ value: 0, feasibility: 0, verdict: 'park' });
    expect(prioritize(scored(3), 'minimal', profileWith(3))).toMatchObject({ value: 100, feasibility: 100, verdict: 'start' });
  });
  it('senza profilo aziendale la fattibilità resta su scala 0-100', () => {
    expect(readiness(emptyProfile())).toBeNull();
    expect(prioritize(scored(3), 'minimal', emptyProfile()).feasibility).toBe(100);
  });
  it('un progetto vietato si ferma anche se vale molto, e uno ad alto rischio non parte subito', () => {
    const verdict = (level: Level) => prioritize(scored(3), level, profileWith(3)).verdict;
    expect(verdict('prohibited')).toBe('stop');
    expect(verdict('high')).toBe('comply');
  });
  it('segnala gli esiti vicini alla soglia', () => {
    const c = make({ impact: 1, frequency: 2, dataReady: 3, simplicity: 3 });
    expect(prioritize(c, 'minimal', profileWith(3))).toMatchObject({ value: 47, borderline: true });
    // Stesso criterio del numero mostrato: 45 è già vicino a 50.
    const stock = make({ impact: 3, frequency: 2, dataReady: 2, simplicity: 1 });
    expect(prioritize(stock, 'minimal', profileWith(1))).toMatchObject({ feasibility: 45, verdict: 'prepare', borderline: true });
  });
});

describe('ostacoli', () => {
  it('con 50 punti esatti la soglia è raggiunta', () => {
    const p = prioritize(make({ impact: 3, frequency: 3, dataReady: 1, simplicity: 3 }), 'minimal', profileWith(1));
    expect(p).toMatchObject({ feasibility: 50, verdict: 'start' });
  });
  it('indica la voce che frena di più', () => {
    const good = { impact: 3, frequency: 3, dataReady: 3, simplicity: 2 } as const;
    expect(mainObstacle(make(good), profileWith(0))).toBe('readiness');
    expect(mainObstacle(make({ ...good, dataReady: 1 }), emptyProfile())).toBe('dataReady');
    expect(mainObstacle(make({ ...good, simplicity: 0 }), profileWith(0))).toBe('simplicity');
  });
  const strong = { impact: 3, frequency: 3, dataReady: 3, simplicity: 3 };
  it.each([{ dataReady: 0 }, { simplicity: 0 }])('%j non si compensa con il resto', (gap) => {
    const p = prioritize(make({ ...strong, ...gap }), 'minimal', profileWith(3));
    expect(p).toMatchObject({ feasibility: 49, verdict: 'prepare', borderline: false });
    expect(p.cappedBy).toHaveLength(1);
  });
  it('se la facilità è già sotto la soglia non cambia nulla', () => {
    expect(prioritize(make({ ...strong, dataReady: 0 }), 'minimal', emptyProfile())).toMatchObject({ feasibility: 42, verdict: 'prepare', cappedBy: [] });
  });
  it('il piano parte dai dati quando mancano', () => {
    const c = make({ ...strong, dataReady: 0 });
    const result = classify(c);
    const [first] = buildPlan(c, result, prioritize(c, result.level, profileWith(3)), profileWith(3));
    expect(first.map((t) => t.id)).toContain('gap-data');
  });
});

describe('pesi e aggiornamento delle norme', () => {
  it('i pesi mostrati sommano sempre a 100', () => {
    for (const hasProfile of [true, false]) {
      const total = Object.values(feasibilityWeights(hasProfile)).reduce((a, b) => a + b, 0);
      expect(total).toBeCloseTo(1);
    }
  });
  it('avvisa solo quando la verifica è troppo vecchia', () => {
    const after = (days: number) => new Date(Date.parse(RULES_CHECKED_ON) + days * 86_400_000).toISOString().slice(0, 10);
    expect(rulesNeedReview(after(0))).toBe(false);
    expect(rulesNeedReview(after(REVIEW_AFTER_DAYS))).toBe(false);
    expect(rulesNeedReview(after(REVIEW_AFTER_DAYS + 1))).toBe(true);
  });
  it('il registro normativo è in ordine di data, senza doppioni', () => {
    const dates = LAW_CHANGES.map((c) => c.date);
    expect(dates).toEqual([...new Set(dates)].sort());
  });
});

describe('piano', () => {
  const planFor = (input: object, profile: Profile) => {
    const c = make(input);
    const result = classify(c);
    return buildPlan(c, result, prioritize(c, result.level, profile), profile);
  };
  it('per un progetto vietato non propone fasi successive', () => {
    const [first, second, third] = planFor({ redFlags: ['socialScoring'] }, profileWith(3));
    expect(first.length).toBeGreaterThan(0);
    expect([second, third]).toEqual([[], []]);
  });
  it('una governance debole genera sempre un’azione (nella v2 mancava)', () => {
    const profile = profileWith(3);
    profile.answers.governance = 0;
    expect(planFor({ role: 'deployer' }, profile)[0].map((t) => t.id)).toContain('gap-governance');
  });
  it('non prova un sistema ad alto rischio direttamente sulle persone', () => {
    const ids = planFor({ areas: ['hiring'], impact: 3, frequency: 3 }, profileWith(3)).flat().map((t) => t.id);
    expect(ids).toContain('shadow');
    expect(ids).not.toContain('pilot');
  });
});
