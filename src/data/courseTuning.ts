import type { L10n, Locale } from '@/i18n/locale';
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
  readonly nickname: L10n<string>;
}

const NICKNAMES: Record<StringNumber, L10n<string>> = {
  6: { fr: 'la plus grave, la plus épaisse', en: 'the lowest, the thickest' },
  5: { fr: 'grave', en: 'low' },
  4: { fr: 'médium grave', en: 'low-mid' },
  3: { fr: 'médium', en: 'mid' },
  2: { fr: 'médium aigu', en: 'high-mid' },
  1: { fr: 'la plus aiguë, la plus fine', en: 'the highest, the thinnest' },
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
/** Fréquence formatée selon la langue : 82,41 Hz / 82.41 Hz. */
export const formatHzL = (locale: Locale, hz: number): string => (locale === 'fr' ? formatHz(hz) : `${hz.toFixed(2)} Hz`);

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
export const BEAT_SEGMENTS: readonly { readonly hz: number; readonly seconds: number; readonly label: L10n<string> }[] = [
  { hz: 446, seconds: 4, label: { fr: 'Très désaccordées : ça bat vite', en: 'Far out of tune: it beats fast' } },
  { hz: 443, seconds: 4, label: { fr: 'Plus proches : ça ralentit', en: 'Closer: it slows down' } },
  { hz: 441, seconds: 4, label: { fr: 'Presque accordées : un battement par seconde', en: 'Almost in tune: one beat per second' } },
  { hz: 440, seconds: 3, label: { fr: 'Accordées : le battement a disparu', en: 'In tune: the beating has gone' } },
];

/** Nombre de battements par seconde entre deux sons purs. */
export const beatRate = (f1: number, f2: number): number => Math.abs(f1 - f2);

export const BEAT_TOTAL_SECONDS = BEAT_SEGMENTS.reduce((t, s) => t + s.seconds, 0);

export interface AltTuning {
  readonly id: string;
  readonly summary: L10n<string>;
  readonly effect: L10n<string>;
  /** Nom de l'accordage en anglais (le français vient de `TUNINGS`). */
  readonly nameEn: string;
}

export const ALT_TUNING_INFO: readonly AltTuning[] = [
  {
    id: 'dropD',
    nameEn: 'Drop D',
    summary: { fr: 'Seule la corde 6 change : Mi descend d’un ton en Ré.', en: 'Only string 6 changes: E drops a tone to D.' },
    effect: {
      fr: 'Les trois cordes graves à vide (Ré La Ré) font un power chord de Ré ; un seul doigt posé à plat sur les cordes 6, 5, 4 en fait un autre à chaque case. Les autres accords ne changent pas.',
      en: 'The three open low strings (D A D) make a D power chord; a single finger laid flat across strings 6, 5, 4 makes another one at every fret. The other chords don’t change.',
    },
  },
  {
    id: 'halfDown',
    nameEn: 'Half step down',
    summary: { fr: 'Les six cordes descendent d’un demi-ton.', en: 'All six strings go down a semitone.' },
    effect: {
      fr: 'Les doigtés restent identiques, mais tout sonne un demi-ton plus bas : un accord joué en forme de Mi sonne Mi♭. Cordes un peu plus souples, utile pour chanter plus grave.',
      en: 'The fingerings stay the same, but everything sounds a semitone lower: a chord played with an E shape sounds E♭. Slightly slacker strings, useful for singing lower.',
    },
  },
  {
    id: 'openG',
    nameEn: 'Open G',
    summary: {
      fr: 'Ré Sol Ré Sol Si Ré : les cordes à vide forment un accord de Sol majeur.',
      en: 'D G D G B D: the open strings form a G major chord.',
    },
    effect: {
      fr: 'Gratter à vide donne Sol majeur ; un barré sur toute la largeur donne les autres accords. Les doigtés habituels ne marchent plus.',
      en: 'Strumming open gives G major; a barre across the full width gives the other chords. The usual fingerings no longer work.',
    },
  },
  {
    id: 'openD',
    nameEn: 'Open D',
    summary: {
      fr: 'Ré La Ré Fa♯ La Ré : les cordes à vide forment un accord de Ré majeur.',
      en: 'D A D F♯ A D: the open strings form a D major chord.',
    },
    effect: {
      fr: 'Même idée que Sol ouvert, un ton plus bas : un barré à la case 5 donne Sol, à la case 7 donne La.',
      en: 'Same idea as open G, a tone lower: a barre at fret 5 gives G, at fret 7 gives A.',
    },
  },
  {
    id: 'dadgad',
    nameEn: 'DADGAD',
    summary: {
      fr: 'Ré La Ré Sol La Ré : ni majeur ni mineur, les cordes à vide sonnent comme un Ré sus4.',
      en: 'D A D G A D: neither major nor minor, the open strings sound like a Dsus4.',
    },
    effect: {
      fr: 'Très utilisé pour l’accompagnement ouvert et les musiques celtiques ; les doigtés habituels sont à réapprendre.',
      en: 'Widely used for open accompaniment and Celtic music; the usual fingerings have to be relearned.',
    },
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
