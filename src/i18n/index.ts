import { en } from './en';
import { es } from './es';
import { pt } from './pt';
import type { Locale } from './routes';
import type { SiteDictionary } from './types';

const dictionaries: Record<Locale, SiteDictionary> = { pt, en, es };

export function getDictionary(locale: Locale): SiteDictionary {
  return dictionaries[locale];
}

export * from './routes';
export type { SiteDictionary } from './types';
