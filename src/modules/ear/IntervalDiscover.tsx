import { useMemo, useState } from 'react';
import './ear.css';
import { RootPicker } from '@/modules/shared/RootPicker';
import { PlayButton } from '@/ui/PlayButton';
import { playNote } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { INTERVAL_LESSONS, lessonById } from '@/data/intervalLessons';
import { ChipGroup } from '@/ui/Controls';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import {
  type FretPosition,
  type Note,
  formatNote,
  midiAt,
  mod,
  note,
  pitchClass,
  positionsOfMidi,
  transpose,
  transposeDown,
} from '@/theory';
import { playInterval } from './playback';

/** Choisit, parmi les positions possibles des deux notes, la paire la plus proche sur le manche. */
export function closestPair(a: number, b: number): [FretPosition, FretPosition] | null {
  let best: [FretPosition, FretPosition] | null = null;
  let bestCost = Infinity;
  for (const p of positionsOfMidi(a))
    for (const q of positionsOfMidi(b)) {
      const cost = Math.abs(p.fret - q.fret) + 2 * Math.abs(p.string - q.string);
      if (cost < bestCost) {
        bestCost = cost;
        best = [p, q];
      }
    }
  return best;
}

/** Explorer : une fiche par intervalle (écoute, manche, morceaux repères). */
export function IntervalDiscover() {
  const { fmt } = usePreferences();
  const [id, setId] = useState('M3');
  const [rootNote, setRootNote] = useState<Note>(note(0));
  const pc = pitchClass(rootNote);
  const lesson = lessonById(id);
  const n = lesson.interval.semitones;
  const rootMidi = 52 + mod(pc - 4, 12);
  const up = transpose(rootNote, lesson.interval);
  const down = transposeDown(rootNote, lesson.interval);

  const marks = useMemo<FretMark[]>(() => {
    const upPair = closestPair(rootMidi, rootMidi + n);
    const downPair = closestPair(rootMidi, rootMidi - n);
    const out: FretMark[] = [];
    if (upPair) {
      out.push({ ...upPair[0], variant: 'root', label: fmt(rootNote) });
      if (n > 0) out.push({ ...upPair[1], variant: 'note', label: fmt(up) });
    }
    if (downPair && n > 0) out.push({ ...downPair[1], variant: 'ghost', label: fmt(down) });
    return out;
  }, [rootMidi, n, fmt, rootNote, up, down]);

  return (
    <div className="ear-disc">
      <div className="ear-disc-pick">
        <div className="ear-field">
          <span className="eyebrow">Intervalle</span>
          <ChipGroup
            label="Intervalle"
            value={id}
            onChange={setId}
            options={INTERVAL_LESSONS.map((l) => ({ value: l.id, label: l.short }))}
            square
          />
        </div>
        <div className="ear-field">
          <span className="eyebrow">Note de départ</span>
          <RootPicker value={rootNote} onChange={setRootNote} />
        </div>
      </div>

      <div className="ear-disc-body" key={id}>
        <div className="ear-disc-lesson">
          <h2 className="ear-disc-title">{lesson.name}</h2>
          <p className="ear-disc-sum">{lesson.summary}</p>
          <p className="ear-disc-char">{lesson.character}</p>
          <div className="ear-disc-play">
            <PlayButton start={() => playInterval(rootMidi, rootMidi + n, 'up')}>▶ Montant</PlayButton>
            {n > 0 && (
              <PlayButton className="btn ghost" start={() => playInterval(rootMidi, rootMidi - n, 'down')}>
                ▶ Descendant
              </PlayButton>
            )}
            {n > 0 && (
              <PlayButton className="btn ghost" start={() => playInterval(rootMidi, rootMidi + n, 'together')}>
                ▶ Ensemble
              </PlayButton>
            )}
          </div>
          <p className="ear-disc-names">
            {fmt(rootNote)} → <b>{fmt(up)}</b>
            {n > 0 && (
              <>
                {' '}
                en montant · <b>{fmt(down)}</b> en descendant
              </>
            )}
          </p>
        </div>

        <div className="ear-disc-board">
          <Fretboard
            marks={marks}
            ariaLabel={`${lesson.name} depuis ${formatNote(rootNote, 'fr')} sur le manche`}
            onPositionClick={(p) => playNote(midiAt(p.string, p.fret))}
          />
          <p className="legend-text">Départ en vermillon, arrivée montante en plein, descendante en pointillé.</p>
        </div>

        <div className="ear-disc-songs">
          <h3 className="sub-title">Pour la reconnaître</h3>
          <ul className="ear-songs">
            {lesson.examples.map((ex) => (
              <li key={ex.title}>
                <span className="ear-song-dir">{ex.direction === 'up' ? '↗ montant' : '↘ descendant'}</span>
                <b>{ex.title}</b>
                {ex.where && <span className="ear-song-where"> — {ex.where}</span>}
              </li>
            ))}
          </ul>
          <p className="legend-text">Écoute l’écart entre deux notes qui se suivent. Repères cités de mémoire : vérifie à l’oreille.</p>
        </div>
      </div>
    </div>
  );
}
