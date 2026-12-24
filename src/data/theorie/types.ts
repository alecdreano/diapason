import type { L10n } from '@/i18n';
import type { Level } from '@/data/levels';
import type { ChordTypeId, INTERVALS, Voicing } from '@/theory';

/**
 * Format des leçons du module Théorie : une leçon = quelques cartes, une idée par carte.
 * Les textes sont bilingues ; `{C}`, `{F#m7}`, `{Bb}` sont des notes ou accords écrits selon la notation choisie.
 */
export type Text = L10n<string>;
export type Iv = keyof typeof INTERVALS;
/** Fondamentale en notation anglaise (« C », « F# », « Bb »). */
export type Root = string;
/** Comment faire sonner des notes : plaquées, l'une après l'autre, les deux, ou en montant jusqu'à l'octave. */
export type SoundMode = 'chord' | 'melodic' | 'both' | 'scale';

export interface Sound {
  label: Text;
  root?: Root;
  iv: readonly Iv[];
  mode: SoundMode;
}

export interface ShapeRef {
  root: Root;
  type: ChordTypeId;
  /** `open` : la position la plus simple (défaut) ; `E` / `A` : la forme mobile correspondante. */
  form?: 'open' | 'E' | 'A';
  /** Doigté écrit à la main (renversements, voicings) : remplace la recherche. */
  voicing?: Voicing;
  name?: string;
}

export interface ProgressionStep {
  /** 0 = I … 6 = VII. */
  degree: number;
  /** Remplace la qualité diatonique (emprunts, V majeur en mineur…). */
  type?: ChordTypeId;
  /** Abaisse la fondamentale d'un demi-ton (♭VII…). */
  flat?: boolean;
}

export interface EarOption {
  id: string;
  label: Text;
  iv: readonly Iv[];
  /** Degré de la tonalité (exercices « quel degré ? ») : l'accord du I est joué avant. */
  degree?: number;
}

interface Base {
  title: Text;
  text?: Text;
}

export type Card = Base &
  (
    | {
        kind: 'guess';
        /** La première réponse est la bonne ; l'ordre d'écoute est tiré au sort. */
        sounds: readonly [Sound, Sound];
        right: Text;
      }
    | { kind: 'ladder'; root: Root; scale?: boolean; variants: readonly { label?: Text; iv: readonly Iv[] }[] }
    | { kind: 'listen'; sounds: readonly Sound[] }
    | { kind: 'shapes'; shapes: readonly ShapeRef[] }
    | { kind: 'neck'; root: Root; iv: readonly Iv[]; frets?: number; from?: number; show?: 'degree' | 'note' }
    | { kind: 'prog'; keys: readonly Root[]; mode?: 'major' | 'minor'; sevenths?: boolean; steps: readonly ProgressionStep[] }
    | { kind: 'tips'; tips: readonly Text[] }
    | { kind: 'ear'; mode: SoundMode | 'degree'; options: readonly EarOption[] }
    | { kind: 'find'; targets: readonly { root: Root; iv: Iv }[] }
    | { kind: 'build'; targets: readonly { root: Root; iv: readonly Iv[]; name: Text }[] }
    | { kind: 'practice'; steps: readonly Text[]; goal: Text; seconds?: number }
    | { kind: 'recap'; line: Text }
  );

export interface TheoryLesson {
  id: string;
  level: Level;
  title: Text;
  cards: readonly Card[];
}

export type TheoryCourseId = 'intervalles' | 'accords' | 'gammes' | 'degres';

export interface TheoryCourse {
  id: TheoryCourseId;
  title: Text;
  blurb: Text;
  lessons: readonly TheoryLesson[];
}

export const EXERCISE_KINDS: ReadonlySet<Card['kind']> = new Set(['ear', 'find', 'build', 'practice']);
export const hasExercise = (l: TheoryLesson): boolean => l.cards.some((c) => EXERCISE_KINDS.has(c.kind));
