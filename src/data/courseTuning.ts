import { type Note, type StringNumber, STRING_NUMBERS, STANDARD_TUNING, TUNINGS, midiAt, midiToFrequency } from '@/theory';

/** Cordes de la plus grave (6) à la plus aiguë (1), dans l'ordre où on les accorde. */
export const TUNING_ORDER: readonly StringNumber[] = [6, 5, 4, 3, 2, 1];

export interface StringInfo {
  readonly string: StringNumber;
  readonly midi: number;
  readonly note: Note;
  /** Octave scientifique (Mi2, La2…). */
  readonly octave: number;
  readonly hz: number;
  readonly nickname: string;
}

const NICKNAMES: Record<StringNumber, string> = {
  6: 'la plus grave, la plus épaisse',
  5: 'grave',
  4: 'médium grave',
  3: 'médium',
  2: 'médium aigu',
  1: 'la plus aiguë, la plus fine',
};

/** Les six cordes à vide en accordage standard, fréquences calculées par la théorie (La4 = 440 Hz). */
export const STANDARD_STRINGS: readonly StringInfo[] = TUNING_ORDER.map((s) => {
  const midi = midiAt(s, 0);
  return {
    string: s,
    midi,
    note: STANDARD_TUNING.notes[s],
    octave: Math.floor(midi / 12) - 1,
    hz: midiToFrequency(midi),
    nickname: NICKNAMES[s],
  };
});

/** Fréquence formatée à la française : 82,41 Hz. */
export const formatHz = (hz: number): string => `${hz.toFixed(2).replace('.', ',')} Hz`;

/** La méthode de la 5ᵉ frette : on appuie la corde `string` à la frette `fret` et on compare avec la corde `target` à vide. */
export interface FretStep {
  readonly step: number;
  readonly string: StringNumber;
  readonly fret: number;
  readonly target: StringNumber;
}

export const FIFTH_FRET_STEPS: readonly FretStep[] = [
  { step: 1, string: 6, fret: 5, target: 5 },
  { step: 2, string: 5, fret: 5, target: 4 },
  { step: 3, string: 4, fret: 5, target: 3 },
  { step: 4, string: 3, fret: 4, target: 2 },
  { step: 5, string: 2, fret: 5, target: 1 },
];

/** Battements : une note fixe à 440 Hz, contre une seconde de plus en plus proche. */
export const BEAT_BASE_HZ = 440;
export const BEAT_SEGMENTS: readonly { readonly hz: number; readonly seconds: number; readonly label: string }[] = [
  { hz: 446, seconds: 4, label: 'Très désaccordées : ça bat vite' },
  { hz: 443, seconds: 4, label: 'Plus proches : ça ralentit' },
  { hz: 441, seconds: 4, label: 'Presque accordées : un battement par seconde' },
  { hz: 440, seconds: 3, label: 'Accordées : le battement a disparu' },
];

/** Nombre de battements par seconde entre deux sons purs. */
export const beatRate = (f1: number, f2: number): number => Math.abs(f1 - f2);

export const BEAT_TOTAL_SECONDS = BEAT_SEGMENTS.reduce((t, s) => t + s.seconds, 0);

export interface AltTuning {
  readonly id: string;
  readonly summary: string;
  readonly effect: string;
}

export const ALT_TUNING_INFO: readonly AltTuning[] = [
  {
    id: 'dropD',
    summary: 'Seule la corde 6 change : Mi descend d’un ton en Ré.',
    effect:
      'Les trois cordes graves à vide (Ré La Ré) font un power chord de Ré ; un seul doigt posé à plat sur les cordes 6, 5, 4 en fait un autre à chaque case. Les autres accords ne changent pas.',
  },
  {
    id: 'halfDown',
    summary: 'Les six cordes descendent d’un demi-ton.',
    effect:
      'Les doigtés restent identiques, mais tout sonne un demi-ton plus bas : un accord joué en forme de Mi sonne Mi♭. Cordes un peu plus souples, utile pour chanter plus grave.',
  },
  {
    id: 'openG',
    summary: 'Ré Sol Ré Sol Si Ré : les cordes à vide forment un accord de Sol majeur.',
    effect:
      'Gratter à vide donne Sol majeur ; un barré sur toute la largeur donne les autres accords. Les doigtés habituels ne marchent plus.',
  },
  {
    id: 'openD',
    summary: 'Ré La Ré Fa♯ La Ré : les cordes à vide forment un accord de Ré majeur.',
    effect: 'Même idée que Sol ouvert, un ton plus bas : un barré à la case 5 donne Sol, à la case 7 donne La.',
  },
  {
    id: 'dadgad',
    summary: 'Ré La Ré Sol La Ré : ni majeur ni mineur, les cordes à vide sonnent comme un Ré sus4.',
    effect: 'Très utilisé pour l’accompagnement ouvert et les musiques celtiques ; les doigtés habituels sont à réapprendre.',
  },
];

/** Accordage correspondant à un identifiant. */
export const tuningById = (id: string) => TUNINGS.find((t) => t.id === id)!;

/** Pour chaque corde, de combien de demi-tons l'accordage s'écarte du standard (négatif = plus grave). */
export function semitoneShift(id: string): Record<StringNumber, number> {
  const t = tuningById(id);
  const out = {} as Record<StringNumber, number>;
  for (const s of STRING_NUMBERS) out[s] = t.midi[s] - midiAt(s, 0);
  return out;
}
