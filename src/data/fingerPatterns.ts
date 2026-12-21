import { type StringNumber, type Voicing } from '@/theory';

/**
 * Arpèges (fingerpicking). Chaque case est un rôle :
 *  - `b1` : la corde grave jouée de l'accord (basse), `b2` : la corde grave suivante (basse alternée) — au pouce (p) ;
 *  - 3, 2, 1 : les cordes aiguës Sol, Si, Mi — à l'index (i), au majeur (m) et à l'annulaire (a).
 */
export type Role = 'b1' | 'b2' | 3 | 2 | 1;

export interface FingerPattern {
  id: string;
  name: string;
  level: 1 | 2 | 3;
  /** Nombre de temps par mesure et notes par temps. */
  beats: 3 | 4;
  perBeat: 1 | 2;
  steps: readonly Role[];
  summary: string;
  tip: string;
}

export const FINGER_PATTERNS: readonly FingerPattern[] = [
  {
    id: 'pima',
    name: 'p-i-m-a',
    level: 1,
    beats: 4,
    perBeat: 1,
    steps: ['b1', 3, 2, 1],
    summary: 'Une note par temps, de la basse vers l’aigu.',
    tip: 'Le pouce joue la basse, puis chaque doigt prend sa corde : index sur la 3, majeur sur la 2, annulaire sur la 1. Garde les doigts près des cordes.',
  },
  {
    id: 'waltz',
    name: 'Arpège en 3 temps',
    level: 1,
    beats: 3,
    perBeat: 2,
    steps: ['b1', 3, 2, 1, 2, 3],
    summary: 'Six croches : basse, puis on monte et on redescend.',
    tip: 'La basse tombe sur le temps 1. Les croches suivantes doivent être régulières et douces.',
  },
  {
    id: 'ballad',
    name: 'Ballade',
    level: 2,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 3, 2, 3, 1, 3, 2, 3],
    summary: 'Huit croches : l’index revient une note sur deux.',
    tip: 'L’index joue la corde 3 toutes les deux notes ; le majeur et l’annulaire se partagent le reste. Appuie un peu sur la note la plus aiguë pour faire chanter la mélodie.',
  },
  {
    id: 'travis',
    name: 'Basse alternée (Travis)',
    level: 3,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 3, 'b2', 2, 'b1', 3, 'b2', 1],
    summary: 'Le pouce alterne deux basses sur chaque temps, les doigts jouent entre.',
    tip: 'Travaille d’abord le pouce seul (grave, médium, grave, médium), puis ajoute les doigts. C’est le son du folk et du country.',
  },
];

export const ROLE_FINGER: Record<string, string> = { b1: 'p', b2: 'p', 3: 'i', 2: 'm', 1: 'a' };

/** Cordes jouées par le doigté, de la plus grave (6) à la plus aiguë (1). */
export function playedStrings(v: Voicing): StringNumber[] {
  const order: StringNumber[] = [6, 5, 4, 3, 2, 1];
  return order.filter((_, i) => v.frets[i] !== null && v.frets[i] !== undefined);
}

/**
 * Associe chaque case du motif à une corde réelle pour ce doigté. `null` si la corde n'est pas jouée
 * dans l'accord (la case reste alors silencieuse plutôt que de jouer une note fausse).
 */
export function resolvePattern(pattern: FingerPattern, v: Voicing): (StringNumber | null)[] {
  const played = playedStrings(v);
  return pattern.steps.map((role) => {
    if (role === 'b1') return played[0] ?? null;
    if (role === 'b2') return played[1] ?? null;
    return played.includes(role) ? role : null;
  });
}
