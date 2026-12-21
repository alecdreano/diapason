import { type StringNumber, type Voicing } from '@/theory';
import type { Locale } from '@/i18n/locale';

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
  /** Version anglaise des textes (voir `fingerPatternText`). */
  en: { name: string; summary: string; tip: string };
}

/** Nom, résumé et conseil d'un motif dans la langue demandée. */
export const fingerPatternText = (locale: Locale, p: FingerPattern): { name: string; summary: string; tip: string } =>
  locale === 'en' ? p.en : p;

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
    en: {
      name: 'p-i-m-a',
      summary: 'One note per beat, from the bass up to the treble.',
      tip: 'The thumb plays the bass, then each finger takes its own string: index on string 3, middle on string 2, ring on string 1. Keep your fingers close to the strings.',
    },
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
    en: {
      name: 'Three-beat arpeggio',
      summary: 'Six eighth notes: bass first, then up and back down.',
      tip: 'The bass lands on beat 1. The eighth notes that follow should be even and soft.',
    },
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
    en: {
      name: 'Ballad',
      summary: 'Eight eighth notes: the index comes back every other note.',
      tip: 'The index plays string 3 every second note; the middle and ring fingers share the rest. Lean a little on the highest note to make the melody sing.',
    },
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
    en: {
      name: 'Alternating bass (Travis)',
      summary: 'The thumb alternates two bass notes on each beat, the fingers play in between.',
      tip: 'Practise the thumb alone first (low, middle, low, middle), then add the fingers. This is the sound of folk and country.',
    },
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
