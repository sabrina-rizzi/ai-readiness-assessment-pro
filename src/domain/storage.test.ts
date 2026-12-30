import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EXAMPLES } from '../content';
import { clearDraft, initialState, loadDraft, MAX_IMPORT_CASES, mergeImport, missingSteps, parseState, saveDraft } from './storage';
import { emptyProfile, emptyUseCase } from './useCase';

const useCase = { ...EXAMPLES[0]!.useCase, name: 'Chatbot' };

describe('dati salvati', () => {
  it('un salvataggio valido torna identico', () => {
    expect(parseState(JSON.parse(JSON.stringify({ lang: 'en', cases: [useCase] }))).cases).toEqual([useCase]);
  });
  it.each([null, 'x', 42, [], { cases: 'no' }, { cases: [null, { id: 1 }] }])('dati rovinati non bloccano l’app: %j', (raw) => {
    expect(parseState(raw).cases).toEqual([]);
  });
  it('scarta valori sconosciuti e doppioni', () => {
    const state = parseState({ cases: [useCase, useCase, { ...useCase, id: 'b', role: 'hacker' }] });
    expect(state.cases).toHaveLength(1);
  });
});

describe('importazione', () => {
  const filled = { ...emptyProfile(), sector: 'commerce' as const };
  const file = { profile: filled, cases: [useCase] };

  it('ripristina il profilo se qui è vuoto', () => {
    const result = mergeImport(initialState(), file);
    expect(result).toMatchObject({ cases: 1, profileRestored: true, otherProfile: null });
    expect(result?.state.profile).toEqual(filled);
  });
  it('non sovrascrive un profilo già compilato, ma lo segnala', () => {
    const mine = { ...emptyProfile(), sector: 'transport' as const };
    const result = mergeImport({ ...initialState(), profile: mine }, file);
    expect(result?.state.profile).toEqual(mine);
    expect(result?.otherProfile).toEqual(filled);
  });
  it('rifiuta file vuoti, con troppi progetti o con identificativi non validi', () => {
    expect(mergeImport(initialState(), { cases: [] })).toBeNull();
    expect(mergeImport(initialState(), { cases: Array.from({ length: MAX_IMPORT_CASES + 1 }, (_, i) => ({ ...useCase, id: `c${i}` })) })).toBeNull();
    expect(mergeImport(initialState(), { cases: [{ ...useCase, id: 'a/b' }] })).toBeNull();
  });
});

describe('bozza', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => data.set(k, v), removeItem: (k: string) => data.delete(k),
    });
  });
  it('si riprende solo nello stesso questionario e si può cancellare', () => {
    saveDraft('nuovo/', { useCase, step: 2 });
    expect(loadDraft('nuovo/')).toEqual({ useCase, step: 2 });
    expect(loadDraft('modifica/x')).toBeNull();
    clearDraft();
    expect(loadDraft('nuovo/')).toBeNull();
  });
  it('non salta oltre il primo passaggio incompleto', () => {
    saveDraft('nuovo/', { useCase: { ...emptyUseCase('b'), name: 'Idea' }, step: 3 });
    expect(loadDraft('nuovo/')?.step).toBe(0);
  });
});

describe('completezza del questionario', () => {
  it('un progetto vuoto ha tutti i passaggi da fare, gli esempi solo il nome', () => {
    expect(missingSteps(emptyUseCase('a'))).toEqual([0, 1, 2, 3]);
    for (const e of EXAMPLES) expect(missingSteps(e.useCase)).toEqual([0]);
  });
  it('chiede della profilazione solo negli ambiti ad alto rischio', () => {
    expect(missingSteps({ ...useCase, profiling: null })).toEqual([]);
    expect(missingSteps({ ...useCase, areas: ['hiring'], profiling: null })).toEqual([2]);
  });
});
