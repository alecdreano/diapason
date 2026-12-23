import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SHORTCUTS,
  MAX_SHORTCUTS,
  SHORTCUTS,
  removeShortcut,
  sanitizeShortcuts,
  setShortcut,
  shortcutById,
} from '@/app/shortcutsLogic';

describe('raccourcis de l’accueil', () => {
  it('les identifiants sont uniques et les raccourcis par défaut existent', () => {
    expect(new Set(SHORTCUTS.map((s) => s.id)).size).toBe(SHORTCUTS.length);
    expect(DEFAULT_SHORTCUTS).toEqual(['tuner', 'metronome', 'recognize-intervals', 'alex']);
    expect(DEFAULT_SHORTCUTS.length).toBeLessThanOrEqual(MAX_SHORTCUTS);
    for (const id of DEFAULT_SHORTCUTS) expect(shortcutById(id)).toBeDefined();
  });

  it('Alex’s mode a sa propre fenêtre ; les jeux ouvrent leur sous-jeu', () => {
    expect(shortcutById('alex')).toMatchObject({ entry: 'alex' });
    expect(shortcutById('recognize-intervals')).toMatchObject({ entry: 'recognize', sub: 'intervals' });
    expect(shortcutById('tempo-tap')).toMatchObject({ entry: 'tempo', sub: 'tap' });
  });

  it('rien de sauvegardé → valeurs par défaut ; une liste vide est respectée', () => {
    expect(sanitizeShortcuts(null)).toEqual([...DEFAULT_SHORTCUTS]);
    expect(sanitizeShortcuts('n’importe quoi')).toEqual([...DEFAULT_SHORTCUTS]);
    expect(sanitizeShortcuts([])).toEqual([]);
  });

  it('écarte les inconnus et les doublons, garde au plus 4', () => {
    expect(sanitizeShortcuts(['tuner', 'x', 'tuner', 7, 'metronome'])).toEqual(['tuner', 'metronome']);
    expect(sanitizeShortcuts(['tuner', 'metronome', 'chords', 'scales', 'fretboard', 'pitch'])).toHaveLength(MAX_SHORTCUTS);
  });

  it('remplace, ajoute (jusqu’à 4) et retire', () => {
    let l = ['tuner', 'metronome'];
    l = setShortcut(l, 1, 'chords');
    expect(l).toEqual(['tuner', 'chords']);
    l = setShortcut(l, 2, 'alex');
    expect(l).toEqual(['tuner', 'chords', 'alex']);
    l = setShortcut(l, 3, 'pitch');
    l = setShortcut(l, 4, 'melody'); // plein : rien n'est ajouté
    expect(l).toEqual(['tuner', 'chords', 'alex', 'pitch']);
    expect(setShortcut(l, 0, 'alex')).toEqual(l); // pas de doublon
    expect(setShortcut(l, 0, 'inconnu')).toEqual(l);
    expect(removeShortcut(l, 1)).toEqual(['tuner', 'alex', 'pitch']);
    expect(removeShortcut(['tuner'], 0)).toEqual([]);
  });
});
