/** Langue de l'interface : français (défaut) ou anglais. Choix dans Réglages > Langue. */
export type Locale = 'fr' | 'en';

export const LOCALES: readonly { id: Locale; name: string }[] = [
  { id: 'fr', name: 'Français' },
  { id: 'en', name: 'English' },
];
export const DEFAULT_LOCALE: Locale = 'fr';

export const parseLocale = (raw: unknown): Locale => (raw === 'en' || raw === 'fr' ? raw : DEFAULT_LOCALE);

/** Notation des notes proposée par défaut dans chaque langue (tant que l'utilisateur n'en a pas choisi une). */
export const defaultNotation = (locale: Locale): 'fr' | 'en' => locale;

/** Contenu écrit dans les deux langues, au plus près de la donnée (exercices, morceaux, fiches…). Les deux champs sont obligatoires : TypeScript refuse un texte sans traduction. */
export interface L10n<T = string> {
  readonly fr: T;
  readonly en: T;
}

/** Choisit la version d'un contenu localisé (une simple chaîne est renvoyée telle quelle). */
export const pick = <T>(locale: Locale, value: L10n<T> | T): T =>
  value !== null && typeof value === 'object' && 'fr' in value && 'en' in value ? (value as L10n<T>)[locale] : (value as T);
