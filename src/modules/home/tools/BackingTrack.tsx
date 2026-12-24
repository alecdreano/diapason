import { useEffect, useMemo, useRef, useState } from 'react';
import './backing.css';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { type BackingPlan, type BackingPlayer, createBackingPlayer, preloadBacking } from '@/audio/backing';
import {
  BACKING_BPM_MAX,
  BACKING_BPM_MIN,
  GRIDS,
  gridsFor,
  GRID_SCALES,
  type GridId,
  STYLES,
  STYLE_ORDER,
  type StyleId,
  clampBackingBpm,
  resolveGrid,
  slotRoot,
} from '@/data/backing';
import type { ImprovPreset } from '@/app/seanceLogic';
import { instrumentsOf } from '@/data/backingSounds';
import { useI18n } from '@/i18n';
import { scaleName } from '@/i18n/names';
import { AlexMode } from './AlexMode';
import { RootPicker } from '@/modules/shared/RootPicker';
import { ChipGroup, Segmented } from '@/ui/Controls';
import { DegreeLegend } from '@/ui/DegreeLegend';
import { type FretMark, Fretboard } from '@/ui/Fretboard';
import { COMMON_ROOTS, type Note, SCALES, degreeLabel, midiAt, mod, pitchClass, scaleTones, simpleDegree } from '@/theory';

const KEY = 'backing';
interface Saved {
  style: StyleId;
  /** Vrai dès qu'un style a été choisi : avant cela, aucune carte n'est surlignée (le style par défaut ne doit pas orienter le choix). */
  picked: boolean;
  grid: GridId;
  root: number;
  minor: boolean;
  bpm: number;
  mix: { drums: boolean; bass: boolean; keys: boolean };
}

function load(): Saved {
  const s = loadJson<Partial<Saved>>(KEY, {});
  const style = s.style && s.style in STYLES ? s.style : 'blues';
  const grid = s.grid && s.grid in GRIDS ? s.grid : STYLES[style].grid;
  return {
    style,
    picked: s.picked === true,
    grid,
    minor: GRIDS[grid].mode === 'minor',
    root: typeof s.root === 'number' && s.root >= 0 && s.root < 12 ? s.root : 9,
    bpm: clampBackingBpm(s.bpm ?? STYLES[style].bpm),
    mix: { drums: s.mix?.drums ?? true, bass: s.mix?.bass ?? true, keys: s.mix?.keys ?? true },
  };
}

/** Les étapes de l'entonnoir : style → tonalité → grille → « prêt ? » → lecture. */
const STEPS = ['style', 'key', 'chart', 'ready', 'play'] as const;
type Step = (typeof STEPS)[number];

interface Pos {
  bar: number;
  slot: number;
  /** Compteur : change à chaque accord, même quand la grille n'a qu'un accord (relance les animations). */
  n: number;
}

/** Backing track en entonnoir : on choisit le style, la tonalité, la grille, on découvre quoi jouer, puis la grille défile seule. */
export function BackingTrack({
  preset,
  onStart,
}: { preset?: ImprovPreset; onStart?: () => void; sub?: string; onClose?: () => void } = {}) {
  const { t } = useI18n();
  const { fmt, notation } = usePreferences();
  // `preset` (séance guidée) : genre, tonalité, grille et tempo déjà tirés ; on arrive directement à « Prêt ? », sans toucher aux réglages enregistrés.
  const [cfg, setCfg] = useState<Saved>(() => (preset ? { ...load(), ...preset } : load()));
  const [step, setStep] = useState<Step>(preset ? 'ready' : 'style');
  const [pos, setPos] = useState<Pos | null>(null);
  const [alex, setAlex] = useState(false); // Alex's mode : piano calme et grille infinie, sans aucun réglage
  const [tipIdx, setTipIdx] = useState(-1);
  const root: Note = COMMON_ROOTS[cfg.root]!;
  const style = STYLES[cfg.style];
  const grid = GRIDS[cfg.grid];
  const bars = useMemo(() => resolveGrid(root, grid.bars, notation), [root, grid, notation]);

  const plan = useRef<BackingPlan>({ style, bars, bpm: cfg.bpm, mix: cfg.mix });
  plan.current = { style, bars, bpm: cfg.bpm, mix: cfg.mix };
  const player = useRef<BackingPlayer | null>(null);
  const counter = useRef(0);
  const stepRef = useRef(step);
  stepRef.current = step;

  useEffect(() => {
    if (!preset) saveJson(KEY, cfg);
  }, [cfg, preset]);
  useEffect(() => preloadBacking(cfg.style), [cfg.style]); // sons du style : téléchargés dès le choix, prêts au « Jouer »
  useEffect(() => {
    const p = createBackingPlayer({
      getPlan: () => plan.current,
      onPosition: (bar, slot) => setPos({ bar, slot, n: ++counter.current }),
      onStop: () => {
        setPos(null);
        if (stepRef.current === 'play') setStep('ready'); // coupé de l'extérieur (pastille de son, Échap) : on revient à « Prêt ? »
      },
    });
    player.current = p;
    return () => p.stop();
  }, []);

  const patch = (p: Partial<Saved>) => setCfg((c) => ({ ...c, ...p }));
  const go = (s: Step) => {
    if (s !== 'play') player.current?.stop();
    setStep(s);
    if (s === 'play') {
      player.current!.start();
      onStart?.(); // séance guidée : l'impro est lancée
    }
  };
  const idx = STEPS.indexOf(step);
  const back = () => go(STEPS[Math.max(0, idx - 1)]!);
  const mode = cfg.minor ? 'minor' : 'major';
  const pickMode = (minor: boolean) => {
    const m = minor ? 'minor' : 'major';
    const list = gridsFor(cfg.style, m);
    setTipIdx(-1);
    patch({ minor, grid: list.includes(cfg.grid) ? cfg.grid : list[0]! });
  };
  const setBpm = (n: number) => patch({ bpm: clampBackingBpm(n) });
  const rootNote = (n: Note) => patch({ root: COMMON_ROOTS.findIndex((r) => r.letter === n.letter && r.accidental === n.accidental) });

  const title: Record<Step, string> = {
    style: t('backing.q-style'),
    key: t('backing.q-key'),
    chart: t('backing.q-chart'),
    ready: t('backing.q-ready'),
    play: '',
  };

  const tempoControls = (
    <div className="bk-tempo">
      <button type="button" className="btn ghost" onClick={() => setBpm(cfg.bpm - 5)} aria-label={t('backing.slower')}>
        −5
      </button>
      <BpmField bpm={cfg.bpm} onChange={setBpm} label={t('backing.tempo')} />
      <button type="button" className="btn ghost" onClick={() => setBpm(cfg.bpm + 5)} aria-label={t('backing.faster')}>
        +5
      </button>
      {step === 'ready' && (
        <input
          className="bk-range"
          type="range"
          min={BACKING_BPM_MIN}
          max={BACKING_BPM_MAX}
          value={cfg.bpm}
          onChange={(e) => setBpm(Number(e.target.value))}
          aria-label={t('backing.tempo')}
        />
      )}
    </div>
  );

  return (
    <div className={'bk bk-' + step}>
      {alex && <AlexMode onExit={() => setAlex(false)} />}
      <header className="bk-top">
        {idx > 0 && !(preset && step === 'ready') ? (
          <button type="button" className="btn ghost bk-back" onClick={back}>
            ← {t(step === 'play' ? 'backing.stop' : 'backing.back')}
          </button>
        ) : (
          <span />
        )}
        <ol className="bk-dots" aria-label={t('backing.progress')} hidden={!!preset}>
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                className={'bk-dot' + (i === idx ? ' on' : i < idx ? ' done' : '')}
                disabled={i >= idx}
                onClick={() => go(s)}
                aria-label={t(`backing.step-${s}`)}
                aria-current={i === idx ? 'step' : undefined}
              />
            </li>
          ))}
        </ol>
        <span />
      </header>

      <div className="bk-step" key={step}>
        {title[step] && <h3 className="bk-title">{title[step]}</h3>}
        {step === 'style' && (
          <div className="bk-cards">
            {STYLE_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                className={'bk-card' + (cfg.picked && cfg.style === id ? ' sel' : '')}
                onClick={() => {
                  setTipIdx(-1);
                  patch({
                    style: id,
                    picked: true,
                    grid: STYLES[id].grid,
                    minor: GRIDS[STYLES[id].grid].mode === 'minor',
                    bpm: STYLES[id].bpm,
                  });
                  go('key');
                }}
              >
                <b>{t(`backing.style-${id}`)}</b>
                <span>{t(`backing.style-desc-${id}`)}</span>
              </button>
            ))}
            <button type="button" className="bk-card" onClick={() => setAlex(true)}>
              <b>{t('backing.alex-title')}</b>
              <span>{t('backing.alex-desc')}</span>
            </button>
          </div>
        )}

        {step === 'key' && (
          <div className="bk-key">
            <p className="bk-key-name">
              {fmt(root)}
              <small>{t(`backing.mode-${mode}`)}</small>
            </p>
            <RootPicker value={root} onChange={rootNote} />
            <Segmented
              label={t('backing.mode')}
              value={mode}
              onChange={(m) => pickMode(m === 'minor')}
              options={[
                { value: 'major', label: t('backing.mode-major') },
                { value: 'minor', label: t('backing.mode-minor') },
              ]}
            />
            <button type="button" className="btn primary bk-cta" onClick={() => go('chart')}>
              {t('backing.next')}
            </button>
          </div>
        )}

        {step === 'chart' && (
          <div className="bk-cards">
            {gridsFor(cfg.style, mode).map((id) => (
              <button
                key={id}
                type="button"
                className={'bk-card' + (cfg.grid === id ? ' sel' : '')}
                onClick={() => {
                  setTipIdx(-1);
                  patch({ grid: id });
                  go('ready');
                }}
              >
                <b>{t(`backing.grid-${id}`)}</b>
                <span className="bk-preview">
                  {resolveGrid(root, GRIDS[id].bars, notation)
                    .slice(0, 4)
                    .map((b) => b.map((s) => s.symbol).join(' '))
                    .join(' · ')}
                  {GRIDS[id].bars.length > 4 ? ' …' : ''}
                </span>
              </button>
            ))}
          </div>
        )}

        {step === 'ready' && (
          <Ready
            style={cfg.style}
            summary={`${t(`backing.style-${cfg.style}`)} · ${fmt(root)} ${t(`backing.mode-${mode}`)} · ${t(`backing.grid-${cfg.grid}`)}`}
            grid={cfg.grid}
            root={root}
            tipIdx={tipIdx}
            setTipIdx={setTipIdx}
            lean={!!preset}
            tempo={tempoControls}
            mix={cfg.mix}
            setMix={(mix) => patch({ mix })}
            go={() => go('play')}
          />
        )}

        {step === 'play' && <Playing bars={bars} pos={pos} bpm={cfg.bpm} tempo={preset ? null : tempoControls} stop={() => go('ready')} />}
      </div>
    </div>
  );
}

function Ready(props: {
  /** Séance guidée : tempo et instruments sont déjà choisis, on ne propose que les gammes et « Jouer ». */
  lean?: boolean;
  style: StyleId;
  summary: string;
  grid: GridId;
  root: Note;
  tipIdx: number;
  setTipIdx: (i: number) => void;
  tempo: React.ReactNode;
  mix: Saved['mix'];
  setMix: (m: Saved['mix']) => void;
  go: () => void;
}) {
  const { t, locale } = useI18n();
  const { fmt } = usePreferences();
  const tips = GRID_SCALES[props.grid];
  const i = props.tipIdx >= 0 ? Math.min(props.tipIdx, tips.length - 1) : -1;
  const tip = tips[Math.max(0, i)]!;
  const scale = SCALES[tip.scale];
  const scaleRoot = slotRoot(props.root, tip.semis);
  const tones = useMemo(() => scaleTones(scaleRoot, scale), [scaleRoot, scale]);
  const marks = useMemo<FretMark[]>(() => {
    const byPc = new Map(tones.map((tn) => [pitchClass(tn.note), tn] as const));
    const out: FretMark[] = [];
    for (let s = 1; s <= 6; s++)
      for (let f = 0; f <= 12; f++) {
        const tone = byPc.get(mod(midiAt(s as 1, f), 12));
        if (!tone) continue;
        out.push({
          string: s as 1,
          fret: f,
          variant: tone.interval.semitones === 0 ? 'root' : 'note',
          degree: simpleDegree(tone.interval),
          label: degreeLabel(tone.interval),
        });
      }
    return out;
  }, [tones]);

  return (
    <div className="bk-ready">
      <p className="bk-summary">{props.summary}</p>
      <section className="bk-scale" aria-label={t('backing.scaleTitle')}>
        <h4>{t('backing.scaleTitle')}</h4>
        <ChipGroup
          label={t('backing.scaleTitle')}
          value={i}
          onChange={(v) => props.setTipIdx(v === i ? -1 : v)}
          options={tips.map((tp, k) => ({ value: k, label: `${fmt(slotRoot(props.root, tp.semis))} ${scaleName(locale, tp.scale)}` }))}
        />
        {i >= 0 && (
          <>
            <Fretboard
              marks={marks}
              maxFret={12}
              ariaLabel={t('backing.board', { name: scaleName(locale, tip.scale), root: fmt(scaleRoot) })}
            />
            <DegreeLegend degrees={tones.map((tn) => simpleDegree(tn.interval))} />
          </>
        )}
      </section>
      {!props.lean && (
        <div className="bk-opts">
          <div className="bk-field">
            <span className="bk-label">{t('backing.tempo')}</span>
            {props.tempo}
          </div>
          <div className="bk-field">
            <span className="bk-label">{t('backing.mix')}</span>
            <div className="chips" role="group" aria-label={t('backing.mix')}>
              {(['drums', 'bass', 'keys'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  className="chip"
                  aria-pressed={props.mix[k]}
                  onClick={() => props.setMix({ ...props.mix, [k]: !props.mix[k] })}
                >
                  {t(`backing.mix-${k}`)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {!props.lean && (
        <p className="bk-sounds">
          {t('backing.sounds', {
            list: instrumentsOf(props.style)
              .map((id) => t(`backing.inst-${id}`))
              .join(', '),
          })}
          <small>{t('backing.credits')}</small>
        </p>
      )}
      <button type="button" className="btn primary bk-cta bk-go" onClick={props.go}>
        {t('backing.go')}
      </button>
    </div>
  );
}

function Playing(props: { bars: ReturnType<typeof resolveGrid>; pos: Pos | null; bpm: number; tempo: React.ReactNode; stop: () => void }) {
  const { t } = useI18n();
  const { bars, pos } = props;
  const barSecs = 240 / props.bpm;
  const flat = bars.flatMap((b, bi) => b.map((s, si) => ({ bi, si, s })));
  const at = pos ? flat.findIndex((f) => f.bi === pos.bar && f.si === pos.slot) : -1;
  const cur = at >= 0 ? flat[at]! : null;
  const next = cur ? flat[(at + 1) % flat.length]! : flat[0]!;
  const cols = Math.min(4, bars.length);
  return (
    <div className="bk-playing">
      <div className="bk-hero" aria-live="off">
        <div className="bk-hero-chord" key={pos ? pos.n : 'wait'}>
          {cur ? cur.s.symbol : '…'}
        </div>
        <p className="bk-next">
          {t('backing.next-chord')} <b>{next.s.symbol}</b>
        </p>
      </div>
      <ol className="bk-grid" style={{ ['--bk-cols' as string]: cols }}>
        {bars.map((b, i) => (
          <li key={i} className={'bk-bar' + (pos?.bar === i ? ' on' : '')} aria-current={pos?.bar === i ? 'step' : undefined}>
            <span className="bk-num">{i + 1}</span>
            <span className={'bk-chords n' + b.length}>
              {b.map((s, j) => {
                const active = pos?.bar === i && pos.slot === j;
                return (
                  <span key={j} className={'bk-c' + (active ? ' now' : '')}>
                    <b>{s.symbol}</b>
                    {active && <i key={pos.n} style={{ animationDuration: `${barSecs / b.length}s` }} />}
                  </span>
                );
              })}
            </span>
          </li>
        ))}
      </ol>
      <div className="bk-foot">
        {props.tempo}
        <button type="button" className="btn primary bk-stop" onClick={props.stop}>
          {t('backing.stop')}
        </button>
      </div>
    </div>
  );
}

/** Tempo éditable à la main : on tape, la valeur est validée (bornée) à Entrée ou en quittant le champ. */
function BpmField({ bpm, onChange, label }: { bpm: number; onChange: (n: number) => void; label: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const n = Number.parseInt(draft, 10);
    if (Number.isFinite(n)) onChange(n);
    setDraft(null);
  };
  return (
    <label className="bk-bpm">
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft ?? String(bpm)}
        aria-label={label}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') setDraft(null);
        }}
      />
      <small>BPM</small>
    </label>
  );
}
