import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './backing.css';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { type BackingPlan, type BackingPlayer, createBackingPlayer } from '@/audio/backing';
import {
  BACKING_BPM_MAX,
  BACKING_BPM_MIN,
  GRIDS,
  GRID_SCALES,
  GRID_ORDER,
  type GridId,
  STYLES,
  STYLE_ORDER,
  type StyleId,
  clampBackingBpm,
  resolveGrid,
  slotRoot,
} from '@/data/backing';
import { useI18n } from '@/i18n';
import { RootPicker } from '@/modules/shared/RootPicker';
import { ChipGroup } from '@/ui/Controls';
import { scaleName } from '@/i18n/names';
import { type FretMark, Fretboard } from '@/ui/Fretboard';
import { DegreeLegend } from '@/ui/DegreeLegend';
import { CHORD_TYPES, COMMON_ROOTS, type Note, SCALES, degreeLabel, midiAt, mod, pitchClass, scaleTones, simpleDegree } from '@/theory';

const KEY = 'backing';
interface Saved {
  style: StyleId;
  grid: GridId;
  root: number;
  bpm: number;
  mix: { drums: boolean; bass: boolean; keys: boolean };
}

function load(): Saved {
  const s = loadJson<Partial<Saved>>(KEY, {});
  const style = s.style && s.style in STYLES ? s.style : 'blues';
  return {
    style,
    grid: s.grid && s.grid in GRIDS ? s.grid : STYLES[style].grid,
    root: typeof s.root === 'number' && s.root >= 0 && s.root < 12 ? s.root : 9,
    bpm: clampBackingBpm(s.bpm ?? STYLES[style].bpm),
    mix: { drums: s.mix?.drums ?? true, bass: s.mix?.bass ?? true, keys: s.mix?.keys ?? true },
  };
}

/** Backing track : une grille d'accords qui tourne en boucle avec batterie, basse et clavier synthétiques, pour improviser dessus. */
export function BackingTrack() {
  const { t, locale } = useI18n();
  const { fmt, notation } = usePreferences();
  const [cfg, setCfg] = useState<Saved>(load);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState<{ bar: number; slot: number } | null>(null);
  const root: Note = COMMON_ROOTS[cfg.root]!;
  const style = STYLES[cfg.style];
  const grid = GRIDS[cfg.grid];
  const bars = useMemo(() => resolveGrid(root, grid.bars, notation), [root, grid, notation]);

  const plan = useRef<BackingPlan>({ style, bars, bpm: cfg.bpm, mix: cfg.mix });
  plan.current = { style, bars, bpm: cfg.bpm, mix: cfg.mix };
  const player = useRef<BackingPlayer | null>(null);

  useEffect(() => saveJson(KEY, cfg), [cfg]);
  useEffect(() => {
    const p = createBackingPlayer({
      getPlan: () => plan.current,
      onPosition: (bar, slot) => setPos({ bar, slot }),
      onStop: () => {
        setPlaying(false);
        setPos(null);
      },
    });
    player.current = p;
    return () => p.stop();
  }, []);

  const patch = (p: Partial<Saved>) => setCfg((c) => ({ ...c, ...p }));
  const toggle = () => {
    const p = player.current!;
    if (p.running) p.stop();
    else {
      p.start();
      setPlaying(true);
    }
  };
  const setBpm = useCallback((n: number) => patch({ bpm: clampBackingBpm(n) }), []);
  const pickGrid = (g: GridId) => {
    setTipIdx(0);
    patch({ grid: g });
  };
  const pickStyle = (id: StyleId) => {
    setTipIdx(0);
    patch({ style: id, grid: STYLES[id].grid, bpm: STYLES[id].bpm });
  };
  const rootNote = (n: Note) => patch({ root: COMMON_ROOTS.findIndex((r) => r.letter === n.letter && r.accidental === n.accidental) });
  const cols = Math.min(4, bars.length);

  // Gamme conseillée, dessinée sur le manche ; pendant la lecture, les notes de l'accord en cours ressortent.
  const tips = GRID_SCALES[cfg.grid];
  const [tipIdx, setTipIdx] = useState(0);
  const tip = tips[Math.min(tipIdx, tips.length - 1)]!;
  const scale = SCALES[tip.scale];
  const scaleRoot = slotRoot(root, tip.semis);
  const tones = useMemo(() => scaleTones(scaleRoot, scale), [scaleRoot, scale]);
  const current = pos ? bars[pos.bar]?.[pos.slot] : undefined;
  const marks = useMemo<FretMark[]>(() => {
    const byPc = new Map(tones.map((tn) => [pitchClass(tn.note), tn] as const));
    const chordPcs = new Set(current ? CHORD_TYPES[current.type].intervals.map((iv) => (current.pc + iv.semitones) % 12) : []);
    const out: FretMark[] = [];
    for (let s = 1; s <= 6; s++)
      for (let f = 0; f <= 12; f++) {
        const pc = mod(midiAt(s as 1, f), 12);
        const tone = byPc.get(pc);
        if (!tone) continue;
        const isChordRoot = current ? pc === current.pc : tone.interval.semitones === 0;
        out.push({
          string: s as 1,
          fret: f,
          variant: isChordRoot ? 'root' : chordPcs.has(pc) ? 'selected' : 'note',
          degree: simpleDegree(tone.interval),
          label: degreeLabel(tone.interval),
        });
      }
    return out;
  }, [tones, current]);

  return (
    <div className="bk">
      <section className="bk-stage" aria-label={t('backing.grid')}>
        <ol className="bk-grid" style={{ ['--bk-cols' as string]: cols }}>
          {bars.map((b, i) => (
            <li key={i} className={'bk-bar' + (pos?.bar === i ? ' on' : '')} aria-current={pos?.bar === i ? 'step' : undefined}>
              <span className="bk-num">{i + 1}</span>
              <span className={'bk-chords n' + b.length}>
                {b.map((s, j) => (
                  <b key={j} className={pos?.bar === i && pos.slot === j ? 'now' : undefined}>
                    {s.symbol}
                  </b>
                ))}
              </span>
            </li>
          ))}
        </ol>
        <div className="bk-transport">
          <button type="button" className="btn primary bk-play" onClick={toggle} aria-pressed={playing}>
            {playing ? t('backing.stop') : t('backing.play')}
          </button>
          <div className="bk-tempo">
            <button type="button" className="btn ghost" onClick={() => setBpm(cfg.bpm - 5)} aria-label={t('backing.slower')}>
              −5
            </button>
            <span className="bk-bpm">
              <output>{cfg.bpm}</output>
              <small>BPM</small>
            </span>
            <button type="button" className="btn ghost" onClick={() => setBpm(cfg.bpm + 5)} aria-label={t('backing.faster')}>
              +5
            </button>
            <input
              className="bk-range"
              type="range"
              min={BACKING_BPM_MIN}
              max={BACKING_BPM_MAX}
              value={cfg.bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              aria-label={t('backing.tempo')}
            />
          </div>
        </div>
      </section>

      <section className="bk-scale" aria-label={t('backing.scaleTitle')}>
        <h3>{t('backing.scaleTitle')}</h3>
        <ChipGroup
          label={t('backing.scaleTitle')}
          value={Math.min(tipIdx, tips.length - 1)}
          onChange={setTipIdx}
          options={tips.map((tp, i) => ({ value: i, label: `${fmt(slotRoot(root, tp.semis))} ${scaleName(locale, tp.scale)}` }))}
        />
        <p className="muted bk-note">{t(current ? 'backing.scaleLive' : 'backing.scaleHint')}</p>
        <Fretboard marks={marks} maxFret={12} ariaLabel={t('backing.board', { name: scaleName(locale, tip.scale), root: fmt(scaleRoot) })} />
        <DegreeLegend degrees={tones.map((tn) => simpleDegree(tn.interval))} />
      </section>

      <div className="bk-controls">
        <div className="bk-field">
          <span className="bk-label">{t('backing.style')}</span>
          <ChipGroup label={t('backing.style')} value={cfg.style} onChange={pickStyle} options={STYLE_ORDER.map((id) => ({ value: id, label: t(`backing.style-${id}`) }))} />
        </div>
        <div className="bk-field">
          <span className="bk-label">{t('backing.gridLabel')}</span>
          <ChipGroup label={t('backing.gridLabel')} value={cfg.grid} onChange={pickGrid} options={GRID_ORDER.map((id) => ({ value: id, label: t(`backing.grid-${id}`) }))} />
        </div>
        <div className="bk-field">
          <span className="bk-label">{t('backing.key')}</span>
          <RootPicker value={root} onChange={rootNote} />
        </div>
        <div className="bk-field">
          <span className="bk-label">{t('backing.mix')}</span>
          <div className="chips" role="group" aria-label={t('backing.mix')}>
            {(['drums', 'bass', 'keys'] as const).map((k) => (
              <button key={k} type="button" className="chip" aria-pressed={cfg.mix[k]} onClick={() => patch({ mix: { ...cfg.mix, [k]: !cfg.mix[k] } })}>
                {t(`backing.mix-${k}`)}
              </button>
            ))}
          </div>
        </div>
        <p className="muted bk-note">{t('backing.note', { key: fmt(root) })}</p>
      </div>
    </div>
  );
}
