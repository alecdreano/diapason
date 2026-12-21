import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { type Note, type Notation, type Tuning, STANDARD_TUNING, formatNote } from '@/theory';
import { loadJson, saveJson } from './storage';

interface Preferences {
  notation: Notation;
  setNotation: (n: Notation) => void;
  /** Écrit une note selon la notation choisie (Do Ré Mi ou C D E). */
  fmt: (n: Note) => string;
  /** Mode expert : débride l'appli (tous les types d'accords, modes, rythmiques avancées, accordages alternatifs de l'accordeur…). */
  expert: boolean;
  setExpert: (v: boolean) => void;
  /** Accordage de la guitare. Toujours standard pour l'instant : les accordages alternatifs sont mis de côté (voir CLAUDE.md). */
  tuning: Tuning;
}

const Ctx = createContext<Preferences | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [notation, setNotationState] = useState<Notation>(() => loadJson<Notation>('notation', 'fr'));
  const setNotation = useCallback((n: Notation) => {
    setNotationState(n);
    saveJson('notation', n);
  }, []);
  const [expert, setExpertState] = useState<boolean>(() => loadJson<boolean>('expert', false));
  const setExpert = useCallback((v: boolean) => {
    setExpertState(v);
    saveJson('expert', v);
  }, []);
  const value = useMemo<Preferences>(
    () => ({ notation, setNotation, fmt: (n) => formatNote(n, notation), expert, setExpert, tuning: STANDARD_TUNING }),
    [notation, setNotation, expert, setExpert],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePreferences(): Preferences {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePreferences doit être utilisé dans <PreferencesProvider>');
  return v;
}
