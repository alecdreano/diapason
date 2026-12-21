import { useEffect, useRef } from 'react';
import { IN_TUNE_CENTS } from '@/audio/pitch';

/** Cents affichés de chaque côté, et angle de l'arc correspondant. */
export const GAUGE_CENTS = 50;
const MAX_ANGLE = 62;
const CX = 160;
const CY = 150;
const R = 124;
/** Au-delà de cet écart, l'arc est entièrement « loin » (vermillon) ; en dessous de IN_TUNE_CENTS il est entièrement « juste » (vert). */
const FAR_CENTS = 25;

const point = (deg: number, radius: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [CX + radius * Math.cos(a), CY + radius * Math.sin(a)] as const;
};
const arc = (from: number, to: number, radius: number) => {
  const [x1, y1] = point(from, radius);
  const [x2, y2] = point(to, radius);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${radius} ${radius} 0 ${large} ${to > from ? 1 : 0} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

interface Props {
  /** Écart à la corde visée, en cents (négatif = trop bas). */
  cents: number;
  /** Une note est entendue. */
  detected: boolean;
  /** La corde est juste, et tenue assez longtemps pour le célébrer. */
  inTune: boolean;
  /** Dans la zone « juste », mais pas encore tenue : on attend de voir si c'est stable. */
  holding: boolean;
  /** Le micro écoute (sinon la jauge est éteinte). */
  listening: boolean;
}

/**
 * Jauge d'accordage : un arc qui se remplit depuis le centre vers le côté de l'erreur, et un point lumineux qui le suit.
 * Le point est animé par un ressort physique (60 images/s, sans re-rendu React) : il glisse, dépasse un peu, se pose.
 * Rouge quand on est loin, vert quand c'est juste et tenu. Volontairement sobre : seul le point bouge, aucune autre animation.
 */
export function TunerGauge({ cents, detected, inTune, holding, listening }: Props) {
  const head = useRef<SVGGElement>(null);
  const fillFar = useRef<SVGPathElement>(null);
  const fillOk = useRef<SVGPathElement>(null);
  const headFar = useRef<SVGGElement>(null);
  const headOk = useRef<SVGGElement>(null);
  const flat = useRef<SVGGElement>(null);
  const sharp = useRef<SVGGElement>(null);
  const spring = useRef({ x: 0, v: 0, target: 0, raf: 0, last: 0 });
  const wasInTune = useRef(false);

  const draw = (angle: number) => {
    const c = (angle / MAX_ANGLE) * GAUGE_CENTS;
    const far = Math.min(1, Math.max(0, (Math.abs(c) - IN_TUNE_CENTS) / (FAR_CENTS - IN_TUNE_CENTS)));
    head.current?.style.setProperty('transform', `rotate(${angle.toFixed(3)}deg)`);
    const d = Math.abs(angle) < 0.4 ? '' : arc(0, angle, R);
    fillFar.current?.setAttribute('d', d);
    fillOk.current?.setAttribute('d', d);
    if (fillFar.current) fillFar.current.style.opacity = String(far);
    if (headFar.current) headFar.current.style.opacity = String(far);
    if (fillOk.current) fillOk.current.style.opacity = String(1 - far);
    if (headOk.current) headOk.current.style.opacity = String(1 - far);
    // ♭ et ♯ s'allument (en rouge) du côté de l'erreur
    const lightUp = (el: SVGGElement | null, on: boolean) => {
      if (!el) return;
      el.setAttribute('data-on', String(on));
      el.style.opacity = String(on ? 0.45 + 0.55 * far : 0.5);
    };
    lightUp(flat.current, c < -IN_TUNE_CENTS);
    lightUp(sharp.current, c > IN_TUNE_CENTS);
  };

  // Ressort amorti : `target` en degrés ; la boucle s'arrête quand la position est posée.
  const run = () => {
    const s = spring.current;
    if (s.raf) return;
    s.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.04, (now - s.last) / 1000);
      s.last = now;
      const stiffness = 190;
      const damping = 17;
      s.v += ((s.target - s.x) * stiffness - s.v * damping) * dt;
      s.x += s.v * dt;
      draw(s.x);
      if (Math.abs(s.target - s.x) < 0.02 && Math.abs(s.v) < 0.05) {
        s.x = s.target;
        s.v = 0;
        draw(s.x);
        s.raf = 0;
        return;
      }
      s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  };

  useEffect(() => {
    const clamped = Math.max(-GAUGE_CENTS, Math.min(GAUGE_CENTS, cents));
    spring.current.target = detected && listening ? (clamped / GAUGE_CENTS) * MAX_ANGLE : 0;
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cents, detected, listening]);

  useEffect(() => {
    draw(spring.current.x);
    const s = spring.current;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0; // sinon `run` croirait la boucle encore active (rendu en double du mode strict)
    };
  }, []);

  // Accroche : une seule courte vibration (mobile) quand la note est tenue juste ; rien d'animé à l'écran.
  useEffect(() => {
    if (inTune && !wasInTune.current && typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(12);
    wasInTune.current = inTune;
  }, [inTune]);

  const ticks = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50];
  const zone = (IN_TUNE_CENTS / GAUGE_CENTS) * MAX_ANGLE;
  // ♭ et ♯ : dans une pastille, à l'écart des extrémités de l'arc
  const sideY = CY - 38;

  return (
    <svg
      className={
        'tg' +
        (inTune ? ' in-tune' : '') +
        (listening && !detected ? ' waiting' : '') +
        (holding ? ' holding' : '') +
        (listening ? ' on' : '')
      }
      viewBox="0 0 320 176"
      aria-hidden="true"
    >
      <defs>
        {/* Un dégradé par couleur : `currentColor` d'un dégradé ne suit pas l'élément qui l'utilise */}
        <radialGradient id="tg-glow-far">
          <stop offset="0" style={{ stopColor: 'var(--tg-red)', stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: 'var(--tg-red)', stopOpacity: 0 }} />
        </radialGradient>
        <radialGradient id="tg-glow-ok">
          <stop offset="0" style={{ stopColor: 'var(--ok)', stopOpacity: 0.6 }} />
          <stop offset="1" style={{ stopColor: 'var(--ok)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>

      <path className="tg-track" d={arc(-MAX_ANGLE, MAX_ANGLE, R)} />
      <path className="tg-zone" d={arc(-zone, zone, R)} />
      {ticks.map((c) => {
        const a = (c / GAUGE_CENTS) * MAX_ANGLE;
        const major = c === 0 || Math.abs(c) === 50;
        const [x1, y1] = point(a, R - (major ? 19 : 12));
        const [x2, y2] = point(a, R - 6);
        return <line key={c} className={'tg-tick' + (major ? ' major' : '')} x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
      <g ref={flat} className="tg-side">
        <circle cx={CX - 142} cy={sideY} r="17" />
        <text x={CX - 142} y={sideY} textAnchor="middle" dominantBaseline="central">
          ♭
        </text>
      </g>
      <g ref={sharp} className="tg-side">
        <circle cx={CX + 142} cy={sideY} r="17" />
        <text x={CX + 142} y={sideY} textAnchor="middle" dominantBaseline="central">
          ♯
        </text>
      </g>

      {/* Arc rempli depuis le centre : deux calques (rouge / vert) dont l'opacité suit l'écart */}
      <path ref={fillFar} className="tg-fill far" />
      <path ref={fillOk} className="tg-fill ok" />

      {/* Aiguille + point lumineux : ils tournent autour du pivot, portés par le ressort */}
      <g ref={head} className="tg-head" style={{ transformOrigin: `${CX}px ${CY}px` }}>
        <g ref={headFar} className="tg-dot far">
          <circle cx={CX} cy={CY - R} r="22" fill="url(#tg-glow-far)" className="tg-halo" />
          <line className="tg-needle" x1={CX} y1={CY} x2={CX} y2={CY - R + 8} />
          <circle className="tg-pivot" cx={CX} cy={CY} r="7" />
          <circle className="tg-tip" cx={CX} cy={CY - R} r="8" />
        </g>
        <g ref={headOk} className="tg-dot ok">
          <circle cx={CX} cy={CY - R} r="22" fill="url(#tg-glow-ok)" className="tg-halo" />
          <line className="tg-needle" x1={CX} y1={CY} x2={CX} y2={CY - R + 8} />
          <circle className="tg-pivot" cx={CX} cy={CY} r="7" />
          <circle className="tg-tip" cx={CX} cy={CY - R} r="8" />
        </g>
      </g>
    </svg>
  );
}
