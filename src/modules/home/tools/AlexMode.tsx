import { type CSSProperties, useEffect, useRef, useState } from 'react';
import './alex.css';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { createAlexPlayer } from '@/audio/alex';
import { useI18n } from '@/i18n';
import { type JazzKindId, type JazzSlot, formatNote, jazzSymbol, mod, pitchClass } from '@/theory';
import { Modal } from '@/ui/Modal';

/** Famille d'un accord : elle règle la couleur et le mouvement de la scène. */
type Quality = 'maj' | 'min' | 'dom' | 'alt';
const QUALITY: Record<JazzKindId, Quality> = {
  maj7: 'maj',
  maj9: 'maj',
  six9: 'maj',
  maj7s11: 'maj',
  m7: 'min',
  m9: 'min',
  m11: 'min',
  m6: 'min',
  mMaj7: 'min',
  m7b5: 'alt',
  dom9: 'dom',
  dom13: 'dom',
  dom7b9: 'alt',
  dom7s11: 'dom',
  dom7alt: 'alt',
  dom7sus4: 'dom',
};

/** Couleur d'un accord : la teinte suit le cercle des quintes (deux accords voisins ont des couleurs voisines), la famille l'infléchit. */
function tint(slot: JazzSlot): { h: number; s: number; l: number; q: Quality } {
  const q = QUALITY[slot.chord.kind.id];
  const fifths = mod(pitchClass(slot.chord.root) * 7, 12);
  const base = 215 + fifths * 30;
  const shift = { maj: 0, min: -16, dom: 24, alt: 150 }[q];
  const sl = { maj: [64, 66], min: [52, 60], dom: [80, 62], alt: [56, 66] }[q]!;
  return { h: base + shift, s: sl[0]!, l: sl[1]!, q };
}

interface Now {
  cur: JazzSlot;
  next: JazzSlot;
  secs: number;
  n: number;
  /** Teintes « dépliées » (sans saut de 360° à 0°) : les couleurs glissent toujours par le chemin le plus court. */
  hue: number;
  nextHue: number;
}

/** Un accord : la fondamentale en grand, le type (m9, 13, maj7♯11…) plus petit à côté. */
function Chord({ slot }: { slot: JazzSlot }) {
  const { notation } = usePreferences();
  return (
    <>
      <span className="ax-root">{formatNote(slot.chord.root, notation)}</span>
      <span className="ax-sfx">{slot.chord.kind.suffix}</span>
    </>
  );
}

const RING = 2 * Math.PI * 46;
const PACE_KEY = 'alex.pace';
const DEFAULT_PACE = 0.4;

/**
 * Alex's mode : aucun réglage. Un piano calme joue une grille de jazz infinie qui évolue sans cesse ; on ne voit que
 * deux accords, celui qui sonne et celui d'après. La scène (halos, ondes, anneau de temps) change de couleur et de mouvement
 * à chaque accord : lumineuse pour les accords majeurs, profonde pour les mineurs, vive pour les dominantes, irisée pour les accords tendus.
 */
/** `fixedPace` (séance guidée) : vitesse imposée (0 à 1), sans jauge ni mémorisation. */
export function AlexScene({ onExit, fixedPace }: { onExit: () => void; fixedPace?: number }) {
  const { t } = useI18n();
  const { notation } = usePreferences();
  const [now, setNow] = useState<Now | null>(null);
  const [error, setError] = useState(false);
  const [pace, setPace] = useState(() => {
    if (fixedPace !== undefined) return fixedPace;
    const v = loadJson<number>(PACE_KEY, DEFAULT_PACE);
    return typeof v === 'number' && v >= 0 && v <= 1 ? v : DEFAULT_PACE;
  });
  const counter = useRef(0);
  const hues = useRef({ cur: 0, next: 0 });
  const exit = useRef(onExit);
  exit.current = onExit;
  const player = useRef<ReturnType<typeof createAlexPlayer> | null>(null);
  const paceRef = useRef(pace);
  const changePace = (v: number) => {
    paceRef.current = v;
    setPace(v);
    player.current?.setPace(v);
    saveJson(PACE_KEY, v);
  };

  useEffect(() => {
    let dead = false;
    /** Teinte dépliée la plus proche de la précédente. */
    const unwrap = (target: number, previous: number): number => previous + ((((target - previous + 540) % 360) + 360) % 360) - 180;
    const p = createAlexPlayer({
      onChord: (cur, next, secs) => {
        const first = counter.current === 0;
        const c = tint(cur).h;
        const nx = tint(next).h;
        hues.current.cur = first ? c : unwrap(c, hues.current.cur);
        hues.current.next = unwrap(nx, hues.current.cur);
        setNow({ cur, next, secs, n: ++counter.current, hue: hues.current.cur, nextHue: hues.current.next });
      },
      onStop: () => {
        if (!dead) exit.current(); // coupé de l'extérieur (pastille de son, Échap) : on revient au choix du style
      },
    });
    player.current = p;
    p.setPace(paceRef.current);
    void p.start().then((ok) => {
      if (!ok && !dead) setError(true);
    });
    return () => {
      dead = true;
      p.stop();
    };
  }, []);

  const c = now ? tint(now.cur) : null;
  const nx = now ? tint(now.next) : null;
  const style = (
    now && c && nx
      ? {
          '--h': now.hue,
          '--s': `${c.s}%`,
          '--l': `${c.l}%`,
          '--nh': now.nextHue,
          '--ns': `${nx.s}%`,
          '--nl': `${nx.l}%`,
          '--secs': `${now.secs}s`,
        }
      : { '--h': 220, '--s': '40%', '--l': '55%', '--nh': 260, '--ns': '40%', '--nl': '55%', '--secs': '6s' }
  ) as CSSProperties;

  return (
    <div className="ax-scene" data-q={c?.q ?? 'maj'} style={style}>
      <div className="ax-bg" aria-hidden="true">
        <i className="ax-orb a" />
        <i className="ax-orb b" />
        <i className="ax-orb c" />
        <i className="ax-dust" />
      </div>
      <div className="ax-center">
        <svg className="ax-dial" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="ax-track" cx="50" cy="50" r="46" />
          {now && <circle className="ax-prog" key={now.n} cx="50" cy="50" r="46" strokeDasharray={RING} />}
        </svg>
        {error ? (
          <p className="ax-msg" role="alert">
            {t('backing.alex-error')}
          </p>
        ) : !now ? (
          <p className="ax-msg">{t('backing.alex-loading')}</p>
        ) : (
          <div
            className="ax-now"
            style={{ '--n': now.cur.chord.kind.suffix.length } as CSSProperties}
            key={now.n}
            aria-live="polite"
            aria-label={`${t('backing.alex-now')} ${jazzSymbol(now.cur.chord, notation)}`}
          >
            <Chord slot={now.cur} />
          </div>
        )}
      </div>
      {fixedPace === undefined && (
        <label className="ax-pace">
          <span>{t('backing.alex-pace')}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={pace}
            onChange={(e) => changePace(Number(e.target.value))}
            aria-label={t('backing.alex-pace')}
            aria-valuetext={t(pace < 0.34 ? 'backing.alex-slow' : pace > 0.66 ? 'backing.alex-fast' : 'backing.alex-mid')}
          />
          <small>
            <i>{t('backing.alex-slow')}</i>
            <i>{t('backing.alex-fast')}</i>
          </small>
        </label>
      )}
      {now && (
        <p className="ax-next" key={`next-${now.n}`}>
          <span>{t('backing.next-chord')}</span>
          <b>
            <Chord slot={now.next} />
          </b>
        </p>
      )}
    </div>
  );
}

/** Alex's mode dans sa propre fenêtre « scène » (ouverte depuis Improvise) ; depuis l'accueil, c'est `AlexScene` qui est montée dans la fenêtre de l'accueil. */
export function AlexMode({ onExit }: { onExit: () => void }) {
  const { t } = useI18n();
  return (
    <Modal open onClose={onExit} title={t('backing.alex-title')} size="lg" fixed scene>
      <AlexScene onExit={onExit} />
    </Modal>
  );
}
