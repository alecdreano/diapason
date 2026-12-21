import type { Locale } from './locale';

/**
 * Dictionnaires : un fichier par zone dans `fr/` et `en/` (même nom, mêmes clés). Chaque fichier exporte par défaut
 * un objet PLAT `{ 'cle.sous-cle': 'texte' }` ; la clé complète est `<zone>.<cle>` (ex. `t('chords.explorer.title')`).
 * Les accords `{nom}` sont des variables ; `_one` / `_other` après une clé servent aux pluriels (voir `plural`).
 */
type Dict = Record<string, string>;
const load = (mods: Record<string, unknown>): Record<string, Dict> =>
  Object.fromEntries(Object.entries(mods).map(([path, m]) => [path.replace(/^.*\/(.+)\.ts$/, '$1'), (m as { default: Dict }).default]));

export const DICTIONARIES: Record<Locale, Record<string, Dict>> = {
  fr: load(import.meta.glob('./fr/*.ts', { eager: true })),
  en: load(import.meta.glob('./en/*.ts', { eager: true })),
};

export function lookup(locale: Locale, key: string): string | undefined {
  const dot = key.indexOf('.');
  if (dot < 0) return undefined;
  return DICTIONARIES[locale][key.slice(0, dot)]?.[key.slice(dot + 1)];
}

/** Remplace les `{variables}` ; une variable absente reste visible (`{nom}`) pour être repérée. */
export function fill(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

/** Traduit une clé ; repli sur le français, puis sur la clé elle-même (visible, donc facile à repérer). */
export function translate(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  return fill(lookup(locale, key) ?? lookup('fr', key) ?? key, vars);
}

/** Forme du pluriel : français 0 et 1 au singulier ; anglais seulement 1. */
export const pluralForm = (locale: Locale, n: number): 'one' | 'other' => ((locale === 'fr' ? Math.abs(n) < 2 : n === 1) ? 'one' : 'other');

/** Traduit une clé avec pluriel : cherche `<clé>_one` ou `<clé>_other`, avec `{n}` disponible. */
export function translatePlural(locale: Locale, key: string, n: number, vars?: Record<string, string | number>): string {
  return translate(locale, `${key}_${pluralForm(locale, n)}`, { n, ...vars });
}
