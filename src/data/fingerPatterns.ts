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
  {
    id: 'pim',
    name: 'p-i-m',
    level: 1,
    beats: 3,
    perBeat: 1,
    steps: ['b1', 3, 2],
    summary: 'Trois notes, une par temps.',
    tip: 'Le plus petit arpège : installe chaque doigt sur sa corde avant de commencer.',
    en: {
      name: 'p-i-m',
      summary: 'Three notes, one per beat.',
      tip: 'The smallest arpeggio: rest each finger on its string before you start.',
    },
  },
  {
    id: 'thumb-index',
    name: 'Basse et doigt',
    level: 1,
    beats: 4,
    perBeat: 1,
    steps: ['b1', 3, 'b1', 2],
    summary: 'Le pouce et un doigt se répondent.',
    tip: 'La basse sur les temps 1 et 3, un doigt sur les temps 2 et 4.',
    en: {
      name: 'Bass and finger',
      summary: 'Thumb and finger take turns.',
      tip: 'Bass on beats 1 and 3, a finger on beats 2 and 4.',
    },
  },
  {
    id: 'pami',
    name: 'p-a-m-i',
    level: 1,
    beats: 4,
    perBeat: 1,
    steps: ['b1', 1, 2, 3],
    summary: 'La basse, puis on descend de l’aigu vers le grave.',
    tip: 'L’annulaire part en premier : joue-le aussi fort que les autres.',
    en: {
      name: 'p-a-m-i',
      summary: 'The bass, then down from the treble.',
      tip: 'The ring finger goes first: play it as loud as the others.',
    },
  },
  {
    id: 'pima-eighths',
    name: 'p-i-m-a en croches',
    level: 1,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 3, 2, 1, 'b1', 3, 2, 1],
    summary: 'Le motif p-i-m-a, deux fois par mesure.',
    tip: 'Régulier avant d’être rapide : aucune note ne doit sortir plus fort.',
    en: {
      name: 'p-i-m-a in eighths',
      summary: 'The p-i-m-a pattern, twice per bar.',
      tip: 'Even before fast: no note should stick out.',
    },
  },
  {
    id: 'bass-roll',
    name: 'Rouleau à deux basses',
    level: 2,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 3, 2, 1, 'b2', 3, 2, 1],
    summary: 'Le même rouleau, avec une basse différente à la moitié.',
    tip: 'Prépare le pouce sur la deuxième basse pendant que les doigts jouent.',
    en: {
      name: 'Two-bass roll',
      summary: 'The same roll, with a different bass halfway.',
      tip: 'Get your thumb ready on the second bass while the fingers play.',
    },
  },
  {
    id: 'descend',
    name: 'p-a-m-i en croches',
    level: 2,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 1, 2, 3, 'b1', 1, 2, 3],
    summary: 'Basse puis trois notes descendantes, deux fois.',
    tip: 'Garde la main immobile : seuls les doigts bougent.',
    en: {
      name: 'p-a-m-i in eighths',
      summary: 'Bass then three falling notes, twice.',
      tip: 'Keep your hand still: only the fingers move.',
    },
  },
  {
    id: 'crown',
    name: 'Aller-retour long',
    level: 2,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 3, 2, 1, 2, 1, 2, 3],
    summary: 'On monte, on insiste dans l’aigu, on redescend.',
    tip: 'Au milieu, majeur et annulaire alternent : détends-les.',
    en: {
      name: 'Long there-and-back',
      summary: 'Up, linger on the treble, come back down.',
      tip: 'In the middle, middle and ring fingers alternate: keep them relaxed.',
    },
  },
  {
    id: 'waltz-alt',
    name: 'Valse à deux basses',
    level: 2,
    beats: 3,
    perBeat: 2,
    steps: ['b1', 3, 2, 'b2', 3, 2],
    summary: 'En trois temps, la basse change au milieu.',
    tip: 'Compte « 1 & 2 & 3 & » : la seconde basse tombe sur le « & » du 2.',
    en: {
      name: 'Two-bass waltz',
      summary: 'In three, the bass changes halfway.',
      tip: 'Count “1 & 2 & 3 &”: the second bass lands on the “&” of 2.',
    },
  },
  {
    id: 'travis-treble',
    name: 'Travis vers l’aigu',
    level: 3,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 1, 'b2', 3, 'b1', 2, 'b2', 3],
    summary: 'Le pouce alterne, la mélodie commence tout en haut.',
    tip: 'Laisse le pouce tourner seul une mesure avant d’ajouter les doigts.',
    en: {
      name: 'Treble-first Travis',
      summary: 'The thumb alternates, the melody starts on top.',
      tip: 'Let the thumb run alone for a bar before adding the fingers.',
    },
  },
  {
    id: 'travis-inside',
    name: 'Travis intérieur',
    level: 3,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 2, 'b2', 3, 'b1', 1, 'b2', 3],
    summary: 'Le pouce alterne, les doigts tournent au milieu.',
    tip: 'Vise la régularité du pouce : c’est lui le métronome.',
    en: {
      name: 'Inside Travis',
      summary: 'The thumb alternates, the fingers circle in the middle.',
      tip: 'Aim for a steady thumb: it is your metronome.',
    },
  },
  {
    id: 'travis-syncopated',
    name: 'Travis syncopé',
    level: 3,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 1, 3, 'b2', 2, 1, 'b1', 3],
    summary: 'Le pouce tombe là où on ne l’attend pas.',
    tip: 'Compte les huit croches à voix haute : la basse arrive sur le « et ».',
    en: {
      name: 'Syncopated Travis',
      summary: 'The thumb lands where you do not expect it.',
      tip: 'Count the eight notes out loud: the bass arrives on the “&”.',
    },
  },
  {
    id: 'cross-332',
    name: 'Croisé 3-3-2',
    level: 3,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 3, 1, 'b2', 2, 1, 3, 2],
    summary: 'Des groupes de trois, trois et deux notes.',
    tip: 'Accentue la première note de chaque groupe pour entendre le 3-3-2.',
    en: {
      name: 'Cross 3-3-2',
      summary: 'Groups of three, three and two notes.',
      tip: 'Accent the first note of each group to hear the 3-3-2.',
    },
  },
  {
    id: 'travis-double',
    name: 'Travis aux doigts croisés',
    level: 3,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 2, 'b2', 1, 'b1', 3, 'b2', 2],
    summary: 'Les doigts changent de corde à chaque fois.',
    tip: 'Repère le trajet des doigts lentement : aucun ne se répète à la suite.',
    en: {
      name: 'Criss-cross Travis',
      summary: 'The fingers change string every time.',
      tip: 'Learn the finger path slowly: none repeats in a row.',
    },
  },
  {
    id: 'rolling-threes',
    name: 'Rouleau en trois',
    level: 3,
    beats: 4,
    perBeat: 2,
    steps: ['b1', 2, 1, 'b1', 2, 1, 'b2', 3],
    summary: 'Un motif de trois notes qui glisse sur la mesure.',
    tip: 'Le pouce reprend la basse à contretemps : garde le pied sur les temps.',
    en: {
      name: 'Rolling threes',
      summary: 'A three-note cell drifting across the bar.',
      tip: 'The thumb restarts the bass off the beat: keep tapping your foot.',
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
