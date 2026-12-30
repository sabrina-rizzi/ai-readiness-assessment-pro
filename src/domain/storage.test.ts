import { describe, expect, it } from 'vitest';
import { EXAMPLES } from '../content';
import { missingSteps, parseState } from './storage';
import { emptyUseCase } from './useCase';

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
