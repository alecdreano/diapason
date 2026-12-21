import type { L10n } from '@/i18n/locale';

/** Données du cours « S'entraîner efficacement » : plans de séance, progression de tempo, semaine d'étude. Pur et testé. */

export type SessionBlockId = 'warmup' | 'technique' | 'repertoire' | 'fun';

export interface SessionBlock {
  id: SessionBlockId;
  label: L10n;
  minutes: number;
  what: L10n;
}

export interface SessionPlan {
  total: 15 | 30 | 60;
  blocks: readonly SessionBlock[];
}

export const SESSION_PLANS: readonly SessionPlan[] = [
  {
    total: 15,
    blocks: [
      {
        id: 'warmup',
        label: { fr: 'Échauffement', en: 'Warm-up' },
        minutes: 2,
        what: { fr: 'Cordes à vide, gammes lentes ou doigts un par frette.', en: 'Open strings, slow scales, or one finger per fret.' },
      },
      {
        id: 'technique',
        label: { fr: 'Technique', en: 'Technique' },
        minutes: 5,
        what: {
          fr: 'Un seul exercice : par exemple un changement d’accord difficile.',
          en: 'One exercise only: for example, a tricky chord change.',
        },
      },
      {
        id: 'repertoire',
        label: { fr: 'Répertoire', en: 'Repertoire' },
        minutes: 5,
        what: { fr: 'Le passage du morceau en cours, lentement.', en: 'The section of your current song, slowly.' },
      },
      {
        id: 'fun',
        label: { fr: 'Plaisir', en: 'Fun' },
        minutes: 3,
        what: { fr: 'Ce que tu veux, sans te corriger.', en: 'Whatever you like, no correcting yourself.' },
      },
    ],
  },
  {
    total: 30,
    blocks: [
      {
        id: 'warmup',
        label: { fr: 'Échauffement', en: 'Warm-up' },
        minutes: 5,
        what: { fr: 'Doigts un par frette, gamme lente, accords faciles.', en: 'One finger per fret, a slow scale, easy chords.' },
      },
      {
        id: 'technique',
        label: { fr: 'Technique', en: 'Technique' },
        minutes: 10,
        what: {
          fr: 'Changements d’accords au métronome, ou un exercice de main droite.',
          en: 'Chord changes with the metronome, or a right-hand exercise.',
        },
      },
      {
        id: 'repertoire',
        label: { fr: 'Répertoire', en: 'Repertoire' },
        minutes: 10,
        what: {
          fr: 'Le morceau en cours : passages difficiles, puis une version complète.',
          en: 'Your current song: the hard spots first, then one full run-through.',
        },
      },
      {
        id: 'fun',
        label: { fr: 'Plaisir', en: 'Fun' },
        minutes: 5,
        what: { fr: 'Un morceau que tu connais déjà, ou de l’improvisation libre.', en: 'A song you already know, or free improvisation.' },
      },
    ],
  },
  {
    total: 60,
    blocks: [
      {
        id: 'warmup',
        label: { fr: 'Échauffement', en: 'Warm-up' },
        minutes: 8,
        what: {
          fr: 'Doigts un par frette, gammes, accords ouverts en douceur.',
          en: 'One finger per fret, scales, open chords played gently.',
        },
      },
      {
        id: 'technique',
        label: { fr: 'Technique', en: 'Technique' },
        minutes: 20,
        what: {
          fr: 'Deux exercices courts : changements d’accords et rythmique ou arpège.',
          en: 'Two short exercises: chord changes plus strumming or an arpeggio.',
        },
      },
      {
        id: 'repertoire',
        label: { fr: 'Répertoire', en: 'Repertoire' },
        minutes: 22,
        what: {
          fr: 'Un morceau neuf découpé en passages, plus la révision d’un ancien.',
          en: 'A new song split into sections, plus a review of an older one.',
        },
      },
      {
        id: 'fun',
        label: { fr: 'Plaisir', en: 'Fun' },
        minutes: 10,
        what: {
          fr: 'Jouer pour le plaisir, chanter, rejouer tes morceaux préférés.',
          en: 'Play for pleasure, sing, replay your favourite songs.',
        },
      },
    ],
  },
];

export const planMinutes = (p: SessionPlan): number => p.blocks.reduce((s, b) => s + b.minutes, 0);

/** Minutes jouées sur une semaine : `perDay` minutes pendant `days` jours. */
export const weeklyMinutes = (perDay: number, days: number): number => perDay * days;

/**
 * Paliers de tempo : on part de `start`, on ajoute `step` BPM à chaque palier réussi, jusqu'à `target` (inclus).
 * Le dernier palier est plafonné à `target`.
 */
export function tempoLadder(start: number, target: number, step = 5): number[] {
  if (step <= 0 || start <= 0 || target < start) return [];
  const out: number[] = [];
  for (let bpm = start; bpm < target; bpm += step) out.push(bpm);
  out.push(target);
  return out;
}

/** Nombre total de passages sans erreur à réussir pour monter de `start` à `target` (règle : `clean` de suite par palier). */
export function cleanRunsNeeded(start: number, target: number, step = 5, clean = 3): number {
  return tempoLadder(start, target, step).length * clean;
}

/** Règle du métronome : après `streak` réussites de suite on monte d'un cran, après une erreur on repart de zéro sur le même tempo. */
export function nextTempo(bpm: number, streak: number, step = 5, clean = 3): { bpm: number; streak: number } {
  return streak >= clean ? { bpm: bpm + step, streak: 0 } : { bpm, streak };
}

/** Tempo de départ conseillé : environ la moitié du tempo visé, arrondi au multiple de 5 inférieur. */
export const startTempo = (target: number): number => Math.max(40, Math.floor(target / 2 / 5) * 5);

/** Temps moyen disponible pour un changement d'accord, en secondes, pour un objectif en changements par minute. */
export const secondsPerChange = (perMinute: number): number => 60 / perMinute;

export type WeekDayPlan = { day: L10n; items: readonly string[] };

/** Une semaine type de répétition espacée : le morceau neuf revient souvent au début, puis s'espace ; un jour de repos. */
export const WEEK_PLAN: readonly WeekDayPlan[] = [
  { day: { fr: 'Lundi', en: 'Monday' }, items: ['new'] },
  { day: { fr: 'Mardi', en: 'Tuesday' }, items: ['new', 'old1'] },
  { day: { fr: 'Mercredi', en: 'Wednesday' }, items: ['old1', 'old2'] },
  { day: { fr: 'Jeudi', en: 'Thursday' }, items: ['new', 'old2'] },
  { day: { fr: 'Vendredi', en: 'Friday' }, items: ['old1'] },
  { day: { fr: 'Samedi', en: 'Saturday' }, items: ['new', 'old1', 'old2', 'fun'] },
  { day: { fr: 'Dimanche', en: 'Sunday' }, items: [] },
];

export const WEEK_ITEM_LABEL: Record<string, L10n> = {
  new: { fr: 'Morceau nouveau', en: 'New song' },
  old1: { fr: 'Morceau appris la semaine dernière', en: 'Song learned last week' },
  old2: { fr: 'Morceau plus ancien', en: 'Older song' },
  fun: { fr: 'Plaisir libre', en: 'Free play' },
};

/** Indices (0 = lundi) des jours où figure un élément. */
export const daysWith = (item: string): number[] => WEEK_PLAN.flatMap((d, i) => (d.items.includes(item) ? [i] : []));
