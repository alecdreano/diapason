import { type Level } from '@/data/levels';
import { loadJson } from '@/app/storage';
import { sanitizeLevel } from './melodyLogic';
import { type Family, RECOGNIZE_BEST_KEY, focusSettings, poolOf, presetsFor, settingsKeyFor } from '@/modules/home/games/recognizeLogic';

export type CourseId = 'intervalles' | 'accords' | 'gammes' | 'progressions' | 'melodie' | 'hauteur' | 'tempo';

export interface EarCourse {
  id: CourseId;
  /** Famille du jeu « Reconnaître » quand la page en est une. */
  family?: Family;
}

export const EAR_COURSES: readonly EarCourse[] = [
  { id: 'intervalles', family: 'intervals' },
  { id: 'accords', family: 'chords' },
  { id: 'gammes', family: 'scales' },
  { id: 'progressions', family: 'progressions' },
  { id: 'melodie' },
  { id: 'hauteur' },
  { id: 'tempo' },
];

export const courseById = (id: string | undefined): EarCourse | undefined => EAR_COURSES.find((c) => c.id === id);

const asBests = (raw: unknown): Record<string, number> => (raw && typeof raw === 'object' ? (raw as Record<string, number>) : {});

/** Titre et phrase d'accroche d'un parcours : clés de dictionnaire `ear.course.<id>.title` / `.blurb`. */
export const courseKeys = (c: EarCourse): { title: string; blurb: string } => ({
  title: `ear.course.${c.id}.title`,
  blurb: `ear.course.${c.id}.blurb`,
});

const MELODY_LEVEL_ID = { 1: 'beginner', 2: 'intermediate', 3: 'advanced' } as const;

/** Niveau actuel d'une carte (préréglage reconnu : `beginner`, `intermediate`, `all`, `custom`…), ou null s'il n'y en a pas. Le texte vient de `ear.hub.level.<id>`. */
export function levelOf(c: EarCourse, userLevel: Level): string | null {
  if (c.family) {
    const s = focusSettings(loadJson<unknown>(settingsKeyFor(c.family), null), c.family, userLevel);
    const ids = poolOf(s);
    const hit = presetsFor(c.family, userLevel).find((p) => p.ids.length === ids.length && p.ids.every((i) => ids.includes(i)));
    return hit?.id ?? 'custom';
  }
  if (c.id === 'melodie') return MELODY_LEVEL_ID[sanitizeLevel(loadJson('ear.melody.level', 1))];
  return null;
}

/** Meilleure série sauvegardée (0 si aucune). */
export function bestOf(c: EarCourse): number {
  if (c.family) return asBests(loadJson(RECOGNIZE_BEST_KEY, {}))[c.family] ?? 0;
  if (c.id === 'melodie') {
    const lv = sanitizeLevel(loadJson('ear.melody.level', 1));
    return asBests(loadJson('ear.melody.best', {}))[lv] ?? 0;
  }
  return 0;
}
