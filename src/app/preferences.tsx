import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { type Note, type Notation, type Tuning, STANDARD_TUNING, formatNote } from '@/theory';
import { DEFAULT_LEVEL, type Level, parseLevel } from '@/data/levels';
import { DEFAULT_LOCALE, type Locale, parseLocale } from '@/i18n/locale';
import { loadJson, saveJson } from './storage';
import { THEME_COLOR, parseTheme, resolveTheme, type ResolvedTheme, type ThemeChoice } from './theme';

interface Preferences {
  /** Langue de l'interface (français par défaut). */
  locale: Locale;
  setLocale: (l: Locale) => void;
  notation: Notation;
  setNotation: (n: Notation) => void;
  /** Écrit une note selon la notation choisie (Do Ré Mi ou C D E). */
  fmt: (n: Note) => string;
  /** Niveau de l'utilisateur (1 débutant, 2 intermédiaire, 3 avancé) : règle la quantité de contenu proposée partout (voir `data/levels.ts`). */
  level: Level;
  setLevel: (l: Level) => void;
  /** Thème : système (défaut), clair ou sombre. */
  theme: ThemeChoice;
  setTheme: (t: ThemeChoice) => void;
  /** Accordage de la guitare. Toujours standard pour l'instant : les accordages alternatifs sont mis de côté (voir CLAUDE.md). */
  tuning: Tuning;
}

const Ctx = createContext<Preferences | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => parseLocale(loadJson<unknown>('locale', DEFAULT_LOCALE)));
  // Notation : tant que l'utilisateur n'en a pas choisi une, elle suit la langue (Do Ré Mi en français, C D E en anglais).
  const [notationChoice, setNotationChoice] = useState<Notation | null>(() => loadJson<Notation | null>('notation', null));
  const notation: Notation = notationChoice ?? locale;
  const setNotation = useCallback((n: Notation) => {
    setNotationChoice(n);
    saveJson('notation', n);
  }, []);
  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    saveJson('locale', l);
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const [level, setLevelState] = useState<Level>(() => {
    const saved = loadJson<unknown>('level', null);
    if (saved !== null) return parseLevel(saved);
    // Ancien réglage « mode expert » : activé → avancé, sinon niveau de départ.
    return loadJson<boolean>('expert', false) ? 3 : DEFAULT_LEVEL;
  });
  const setLevel = useCallback((l: Level) => {
    setLevelState(l);
    saveJson('level', l);
  }, []);
  const [theme, setThemeState] = useState<ThemeChoice>(() => parseTheme(loadJson<unknown>('theme', 'system')));
  const setTheme = useCallback((t: ThemeChoice) => {
    setThemeState(t);
    saveJson('theme', t);
  }, []);
  // Applique le thème sur <html> et suit le réglage du système tant que le choix est « système ».
  useEffect(() => {
    const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const apply = () => {
      const resolved = resolveTheme(theme, mq?.matches ?? false);
      const root = document.documentElement;
      if (resolved === 'dark') root.setAttribute('data-theme', 'dark');
      else root.removeAttribute('data-theme');
      // Deux balises (clair / sombre, selon le système) : on les aligne sur le choix manuel, sinon on laisse « media » décider.
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
        const media = m.getAttribute('media') ?? '';
        const own: ResolvedTheme = media.includes('dark') ? 'dark' : 'light';
        m.setAttribute('content', THEME_COLOR[theme === 'system' && media ? own : resolved]);
      });
    };
    apply();
    if (theme !== 'system' || !mq) return;
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  const value = useMemo<Preferences>(
    () => ({
      locale,
      setLocale,
      notation,
      setNotation,
      fmt: (n) => formatNote(n, notation),
      level,
      setLevel,
      theme,
      setTheme,
      tuning: STANDARD_TUNING,
    }),
    [locale, setLocale, notation, setNotation, level, setLevel, theme, setTheme],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePreferences(): Preferences {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePreferences doit être utilisé dans <PreferencesProvider>');
  return v;
}
