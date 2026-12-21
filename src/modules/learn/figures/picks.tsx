import './picks.css';
import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n';

const LABEL = { fontFamily: 'var(--font-ui)', fontSize: 12, fill: 'var(--ink)', textAnchor: 'middle' } as const;
const SMALL = { fontFamily: 'var(--font-ui)', fontSize: 10.5, fill: 'var(--ink-3)', textAnchor: 'middle' } as const;
const SHAPE = { fill: 'var(--paper-2)', stroke: 'var(--ink)', strokeWidth: 1.5, strokeLinejoin: 'round' } as const;

/** Vrai sur écran étroit (≤ 640 px) : les schémas passent en disposition verticale, sans défilement latéral. */
function useNarrow(): boolean {
  const query = '(max-width: 640px)';
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(query);
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

/** Coupe un texte en lignes d'au plus `max` caractères. */
function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const w of text.split(' ')) {
    if (cur && (cur + ' ' + w).length > max) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

function Wrapped({
  x,
  y,
  text,
  max,
  lh = 16,
  style,
}: {
  x: number;
  y: number;
  text: string;
  max: number;
  lh?: number;
  style?: React.CSSProperties;
}) {
  return (
    <text x={x} y={y} style={style}>
      {wrap(text, max).map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : lh}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

// Disposition étroite : viewBox de 300 unités de large, textes de 12 à 13 unités (≈ 1 px par unité sur téléphone).
const NW = 300;
const NLABEL = { fontFamily: 'var(--font-ui)', fontSize: 13, fontWeight: 600, fill: 'var(--ink)' } as const;
const NSMALL = { fontFamily: 'var(--font-ui)', fontSize: 12, fill: 'var(--ink-3)' } as const;
const NBODY = { fontFamily: 'var(--font-ui)', fontSize: 12.5, fill: 'var(--ink)' } as const;
const NARROW_SVG = { maxWidth: 360, display: 'block', margin: '0 auto' } as const;

/** Formes de médiators, côte à côte (échelle indicative). */
export function PickShapes() {
  const { t } = useI18n();
  const narrow = useNarrow();
  const cx = [60, 170, 280, 390, 500];
  if (narrow) return <PickShapesNarrow />;
  return (
    <svg className="pick-fig" viewBox="0 0 560 190" role="img" aria-label={t('learn-pick.fig.shapes.aria')}>
      {/* standard : triangle arrondi */}
      <path d="M40 40 Q60 28 80 40 Q86 46 80 58 Q66 92 60 100 Q54 92 40 58 Q34 46 40 40 Z" {...SHAPE} />
      {/* jazz : petit, pointe très fine */}
      <path
        d="M156 52 Q170 44 184 52 Q187 58 182 66 Q174 84 170 96 Q166 84 158 66 Q153 58 156 52 Z"
        {...SHAPE}
        transform="translate(0,0)"
      />
      {/* triangle : coins arrondis, équilatéral */}
      <path d="M250 46 Q280 38 310 46 Q316 52 312 60 Q294 86 285 94 Q280 98 275 94 Q266 86 248 60 Q244 52 250 46 Z" {...SHAPE} />
      {/* goutte : arrondi en haut, pointe nette */}
      <path d="M390 32 Q364 36 366 58 Q370 78 390 100 Q410 78 414 58 Q416 36 390 32 Z" {...SHAPE} />
      {/* gros triangle (type « shark » simplifié : bord haut droit) */}
      <path d="M470 42 L530 42 Q536 44 533 52 L506 96 Q500 102 494 96 L467 52 Q464 44 470 42 Z" {...SHAPE} />
      {cx.map((x, i) => (
        <circle key={i} cx={x} cy={i === 1 ? 62 : 52} r={4} fill="none" stroke="var(--ink-3)" strokeWidth={1} strokeDasharray="2 2" />
      ))}
      <g {...LABEL}>
        <text x={60} y={128}>
          {t('learn-pick.fig.shapes.standard')}
        </text>
        <text x={170} y={128}>
          {t('learn-pick.fig.shapes.jazz')}
        </text>
        <text x={280} y={128}>
          {t('learn-pick.fig.shapes.triangle')}
        </text>
        <text x={390} y={128}>
          {t('learn-pick.fig.shapes.teardrop')}
        </text>
        <text x={500} y={128}>
          {t('learn-pick.fig.shapes.large')}
        </text>
      </g>
      <g {...SMALL}>
        <text x={60} y={146}>
          {t('learn-pick.fig.shapes.standardSub')}
        </text>
        <text x={170} y={146}>
          {t('learn-pick.fig.shapes.jazzSub')}
        </text>
        <text x={280} y={146}>
          {t('learn-pick.fig.shapes.triangleSub')}
        </text>
        <text x={390} y={146}>
          {t('learn-pick.fig.shapes.teardropSub')}
        </text>
        <text x={500} y={146}>
          {t('learn-pick.fig.shapes.largeSub')}
        </text>
        <text x={280} y={174}>
          {t('learn-pick.fig.shapes.circle')}
        </text>
      </g>
    </svg>
  );
}

/** Épaisseurs : vue de profil de trois médiators. */
export function PickThickness() {
  const { t } = useI18n();
  const narrow = useNarrow();
  const rows = [
    { y: 36, h: 3, name: t('learn-pick.fig.thick.thin'), note: t('learn-pick.fig.thick.thinNote') },
    { y: 86, h: 7, name: t('learn-pick.fig.thick.medium'), note: t('learn-pick.fig.thick.mediumNote') },
    { y: 136, h: 14, name: t('learn-pick.fig.thick.thick'), note: t('learn-pick.fig.thick.thickNote') },
  ];
  if (narrow) return <PickThicknessNarrow rows={rows} />;
  return (
    <svg className="pick-fig" viewBox="0 0 560 190" role="img" aria-label={t('learn-pick.fig.thick.aria')}>
      {rows.map((r, i) => (
        <g key={r.y}>
          <text x={14} y={r.y + 4} style={{ fontFamily: 'var(--font-ui)', fontSize: 13, fontWeight: 600, fill: 'var(--ink)' }}>
            {r.name}
          </text>
          {i === 0 ? (
            <path d="M120 36 L300 36 Q340 36 360 52" fill="none" stroke="var(--ink)" strokeWidth={r.h} strokeLinecap="round" />
          ) : i === 1 ? (
            <path d="M120 86 L320 86 Q344 86 354 94" fill="none" stroke="var(--ink)" strokeWidth={r.h} strokeLinecap="round" />
          ) : (
            <path d="M120 136 L360 136" fill="none" stroke="var(--ink)" strokeWidth={r.h} strokeLinecap="round" />
          )}
          <text x={390} y={r.y + 4} style={{ fontFamily: 'var(--font-ui)', fontSize: 12, fill: 'var(--ink-3)' }}>
            {r.note}
          </text>
        </g>
      ))}
      <line x1={110} y1={176} x2={370} y2={176} stroke="var(--accent)" strokeWidth={1.5} />
      <text x={240} y={188} style={{ ...SMALL }}>
        {t('learn-pick.fig.thick.string')}
      </text>
    </svg>
  );
}

/** Prise du médiator : vue de face (pince pouce-index). */
export function PickGripFront() {
  const { t } = useI18n();
  const narrow = useNarrow();
  if (narrow) return <PickGripNarrow />;
  return (
    <svg className="pick-fig" viewBox="0 0 560 250" role="img" aria-label={t('learn-pick.fig.grip.aria')}>
      {/* index : replié */}
      <path
        d="M70 200 Q60 130 120 110 Q210 90 262 112 Q282 122 270 138 Q240 140 190 146 Q150 150 130 200 Z"
        fill="var(--paper-2)"
        stroke="var(--ink)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* pouce : par-dessus */}
      <path
        d="M150 210 Q150 160 210 124 Q260 100 300 112 Q318 120 304 136 Q262 140 232 160 Q208 180 206 214 Z"
        fill="var(--accent-soft)"
        stroke="var(--ink)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* médiator */}
      <path
        d="M300 118 Q330 100 346 118 Q352 128 344 140 Q326 168 316 184 Q310 190 306 184 Q296 168 292 140 Q290 128 300 118 Z"
        fill="var(--paper-2)"
        stroke="var(--ink)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* zone pincée */}
      <path d="M294 120 Q310 112 322 120" fill="none" stroke="var(--accent)" strokeWidth={2} strokeDasharray="4 3" />
      {/* cote de la pointe */}
      <line x1={410} y1={140} x2={410} y2={184} stroke="var(--accent-deep)" strokeWidth={1.5} />
      <line x1={400} y1={140} x2={420} y2={140} stroke="var(--accent-deep)" strokeWidth={1.5} />
      <line x1={400} y1={184} x2={420} y2={184} stroke="var(--accent-deep)" strokeWidth={1.5} />
      <line x1={420} y1={140} x2={340} y2={140} stroke="var(--line)" strokeDasharray="3 3" />
      <line x1={420} y1={184} x2={318} y2={184} stroke="var(--line)" strokeDasharray="3 3" />
      <text x={428} y={158} style={{ fontFamily: 'var(--font-ui)', fontSize: 12, fill: 'var(--accent-deep)' }}>
        {t('learn-pick.fig.grip.tip1')}
      </text>
      <text x={428} y={174} style={{ fontFamily: 'var(--font-ui)', fontSize: 12, fill: 'var(--accent-deep)' }}>
        {t('learn-pick.fig.grip.tip2')}
      </text>
      {/* légendes numérotées */}
      <g style={{ fontFamily: 'var(--font-ui)', fontSize: 12, fill: 'var(--ink)' }}>
        <text x={20} y={30}>
          {t('learn-pick.fig.grip.n1')}
        </text>
        <text x={20} y={50}>
          {t('learn-pick.fig.grip.n2')}
        </text>
        <text x={20} y={70}>
          {t('learn-pick.fig.grip.n3')}
        </text>
      </g>
      <text x={66} y={226} style={{ ...SMALL, textAnchor: 'start' }}>
        {t('learn-pick.fig.grip.foot')}
      </text>
    </svg>
  );
}

/** Prise du médiator : vue de côté, angle de la pointe par rapport à la corde. */
export function PickAngle() {
  const { t } = useI18n();
  const narrow = useNarrow();
  if (narrow) return <PickAngleNarrow />;
  return (
    <svg className="pick-fig" viewBox="0 0 560 240" role="img" aria-label={t('learn-pick.fig.angle.aria')}>
      {[0, 1, 2].map((i) => {
        const x = 20 + i * 180;
        const angle = [0, 20, 55][i]!;
        return (
          <g key={i} transform={`translate(${x},0)`}>
            <rect x={0} y={20} width={160} height={176} rx={6} fill="none" stroke="var(--line)" />
            {/* corde en coupe */}
            <circle cx={80} cy={130} r={5} fill="var(--accent)" />
            <text x={96} y={134} style={{ fontFamily: 'var(--font-ui)', fontSize: 10.5, fill: 'var(--accent-deep)' }}>
              {t('learn-pick.fig.angle.string')}
            </text>
            {/* médiator vu de profil, pointe en bas à la corde, tourné autour de la pointe */}
            <g transform={`translate(80,126) rotate(${angle})`}>
              <line x1={0} y1={-70} x2={0} y2={0} stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" />
            </g>
            <text x={80} y={214} style={{ ...LABEL, fontWeight: 600 }}>
              {[t('learn-pick.fig.angle.flat'), t('learn-pick.fig.angle.slight'), t('learn-pick.fig.angle.steep')][i]}
            </text>
            <text x={80} y={232} style={SMALL}>
              {[t('learn-pick.fig.angle.flatSub'), t('learn-pick.fig.angle.slightSub'), t('learn-pick.fig.angle.steepSub')][i]}
            </text>
          </g>
        );
      })}
      <text x={280} y={14} style={SMALL}>
        {t('learn-pick.fig.angle.head')}
      </text>
    </svg>
  );
}

/** Amplitude du geste : poignet contre coude, avec axe de rotation. */
export function PickMotion() {
  const { t } = useI18n();
  const narrow = useNarrow();
  if (narrow) return <PickMotionNarrow />;
  return (
    <svg className="pick-fig" viewBox="0 0 560 200" role="img" aria-label={t('learn-pick.fig.motion.aria')}>
      <g>
        <rect x={10} y={10} width={260} height={170} rx={6} fill="none" stroke="var(--line)" />
        <line x1={30} y1={120} x2={250} y2={120} stroke="var(--ink-3)" strokeWidth={1.5} />
        <line x1={30} y1={110} x2={250} y2={110} stroke="var(--ink-3)" strokeWidth={1.5} />
        <circle cx={80} cy={60} r={6} fill="var(--accent)" />
        <path d="M80 60 L150 100" stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
        <path d="M150 100 Q168 108 186 100" fill="none" stroke="var(--accent-deep)" strokeWidth={2} strokeDasharray="4 3" />
        <text x={80} y={46} style={SMALL}>
          {t('learn-pick.fig.motion.wristLabel')}
        </text>
        <text x={140} y={150} style={{ ...LABEL, fontWeight: 600 }}>
          {t('learn-pick.fig.motion.wrist')}
        </text>
        <text x={140} y={168} style={SMALL}>
          {t('learn-pick.fig.motion.wristSub')}
        </text>
      </g>
      <g>
        <rect x={290} y={10} width={260} height={170} rx={6} fill="none" stroke="var(--line)" />
        <line x1={310} y1={120} x2={530} y2={120} stroke="var(--ink-3)" strokeWidth={1.5} />
        <line x1={310} y1={110} x2={530} y2={110} stroke="var(--ink-3)" strokeWidth={1.5} />
        <circle cx={330} cy={44} r={6} fill="var(--accent)" />
        <path d="M330 44 L450 100" stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
        <path d="M450 56 Q490 100 450 140" fill="none" stroke="var(--accent-deep)" strokeWidth={2} strokeDasharray="4 3" />
        <text x={330} y={30} style={SMALL}>
          {t('learn-pick.fig.motion.elbowLabel')}
        </text>
        <text x={420} y={160} style={{ ...LABEL, fontWeight: 600 }}>
          {t('learn-pick.fig.motion.elbow')}
        </text>
        <text x={420} y={176} style={SMALL}>
          {t('learn-pick.fig.motion.elbowSub')}
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Dispositions étroites (téléphone)                                   */
/* ------------------------------------------------------------------ */

const SHAPE_PATHS = [
  { cx: 60, cy: 52, d: 'M40 40 Q60 28 80 40 Q86 46 80 58 Q66 92 60 100 Q54 92 40 58 Q34 46 40 40 Z' },
  { cx: 170, cy: 62, d: 'M156 52 Q170 44 184 52 Q187 58 182 66 Q174 84 170 96 Q166 84 158 66 Q153 58 156 52 Z' },
  { cx: 280, cy: 52, d: 'M250 46 Q280 38 310 46 Q316 52 312 60 Q294 86 285 94 Q280 98 275 94 Q266 86 248 60 Q244 52 250 46 Z' },
  { cx: 390, cy: 52, d: 'M390 32 Q364 36 366 58 Q370 78 390 100 Q410 78 414 58 Q416 36 390 32 Z' },
  { cx: 500, cy: 52, d: 'M470 42 L530 42 Q536 44 533 52 L506 96 Q500 102 494 96 L467 52 Q464 44 470 42 Z' },
];

function PickShapesNarrow() {
  const { t } = useI18n();
  const names = ['standard', 'jazz', 'triangle', 'teardrop', 'large'] as const;
  const pitch = 62;
  const H = names.length * pitch + 44;
  return (
    <svg className="pick-fig" viewBox={`0 0 ${NW} ${H}`} style={NARROW_SVG} role="img" aria-label={t('learn-pick.fig.shapes.aria')}>
      {SHAPE_PATHS.map((p, i) => (
        <g key={i}>
          <g transform={`translate(44,${i * pitch + 31}) scale(0.62) translate(${-p.cx},-66)`}>
            <path d={p.d} {...SHAPE} strokeWidth={2.2} />
            <circle cx={p.cx} cy={p.cy} r={4} fill="none" stroke="var(--ink-3)" strokeWidth={1.5} strokeDasharray="2 2" />
          </g>
          <text x={96} y={i * pitch + 28} style={NLABEL}>
            {t(`learn-pick.fig.shapes.${names[i]}`)}
          </text>
          <text x={96} y={i * pitch + 46} style={NSMALL}>
            {t(`learn-pick.fig.shapes.${names[i]}Sub`)}
          </text>
        </g>
      ))}
      <Wrapped x={10} y={names.length * pitch + 14} text={t('learn-pick.fig.shapes.circle')} max={46} style={NSMALL} />
    </svg>
  );
}

function PickThicknessNarrow({ rows }: { rows: { y: number; h: number; name: string; note: string }[] }) {
  const { t } = useI18n();
  const pitch = 70;
  return (
    <svg className="pick-fig" viewBox={`0 0 ${NW} 256`} style={NARROW_SVG} role="img" aria-label={t('learn-pick.fig.thick.aria')}>
      {rows.map((r, i) => {
        const y0 = 8 + i * pitch;
        const ly = y0 + 52;
        const d = [
          `M20 ${ly} L190 ${ly} Q230 ${ly} 250 ${ly + 16}`,
          `M20 ${ly} L210 ${ly} Q238 ${ly} 250 ${ly + 8}`,
          `M20 ${ly} L250 ${ly}`,
        ][i]!;
        return (
          <g key={r.y}>
            <text x={10} y={y0 + 12} style={NLABEL}>
              {r.name}
            </text>
            <path d={d} fill="none" stroke="var(--ink)" strokeWidth={r.h} strokeLinecap="round" />
            <text x={10} y={y0 + 30} style={NSMALL}>
              {r.note}
            </text>
          </g>
        );
      })}
      <line x1={10} y1={224} x2={290} y2={224} stroke="var(--accent)" strokeWidth={1.5} />
      <text x={150} y={242} style={{ ...NSMALL, textAnchor: 'middle' }}>
        {t('learn-pick.fig.thick.string')}
      </text>
    </svg>
  );
}

function PickGripNarrow() {
  const { t } = useI18n();
  const legends = ['n1', 'n2', 'n3'] as const;
  const dim = { stroke: 'var(--accent-deep)', strokeWidth: 1.8 } as const;
  let y = 160;
  return (
    <svg className="pick-fig" viewBox={`0 0 ${NW} 330`} style={NARROW_SVG} role="img" aria-label={t('learn-pick.fig.grip.aria')}>
      <g transform="translate(-46,-60) scale(0.8)">
        <path
          d="M70 200 Q60 130 120 110 Q210 90 262 112 Q282 122 270 138 Q240 140 190 146 Q150 150 130 200 Z"
          fill="var(--paper-2)"
          stroke="var(--ink)"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path
          d="M150 210 Q150 160 210 124 Q260 100 300 112 Q318 120 304 136 Q262 140 232 160 Q208 180 206 214 Z"
          fill="var(--accent-soft)"
          stroke="var(--ink)"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path
          d="M300 118 Q330 100 346 118 Q352 128 344 140 Q326 168 316 184 Q310 190 306 184 Q296 168 292 140 Q290 128 300 118 Z"
          fill="var(--paper-2)"
          stroke="var(--ink)"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path d="M294 120 Q310 112 322 120" fill="none" stroke="var(--accent)" strokeWidth={2.4} strokeDasharray="4 3" />
        <line x1={410} y1={140} x2={410} y2={184} {...dim} />
        <line x1={400} y1={140} x2={420} y2={140} {...dim} />
        <line x1={400} y1={184} x2={420} y2={184} {...dim} />
        <line x1={420} y1={140} x2={340} y2={140} stroke="var(--line)" strokeDasharray="3 3" />
        <line x1={420} y1={184} x2={318} y2={184} stroke="var(--line)" strokeDasharray="3 3" />
      </g>
      <text x={NW - 10} y={128} style={{ ...NBODY, fill: 'var(--accent-deep)', textAnchor: 'end' }}>
        {t('learn-pick.fig.grip.tip1')} {t('learn-pick.fig.grip.tip2')}
      </text>
      {legends.map((k) => {
        const text = t(`learn-pick.fig.grip.${k}`);
        const n = wrap(text, 40).length;
        const el = <Wrapped key={k} x={10} y={y} text={text} max={40} lh={16} style={NBODY} />;
        y += n * 16 + 10;
        return el;
      })}
      <text x={10} y={y + 6} style={NSMALL}>
        {t('learn-pick.fig.grip.foot')}
      </text>
    </svg>
  );
}

function PickAngleNarrow() {
  const { t } = useI18n();
  const keys = ['flat', 'slight', 'steep'] as const;
  const angles = [0, 20, 55];
  const pitch = 92;
  return (
    <svg
      className="pick-fig"
      viewBox={`0 0 ${NW} ${46 + 3 * pitch}`}
      style={NARROW_SVG}
      role="img"
      aria-label={t('learn-pick.fig.angle.aria')}
    >
      <Wrapped x={10} y={16} text={t('learn-pick.fig.angle.head')} max={46} lh={16} style={NSMALL} />
      {keys.map((k, i) => (
        <g key={k} transform={`translate(0,${40 + i * pitch})`}>
          <rect x={4} y={0} width={NW - 8} height={pitch - 8} rx={6} fill="none" stroke="var(--line)" />
          <circle cx={46} cy={58} r={5} fill="var(--accent)" />
          <text x={56} y={74} style={{ ...NSMALL, fill: 'var(--accent-deep)' }}>
            {t('learn-pick.fig.angle.string')}
          </text>
          <g transform={`translate(46,54) rotate(${angles[i]})`}>
            <line x1={0} y1={-44} x2={0} y2={0} stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" />
          </g>
          <text x={118} y={32} style={NLABEL}>
            {t(`learn-pick.fig.angle.${k}`)}
          </text>
          <Wrapped x={118} y={52} text={t(`learn-pick.fig.angle.${k}Sub`)} max={26} lh={16} style={NSMALL} />
        </g>
      ))}
    </svg>
  );
}

function PickMotionNarrow() {
  const { t } = useI18n();
  return (
    <svg className="pick-fig" viewBox={`0 0 ${NW} 424`} style={NARROW_SVG} role="img" aria-label={t('learn-pick.fig.motion.aria')}>
      <g transform="translate(20,0)">
        <rect x={10} y={10} width={260} height={196} rx={6} fill="none" stroke="var(--line)" />
        <line x1={30} y1={120} x2={250} y2={120} stroke="var(--ink-3)" strokeWidth={1.5} />
        <line x1={30} y1={110} x2={250} y2={110} stroke="var(--ink-3)" strokeWidth={1.5} />
        <circle cx={80} cy={60} r={6} fill="var(--accent)" />
        <path d="M80 60 L150 100" stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
        <path d="M150 100 Q168 108 186 100" fill="none" stroke="var(--accent-deep)" strokeWidth={2} strokeDasharray="4 3" />
        <text x={80} y={44} style={{ ...NSMALL, textAnchor: 'middle' }}>
          {t('learn-pick.fig.motion.wristLabel')}
        </text>
        <text x={140} y={168} style={{ ...NLABEL, textAnchor: 'middle' }}>
          {t('learn-pick.fig.motion.wrist')}
        </text>
        <text x={140} y={186} style={{ ...NSMALL, textAnchor: 'middle' }}>
          {t('learn-pick.fig.motion.wristSub')}
        </text>
      </g>
      <g transform="translate(-280,208)">
        <g transform="translate(20,0)">
          <rect x={290} y={10} width={260} height={196} rx={6} fill="none" stroke="var(--line)" />
          <line x1={310} y1={120} x2={530} y2={120} stroke="var(--ink-3)" strokeWidth={1.5} />
          <line x1={310} y1={110} x2={530} y2={110} stroke="var(--ink-3)" strokeWidth={1.5} />
          <circle cx={330} cy={44} r={6} fill="var(--accent)" />
          <path d="M330 44 L450 100" stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
          <path d="M450 56 Q490 100 450 140" fill="none" stroke="var(--accent-deep)" strokeWidth={2} strokeDasharray="4 3" />
          <text x={330} y={30} style={{ ...NSMALL, textAnchor: 'middle' }}>
            {t('learn-pick.fig.motion.elbowLabel')}
          </text>
          <text x={420} y={170} style={{ ...NLABEL, textAnchor: 'middle' }}>
            {t('learn-pick.fig.motion.elbow')}
          </text>
          <text x={420} y={188} style={{ ...NSMALL, textAnchor: 'middle' }}>
            {t('learn-pick.fig.motion.elbowSub')}
          </text>
        </g>
      </g>
    </svg>
  );
}
