import { useMemo, useState } from 'react';
import { RootPicker } from '@/modules/shared/RootPicker';
import { playNote } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { Segmented } from '@/ui/Controls';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import {
  type FretPosition,
  type Note,
  STRING_NUMBERS,
  enharmonicNames,
  note,
  pitchClass,
  midiAt,
  mod,
  openStringMidi,
  positionsOfPitchClass,
} from '@/theory';
import { NATURAL_PITCH_CLASSES } from './quizLogic';

type Guides = 'naturals' | 'none';

export function Explorer({ maxFret }: { maxFret: number }) {
  const { fmt, tuning } = usePreferences();
  const [root, setRoot] = useState<Note>(note(5)); // La
  const pc = pitchClass(root);
  const setPc = (p: number) => setRoot(enharmonicNames(p)[0]!);
  const [guides, setGuides] = useState<Guides>('naturals');

  const names = (p: number) => enharmonicNames(p).map(fmt).join(' / ');
  const positions = useMemo(() => positionsOfPitchClass(pc, maxFret, tuning), [pc, maxFret, tuning]);

  const marks = useMemo<FretMark[]>(() => {
    const out: FretMark[] = [];
    if (guides === 'naturals') {
      for (const np of NATURAL_PITCH_CLASSES) {
        if (np === pc) continue;
        for (const p of positionsOfPitchClass(np, maxFret, tuning))
          out.push({ ...p, variant: 'ghost', label: fmt(enharmonicNames(np)[0]!) });
      }
    }
    const label = fmt(enharmonicNames(pc)[0]!);
    for (const p of positions) out.push({ ...p, variant: 'root', label });
    return out;
  }, [guides, pc, positions, maxFret, fmt, tuning]);

  const onPositionClick = (p: FretPosition) => {
    const midi = midiAt(p.string, p.fret, tuning);
    setPc(mod(midi, 12));
    playNote(midi);
  };

  const byString = STRING_NUMBERS.map((s) => ({
    string: s,
    open: fmt(enharmonicNames(mod(openStringMidi(s, tuning), 12))[0]!),
    frets: positions.filter((p) => p.string === s).map((p) => p.fret),
  }));

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <span className="eyebrow">Note</span>
          <RootPicker
            value={root}
            onChange={(n) => {
              setRoot(n);
              playNote(48 + pitchClass(n)); // octave de Do3
            }}
          />
        </div>
        <div className="field">
          <span className="eyebrow">Repères</span>
          <Segmented
            label="Repères sur le manche"
            value={guides}
            onChange={setGuides}
            options={[
              { value: 'naturals', label: 'Notes naturelles' },
              { value: 'none', label: 'Aucun' },
            ]}
          />
        </div>
      </div>
      <div className="tool-body">
        <Fretboard
          marks={marks}
          maxFret={maxFret}
          onPositionClick={onPositionClick}
          ariaLabel={`Manche de guitare : toutes les positions de ${names(pc)}`}
        />
        <div className="legend">
          <div className="mn-name">
            {names(pc)}
            <small>
              {positions.length} positions, frettes 0 à {maxFret}
            </small>
          </div>
          <span className="mn-hint">Clique une case du manche : tu entends la note et tu vois ses autres positions.</span>
        </div>
        <div className="mn-positions">
          {byString.map((r) => (
            <div key={r.string}>
              <b>
                Corde {r.string} · {r.open}
              </b>
              {r.frets.length ? r.frets.map((f) => (f === 0 ? 'à vide' : f)).join(' · ') : '—'}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
