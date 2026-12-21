import { useMemo, type ReactNode } from 'react';
import { usePreferences } from '@/app/preferences';
import { pick, type L10n, type Locale } from './locale';
import { richText } from './rich';
import { translate, translatePlural } from './translate';

export { LOCALES, DEFAULT_LOCALE, pick, type L10n, type Locale } from './locale';
export { richText } from './rich';

export interface I18n {
  locale: Locale;
  /** Texte simple : `t('chords.title')`, variables `{nom}` : `t('x.y', { nom: 'Do' })`. */
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** Pluriel : cherche `<clé>_one` / `<clé>_other` ; `{n}` est disponible. */
  tp: (key: string, n: number, vars?: Record<string, string | number>) => string;
  /** Texte enrichi (balises <b>, <i>, <code>, <br/>, variables React) : `tr('bases.intro', { chord: <ChordName/> })`. */
  tr: (key: string, vars?: Parameters<typeof richText>[1]) => ReactNode;
  /** Choisit la version d'un contenu écrit dans les deux langues (`{ fr, en }`). */
  l: <T>(value: L10n<T> | T) => T;
}

/** Langue et traductions de l'interface. */
export function useI18n(): I18n {
  const { locale } = usePreferences();
  return useMemo<I18n>(
    () => ({
      locale,
      t: (key, vars) => translate(locale, key, vars),
      tp: (key, n, vars) => translatePlural(locale, key, n, vars),
      tr: (key, vars) => richText(translate(locale, key), vars),
      l: (value) => pick(locale, value),
    }),
    [locale],
  );
}
