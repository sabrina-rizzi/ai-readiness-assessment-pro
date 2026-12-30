import { createContext, useContext } from 'react';
import type { Lang, Text } from './domain/types';

export const LangContext = createContext<Lang>('it');

/** Restituisce una funzione che accetta un Text, oppure le due versioni in linea. */
export function useT() {
  const lang = useContext(LangContext);
  return (text: Text | string, en?: string): string =>
    typeof text === 'string' ? (lang === 'en' && en !== undefined ? en : text) : text[lang];
}

export function useDate() {
  const lang = useContext(LangContext);
  const format = new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (iso: string): string => format.format(new Date(`${iso}T00:00:00Z`));
}
