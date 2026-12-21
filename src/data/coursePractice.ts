/** Données du cours « S'entraîner efficacement » : plans de séance, progression de tempo, semaine d'étude. Pur et testé. */

export type SessionBlockId = 'warmup' | 'technique' | 'repertoire' | 'fun';

export interface SessionBlock {
  id: SessionBlockId;
  label: string;
  minutes: number;
  what: string;
}

export interface SessionPlan {
  total: 15 | 30 | 60;
  blocks: readonly SessionBlock[];
}

export const SESSION_PLANS: readonly SessionPlan[] = [
  {
    total: 15,
    blocks: [
      { id: 'warmup', label: 'Échauffement', minutes: 2, what: 'Cordes à vide, gammes lentes ou doigts un par frette.' },
      { id: 'technique', label: 'Technique', minutes: 5, what: 'Un seul exercice : par exemple un changement d’accord difficile.' },
      { id: 'repertoire', label: 'Répertoire', minutes: 5, what: 'Le passage du morceau en cours, lentement.' },
      { id: 'fun', label: 'Plaisir', minutes: 3, what: 'Ce que tu veux, sans te corriger.' },
    ],
  },
  {
    total: 30,
    blocks: [
      { id: 'warmup', label: 'Échauffement', minutes: 5, what: 'Doigts un par frette, gamme lente, accords faciles.' },
      { id: 'technique', label: 'Technique', minutes: 10, what: 'Changements d’accords au métronome, ou un exercice de main droite.' },
      { id: 'repertoire', label: 'Répertoire', minutes: 10, what: 'Le morceau en cours : passages difficiles, puis une version complète.' },
      { id: 'fun', label: 'Plaisir', minutes: 5, what: 'Un morceau que tu connais déjà, ou de l’improvisation libre.' },
    ],
  },
  {
    total: 60,
    blocks: [
      { id: 'warmup', label: 'Échauffement', minutes: 8, what: 'Doigts un par frette, gammes, accords ouverts en douceur.' },
      { id: 'technique', label: 'Technique', minutes: 20, what: 'Deux exercices courts : changements d’accords et rythmique ou arpège.' },
      { id: 'repertoire', label: 'Répertoire', minutes: 22, what: 'Un morceau neuf découpé en passages, plus la révision d’un ancien.' },
      { id: 'fun', label: 'Plaisir', minutes: 10, what: 'Jouer pour le plaisir, chanter, rejouer tes morceaux préférés.' },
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

export type WeekDayPlan = { day: string; items: readonly string[] };

/** Une semaine type de répétition espacée : le morceau neuf revient souvent au début, puis s'espace ; un jour de repos. */
export const WEEK_PLAN: readonly WeekDayPlan[] = [
  { day: 'Lundi', items: ['new'] },
  { day: 'Mardi', items: ['new', 'old1'] },
  { day: 'Mercredi', items: ['old1', 'old2'] },
  { day: 'Jeudi', items: ['new', 'old2'] },
  { day: 'Vendredi', items: ['old1'] },
  { day: 'Samedi', items: ['new', 'old1', 'old2', 'fun'] },
  { day: 'Dimanche', items: [] },
];

export const WEEK_ITEM_LABEL: Record<string, string> = {
  new: 'Morceau nouveau',
  old1: 'Morceau appris la semaine dernière',
  old2: 'Morceau plus ancien',
  fun: 'Plaisir libre',
};

/** Indices (0 = lundi) des jours où figure un élément. */
export const daysWith = (item: string): number[] => WEEK_PLAN.flatMap((d, i) => (d.items.includes(item) ? [i] : []));
