import { ptBR } from './pt-BR';
import type { Messages } from './types';

export const defaultLocale = 'pt-BR' as const;

export const locales = [defaultLocale] as const;

export type Locale = (typeof locales)[number];

const dictionaries: Record<Locale, Messages> = {
  'pt-BR': ptBR,
};

export function getMessages(locale: Locale = defaultLocale): Messages {
  return dictionaries[locale];
}

export type { Messages };
