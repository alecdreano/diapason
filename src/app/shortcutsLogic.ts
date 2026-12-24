/**
 * Raccourcis de l'accueil : jusqu'à 4 entrées qui ouvrent directement une fenêtre (un outil, un jeu, un sous-jeu).
 * Logique pure : le catalogue, la valeur par défaut, la validation de ce qui est sauvegardé et les modifications de la liste.
 */
export type ShortcutGroup = 'tools' | 'ear' | 'play';

export interface ShortcutDef {
  readonly id: string;
  /** Identifiant de l'entrée de l'accueil (fenêtre) qu'il ouvre. */
  readonly entry: string;
  /** Sous-choix transmis à la fenêtre (famille d'un jeu, mode d'un exercice, Alex's mode…). */
  readonly sub?: string;
  readonly group: ShortcutGroup;
}

export const SHORTCUTS: readonly ShortcutDef[] = [
  { id: 'tuner', entry: 'tuner', group: 'tools' },
  { id: 'metronome', entry: 'metronome', group: 'tools' },
  { id: 'chords', entry: 'chords', group: 'tools' },
  { id: 'scales', entry: 'scales', group: 'tools' },
  { id: 'fretboard', entry: 'fretboard', group: 'tools' },
  { id: 'strings', entry: 'strings', group: 'tools' },
  { id: 'recognize-intervals', entry: 'recognize', sub: 'intervals', group: 'ear' },
  { id: 'recognize-scales', entry: 'recognize', sub: 'scales', group: 'ear' },
  { id: 'recognize-chords', entry: 'recognize', sub: 'chords', group: 'ear' },
  { id: 'recognize-degrees', entry: 'recognize', sub: 'progressions', group: 'ear' },
  { id: 'pitch', entry: 'pitch', group: 'ear' },
  { id: 'tempo-guess', entry: 'tempo', sub: 'guess', group: 'ear' },
  { id: 'tempo-tap', entry: 'tempo', sub: 'tap', group: 'ear' },
  { id: 'tempo-repro', entry: 'tempo', sub: 'repro', group: 'ear' },
  { id: 'melody', entry: 'melody', group: 'ear' },
  { id: 'chord-practice', entry: 'chord-practice', group: 'play' },
  { id: 'fret-quiz', entry: 'fret-quiz', group: 'play' },
  { id: 'rhythm', entry: 'rhythm', group: 'play' },
  { id: 'arpeggio', entry: 'arpeggio', group: 'play' },
  { id: 'improvise', entry: 'improvise', group: 'play' },
  { id: 'alex', entry: 'alex', group: 'play' },
];

export const MAX_SHORTCUTS = 4;
export const DEFAULT_SHORTCUTS: readonly string[] = ['tuner', 'metronome', 'recognize-intervals', 'alex'];
export const SHORTCUTS_KEY = 'shortcuts';

export const shortcutById = (id: string): ShortcutDef | undefined => SHORTCUTS.find((s) => s.id === id);

/** Valide ce qui est sauvegardé : rien de sauvegardé (ou illisible) → raccourcis par défaut ; une liste, même vide, est respectée. */
export function sanitizeShortcuts(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [...DEFAULT_SHORTCUTS];
  const out: string[] = [];
  for (const id of raw) if (typeof id === 'string' && shortcutById(id) && !out.includes(id)) out.push(id);
  return out.slice(0, MAX_SHORTCUTS);
}

/** Remplace le raccourci à l'emplacement `index` (un emplacement vide, à la suite de la liste, ajoute). Un raccourci déjà présent n'est pas dupliqué. */
export function setShortcut(list: readonly string[], index: number, id: string): string[] {
  if (!shortcutById(id) || (list.includes(id) && list[index] !== id)) return [...list];
  const next = [...list];
  if (index >= next.length) {
    if (next.length < MAX_SHORTCUTS) next.push(id);
  } else next[index] = id;
  return next;
}

export function removeShortcut(list: readonly string[], index: number): string[] {
  return list.filter((_, i) => i !== index);
}
