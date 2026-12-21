import './scales.css';
import { RootPicker } from '@/modules/shared/RootPicker';
import { PlayButton } from '@/ui/PlayButton';
import { useMemo, useState } from 'react';
import { playNote, playSequence } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { SCALE_INFO } from '@/data/scaleInfo';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import {
  type Note,
  note,
  SCALES,
  type FretPosition,
  type ScaleId,
  degreeLabel,
  midiAt,
  mod,
  pitchClass,
  scaleBoxes,
  scaleRunMidi,
  scaleTones,
} from '@/theory';

const SCALE_ORDER: ScaleId[] = ['pentatonicMinor', 'pentatonicMajor', 'major', 'naturalMinor', 'blues'];
/** Modes : réservés au mode expert. */
const EXPERT_SCALES: ScaleId[] = ['dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', 'harmonicMinor'];

export function ScalesModule() {
  const { fmt, expert } = usePreferences();
  const [root, setRoot] = useState<Note>(note(5)); // La
  const pc = pitchClass(root);
  const [scaleChoice, setScaleId] = useState<ScaleId>('pentatonicMinor');
  const scaleOrder = expert ? [...SCALE_ORDER, ...EXPERT_SCALES] : SCALE_ORDER;
  const scaleId = scaleOrder.includes(scaleChoice) ? scaleChoice : 'pentatonicMinor';
  const [labels, setLabels] = useState<'notes' | 'degrees'>('notes');
  const [boxIndex, setBoxIndex] = useState(-1); // -1 = tout le manche
  const [others, setOthers] = useState(true); // montrer les autres boîtes en filigrane
  const scale = SCALES[scaleId];
  const tones = useMemo(() => scaleTones(root, scale), [root, scale]);
  const boxes = useMemo(() => scaleBoxes(root, scale), [root, scale]);
  const box = boxIndex >= 0 ? boxes[Math.min(boxIndex, boxes.length - 1)] : undefined;

  const marks = useMemo<FretMark[]>(() => {
    const byPc = new Map(tones.map((t) => [pitchClass(t.note), t] as const));
    const inBox = box ? new Set(box.positions.map((p) => `${p.string}:${p.fret}`)) : null;
    const out: FretMark[] = [];
    for (let s = 1; s <= 6; s++)
      for (let f = 0; f <= 12; f++) {
        const tone = byPc.get(mod(midiAt(s as 1, f), 12));
        if (!tone) continue;
        const outside = inBox !== null && !inBox.has(`${s}:${f}`);
        if (outside && !others) continue;
        out.push({
          string: s as 1,
          fret: f,
          variant: outside ? 'ghost' : tone.interval.semitones === 0 ? 'root' : 'note',
          label: labels === 'notes' ? fmt(tone.note) : degreeLabel(tone.interval),
        });
      }
    return out;
  }, [tones, box, labels, fmt, others]);

  const rootMidi = 48 + pc; // Do3 + hauteur
  const playScale = (down: boolean) => {
    const run = scaleRunMidi(rootMidi, scale);
    playSequence(down ? [...run].reverse() : run, 330);
  };
  const onPositionClick = (p: FretPosition) => playNote(midiAt(p.string, p.fret));

  const steps = scale.intervals.map((iv, i) => (scale.intervals[i + 1]?.semitones ?? 12) - iv.semitones);
  const stepName = (n: number) => (n === 1 ? '½' : n === 2 ? '1' : n === 3 ? '1½' : String(n / 2));

  return (
    <>
      <div className="page-title">
        <h1>Les gammes</h1>
      </div>
      <div className="tool">
        <div className="tool-head">
          <div className="field">
            <span className="eyebrow">Fondamentale</span>
            <RootPicker value={root} onChange={setRoot} />
          </div>
          <div className="field">
            <span className="eyebrow">Gamme</span>
            <ChipGroup
              label="Gamme"
              value={scaleId}
              onChange={(v) => {
                setScaleId(v);
                setBoxIndex(-1);
              }}
              options={scaleOrder.map((id) => ({ value: id, label: SCALES[id].name }))}
            />
          </div>
        </div>
        <div className="tool-head">
          <div className="field">
            <span className="eyebrow">Zone</span>
            <ChipGroup
              label="Zone du manche"
              value={boxIndex}
              onChange={setBoxIndex}
              options={[{ value: -1, label: 'Tout le manche' }, ...boxes.map((b, i) => ({ value: i, label: `Frettes ${b.from}–${b.to}` }))]}
            />
          </div>
          {box && (
            <div className="field">
              <span className="eyebrow">Autres zones</span>
              <Segmented
                label="Autres zones"
                value={others ? 'on' : 'off'}
                onChange={(v) => setOthers(v === 'on')}
                options={[
                  { value: 'on', label: 'En filigrane' },
                  { value: 'off', label: 'Cachées' },
                ]}
              />
            </div>
          )}
          <div className="field">
            <span className="eyebrow">Étiquettes</span>
            <Segmented
              label="Étiquettes"
              value={labels}
              onChange={setLabels}
              options={[
                { value: 'notes', label: 'Notes' },
                { value: 'degrees', label: 'Degrés' },
              ]}
            />
          </div>
        </div>
        <Fretboard marks={marks} onPositionClick={onPositionClick} ariaLabel={`${SCALES[scaleId].name} de ${fmt(root)} sur le manche`} />
        <div className="legend">
          <div className="sc-name">
            {fmt(root)} — {scale.name.toLowerCase()}
          </div>
          <div className="sc-actions">
            <PlayButton start={() => playScale(false)}>▶ Monter</PlayButton>
            <PlayButton className="btn ghost" start={() => playScale(true)}>
              ▶ Descendre
            </PlayButton>
          </div>
        </div>
      </div>
      <div className="sc-facts">
        <div>
          <p className="eyebrow">Les notes</p>
          <p className="sc-notes">{tones.map((t) => fmt(t.note)).join(' · ')}</p>
          <p className="sc-small">Degrés : {tones.map((t) => degreeLabel(t.interval)).join(' · ')}</p>
          <p className="sc-small">Écarts en tons : {steps.map(stepName).join(' – ')}</p>
        </div>
        <div>
          <p className="eyebrow">À quoi ça sert</p>
          <p>{SCALE_INFO[scaleId].use}</p>
          <p className="sc-small">{SCALE_INFO[scaleId].tip}</p>
        </div>
      </div>
    </>
  );
}
