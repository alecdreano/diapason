/**
 * Rythmiques de main droite. Une case = une subdivision du temps : croche (« 1 & 2 & ») ou triolet (« 1 ti ple 2 ti ple »).
 * `D` = coup vers le bas (Down), `U` = vers le haut (Up), `null` = la main continue de bouger mais ne touche pas les cordes.
 */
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
}

const TRIPLET_LABELS = ['', 'ti', 'ple'];
export const slotLabels = (beats: number, perBeat: 2 | 3 = 2): string[] =>
  Array.from({ length: beats * perBeat }, (_, i) => {
    const sub = i % perBeat;
    if (sub === 0) return String(i / perBeat + 1);
    return perBeat === 2 ? '&' : TRIPLET_LABELS[sub]!;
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
  },
];
