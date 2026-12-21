// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { CHORD_LEVEL, DEFAULT_LEVEL, SCALE_LEVEL, forLevel, parseLevel } from '@/data/levels';
import { CHORD_TYPE_ORDER, SCALES } from '@/theory';
import { STRUM_PATTERNS } from '@/data/strumPatterns';
import { FINGER_PATTERNS } from '@/data/fingerPatterns';

// jsdom + Node récent : le localStorage natif est inutilisable sans fichier ; on le remplace par une version en mémoire.
const memory = new Map<string, string>();
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, String(v)),
    removeItem: (k: string) => void memory.delete(k),
    clear: () => memory.clear(),
  },
});

beforeEach(() => window.localStorage.clear());

describe('niveaux (débutant, intermédiaire, avancé)', () => {
  it('un niveau invalide retombe sur le niveau de départ', () => {
    expect(parseLevel(undefined)).toBe(DEFAULT_LEVEL);
    expect(parseLevel('3')).toBe(DEFAULT_LEVEL);
    expect(parseLevel(0)).toBe(DEFAULT_LEVEL);
    expect(parseLevel(3)).toBe(3);
  });
  it('chaque gamme et chaque type d’accord a un niveau', () => {
    for (const id of Object.keys(SCALES)) expect(SCALE_LEVEL[id as keyof typeof SCALE_LEVEL], id).toBeGreaterThanOrEqual(1);
    for (const t of CHORD_TYPE_ORDER) expect(CHORD_LEVEL[t], t).toBeGreaterThanOrEqual(1);
  });
  it('chaque niveau propose au moins quelques gammes, accords, rythmiques et arpèges', () => {
    for (const lvl of [1, 2, 3] as const) {
      expect(forLevel(Object.keys(SCALES), (id) => SCALE_LEVEL[id as keyof typeof SCALE_LEVEL], lvl).length).toBeGreaterThanOrEqual(3);
      expect(forLevel(CHORD_TYPE_ORDER, (t) => CHORD_LEVEL[t], lvl).length).toBeGreaterThanOrEqual(4);
      expect(STRUM_PATTERNS.filter((p) => p.level <= lvl).length).toBeGreaterThanOrEqual(2);
      expect(FINGER_PATTERNS.filter((p) => p.level <= lvl).length).toBeGreaterThanOrEqual(1);
    }
  });
  it('plus le niveau monte, plus il y a de contenu', () => {
    const count = (lvl: 1 | 2 | 3) => forLevel(CHORD_TYPE_ORDER, (t) => CHORD_LEVEL[t], lvl).length;
    expect(count(1)).toBeLessThan(count(2));
    expect(count(2)).toBeLessThan(count(3));
  });
  it("l'ancien réglage « mode expert » est repris : activé → avancé, sinon intermédiaire", async () => {
    const { PreferencesProvider, usePreferences } = await import('@/app/preferences');
    const { renderHook } = await import('@testing-library/react');
    window.localStorage.setItem('diapason.expert', 'true');
    expect(renderHook(() => usePreferences(), { wrapper: PreferencesProvider }).result.current.level).toBe(3);
    window.localStorage.setItem('diapason.expert', 'false');
    expect(renderHook(() => usePreferences(), { wrapper: PreferencesProvider }).result.current.level).toBe(2);
    window.localStorage.setItem('diapason.level', '1');
    expect(renderHook(() => usePreferences(), { wrapper: PreferencesProvider }).result.current.level).toBe(1);
  });
});

describe('niveaux : Technique et Oreille', () => {
  it('Technique : un débutant ne voit que les techniques et exercices accessibles', async () => {
    const { techniquesFor, exercisesAt, EXERCISES } = await import('@/data/exercises');
    const beginner = techniquesFor(1).map((t) => t.id);
    expect(beginner).toEqual(expect.arrayContaining(['picking', 'fingerstyle', 'muting']));
    expect(beginner).not.toContain('sweep');
    expect(beginner).not.toContain('tapping');
    expect(techniquesFor(1).length).toBeLessThan(techniquesFor(2).length);
    expect(techniquesFor(2).length).toBeLessThan(techniquesFor(3).length);
    for (const t of techniquesFor(1)) for (const e of exercisesAt(t.id, 1)) expect(e.level).toBe(1);
    const visible = (lv: 1 | 2 | 3) => techniquesFor(lv).flatMap((t) => exercisesAt(t.id, lv)).length;
    expect(visible(1)).toBeLessThan(visible(2));
    expect(visible(2)).toBeLessThan(visible(3));
    expect(visible(3)).toBe(EXERCISES.length);
  });
  it('Oreille : les parcours s’ouvrent avec le niveau', async () => {
    const { coursesFor } = await import('@/modules/ear/earHub');
    const ids = (lv: 1 | 2 | 3) => coursesFor(lv).map((c) => c.id);
    expect(ids(1)).toEqual(['intervalles', 'accords', 'hauteur']);
    expect(ids(2)).toEqual(expect.arrayContaining(['gammes', 'tempo', 'melodie']));
    expect(ids(2)).not.toContain('progressions');
    expect(ids(3)).toHaveLength(7);
  });
});
