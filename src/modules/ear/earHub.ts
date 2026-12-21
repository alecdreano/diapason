import { loadJson } from '@/app/storage';
import { LEVEL_LABEL, sanitizeLevel } from './melodyLogic';
import { type Family, RECOGNIZE_BEST_KEY, focusSettings, poolOf, presetsFor, settingsKeyFor } from '@/modules/home/games/recognizeLogic';

export type CourseId = 'intervalles' | 'accords' | 'gammes' | 'progressions' | 'melodie' | 'hauteur' | 'tempo';

export interface EarCourse {
  id: CourseId;
  title: string;
  blurb: string;
  /** Famille du jeu « Reconnaître » quand la page en est une. */
  family?: Family;
}

export const EAR_COURSES: readonly EarCourse[] = [
  { id: 'intervalles', title: 'Intervalles', blurb: 'La distance entre deux notes, et comment la reconnaître.', family: 'intervals' },
  { id: 'accords', title: 'Accords', blurb: 'Majeur, mineur, septième : la couleur d’un accord.', family: 'chords' },
  { id: 'gammes', title: 'Gammes', blurb: 'Majeure, mineure, pentatonique : l’ambiance d’une gamme.', family: 'scales' },
  { id: 'progressions', title: 'Progressions', blurb: 'Retrouve l’enchaînement des accords d’un morceau.', family: 'progressions' },
  { id: 'melodie', title: 'Mélodie', blurb: 'Note les degrés d’une petite mélodie après son repère.' },
  { id: 'hauteur', title: 'Hauteur', blurb: 'Écoute une note, puis ajuste jusqu’à la retrouver.' },
  { id: 'tempo', title: 'Tempo', blurb: 'Devine le tempo qu’on entend, ou tape celui qu’on te donne.' },
];

export const courseById = (id: string | undefined): EarCourse | undefined => EAR_COURSES.find((c) => c.id === id);

const asBests = (raw: unknown): Record<string, number> => (raw && typeof raw === 'object' ? (raw as Record<string, number>) : {});

/** Niveau actuel d'une carte (préréglage reconnu), ou null s'il n'y en a pas. */
export function levelOf(c: EarCourse, expert: boolean): string | null {
  if (c.family) {
    const s = focusSettings(loadJson<unknown>(settingsKeyFor(c.family), null), c.family, expert);
    const ids = poolOf(s);
    const hit = presetsFor(c.family, expert).find((p) => p.ids.length === ids.length && p.ids.every((i) => ids.includes(i)));
    return hit?.label ?? 'Perso';
  }
  if (c.id === 'melodie') return LEVEL_LABEL[sanitizeLevel(loadJson('ear.melody.level', 1))];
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
