import type { Source } from './types';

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
