import { playSequence } from '@/audio/engine';
import * as S from '@/data/courseSolo';
import { COURSE_CHORDS } from '@/data/courseChords';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import { PlayButton } from '@/ui/PlayButton';
import {
  CHORD_TYPES,
  SCALES,
  type FretPosition,
  type Note,
  type ScaleDefinition,
  chordNotes,
  degreeLabel,
  midiAt,
  mod,
  pitchClass,
  scaleRunMidi,
  scaleTones,
  simpleDegree,
} from '@/theory';
import { SymbolTable, TabPlayer } from './blocks';

export const PENTA = SCALES.pentatonicMinor;
export const BLUES = SCALES.blues;

/** Repères du manche : notes ou degrés, fondamentale en évidence, positions « autour » en filigrane si on en donne. */
function useMarks(
  positions: readonly FretPosition[],
  scale: ScaleDefinition,
  root: Note,
  mode: 'notes' | 'degrees',
  options: { ghosts?: readonly FretPosition[]; highlight?: (pc: number) => boolean } = {},
): FretMark[] {
  const { fmt } = usePreferences();
  const tones = scaleTones(root, scale);
  const toneAt = (p: FretPosition) => tones.find((t) => pitchClass(t.note) === mod(midiAt(p.string, p.fret), 12));
  const key = (p: FretPosition) => `${p.string}:${p.fret}`;
  const inBox = new Set(positions.map(key));
  const marks: FretMark[] = [];
  for (const p of options.ghosts ?? []) {
    if (inBox.has(key(p))) continue;
    marks.push({ string: p.string, fret: p.fret, variant: 'ghost' });
  }
  for (const p of positions) {
    const t = toneAt(p);
    if (!t) continue;
    const pc = pitchClass(t.note);
    marks.push({
      string: p.string,
      fret: p.fret,
      label: mode === 'notes' ? fmt(t.note) : degreeLabel(t.interval),
      variant: options.highlight?.(pc) ? 'selected' : t.interval.semitones === 0 ? 'root' : 'note',
      degree: simpleDegree(t.interval),
    });
  }
  return marks;
}

/** Le manche : la boîte 1 (ou une autre), notes ou degrés. */
export function BoxFretboard({
  positions,
  scale,
  root = S.ROOT,
  mode = 'notes',
  ghosts,
  highlightBlue,
  ariaLabel,
}: {
  positions: readonly FretPosition[];
  scale: ScaleDefinition;
  root?: Note;
  mode?: 'notes' | 'degrees';
  ghosts?: readonly FretPosition[];
  highlightBlue?: boolean;
  ariaLabel: string;
}) {
  const blue = pitchClass(S.BLUE_NOTE);
  const marks = useMarks(positions, scale, root, mode, { ghosts, highlight: highlightBlue ? (pc) => pc === blue : undefined });
  return <Fretboard marks={marks} ariaLabel={ariaLabel} />;
}

/** Écoute la gamme sur une octave (de La2 à La3). */
export function ScaleListen({ scale, label }: { scale: ScaleDefinition; label: string }) {
  const { t } = useI18n();
  return (
    <div className="play-row">
      <PlayButton start={() => playSequence(scaleRunMidi(midiAt(6, 5), scale), 420)} ariaLabel={label}>
        {t('learn-solo.listenScale')}
      </PlayButton>
    </div>
  );
}

export function PentaTable() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const tones = scaleTones(S.ROOT, PENTA);
  const names = ['root', 'minor3', 'fourth', 'fifth', 'minor7'].map((k) => t(`learn-solo.penta.${k}`));
  return (
    <SymbolTable
      head={[t('learn-solo.penta.head.degree'), t('learn-solo.penta.head.note'), t('learn-solo.penta.head.role')]}
      rows={tones.map((t, i) => [degreeLabel(t.interval), fmt(t.note), names[i]!] as const)}
    />
  );
}

export function GridTable() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const rows = (['Am', 'G', 'F'] as const).map((id) => {
    const c = COURSE_CHORDS[id];
    const type = CHORD_TYPES[c.type];
    return [
      fmt(c.root) + type.suffix,
      chordNotes(c.root, type)
        .map((x) => fmt(x))
        .join(' · '),
      S.safeNotes(id)
        .map((x) => fmt(x))
        .join(' · '),
    ] as const;
  });
  return (
    <SymbolTable head={[t('learn-solo.grid.head.chord'), t('learn-solo.grid.head.notes'), t('learn-solo.grid.head.safe')]} rows={rows} />
  );
}

export function Grid4() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const name = (id: 'Am' | 'G' | 'F') => {
    const c = COURSE_CHORDS[id];
    return fmt(c.root) + CHORD_TYPES[c.type].suffix;
  };
  return (
    <TabPlayer
      steps={S.gridSteps(name)}
      bpm={72}
      bars={[1, 2, 3]}
      ariaLabel={t('learn-solo.grid4.aria')}
      caption={t('learn-solo.grid4.caption')}
    />
  );
}

export function BluesTable() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const runs: { from: number; to: number; d: S.BluesDegree }[] = [];
  S.BLUES_12.forEach((d, i) => {
    const last = runs.at(-1);
    if (last && last.d === d) last.to = i + 1;
    else runs.push({ from: i + 1, to: i + 1, d });
  });
  return (
    <SymbolTable
      head={[t('learn-solo.blues.head.bars'), t('learn-solo.blues.head.chord'), t('learn-solo.blues.head.degree')]}
      rows={runs.map(
        (r) =>
          [
            r.from === r.to ? `${r.from}` : t('learn-solo.blues.range', { from: r.from, to: r.to }),
            `${fmt(S.bluesRoot(r.d))}7`,
            r.d,
          ] as const,
      )}
    />
  );
}

export function BoxesTable() {
  const { t } = useI18n();
  const rows = S.PENTA_BOXES.map((b) => {
    const roots = S.rootPositions(S.boxPositions(b));
    return [
      t('learn-solo.boxes.box', { n: b.n }),
      t('learn-solo.boxes.frets', { from: b.from, to: b.to }),
      roots.map((p) => t('learn-solo.boxes.at', { string: p.string, fret: p.fret })).join(t('learn-solo.boxes.sep')),
    ] as const;
  });
  return (
    <SymbolTable head={[t('learn-solo.boxes.head.box'), t('learn-solo.boxes.head.where'), t('learn-solo.boxes.head.root')]} rows={rows} />
  );
}

export function KeysTable() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  return (
    <SymbolTable
      head={[t('learn-solo.keys.head.key'), t('learn-solo.keys.head.root'), t('learn-solo.keys.head.box')]}
      rows={S.KEY_SHIFTS.map((r) => {
        const f = S.rootFretOnLowE(r);
        return [
          t('learn-solo.keys.minor', { key: fmt(r) }),
          f === 0 ? t('learn-solo.keys.open') : t('learn-solo.keys.fret', { n: f }),
          t('learn-solo.keys.frets', { from: f, to: f + 3 }),
        ] as const;
      })}
    />
  );
}

export function Box2Fretboard() {
  const { t } = useI18n();
  const box1 = S.boxPositions(S.PENTA_BOXES[0]!);
  const box2 = S.boxPositions(S.PENTA_BOXES[1]!);
  return <BoxFretboard positions={box2} scale={PENTA} mode="notes" ghosts={box1} ariaLabel={t('learn-solo.box2.aria')} />;
}
