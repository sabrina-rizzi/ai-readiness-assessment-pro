import { createContext, useContext } from 'react';
import type { Lang, Text } from './domain/types';

export const LangContext = createContext<Lang>('it');

/** Restituisce una funzione che accetta un Text, oppure le due versioni in linea. */
export function useT() {
  const lang = useContext(LangContext);
  return (text: Text | string, en?: string): string =>
    typeof text === 'string' ? (lang === 'en' && en !== undefined ? en : text) : text[lang];
}

/** Oggi nel fuso orario di chi usa l'app, come AAAA-MM-GG. */
export const localToday = (): string => new Date().toLocaleDateString('sv-SE');
export const percent = (weight: number): string => `${Math.round(weight * 100)}%`;

export function useDate() {
  const lang = useContext(LangContext);
  const format = new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (iso: string): string => format.format(new Date(`${iso}T00:00:00Z`));
}
