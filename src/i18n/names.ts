import {
  chordSymbol,
  intervalQuality,
  type ChordType,
  type ChordTypeId,
  type Interval,
  type Note,
  type Notation,
  type ScaleId,
  SCALES,
  CHORD_TYPES,
  formatNote,
  FUNCTION_NAME,
  type HarmonicFunction,
} from '@/theory';
import type { Locale } from './locale';

/** Noms anglais ; les noms français restent dans `src/theory` (source de vérité), ces tables ne font que les doubler. */
const SCALE_EN: Record<ScaleId, string> = {
  pentatonicMinor: 'Minor pentatonic',
  pentatonicMajor: 'Major pentatonic',
  major: 'Major',
  naturalMinor: 'Natural minor',
  blues: 'Blues',
  dorian: 'Dorian',
  phrygian: 'Phrygian',
  lydian: 'Lydian',
  mixolydian: 'Mixolydian',
  locrian: 'Locrian',
  harmonicMinor: 'Harmonic minor',
};

const CHORD_TYPE_EN: Record<ChordTypeId, string> = {
  major: 'major',
  minor: 'minor',
  dominant7: 'dominant seventh',
  major7: 'major seventh',
  minor7: 'minor seventh',
  sus2: 'sus2',
  sus4: 'sus4',
  add9: 'add9',
  power: 'power chord',
  diminished: 'diminished',
  halfDiminished: 'half-diminished',
  major6: 'sixth',
  minor6: 'minor sixth',
  dominant9: 'ninth',
  sus7: '7sus4',
};

export const scaleName = (locale: Locale, id: ScaleId): string => (locale === 'en' ? SCALE_EN[id] : SCALES[id].name);

/** Nom d'un type d'accord (« mineur » / « minor ») ; les symboles (m, 7, maj7…) sont les mêmes dans les deux langues. */
export const chordTypeName = (locale: Locale, type: ChordType): string =>
  locale === 'en' ? CHORD_TYPE_EN[type.id] : CHORD_TYPES[type.id].name;

/** « La mineur » / « A minor ». */
export const chordFullNameL = (locale: Locale, root: Note, type: ChordType, notation: Notation): string =>
  `${formatNote(root, notation)} ${chordTypeName(locale, type)}`;

export { chordSymbol };

const DEGREE_FR: Record<number, string> = {
  1: 'Unisson',
  2: 'Seconde',
  3: 'Tierce',
  4: 'Quarte',
  5: 'Quinte',
  6: 'Sixte',
  7: 'Septième',
  8: 'Octave',
  9: 'Neuvième',
};
const DEGREE_EN: Record<number, string> = {
  1: 'Unison',
  2: 'Second',
  3: 'Third',
  4: 'Fourth',
  5: 'Fifth',
  6: 'Sixth',
  7: 'Seventh',
  8: 'Octave',
  9: 'Ninth',
};
const QUALITY_FR = { perfect: 'juste', major: 'majeure', minor: 'mineure', augmented: 'augmentée', diminished: 'diminuée' } as const;
const QUALITY_EN = { perfect: 'perfect', major: 'major', minor: 'minor', augmented: 'augmented', diminished: 'diminished' } as const;

/** « Tierce mineure » / « Minor third » ; « Octave » / « Octave » sans qualité pour l'unisson et l'octave. */
export function intervalNameL(locale: Locale, iv: Interval): string {
  const q = intervalQuality(iv);
  const bare = q === 'perfect' && (iv.degree === 1 || iv.degree === 8);
  if (locale === 'en') {
    const d = DEGREE_EN[iv.degree];
    if (!d) throw new Error(`Degré sans nom : ${iv.degree}`);
    return bare ? d : `${QUALITY_EN[q][0]!.toUpperCase()}${QUALITY_EN[q].slice(1)} ${d.toLowerCase()}`;
  }
  const d = DEGREE_FR[iv.degree];
  if (!d) throw new Error(`Degré sans nom : ${iv.degree}`);
  return bare ? d : `${d} ${QUALITY_FR[q]}`;
}

/** Nom d'un degré simple 1–7 (légende des couleurs, étiquettes). */
export const degreeNameL = (locale: Locale, degree: number): string => (locale === 'en' ? DEGREE_EN : DEGREE_FR)[degree] ?? String(degree);

// ---------- Fonctions harmoniques et progressions (ajout zone « chords ») ----------
const FUNCTION_EN: Record<HarmonicFunction, string> = {
  tonic: 'Rest (tonic)',
  subdominant: 'Movement (subdominant)',
  dominant: 'Tension (dominant)',
};

/** « Repos (tonique) » / « Rest (tonic) ». */
export const functionNameL = (locale: Locale, fn: HarmonicFunction): string => (locale === 'en' ? FUNCTION_EN[fn] : FUNCTION_NAME[fn]);

const PROGRESSION_EN: Record<string, { name?: string; note: string }> = {
  pop: { note: 'The ultimate pop progression: hundreds of hits are built on it.' },
  three: { note: 'The three basic chords of folk, rock and blues.' },
  fifties: { note: 'The ’50s progression: doo-wop and rock ’n’ roll.' },
  iivi: { note: 'The jazz turnaround: subdominant, tension, resolution.' },
  blues: { name: '12-bar blues', note: 'The basic blues form, here with seventh chords.' },
  'minor-pop': { note: 'The minor-key pop/rock progression: dramatic and sweeping.' },
  andalusian: { note: 'The Andalusian cadence: flamenco and dark rock.' },
  'minor-three': { note: 'The three chords of the natural minor.' },
  'axis-minor-first': { note: 'The pop progression, started on the relative minor.' },
  turnaround: { note: 'The “turnaround”: it always leads back to the start.' },
  folk: { note: 'Folk and country: simple, and it works.' },
  'blues-quick': { name: 'Blues: I7 – IV7 – I7 – V7', note: 'The four key chords of the blues, as sevenths.' },
  'minor-iv-vii-iii': { note: 'Minor key: Am – Dm – G – C, a rock and songwriting classic.' },
  'minor-vii-vi': { note: 'A minor-key back-and-forth, very common in rock.' },
};

/** Nom d'une progression (les chiffres romains sont communs aux deux langues). */
export const progressionNameL = (locale: Locale, p: { id: string; name: string }): string =>
  (locale === 'en' && PROGRESSION_EN[p.id]?.name) || p.name;

/** Commentaire d'une progression. */
export const progressionNoteL = (locale: Locale, p: { id: string; note: string }): string =>
  (locale === 'en' && PROGRESSION_EN[p.id]?.note) || p.note;
