import './rhythm.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { audioNow, playChord, stopAll } from '@/audio/engine';
import { clampBpm, tempoName } from '@/audio/beatClock';
import { Metronome } from '@/audio/metronome';
import { loadJson, saveJson } from '@/app/storage';
import { usePreferences } from '@/app/preferences';
import { simplestPosition } from '@/data/chordPositions';
import { STRUM_PATTERNS, slotLabels } from '@/data/strumPatterns';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { CHORD_SETS } from '@/modules/shared/chordSets';
import { CHORD_TYPES, chordSymbol, voicingMidi } from '@/theory';

interface Saved {
  bpm: number;
  pattern: string;
  chordSet: string;
  click: boolean;
}
const DEFAULTS: Saved = { bpm: 80, pattern: 'folk', chordSet: 'pop-g', click: true };

export function RhythmModule() {
  const { notation, expert } = usePreferences();
  const [saved, setSaved] = useState<Saved>(() => ({ ...DEFAULTS, ...loadJson<Partial<Saved>>('rhythm.player', {}) }));
  const [running, setRunning] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [current, setCurrent] = useState<{ slot: number; bar: number } | null>(null);
  // Les rythmiques de niveau 3 (shuffle, triolets, rock soutenu) sont réservées au mode expert.
  const patterns = STRUM_PATTERNS.filter((p) => expert || p.level < 3);
  const pattern = patterns.find((p) => p.id === saved.pattern) ?? patterns[0]!;
  const chords = useMemo(() => (CHORD_SETS.find((c) => c.id === saved.chordSet) ?? CHORD_SETS[0]!).chords(), [saved.chordSet]);

  // Valeurs lues par le métronome : dans une ref, pour que changer de rythmique ne coupe pas la lecture.
  const live = useRef({ pattern, chords, bar: 0 });
  live.current.pattern = pattern;
  live.current.chords = chords;
  const metro = useRef<Metronome | null>(null);
  const runningRef = useRef(running);
  runningRef.current = running;

  const update = (patch: Partial<Saved>) =>
    setSaved((s) => {
      const n = { ...s, ...patch };
      saveJson('rhythm.player', n);
      return n;
    });
  const config = { bpm: saved.bpm, beatsPerBar: pattern.beats, subdivision: pattern.perBeat, accent: true, volume: saved.click ? 0.5 : 0 };

  useEffect(() => {
    metro.current = new Metronome(
      (t) => setCurrent({ slot: t.beat * live.current.pattern.perBeat + t.sub, bar: live.current.bar }),
      (t) => {
        const { pattern: pt, chords: cs } = live.current;
        const slot = t.beat * pt.perBeat + t.sub;
        if (slot === 0) live.current.bar += 1;
        const stroke = pt.slots[slot];
        const chord = cs[(live.current.bar - 1) % cs.length];
        const pos = stroke && chord?.type ? simplestPosition(chord.root, chord.type) : undefined;
        if (!stroke || !pos) return;
        const downbeat = stroke === 'D' && slot % pt.perBeat === 0;
        playChord(voicingMidi(pos.voicing), {
          direction: stroke === 'D' ? 'down' : 'up',
          strumMs: stroke === 'D' ? 22 : 14,
          delay: Math.max(0, t.time - audioNow()),
          gain: downbeat ? 0.85 : stroke === 'D' ? 0.7 : 0.5,
        });
      },
    );
    metro.current.onHalt = () => {
      setRunning(false);
      setCurrent(null);
    };
    return () => metro.current?.stop();
  }, []);

  // Tempo, clic ou nombre de temps modifiés pendant la lecture : on met à jour l'horloge en cours.
  useEffect(() => {
    if (runningRef.current) metro.current?.update(config);
  });

  const toggle = () => {
    if (runningRef.current) {
      metro.current?.stop();
      stopAll();
      setRunning(false);
      setCurrent(null);
      return;
    }
    live.current.bar = 0;
    metro.current?.start(config);
    setRunning(true);
  };
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        toggleRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const commitDraft = () => {
    if (draft === null) return;
    const n = Number.parseInt(draft, 10);
    if (Number.isFinite(n)) update({ bpm: clampBpm(n) });
    setDraft(null);
  };

  const labels = slotLabels(pattern.beats, pattern.perBeat);
  const chordIndex = current && chords.length ? (((current.bar - 1) % chords.length) + chords.length) % chords.length : 0;

  return (
    <>
      <div className="page-title">
        <h1>Le rythme</h1>
      </div>
      <div className="tool">
        <div className="tool-head">
          <div className="field">
            <span className="eyebrow">Rythmique</span>
            <ChipGroup
              label="Rythmique"
              value={pattern.id}
              onChange={(v) => update({ pattern: v })}
              options={patterns.map((p) => ({ value: p.id, label: p.name }))}
            />
          </div>
        </div>
        <div className="tool-head">
          <div className="field">
            <span className="eyebrow">Accords</span>
            <ChipGroup
              label="Accords joués"
              value={saved.chordSet}
              onChange={(v) => update({ chordSet: v })}
              options={CHORD_SETS.map((c) => ({ value: c.id, label: c.label }))}
            />
          </div>
        </div>
        <div className="tool-body">
          <div
            className="rh-strum"
            role="img"
            aria-label={`Rythmique ${pattern.name} : ${pattern.summary}`}
            style={{ gridTemplateColumns: `repeat(${pattern.slots.length}, minmax(0, 1fr))` }}
          >
            {pattern.slots.map((s, i) => (
              <div key={i} className="rh-slot" data-on={current?.slot === i} data-beat={i % pattern.perBeat === 0}>
                <span className="rh-count">{labels[i]}</span>
                <span className={'rh-arrow' + (s ? '' : ' none')}>{s === 'D' ? '↓' : s === 'U' ? '↑' : '·'}</span>
              </div>
            ))}
          </div>
          <p className="rh-text">{pattern.summary}</p>
          <p className="rh-text rh-small">{pattern.tip}</p>
          <div className="rh-chords" aria-label="Accords de la grille">
            {chords.map((c, i) => (
              <span key={i} className="prog-chord" data-on={running && i === chordIndex}>
                {c.type ? chordSymbol(c.root, CHORD_TYPES[c.type], notation) : c.symbol}
              </span>
            ))}
          </div>
        </div>
        <div className="legend rh-foot">
          <div className="rh-tempo">
            <button type="button" className="btn ghost" onClick={() => update({ bpm: clampBpm(saved.bpm - 5) })} aria-label="Moins 5 BPM">
              −5
            </button>
            <div className="rh-bpm">
              <input
                className="rh-bpm-input"
                inputMode="numeric"
                aria-label="Tempo en battements par minute"
                value={draft ?? String(saved.bpm)}
                onFocus={(e) => {
                  setDraft(String(saved.bpm));
                  e.currentTarget.select();
                }}
                onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
                onBlur={commitDraft}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur();
                  if (e.key === 'Escape') {
                    setDraft(null);
                    e.currentTarget.blur();
                  }
                  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    setDraft(null);
                    update({ bpm: clampBpm(saved.bpm + (e.key === 'ArrowUp' ? 1 : -1)) });
                  }
                }}
              />
              <span>BPM</span>
            </div>
            <button type="button" className="btn ghost" onClick={() => update({ bpm: clampBpm(saved.bpm + 5) })} aria-label="Plus 5 BPM">
              +5
            </button>
            <input
              type="range"
              min={40}
              max={160}
              value={Math.min(160, Math.max(40, saved.bpm))}
              onChange={(e) => update({ bpm: clampBpm(Number(e.target.value)) })}
              aria-label="Tempo (curseur)"
            />
            <span className="rh-tempo-name">{tempoName(saved.bpm)}</span>
          </div>
          <div className="rh-click">
            <span className="eyebrow">Clic</span>
            <Segmented
              label="Clic"
              value={saved.click ? 'on' : 'off'}
              onChange={(v) => update({ click: v === 'on' })}
              options={[
                { value: 'on', label: 'Avec' },
                { value: 'off', label: 'Sans' },
              ]}
            />
          </div>
          <button type="button" className="btn" onClick={toggle} aria-pressed={running}>
            {running ? '■ Arrêter' : '▶ Lancer'}
          </button>
        </div>
      </div>
      <p className="rh-small">
        Commence lentement (60 BPM). Quand c’est propre cinq fois de suite, monte de 5 BPM. Espace : lancer / arrêter.
      </p>
    </>
  );
}
