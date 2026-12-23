import { INTERVALS as I, type Interval, transpose } from './intervals';
import { type Note, mod, pitchClass } from './notes';
import { type FretPosition, MAX_FRET, NECK_FRETS, STRING_NUMBERS, midiAt } from './tuning';

export type ScaleId =
  | 'pentatonicMinor'
  | 'pentatonicMajor'
  | 'major'
  | 'naturalMinor'
  | 'blues'
  | 'dorian'
  | 'phrygian'
  | 'lydian'
  | 'mixolydian'
  | 'locrian'
  | 'harmonicMinor';

export interface ScaleDefinition {
  readonly id: ScaleId;
  readonly name: string;
  readonly intervals: readonly Interval[];
}

export const SCALES: Record<ScaleId, ScaleDefinition> = {
  pentatonicMinor: { id: 'pentatonicMinor', name: 'Pentatonique mineure', intervals: [I.P1, I.m3, I.P4, I.P5, I.m7] },
  pentatonicMajor: { id: 'pentatonicMajor', name: 'Pentatonique majeure', intervals: [I.P1, I.M2, I.M3, I.P5, I.M6] },
  major: { id: 'major', name: 'Majeure', intervals: [I.P1, I.M2, I.M3, I.P4, I.P5, I.M6, I.M7] },
  naturalMinor: { id: 'naturalMinor', name: 'Mineure naturelle', intervals: [I.P1, I.M2, I.m3, I.P4, I.P5, I.m6, I.m7] },
  // Pentatonique mineure + « blue note » (quinte diminuée).
  blues: { id: 'blues', name: 'Blues', intervals: [I.P1, I.m3, I.P4, I.d5, I.P5, I.m7] },
  // Modes de la gamme majeure : mêmes notes, autre note de départ.
  dorian: { id: 'dorian', name: 'Dorien', intervals: [I.P1, I.M2, I.m3, I.P4, I.P5, I.M6, I.m7] },
  phrygian: { id: 'phrygian', name: 'Phrygien', intervals: [I.P1, I.m2, I.m3, I.P4, I.P5, I.m6, I.m7] },
  lydian: { id: 'lydian', name: 'Lydien', intervals: [I.P1, I.M2, I.M3, I.A4, I.P5, I.M6, I.M7] },
  mixolydian: { id: 'mixolydian', name: 'Mixolydien', intervals: [I.P1, I.M2, I.M3, I.P4, I.P5, I.M6, I.m7] },
  locrian: { id: 'locrian', name: 'Locrien', intervals: [I.P1, I.m2, I.m3, I.P4, I.d5, I.m6, I.m7] },
  harmonicMinor: { id: 'harmonicMinor', name: 'Mineure harmonique', intervals: [I.P1, I.M2, I.m3, I.P4, I.P5, I.m6, I.M7] },
};

export interface ScaleTone {
  readonly note: Note;
  readonly interval: Interval;
}

export function scaleTones(root: Note, scale: ScaleDefinition): ScaleTone[] {
  return scale.intervals.map((interval) => ({ note: transpose(root, interval), interval }));
}

/** Hauteurs (classes de hauteur 0-11) d'une gamme de fondamentale donnée. */
export function scalePitchClasses(root: Note, scale: ScaleDefinition): Set<number> {
  return new Set(scaleTones(root, scale).map((t) => pitchClass(t.note)));
}

/** Notes MIDI de la gamme, montante sur une octave, de la fondamentale `rootMidi` à son octave incluse. */
export function scaleRunMidi(rootMidi: number, scale: ScaleDefinition): number[] {
  return [...scale.intervals.map((iv) => rootMidi + iv.semitones), rootMidi + 12];
}

/** Une « boîte » : une fenêtre de frettes dans laquelle on joue la gamme sans déplacer la main. */
export interface ScaleBox {
  /** Première et dernière frette de la fenêtre. */
  from: number;
  to: number;
  positions: FretPosition[];
}

/**
 * Positions de la gamme sur le manche. Une boîte = fenêtre de 4 frettes (5 pour les gammes à 7 notes)
 * dans laquelle chaque corde porte au moins 2 notes de la gamme. Les fenêtres identiques sont fusionnées.
 */
export function scaleBoxes(root: Note, scale: ScaleDefinition, maxFret: number = MAX_FRET): ScaleBox[] {
  const pcs = scalePitchClasses(root, scale);
  const width = scale.intervals.length >= 7 ? 5 : 4;
  const boxes: ScaleBox[] = [];
  for (let from = 0; from + width - 1 <= maxFret; from++) {
    const to = from + width - 1;
    const positions: FretPosition[] = [];
    let ok = true;
    for (const s of STRING_NUMBERS) {
      const onString = [];
      for (let f = from; f <= to; f++) if (pcs.has(mod(midiAt(s, f), 12))) onString.push({ string: s, fret: f });
      if (onString.length < 2) {
        ok = false;
        break;
      }
      positions.push(...onString);
    }
    if (ok) boxes.push({ from, to, positions });
  }
  return boxes;
}

/**
 * Une « position » de gamme : le schéma (la « boîte ») qui part d'un degré de la gamme joué sur la corde de Mi grave.
 * La position 1 part de la fondamentale, la 2 du degré suivant, etc. ; plus la fondamentale est haute sur le Mi grave,
 * plus tout le schéma est haut sur le manche. Le même schéma revient 12 frettes plus haut ou plus bas : `positions`
 * contient toutes ses occurrences sur le manche, `from`/`to` la première (celle qui part de la fondamentale du Mi grave).
 */
export interface ScalePosition {
  /** Numéro de la position (1 = part de la fondamentale). */
  number: number;
  /** Degré de la gamme (indice dans `scale.intervals`, 0 = fondamentale) joué en premier sur le Mi grave. */
  degreeIndex: number;
  from: number;
  to: number;
  positions: FretPosition[];
}

export function scalePositions(root: Note, scale: ScaleDefinition, neckFrets: number = NECK_FRETS): ScalePosition[] {
  const pcs = scalePitchClasses(root, scale);
  const inScale = (string: (typeof STRING_NUMBERS)[number], fret: number) => pcs.has(mod(midiAt(string, fret), 12));
  const rootFret = mod(pitchClass(root) - 4, 12); // fret de la fondamentale sur le Mi grave (0 à 11)
  const baseWidth = scale.intervals.length >= 7 ? 5 : 4;
  const out: ScalePosition[] = [];
  const n = scale.intervals.length;
  scale.intervals.forEach((iv, degreeIndex) => {
    const start = rootFret + iv.semitones; // frette du degré sur le Mi grave
    if (n === 7) {
      // Gammes à 7 notes : les 7 positions classiques « 3 notes par corde ». Du degré de départ sur le Mi grave, on monte la
      // gamme note après note, trois par corde (la corde suivante reprend à la note qui suit). Ex. Sol majeur, position 1 :
      // 3-5-7 / 3-5-7 / 4-5-7 / 4-5-7 / 5-7-8 / 5-7-8.
      const frets: FretPosition[] = [];
      for (let i = 0; i < 18; i++) {
        const d = degreeIndex + i;
        const midi = midiAt(6, rootFret) + Math.floor(d / n) * 12 + scale.intervals[d % n]!.semitones;
        const string = ([6, 5, 4, 3, 2, 1] as const)[Math.floor(i / 3)]!;
        frets.push({ string, fret: midi - midiAt(string, 0) });
      }
      const lo = Math.min(...frets.map((p) => p.fret));
      const hi = Math.max(...frets.map((p) => p.fret));
      const all: FretPosition[] = [];
      for (let shift = -24; shift <= 24; shift += 12) {
        if (lo + shift < 0 || hi + shift > neckFrets) continue;
        for (const p of frets) all.push({ string: p.string, fret: p.fret + shift });
      }
      out.push({ number: degreeIndex + 1, degreeIndex, from: lo, to: hi, positions: all });
      return;
    }
    let found: { from: number; to: number } | null = null;
    for (const width of [baseWidth, baseWidth + 1]) {
      for (let from = start - (width - 1); from <= start && !found; from++) {
        if (from < 0) continue;
        const to = from + width - 1;
        let ok = true;
        // le Mi grave commence bien par ce degré : aucune note de la gamme plus bas dans la fenêtre
        for (let f = from; f < start; f++) if (inScale(6, f)) ok = false;
        for (const s of STRING_NUMBERS) {
          let n = 0;
          for (let f = from; f <= to; f++) if (inScale(s, f)) n++;
          if (n < 2) ok = false;
        }
        if (ok) found = { from, to };
      }
      if (found) break;
    }
    const win = found ?? { from: start, to: start + baseWidth - 1 };
    const positions: FretPosition[] = [];
    for (let shift = -24; shift <= 24; shift += 12) {
      if (win.from + shift < 0 || win.to + shift > neckFrets) continue;
      for (const s of STRING_NUMBERS)
        for (let f = win.from; f <= win.to; f++) if (inScale(s, f + shift)) positions.push({ string: s, fret: f + shift });
    }
    out.push({ number: degreeIndex + 1, degreeIndex, from: win.from, to: win.to, positions });
  });
  return out;
}
