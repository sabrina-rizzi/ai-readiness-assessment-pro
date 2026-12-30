import type { Pillar, Profile, Score, UseCase } from './types';

export const emptyUseCase = (id: string): UseCase => ({
  id, name: '', role: null, areas: [], redFlags: [], exposure: [], decision: null, profiling: null,
  personalData: null, impact: null, frequency: null, dataReady: null, simplicity: null,
});

export const PILLARS: Pillar[] = ['strategy', 'data', 'process', 'people', 'systems', 'governance'];

export const emptyProfile = (): Profile => ({
  sector: null, size: null,
  answers: { strategy: null, data: null, process: null, people: null, systems: null, governance: null },
});

export const hasHighRiskArea = (c: UseCase): boolean => c.areas.some((a) => a !== 'none' && a !== 'productSafety');

export const isScore = (v: unknown): v is Score => v === 0 || v === 1 || v === 2 || v === 3;
