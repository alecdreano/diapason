import { useCallback, useEffect, useRef, useState } from 'react';
import { clampBpm, tapTempo, tempoName, type Tick } from '@/audio/beatClock';
import { Metronome, type MetronomeConfig } from '@/audio/metronome';
import { loadJson, saveJson } from '@/app/storage';

/** Même clé que la page Outils : le réglage suit d'un endroit à l'autre. */
const KEY = 'tools.metronome';
const MIN_BEATS = 2;
const MAX_BEATS = 7;

const SUBDIVISIONS = [
  { value: 1, label: 'Noires', glyph: '♩' },
  { value: 2, label: 'Croches', glyph: '♫' },
  { value: 3, label: 'Triolets', glyph: '³' },
  { value: 4, label: 'Doubles', glyph: '♬' },
] as const;

function load(): MetronomeConfig {
  const s = loadJson<Partial<MetronomeConfig>>(KEY, {});
  return {
    bpm: clampBpm(s.bpm ?? 100),
    beatsPerBar: s.beatsPerBar && s.beatsPerBar >= MIN_BEATS && s.beatsPerBar <= MAX_BEATS ? s.beatsPerBar : 4,
    subdivision: [1, 2, 3, 4].includes(s.subdivision ?? 0) ? s.subdivision! : 1,
    accent: true,
    volume: typeof s.volume === 'number' ? Math.min(1, Math.max(0.1, s.volume)) : 0.8,
  };
}

const CX = 110;
const CY = 110;
const R = 88;
const pointAt = (i: number, n: number, radius = R) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return { x: CX + radius * Math.cos(a), y: CY + radius * Math.sin(a) };
};

export function MiniMetronome() {
  const [cfg, setCfg] = useState<MetronomeConfig>(load);
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<{ beat: number; sub: number } | null>(null);
  const [step, setStep] = useState(0); // nombre de temps écoulés : fait tourner l'astre en continu
  const [pulse, setPulse] = useState(0);
  const [draft, setDraft] = useState<string | null>(null);
  const taps = useRef<number[]>([]);
  const metro = useRef<Metronome | null>(null);
  const count = useRef(0);
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;

  if (metro.current === null) {
    metro.current = new Metronome((t: Tick) => {
      setActive({ beat: t.beat, sub: t.sub });
      if (t.sub === 0) {
        count.current += 1;
        setStep(count.current);
      }
      setPulse((p) => p + 1);
    });
  }
  const engine = metro.current;
  engine.onHalt = () => {
    setRunning(false);
    setActive(null);
    setStep(0);
    count.current = 0;
  };

  useEffect(() => () => engine.stop(), [engine]);

  const patch = useCallback(
    (p: Partial<MetronomeConfig>) => {
      setCfg((c) => {
        const next = { ...c, ...p, accent: true, bpm: clampBpm(p.bpm ?? c.bpm) };
        saveJson(KEY, next);
        if (engine.running) engine.update(next);
        return next;
      });
    },
    [engine],
  );

  const toggle = () => {
    if (engine.running) {
      engine.stop();
      setRunning(false);
      setActive(null);
      setStep(0);
      count.current = 0;
    } else {
      engine.start(cfgRef.current);
      setRunning(true);
    }
  };

  const tap = () => {
    const now = performance.now();
    taps.current = [...taps.current.filter((t) => now - t < 2000), now];
    const bpm = tapTempo(taps.current);
    if (bpm) patch({ bpm });
    setPulse((p) => p + 1);
  };

  const commitDraft = () => {
    if (draft === null) return;
    const n = Number.parseInt(draft, 10);
    if (Number.isFinite(n)) patch({ bpm: n });
    setDraft(null);
  };

  const n = cfg.beatsPerBar;
  const beatMs = 60000 / cfg.bpm;
  const sub = SUBDIVISIONS.find((s) => s.value === cfg.subdivision)!;
  const nextSub = SUBDIVISIONS[(SUBDIVISIONS.indexOf(sub) + 1) % SUBDIVISIONS.length]!;
  const orbit = (step / n) * 360;
  const downbeat = active?.sub === 0 && active.beat === 0;

  return (
    <section className={'hm-card hm-metro' + (running ? ' running' : '')} aria-label="Métronome">
      <header className="hm-head">
        <h2>Métronome</h2>
        <span className="hm-tempo-name">{tempoName(cfg.bpm)}</span>
      </header>

      <div className="hm-metro-stage">
        <button type="button" className="hm-round" onClick={() => patch({ bpm: cfg.bpm - 5 })} aria-label="Moins 5 BPM">
          −5
        </button>

        <div className="hm-disc">
          <svg viewBox="0 0 220 220" aria-hidden="true">
            <circle className="hm-ring" cx={CX} cy={CY} r={R} />
            {Array.from({ length: n }, (_, i) => {
              const p = pointAt(i, n);
              const on = running && active?.beat === i && active.sub === 0;
              const current = running && active?.beat === i;
              return (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={i === 0 ? 8 : 6}
                  className={'hm-dot' + (i === 0 ? ' first' : '') + (on ? ' on' : '') + (current ? ' current' : '')}
                />
              );
            })}
            <g
              className="hm-orbit"
              style={{
                transform: `rotate(${orbit}deg)`,
                transformOrigin: `${CX}px ${CY}px`,
                transitionDuration: running && step > 0 ? `${beatMs}ms` : '250ms',
              }}
            >
              <circle cx={CX} cy={CY - R} r="4" className="hm-star" />
            </g>
          </svg>
          {running && active && <i key={pulse} className={'hm-wave' + (downbeat ? ' accent' : '')} />}
          <div className="hm-bpm">
            <input
              className="hm-bpm-input"
              inputMode="numeric"
              aria-label="Tempo en battements par minute"
              value={draft ?? String(cfg.bpm)}
              onFocus={(e) => {
                setDraft(String(cfg.bpm));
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
                  patch({ bpm: cfg.bpm + (e.key === 'ArrowUp' ? 1 : -1) });
                }
              }}
            />
            <span>BPM</span>
          </div>
        </div>

        <button type="button" className="hm-round" onClick={() => patch({ bpm: cfg.bpm + 5 })} aria-label="Plus 5 BPM">
          +5
        </button>
      </div>

      <div className="hm-metro-controls">
        <button
          type="button"
          className="hm-pick"
          onClick={() => patch({ beatsPerBar: n >= MAX_BEATS ? MIN_BEATS : n + 1 })}
          aria-label={`${n} temps par mesure. Cliquer pour changer.`}
          title="Temps par mesure"
        >
          <b>{n}</b>
          <span>temps</span>
          <i className="hm-pips" aria-hidden="true">
            {Array.from({ length: n }, (_, i) => (
              <u key={i} className={running && active?.beat === i ? 'on' : ''} />
            ))}
          </i>
        </button>

        <button
          type="button"
          className={'hm-go' + (running ? ' on' : '')}
          onClick={toggle}
          aria-label={running ? 'Arrêter le métronome' : 'Démarrer le métronome'}
        >
          {running ? <span className="hm-stop" /> : <span className="hm-play" />}
        </button>

        <button
          type="button"
          className="hm-pick"
          onClick={() => patch({ subdivision: nextSub.value })}
          aria-label={`Subdivision : ${sub.label}. Cliquer pour passer à ${nextSub.label}.`}
          title="Subdivision"
        >
          <span className="hm-glyphs" aria-hidden="true">
            {SUBDIVISIONS.map((s) => (
              <em key={s.value} className={s.value === sub.value ? 'sel' : ''}>
                {s.glyph}
              </em>
            ))}
          </span>
          <span>{sub.label}</span>
        </button>
      </div>

      <button type="button" className="hm-tap" onClick={tap}>
        Tap tempo
      </button>
    </section>
  );
}
