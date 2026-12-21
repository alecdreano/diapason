import { type ChordType, type Voicing, voicingBassPitchClass, voicingMatches } from './chords';
import { transpose } from './intervals';
import { type Note, mod, pitchClass } from './notes';
import { type Tuning, openStringMidi } from './tuning';

/**
 * Cherche les doigtés d'un accord dans un accordage quelconque (utile hors accordage standard,
 * où il n'existe pas de doigtés « curés »). Règles : cordes jouées contiguës jusqu'à la corde 1 (au moins 4),
 * étendue de 4 frettes maximum, notes de l'accord uniquement (voir `voicingMatches`).
 * Classement : fondamentale à la basse d'abord, puis peu de doigts, positions basses, beaucoup de cordes.
 */
export interface FoundVoicing {
  voicing: Voicing;
  fretted: number;
  lowestFret: number;
  /** La basse est la fondamentale (sinon : renversement, ex. Sol ouvert dont la corde grave est un Ré). */
  rootInBass: boolean;
}

export function findVoicings(root: Note, type: ChordType, tuning: Tuning, maxFret = 12, limit = 6): FoundVoicing[] {
  const rootPc = pitchClass(root);
  const allowed = new Set(type.intervals.map((iv) => pitchClass(transpose(root, iv))));
  const STRINGS = [6, 5, 4, 3, 2, 1] as const;
  const found = new Map<string, FoundVoicing>();
  for (let lowStringIdx = 0; lowStringIdx <= 2; lowStringIdx++) {
    for (let start = 0; start + 3 <= maxFret + 3; start++) {
      const lo = Math.max(1, start);
      const hi = start + 3;
      if (hi > maxFret) break;
      const frets: (number | null)[] = Array.from({ length: 6 }, (_, i) => (i < lowStringIdx ? null : 0));
      const walk = (idx: number): void => {
        if (idx === 6) {
          const v = { frets: [...frets] as unknown as Voicing['frets'] };
          if (!voicingMatches(v, root, type, tuning)) return;
          const fretted = frets.filter((f): f is number => f !== null && f > 0);
          if (fretted.length && Math.max(...fretted) - Math.min(...fretted) > 3) return;
          found.set(frets.join(','), {
            voicing: v,
            fretted: fretted.length,
            lowestFret: fretted.length ? Math.min(...fretted) : 0,
            rootInBass: voicingBassPitchClass(v, tuning) === rootPc,
          });
          return;
        }
        const open = openStringMidi(STRINGS[idx]!, tuning);
        for (const f of [0, ...Array.from({ length: hi - lo + 1 }, (_, k) => lo + k)]) {
          if (!allowed.has(mod(open + f, 12))) continue; // élagage : on ne pose que des notes de l'accord
          frets[idx] = f;
          walk(idx + 1);
        }
        frets[idx] = 0;
      };
      walk(lowStringIdx);
    }
  }
  return [...found.values()]
    .sort(
      (a, b) =>
        Number(b.rootInBass) - Number(a.rootInBass) ||
        a.fretted - b.fretted ||
        a.lowestFret - b.lowestFret ||
        playedCount(b) - playedCount(a),
    )
    .slice(0, limit);
}

const playedCount = (f: FoundVoicing): number => f.voicing.frets.filter((x) => x !== null).length;
