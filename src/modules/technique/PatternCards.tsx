import { useMemo, useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import { usePreferences } from '@/app/preferences';
import { playChord, playNote } from '@/audio/engine';
import { simplestPosition } from '@/data/chordPositions';
import { type FingerPattern, ROLE_FINGER, fingerPatternText, resolvePattern } from '@/data/fingerPatterns';
import { type StrumPattern, slotLabels, strumText } from '@/data/strumPatterns';
import { useI18n } from '@/i18n';
import { LevelBadge } from '@/modules/shared/levels';
import { CHORD_SETS, chordSetLabel } from '@/modules/shared/chordSets';
import { CHORD_TYPES, chordSymbol, midiAt, voicingMidi } from '@/theory';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { type TabNote, TabStaff } from './TabStaff';
import { usePatternPlayer } from './usePatternPlayer';
import './rhythm.css';

/** Tempo de départ conseillé et objectif, selon le niveau du motif. */
const STRUM_BPM = { 1: { start: 60, target: 90 }, 2: { start: 70, target: 105 }, 3: { start: 80, target: 120 } } as const;
const FINGER_BPM = { 1: { start: 50, target: 80 }, 2: { start: 60, target: 95 }, 3: { start: 70, target: 110 } } as const;

const bestKey = (kind: string, id: string) => `technique.best.${kind}.${id}`;

/** Carte de motif : même habillage que les exercices (tête repliable, tempo, clic, « je le joue proprement »). */
function CardShell({
  kind,
  id,
  level,
  title,
  goal,
  target,
  start,
  open,
  onToggle,
  children,
  controls,
  bpm,
}: {
  kind: string;
  id: string;
  level: 1 | 2 | 3;
  title: string;
  goal: string;
  target: number;
  start: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  controls: React.ReactNode;
  bpm: number;
}) {
  const { t } = useI18n();
  const [best, setBest] = useState<number>(() => loadJson<number>(bestKey(kind, id), 0));
  const mastered = best >= target;
  const saveBest = () => {
    const next = Math.max(best, bpm);
    setBest(next);
    saveJson(bestKey(kind, id), next);
  };
  return (
    <article className={'ex-card' + (open ? ' open' : '') + (mastered ? ' mastered' : '')}>
      <button type="button" className="ex-head" aria-expanded={open} onClick={onToggle}>
        <LevelBadge level={level} />
        <span className="ex-title">
          <b>{title}</b>
          <span>{goal}</span>
        </span>
        <span className="ex-best">
          {mastered ? t('technique.ex.mastered') : best ? t('technique.ex.best', { best, target }) : t('technique.ex.goal', { target })}
        </span>
      </button>
      {open && (
        <div className="ex-body">
          {children}
          <div className="ex-controls">{controls}</div>
          <div className="ex-foot">
            <p className="muted small">{t('technique.ex.startAt', { start })}</p>
            <button type="button" className="chip" onClick={saveBest}>
              {t('technique.ex.playedCleanly', { bpm })}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

/** Commandes communes : lancer/couper, tempo, +5, clic, grille d'accords. */
function Controls({
  running,
  toggle,
  bpm,
  setBpm,
  min,
  max,
  click,
  setClick,
  chordSet,
  setChordSet,
}: {
  running: boolean;
  toggle: () => void;
  bpm: number;
  setBpm: (n: number) => void;
  min: number;
  max: number;
  click: boolean;
  setClick: (v: boolean) => void;
  chordSet: string;
  setChordSet: (id: string) => void;
}) {
  const { t, tr, locale } = useI18n();
  return (
    <>
      <button type="button" className="btn" onClick={toggle} aria-pressed={running}>
        {running ? t('rhythm.stop') : t('rhythm.start')}
      </button>
      <label className="ex-tempo">
        <span>{tr('technique.ex.tempo', { bpm })}</span>
        <input
          type="range"
          min={min}
          max={max}
          value={Math.min(max, Math.max(min, bpm))}
          onChange={(e) => setBpm(Number(e.target.value))}
          aria-label={t('technique.ex.tempoLabel')}
        />
      </label>
      <button type="button" className="chip" onClick={() => setBpm(Math.min(240, bpm + 5))}>
        +5
      </button>
      <Segmented
        pill
        label={t('technique.ex.click')}
        value={click ? 'on' : 'off'}
        onChange={(v) => setClick(v === 'on')}
        options={[
          { value: 'on', label: t('technique.ex.clickOn') },
          { value: 'off', label: t('technique.ex.clickOff') },
        ]}
      />
      <ChipGroup
        pill
        label={t('rhythm.chordsAria')}
        value={chordSet}
        onChange={setChordSet}
        options={CHORD_SETS.map((c) => ({ value: c.id, label: chordSetLabel(c, locale) }))}
      />
    </>
  );
}

/** Grille d'accords et réglages partagés par tous les motifs d'un même type (mémorisés). */
function useShared(key: string, defaults: { chordSet: string; click: boolean }) {
  const [s, setS] = useState(() => ({ ...defaults, ...loadJson<Partial<typeof defaults>>(key, {}) }));
  const update = (patch: Partial<typeof defaults>) =>
    setS((cur) => {
      const n = { ...cur, ...patch };
      saveJson(key, n);
      return n;
    });
  const chords = useMemo(() => (CHORD_SETS.find((c) => c.id === s.chordSet) ?? CHORD_SETS[0]!).chords(), [s.chordSet]);
  return { ...s, update, chords };
}

export function StrumCard({ p, open, onToggle }: { p: StrumPattern; open: boolean; onToggle: () => void }) {
  const { t, locale } = useI18n();
  const { notation } = usePreferences();
  const text = strumText(p, locale);
  // Doubles croches : deux fois plus de coups par temps, donc un tempo plus bas.
  const range = p.perBeat === 4 ? { start: 65, target: 90 } : STRUM_BPM[p.level];
  const shared = useShared('technique.strum', { chordSet: 'pop-g', click: true });
  const [bpm, setBpm] = useState<number>(range.start);
  const player = usePatternPlayer({
    bpm,
    beats: p.beats,
    perBeat: p.perBeat,
    click: shared.click,
    play: (step, bar, delay) => {
      const stroke = p.slots[step];
      const chord = shared.chords[(bar - 1) % shared.chords.length];
      const pos = stroke && chord?.type ? simplestPosition(chord.root, chord.type) : undefined;
      if (!stroke || !pos) return;
      const downbeat = stroke === 'D' && step % p.perBeat === 0;
      playChord(voicingMidi(pos.voicing), {
        direction: stroke === 'D' ? 'down' : 'up',
        strumMs: stroke === 'D' ? 22 : 14,
        delay,
        gain: downbeat ? 0.85 : stroke === 'D' ? 0.7 : 0.5,
      });
    },
  });
  const labels = slotLabels(p.beats, p.perBeat, locale);
  const chordIndex = player.now && shared.chords.length ? (player.now.bar - 1 + shared.chords.length) % shared.chords.length : 0;
  return (
    <CardShell
      kind="strum"
      id={p.id}
      level={p.level}
      title={text.name}
      goal={text.summary}
      target={range.target}
      start={range.start}
      open={open}
      onToggle={onToggle}
      bpm={bpm}
      controls={
        <Controls
          running={player.running}
          toggle={player.toggle}
          bpm={bpm}
          setBpm={setBpm}
          min={Math.max(30, range.start - 20)}
          max={range.target + 20}
          click={shared.click}
          setClick={(click) => shared.update({ click })}
          chordSet={shared.chordSet}
          setChordSet={(chordSet) => shared.update({ chordSet })}
        />
      }
    >
      <div
        className="rh-strum"
        role="img"
        aria-label={t('rhythm.patternAria', { name: text.name, summary: text.summary })}
        style={{ gridTemplateColumns: `repeat(${p.slots.length}, minmax(var(--rh-slot-min, 0px), 1fr))` }}
      >
        {p.slots.map((s, i) => (
          <div key={i} className="rh-slot" data-on={player.now?.step === i} data-beat={i % p.perBeat === 0}>
            <span className="rh-count">{labels[i]}</span>
            <span className={'rh-arrow' + (s ? '' : ' none')}>{s === 'D' ? '↓' : s === 'U' ? '↑' : '·'}</span>
          </div>
        ))}
      </div>
      <div className="rh-chords" aria-label={t('rhythm.gridAria')}>
        {shared.chords.map((c, i) => (
          <span key={i} className="prog-chord" data-on={player.running && i === chordIndex}>
            {c.type ? chordSymbol(c.root, CHORD_TYPES[c.type], notation) : c.symbol}
          </span>
        ))}
      </div>
      <div className="ex-text">
        <ul className="ex-tips">
          <li>{text.tip}</li>
        </ul>
      </div>
    </CardShell>
  );
}

export function FingerCard({ p, open, onToggle }: { p: FingerPattern; open: boolean; onToggle: () => void }) {
  const { t, locale } = useI18n();
  const { notation } = usePreferences();
  const text = fingerPatternText(locale, p);
  const range = FINGER_BPM[p.level];
  const shared = useShared('technique.fingerpicking', { chordSet: 'am', click: true });
  const [bpm, setBpm] = useState<number>(range.start);
  const player = usePatternPlayer({
    bpm,
    beats: p.beats,
    perBeat: p.perBeat,
    click: shared.click,
    play: (step, bar, delay) => {
      const chord = shared.chords[(bar - 1) % shared.chords.length];
      const pos = chord?.type ? simplestPosition(chord.root, chord.type) : undefined;
      if (!pos) return;
      const s = resolvePattern(p, pos.voicing)[step];
      const fret = s ? pos.voicing.frets[[6, 5, 4, 3, 2, 1].indexOf(s)] : null;
      if (s && fret !== null && fret !== undefined) playNote(midiAt(s, fret), { delay, gain: step === 0 ? 1 : 0.8 });
    },
  });
  const chordIdx = player.now && shared.chords.length ? (player.now.bar - 1 + shared.chords.length) % shared.chords.length : 0;
  const shown = shared.chords[chordIdx]!;
  const pos = shown.type ? simplestPosition(shown.root, shown.type) : undefined;
  const columns: TabNote[][] = pos
    ? resolvePattern(p, pos.voicing).map((s) => (s ? [{ string: s, fret: pos.voicing.frets[[6, 5, 4, 3, 2, 1].indexOf(s)] ?? null }] : []))
    : [];
  const fingers = p.steps.map((r) => ROLE_FINGER[String(r)]!);
  return (
    <CardShell
      kind="finger"
      id={p.id}
      level={p.level}
      title={text.name}
      goal={text.summary}
      target={range.target}
      start={range.start}
      open={open}
      onToggle={onToggle}
      bpm={bpm}
      controls={
        <Controls
          running={player.running}
          toggle={player.toggle}
          bpm={bpm}
          setBpm={setBpm}
          min={Math.max(30, range.start - 20)}
          max={range.target + 20}
          click={shared.click}
          setClick={(click) => shared.update({ click })}
          chordSet={shared.chordSet}
          setChordSet={(chordSet) => shared.update({ chordSet })}
        />
      }
    >
      <p className="eyebrow">
        {t('technique.fp.notesPlayed', { chord: shown.type ? chordSymbol(shown.root, CHORD_TYPES[shown.type], notation) : '' })}
      </p>
      <TabStaff
        columns={columns}
        footer={fingers}
        active={player.now?.step ?? null}
        ariaLabel={t('technique.fp.tabLabel', { name: text.name })}
      />
      <p className="legend-text">{t('technique.fp.fingers')}</p>
      <div className="ex-text">
        <ul className="ex-tips">
          <li>{text.tip}</li>
        </ul>
      </div>
    </CardShell>
  );
}
