import { useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import { usePreferences } from '@/app/preferences';
import type { Level } from '@/data/levels';
import type { Backing } from './usePracticePlayer';

interface Saved {
  /** `auto` : le niveau de l'utilisateur (Réglages de l'app) décide. */
  level: 'auto' | Level;
  backing: Backing;
}

/** Réglages mémorisés d'un exercice (clic par défaut). */
export function usePracticeSettings(id: string) {
  const { level: userLevel } = usePreferences();
  const key = `game.${id}.settings`;
  const [saved, setSaved] = useState<Saved>(() => {
    const v = loadJson<Partial<Saved> | null>(key, null);
    return {
      level: v?.level === 1 || v?.level === 2 || v?.level === 3 ? v.level : 'auto',
      backing: v?.backing === 'drums' ? 'drums' : 'click',
    };
  });
  const update = (patch: Partial<Saved>) => {
    const next = { ...saved, ...patch };
    setSaved(next);
    saveJson(key, next);
  };
  const level: Level = saved.level === 'auto' ? userLevel : saved.level;
  return { ...saved, level, choice: saved.level, userLevel, update };
}
