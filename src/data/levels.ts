import type { ChordTypeId, ScaleId } from '@/theory';

/** Niveau (de l'utilisateur ou d'un contenu) : 1 débutant, 2 intermédiaire, 3 avancé. */
export type Level = 1 | 2 | 3;

export const LEVEL_NAME: Record<Level, string> = { 1: 'Débutant', 2: 'Intermédiaire', 3: 'Avancé' };

/** Niveau de départ : ce que l'appli montrait avant l'arrivée des niveaux (hors accords sus/add9, ajoutés ici). */
export const DEFAULT_LEVEL: Level = 2;

/** Valeur lue du stockage (donc non fiable) → niveau valide. */
export function parseLevel(raw: unknown): Level {
  return raw === 1 || raw === 2 || raw === 3 ? raw : DEFAULT_LEVEL;
}

/**
 * Contenu proposé à chaque niveau : un contenu est visible dès que le niveau de l'utilisateur est au moins le sien.
 *  - Débutant : l'essentiel pour jouer des chansons simples.
 *  - Intermédiaire : les accords et gammes du quotidien d'un guitariste folk/blues.
 *  - Avancé : tout (modes, accords colorés, rythmiques complexes, jazz…).
 */
export const SCALE_LEVEL: Record<ScaleId, Level> = {
  pentatonicMinor: 1,
  pentatonicMajor: 1,
  major: 1,
  naturalMinor: 1,
  blues: 2,
  dorian: 3,
  phrygian: 3,
  lydian: 3,
  mixolydian: 3,
  locrian: 3,
  harmonicMinor: 3,
};

export const CHORD_LEVEL: Record<ChordTypeId, Level> = {
  major: 1,
  minor: 1,
  dominant7: 1,
  power: 1,
  major7: 2,
  minor7: 2,
  sus2: 2,
  sus4: 2,
  add9: 2,
  diminished: 3,
  halfDiminished: 3,
  major6: 3,
  minor6: 3,
  dominant9: 3,
  sus7: 3,
};

/** Garde les éléments accessibles au niveau donné. */
export const forLevel = <T>(items: readonly T[], levelOf: (item: T) => Level, level: Level): T[] =>
  items.filter((i) => levelOf(i) <= level);
