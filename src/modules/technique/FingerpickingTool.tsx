import { useEffect, useMemo, useRef, useState } from 'react';
import { audioNow, playNote, stopAll } from '@/audio/engine';
import { Metronome } from '@/audio/metronome';
import { clampBpm } from '@/audio/beatClock';
import { loadJson, saveJson } from '@/app/storage';
import { usePreferences } from '@/app/preferences';
import { simplestPosition } from '@/data/chordPositions';
import { FINGER_PATTERNS, ROLE_FINGER, resolvePattern } from '@/data/fingerPatterns';
import { CHORD_SETS } from '@/modules/shared/chordSets';
import { ChipGroup } from '@/ui/Controls';
import { CHORD_TYPES, chordSymbol, midiAt } from '@/theory';
import { type TabNote, TabStaff } from './TabStaff';

interface Saved {
  bpm: number;
  pattern: string;
  chordSet: string;
}
const DEFAULTS: Saved = { bpm: 70, pattern: 'pima', chordSet: 'am' };

export function FingerpickingTool() {
  const { notation, expert } = usePreferences();
  const [saved, setSaved] = useState<Saved>(() => ({ ...DEFAULTS, ...loadJson<Partial<Saved>>('technique.fingerpicking', {}) }));
  const [running, setRunning] = useState(false);
  const [now, setNow] = useState<{ step: number; bar: number } | null>(null);
  const patterns = FINGER_PATTERNS.filter((p) => expert || p.level < 3);
  const pattern = patterns.find((p) => p.id === saved.pattern) ?? patterns[0]!;
  const chords = useMemo(() => (CHORD_SETS.find((c) => c.id === saved.chordSet) ?? CHORD_SETS[0]!).chords(), [saved.chordSet]);
  const update = (patch: Partial<Saved>) =>
    setSaved((s) => {
      const n = { ...s, ...patch };
      saveJson('technique.fingerpicking', n);
      return n;
    });

  const live = useRef({ pattern, chords, bar: 0 });
  live.current.pattern = pattern;
  live.current.chords = chords;
  const metro = useRef<Metronome | null>(null);
  const runningRef = useRef(running);
  runningRef.current = running;
  const config = { bpm: saved.bpm, beatsPerBar: pattern.beats, subdivision: pattern.perBeat, accent: true, volume: 0.35 };

  useEffect(() => {
    metro.current = new Metronome(
      (t) => setNow({ step: t.beat * live.current.pattern.perBeat + t.sub, bar: live.current.bar }),
      (t) => {
        const { pattern: pt, chords: cs } = live.current;
        const step = t.beat * pt.perBeat + t.sub;
        if (step === 0) live.current.bar += 1;
        const chord = cs[(live.current.bar - 1) % cs.length];
        const pos = chord?.type ? simplestPosition(chord.root, chord.type) : undefined;
        if (!pos) return;
        const s = resolvePattern(pt, pos.voicing)[step];
        const fret = s ? pos.voicing.frets[[6, 5, 4, 3, 2, 1].indexOf(s)] : null;
        if (s && fret !== null && fret !== undefined)
          playNote(midiAt(s, fret), { delay: Math.max(0, t.time - audioNow()), gain: step === 0 ? 1 : 0.8 });
      },
    );
    metro.current.onHalt = () => {
      setRunning(false);
      setNow(null);
    };
    return () => metro.current?.stop();
  }, []);
  useEffect(() => {
    if (runningRef.current) metro.current?.update(config);
  });

  const toggle = () => {
    if (running) {
      metro.current?.stop();
      stopAll();
      setRunning(false);
      setNow(null);
      return;
    }
    live.current.bar = 0;
    metro.current?.start(config);
    setRunning(true);
  };

  const chordIdx = now && chords.length ? (now.bar - 1 + chords.length) % chords.length : 0;
  const shown = chords[chordIdx]!;
  const pos = shown.type ? simplestPosition(shown.root, shown.type) : undefined;
  const columns: TabNote[][] = pos
    ? resolvePattern(pattern, pos.voicing).map((s) =>
        s ? [{ string: s, fret: pos.voicing.frets[[6, 5, 4, 3, 2, 1].indexOf(s)] ?? null }] : [],
      )
    : [];
  const fingers = pattern.steps.map((r) => ROLE_FINGER[String(r)]!);

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <span className="eyebrow">Motif</span>
          <ChipGroup
            label="Motif d’arpège"
            value={pattern.id}
            onChange={(v) => update({ pattern: v })}
            options={patterns.map((p) => ({ value: p.id, label: p.name }))}
          />
        </div>
        <div className="field">
          <span className="eyebrow">Accords</span>
          <ChipGroup
            label="Accords"
            value={saved.chordSet}
            onChange={(v) => update({ chordSet: v })}
            options={CHORD_SETS.map((c) => ({ value: c.id, label: c.label }))}
          />
        </div>
      </div>
      <div className="tool-body">
        <p className="eyebrow">{shown.type ? chordSymbol(shown.root, CHORD_TYPES[shown.type], notation) : ''} — notes jouées</p>
        <TabStaff columns={columns} footer={fingers} active={now?.step ?? null} ariaLabel={`Tablature du motif ${pattern.name}`} />
        <p className="legend-text">Sous la tablature, main droite : p pouce, i index, m majeur, a annulaire.</p>
        <p style={{ marginTop: 'var(--s-4)' }}>{pattern.summary}</p>
        <p className="legend-text">{pattern.tip}</p>
      </div>
      <div className="legend">
        <div className="bpm-line">
          <button type="button" className="btn ghost" onClick={() => update({ bpm: clampBpm(saved.bpm - 5) })} aria-label="Ralentir">
            −
          </button>
          <label className="bpm-field">
            <b>{saved.bpm}</b> BPM
            <input
              type="range"
              min={40}
              max={140}
              value={saved.bpm}
              onChange={(e) => update({ bpm: clampBpm(Number(e.target.value)) })}
              aria-label="Tempo"
            />
          </label>
          <button type="button" className="btn ghost" onClick={() => update({ bpm: clampBpm(saved.bpm + 5) })} aria-label="Accélérer">
            +
          </button>
        </div>
        <button type="button" className="btn" onClick={toggle}>
          {running ? '■ Arrêter' : '▶ Lancer'}
        </button>
      </div>
    </div>
  );
}
