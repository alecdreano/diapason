/**
 * Rythmiques de main droite. Une case = une subdivision du temps : croche (« 1 & 2 & ») ou triolet (« 1 ti ple 2 ti ple »).
 * `D` = coup vers le bas (Down), `U` = vers le haut (Up), `null` = la main continue de bouger mais ne touche pas les cordes.
 */
import type { Locale } from '@/i18n/locale';

export type Stroke = 'D' | 'U' | null;

export interface StrumPattern {
  id: string;
  name: string;
  level: 1 | 2 | 3;
  beats: 3 | 4;
  /** Cases par temps : 2 = croches, 3 = triolets. */
  perBeat: 2 | 3;
  slots: readonly Stroke[];
  summary: string;
  tip: string;
  /** Version anglaise des textes (le français reste dans `name` / `summary` / `tip`, lus par SongPage et les tests). */
  en: { name: string; summary: string; tip: string };
}

/** Nom, résumé et astuce d'une rythmique dans la langue demandée. */
export const strumText = (p: StrumPattern, locale: Locale): { name: string; summary: string; tip: string } =>
  locale === 'en' ? p.en : { name: p.name, summary: p.summary, tip: p.tip };

const TRIPLET_LABELS: Record<Locale, readonly string[]> = { fr: ['', 'ti', 'ple'], en: ['', 'trip', 'let'] };
export const slotLabels = (beats: number, perBeat: 2 | 3 = 2, locale: Locale = 'fr'): string[] =>
  Array.from({ length: beats * perBeat }, (_, i) => {
    const sub = i % perBeat;
    if (sub === 0) return String(i / perBeat + 1);
    return perBeat === 2 ? '&' : TRIPLET_LABELS[locale][sub]!;
  });

export const STRUM_PATTERNS: readonly StrumPattern[] = [
  {
    id: 'quarters',
    name: 'Noires',
    level: 1,
    beats: 4,
    perBeat: 2,
    slots: ['D', null, 'D', null, 'D', null, 'D', null],
    summary: 'Un coup vers le bas sur chaque temps.',
    tip: 'Le point de départ : travaille la régularité avant tout. Ta main doit osciller sans à-coup.',
    en: {
      name: 'Quarter notes',
      summary: 'One downstroke on every beat.',
      tip: 'The starting point: work on steadiness above all. Your hand should swing without any jerks.',
    },
  },
  {
    id: 'eighths',
    name: 'Croches continues',
    level: 1,
    beats: 4,
    perBeat: 2,
    slots: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
    summary: 'Bas–haut sans arrêt : bas sur les temps, haut sur les « & ».',
    tip: 'Le mouvement de poignet est constant. Toutes les rythmiques suivantes en sont des versions où l’on « saute » certains coups.',
    en: {
      name: 'Continuous eighths',
      summary: 'Down–up non-stop: down on the beats, up on the “&”s.',
      tip: 'Your wrist keeps moving constantly. All the following patterns are versions of this one where you “skip” some strokes.',
    },
  },
  {
    id: 'folk',
    name: 'Le classique folk / pop',
    level: 2,
    beats: 4,
    perBeat: 2,
    slots: ['D', null, 'D', 'U', null, 'U', 'D', 'U'],
    summary: 'Bas · bas-haut · haut-bas-haut : la rythmique la plus utilisée à la guitare.',
    tip: 'Garde le mouvement des croches continues : tu ne touches simplement pas les cordes aux cases vides (temps 1&, 3).',
    en: {
      name: 'The folk / pop classic',
      summary: 'Down · down-up · up-down-up: the most widely used strum on guitar.',
      tip: 'Keep the continuous-eighths motion going: you simply miss the strings on the empty slots (the “&” of 1, and beat 3).',
    },
  },
  {
    id: 'ballad',
    name: 'Ballade',
    level: 2,
    beats: 4,
    perBeat: 2,
    slots: ['D', null, null, 'U', null, 'U', 'D', 'U'],
    summary: 'Un temps 1 appuyé, puis un balancement léger.',
    tip: 'Joue le premier coup plus fort et les suivants doucement : c’est la dynamique qui fait la ballade.',
    en: {
      name: 'Ballad',
      summary: 'A strong beat 1, then a light sway.',
      tip: 'Play the first stroke louder and the rest softly: dynamics are what make the ballad.',
    },
  },
  {
    id: 'reggae',
    name: 'Contretemps (reggae)',
    level: 2,
    beats: 4,
    perBeat: 2,
    slots: [null, 'U', null, 'U', null, 'U', null, 'U'],
    summary: 'Uniquement des coups vers le haut, sur les « & » : le contretemps.',
    tip: 'Compte « 1 & 2 & » à voix haute et ne joue que sur « & ». Coups courts et secs.',
    en: {
      name: 'Offbeat (reggae)',
      summary: 'Upstrokes only, on the “&”s: the offbeat.',
      tip: 'Count “1 & 2 &” out loud and only play on the “&”. Short, crisp strokes.',
    },
  },
  {
    id: 'driving',
    name: 'Rock soutenu',
    level: 3,
    beats: 4,
    perBeat: 2,
    slots: ['D', null, 'D', 'U', 'D', 'U', 'D', 'U'],
    summary: 'Bas · bas-haut · bas-haut · bas-haut : une énergie constante.',
    tip: 'À tempo rapide, prépare-toi : la main droite fait le plus gros du travail.',
    en: {
      name: 'Driving rock',
      summary: 'Down · down-up · down-up · down-up: constant energy.',
      tip: 'At fast tempos, get ready: your picking hand does most of the work.',
    },
  },
  {
    id: 'waltz',
    name: 'Valse (3 temps)',
    level: 1,
    beats: 3,
    perBeat: 2,
    slots: ['D', null, 'D', null, 'D', null],
    summary: 'Un coup par temps, trois temps par mesure.',
    tip: 'Accentue le premier temps : « UN-deux-trois, UN-deux-trois ».',
    en: {
      name: 'Waltz (3 beats)',
      summary: 'One stroke per beat, three beats per bar.',
      tip: 'Accent the first beat: “ONE-two-three, ONE-two-three”.',
    },
  },
  {
    id: 'waltz-folk',
    name: 'Valse folk',
    level: 2,
    beats: 3,
    perBeat: 2,
    slots: ['D', null, 'D', 'U', 'D', 'U'],
    summary: 'Bas · bas-haut · bas-haut, en 3 temps.',
    tip: 'Très courante dans les balades irlandaises et les chansons de feu de camp.',
    en: {
      name: 'Folk waltz',
      summary: 'Down · down-up · down-up, in 3.',
      tip: 'Very common in Irish ballads and campfire songs.',
    },
  },
  {
    id: 'shuffle',
    name: 'Shuffle (blues)',
    level: 3,
    beats: 4,
    perBeat: 3,
    slots: ['D', null, 'U', 'D', null, 'U', 'D', null, 'U', 'D', null, 'U'],
    summary: 'Chaque temps est coupé en trois : on joue la 1ʳᵉ et la 3ᵉ partie (« long – court »).',
    tip: 'Compte « 1-ti-ple 2-ti-ple » et ne joue que sur « 1 » et « ple ». C’est le balancement du blues et du rock’n’roll.',
    en: {
      name: 'Shuffle (blues)',
      summary: 'Each beat is split into three: you play the 1st and 3rd parts (“long – short”).',
      tip: 'Count “1-trip-let 2-trip-let” and only play on “1” and “let”. This is the swing of blues and rock ’n’ roll.',
    },
  },
  {
    id: 'triplets',
    name: 'Triolets continus (12/8)',
    level: 3,
    beats: 4,
    perBeat: 3,
    slots: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
    summary: 'Douze coups par mesure, trois par temps, en alternant bas–haut.',
    tip: 'Le coup vers le bas tombe un temps sur deux sur le temps, un temps sur deux sur le « ti ». Garde les accents sur les temps pour ne pas te perdre.',
    en: {
      name: 'Continuous triplets (12/8)',
      summary: 'Twelve strokes per bar, three per beat, alternating down–up.',
      tip: 'The downstroke lands on the beat every other beat and on “trip” the other times. Keep your accents on the beats so you don’t get lost.',
    },
  },
];
