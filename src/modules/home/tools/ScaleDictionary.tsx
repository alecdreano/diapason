import { useMemo, useState } from 'react';
import './dictionary.css';
import { usePreferences } from '@/app/preferences';
import { playNote, playSequence } from '@/audio/engine';
import { RootPicker } from '@/modules/shared/RootPicker';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { type FretMark, Fretboard } from '@/ui/Fretboard';
import { PlayButton } from '@/ui/PlayButton';
import {
  type FretPosition,
  type Note,
  SCALES,
  type ScaleId,
  degreeLabel,
  midiAt,
  mod,
  pitchClass,
  scaleRunMidi,
  scaleTones,
} from '@/theory';

const SIMPLE: ScaleId[] = ['pentatonicMinor', 'pentatonicMajor', 'major', 'naturalMinor', 'blues'];
const EXPERT: ScaleId[] = ['dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', 'harmonicMinor'];

/** Dictionnaire de gammes : à gauche les choix, à droite le résultat. On part de rien. */
export function ScaleDictionary() {
  const { fmt, expert } = usePreferences();
  const [root, setRoot] = useState<Note | null>(null);
  const [id, setId] = useState<ScaleId | null>(null);
  const [labels, setLabels] = useState<'notes' | 'degrees'>('notes');
  const list = expert ? [...SIMPLE, ...EXPERT] : SIMPLE;
  const scale = id ? SCALES[id] : null;
  const tones = useMemo(() => (root && scale ? scaleTones(root, scale) : []), [root, scale]);
  const marks = useMemo<FretMark[]>(() => {
    const byPc = new Map(tones.map((t) => [pitchClass(t.note), t] as const));
    const out: FretMark[] = [];
    for (let s = 1; s <= 6; s++)
      for (let f = 0; f <= 12; f++) {
        const tone = byPc.get(mod(midiAt(s as 1, f), 12));
        if (!tone) continue;
        out.push({
          string: s as 1,
          fret: f,
          variant: tone.interval.semitones === 0 ? 'root' : 'note',
          label: labels === 'notes' ? fmt(tone.note) : degreeLabel(tone.interval),
        });
      }
    return out;
  }, [tones, labels, fmt]);

  return (
    <div className="dict2">
      <aside className="dict2-side">
        <div className="dict2-block">
          <span className="eyebrow">Fondamentale</span>
          <RootPicker value={root} onChange={setRoot} />
        </div>
        <div className="dict2-block">
          <span className="eyebrow">Gamme</span>
          <ChipGroup
            label="Gamme"
            value={id as ScaleId}
            onChange={setId}
            options={list.map((s) => ({ value: s, label: SCALES[s].name }))}
          />
        </div>
      </aside>

      <section className="dict2-main" aria-live="polite">
        {!root || !scale ? (
          <div className="dict2-empty">
            <span aria-hidden="true">♪</span>
            <p>Choisis une fondamentale et une gamme.</p>
          </div>
        ) : (
          <>
            <header className="dict2-hero">
              <h3 className="dict-name">
                {fmt(root)} <span>{scale.name.toLowerCase()}</span>
              </h3>
              <ul className="dict-notes" aria-label="Notes de la gamme">
                {tones.map((t, i) => (
                  <li key={i} data-root={i === 0}>
                    <b>{fmt(t.note)}</b>
                    <small>{degreeLabel(t.interval)}</small>
                  </li>
                ))}
              </ul>
            </header>
            <div className="dict-board">
              <Fretboard
                marks={marks}
                maxFret={12}
                onPositionClick={(p: FretPosition) => playNote(midiAt(p.string, p.fret))}
                ariaLabel={`Manche : ${scale.name} de ${fmt(root)}`}
              />
            </div>
            <div className="dict-actions">
              <PlayButton start={() => playSequence(scaleRunMidi(48 + pitchClass(root), scale), 330)}>Écouter la gamme</PlayButton>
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
          </>
        )}
      </section>
    </div>
  );
}
