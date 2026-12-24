/** Thème de l'interface : sombre par défaut ; clair imposé, ou « system » qui suit le réglage de l'appareil. */
export type ThemeChoice = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_CHOICES: readonly ThemeChoice[] = ['system', 'light', 'dark'];
export const DEFAULT_THEME: ThemeChoice = 'dark';

export const parseTheme = (raw: unknown): ThemeChoice =>
  THEME_CHOICES.includes(raw as ThemeChoice) ? (raw as ThemeChoice) : DEFAULT_THEME;

/** Thème réellement affiché pour un choix donné et la préférence du système. */
export const resolveTheme = (choice: ThemeChoice, systemDark: boolean): ResolvedTheme =>
  choice === 'system' ? (systemDark ? 'dark' : 'light') : choice;

/** Couleur de la barre du navigateur (mobile) selon le thème : celle du fond de page. */
export const THEME_COLOR: Record<ResolvedTheme, string> = { light: '#F5F2EC', dark: '#17150F' };
