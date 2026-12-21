import { type StringNumber, midiAt, openStringMidi } from '@/theory';

/**
 * Modèle de tablature : ce qu'on écrit sur une tablature et ce qu'on entend quand on la joue.
 * Tout est pur (aucune dépendance à l'audio ni à React) : `scheduleTab` produit la liste des notes à jouer,
 * l'interface n'a plus qu'à la confier au moteur audio.
 */

/** Liaison avec la note précédente de la même corde : h = hammer-on, p = pull-off, / \ = glissé, b = bend, r = relâché, t = tapping (note frappée de la main droite). */
export type Link = 'h' | 'p' | '/' | '\\' | 'b' | 'r' | 't';

export interface TabNoteSpec {
  string: StringNumber;
  fret: number;
  link?: Link;
  /** Vibrato (~). */
  vib?: boolean;
  /** Note étouffée (x) : un « clac » sans hauteur. */
  dead?: boolean;
  /** Palm mute (P.M.) : note jouée avec le tranchant de la main sur les cordes. */
  pm?: boolean;
  /** Harmonique naturelle <n> : on effleure la corde sans l'appuyer. */
  harmonic?: boolean;
  /** Harmonique artificielle (A.H.) : note appuyée à `fret`, effleurée 12 frettes plus haut ; elle sonne une octave au-dessus de la note appuyée. */
  pinch?: boolean;
  /** Note fantôme (n) : à peine jouée. */
  ghost?: boolean;
}

export interface TabStep {
  /** Notes jouées en même temps (plus d'une = accord). */
  notes: readonly TabNoteSpec[];
  /** Durée en temps (noire = 1, croche = 0,5). */
  beats?: number;
  /** Texte affiché au-dessus de la colonne (nom d'accord, « P.M. »…). */
  above?: string;
}

/** Harmoniques naturelles : le doigt effleure la corde à la frette 5, 7 ou 12 ; elle sonne 2, 1 ou 0 octave + quinte plus haut. */
export const HARMONIC_OFFSET: Readonly<Record<number, number>> = { 12: 12, 7: 19, 5: 24 };

export function harmonicMidi(string: StringNumber, fret: number): number {
  const offset = HARMONIC_OFFSET[fret];
  if (offset === undefined) throw new Error(`Pas d'harmonique naturelle à la frette ${fret} (5, 7 ou 12)`);
  return openStringMidi(string) + offset;
}

export interface PlayedNote {
  timeMs: number;
  midi: number;
  gain: number;
  cutMs?: number;
  curve?: { atMs: number; semitones: number }[];
}

const STRUM_MS = 22;
const GLIDE_MS: Record<'/' | '\\' | 'b' | 'r', number> = { '/': 130, '\\': 130, b: 200, r: 160 };

/** Transforme une tablature en notes à jouer, à un tempo donné. */
export function scheduleTab(steps: readonly TabStep[], bpm: number): PlayedNote[] {
  const beatMs = 60000 / bpm;
  const out: PlayedNote[] = [];
  // Dernière note « piquée » par corde : c'est elle que les glissés et bends déforment.
  const lastPick = new Map<StringNumber, { note: PlayedNote; fret: number; shift: number }>();
  let t = 0;
  for (const step of steps) {
    const stepMs = (step.beats ?? 1) * beatMs;
    const notes = [...step.notes].sort((a, b) => b.string - a.string); // du grave à l'aigu
    notes.forEach((n, i) => {
      const timeMs = t + (notes.length > 1 ? i * STRUM_MS : 0);
      const prev = lastPick.get(n.string);
      if (n.link && prev && (n.link === '/' || n.link === '\\' || n.link === 'b' || n.link === 'r')) {
        // Glissé, bend, relâché : pas de nouvelle attaque, la note précédente change de hauteur.
        const curve = (prev.note.curve ??= [{ atMs: 0, semitones: 0 }]);
        const start = Math.max(0, timeMs - prev.note.timeMs);
        curve.push({ atMs: start, semitones: prev.shift });
        prev.shift = n.fret - prev.fret;
        curve.push({ atMs: start + GLIDE_MS[n.link], semitones: prev.shift });
        return;
      }
      const midi = n.harmonic ? harmonicMidi(n.string, n.fret) : n.pinch ? midiAt(n.string, n.fret) + 12 : midiAt(n.string, n.fret);
      const played: PlayedNote = { timeMs, midi, gain: 0.9 };
      if (n.link === 'h' || n.link === 'p' || n.link === 't') played.gain = n.link === 't' ? 0.7 : 0.6; // pas d'attaque : la note est « jouée » par la main gauche
      if (n.ghost) played.gain = 0.45;
      if (n.dead) {
        played.gain = 0.55;
        played.cutMs = 45;
      }
      if (n.pm) {
        played.gain = 0.8;
        played.cutMs = 130;
      }
      if (n.vib) {
        const length = Math.min(stepMs, 1000);
        const curve: { atMs: number; semitones: number }[] = [
          { atMs: 0, semitones: 0 },
          { atMs: Math.min(150, length), semitones: 0 },
        ];
        for (let k = 1; 150 + k * 90 <= length; k++) curve.push({ atMs: 150 + k * 90, semitones: k % 2 === 1 ? 0.35 : -0.35 });
        played.curve = curve;
      }
      out.push(played);
      lastPick.set(n.string, { note: played, fret: n.fret, shift: 0 });
    });
    t += stepMs;
  }
  return out;
}

/** Durée totale d'une tablature en ms. */
export const tabDurationMs = (steps: readonly TabStep[], bpm: number): number =>
  steps.reduce((sum, s) => sum + (s.beats ?? 1) * (60000 / bpm), 0);

export interface TabColumnNote {
  string: StringNumber;
  fret: number;
  label?: string;
  sym?: string;
}

/** Texte d'une case de tablature : 5, x, <12>, (5), 7~. */
export function noteLabel(n: TabNoteSpec): string {
  if (n.dead) return 'x';
  if (n.harmonic) return `<${n.fret}>`;
  if (n.pinch) return `<${n.fret + 12}>`;
  if (n.ghost) return `(${n.fret})`;
  return n.vib ? `${n.fret}~` : String(n.fret);
}

/** Colonnes prêtes à dessiner : les symboles de liaison sont posés après la note précédente de la même corde. */
export function toTabColumns(steps: readonly TabStep[]): { columns: TabColumnNote[][]; above: (string | undefined)[] } {
  const columns: TabColumnNote[][] = steps.map((s) => s.notes.map((n) => ({ string: n.string, fret: n.fret, label: noteLabel(n) })));
  steps.forEach((s, i) => {
    for (const n of s.notes) {
      if (!n.link) continue;
      for (let j = i - 1; j >= 0; j--) {
        const prev = columns[j]!.find((c) => c.string === n.string);
        if (prev) {
          prev.sym = n.link;
          break;
        }
      }
    }
  });
  return { columns, above: steps.map((s) => s.above) };
}
