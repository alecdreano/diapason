import type { ReactNode } from 'react';
import { useI18n } from '@/i18n';

const FONT = 'var(--font-ui)';

function Label({
  x,
  y,
  anchor = 'start',
  children,
}: {
  x: number | string;
  y: number | string;
  anchor?: 'start' | 'end';
  children: ReactNode;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontSize="12" fill="var(--ink)" dominantBaseline="middle">
      {children}
    </text>
  );
}

/** Trait de repère : du point (x1,y1) (sur la pièce) au point (x2,y2) (près du texte), avec un petit point sur la pièce. */
function Leader({ x1, y1, x2, y2 }: { x1: number | string; y1: number | string; x2: number | string; y2: number | string }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--accent-deep)" strokeWidth="0.8" />
      <circle cx={x1} cy={y1} r="2.2" fill="var(--accent)" />
    </g>
  );
}

const FRET_YS = [96, 116, 134, 150, 165, 179];

function NeckParts({ neckBottom }: { neckBottom: number }) {
  return (
    <g>
      {/* tête */}
      <rect x="164" y="10" width="32" height="62" rx="6" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />
      {[24, 42, 60].map((y) => (
        <g key={y}>
          <circle cx="156" cy={y} r="4" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1" />
          <circle cx="204" cy={y} r="4" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1" />
        </g>
      ))}
      {/* manche + touche */}
      <rect x="168" y="72" width="24" height={neckBottom - 72} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />
      <rect x="170" y="76" width="20" height={neckBottom - 76} fill="var(--line)" opacity="0.55" />
      {/* sillet */}
      <rect x="168" y="73" width="24" height="3.5" fill="var(--ink)" />
      {/* frettes */}
      {FRET_YS.map((y) => (
        <line key={y} x1="170" y1={y} x2="190" y2={y} stroke="var(--ink-3)" strokeWidth="1.2" />
      ))}
    </g>
  );
}

function Strings({ from, bridgeY }: { from: number; bridgeY: number }) {
  return (
    <g stroke="var(--ink-3)" strokeWidth="0.6">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={171 + i * 3.6} y1={from} x2={165 + i * 6} y2={bridgeY} />
      ))}
    </g>
  );
}

/** Anatomie d'une guitare acoustique (folk ou classique), vue de face. */
export function AcousticAnatomy() {
  const { t } = useI18n();
  return (
    <svg viewBox="0 0 360 470" role="img" aria-label={t('learn-guitars.fig.ac.aria')} style={{ width: '100%', maxWidth: 420 }}>
      {/* corps */}
      <path
        d="M148,190 C118,195 116,240 133,265 C148,285 100,300 100,370 C100,430 140,452 180,452 C220,452 260,430 260,370 C260,300 212,285 227,265 C244,240 242,195 212,190 Z"
        fill="var(--paper-2)"
        stroke="var(--ink)"
        strokeWidth="1.4"
      />
      <path
        d="M154,198 C128,203 126,240 141,262 C158,288 112,304 112,370 C112,422 146,442 180,442 C214,442 248,422 248,370 C248,304 202,288 219,262 C234,240 232,203 206,198"
        fill="none"
        stroke="var(--line)"
        strokeWidth="1"
      />
      <NeckParts neckBottom={196} />
      {/* rosace */}
      <circle cx="180" cy="238" r="22" fill="none" stroke="var(--ink-3)" strokeWidth="1" />
      <circle cx="180" cy="238" r="18" fill="var(--ink)" opacity="0.85" />
      {/* chevalet */}
      <rect x="152" y="385" width="56" height="12" rx="3" fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth="1" />
      <line x1="156" y1="389" x2="204" y2="389" stroke="var(--ink)" strokeWidth="2" />
      <Strings from={76} bridgeY={389} />

      {/* repères à gauche */}
      <Leader x1="157" y1="24" x2="118" y2="24" />
      <Label x="114" y={24} anchor="end">
        {t('learn-guitars.fig.p.tuners')}
      </Label>
      <Leader x1="166" y1="50" x2="118" y2="50" />
      <Label x="114" y={50} anchor="end">
        {t('learn-guitars.fig.p.head')}
      </Label>
      <Leader x1="169" y1="74.5" x2="118" y2="80" />
      <Label x="114" y={80} anchor="end">
        {t('learn-guitars.fig.p.nut')}
      </Label>
      <Leader x1="168" y1="134" x2="118" y2="124" />
      <Label x="114" y={124} anchor="end">
        {t('learn-guitars.fig.p.neck')}
      </Label>
      <Leader x1="170" y1="165" x2="118" y2="156" />
      <Label x="114" y={156} anchor="end">
        {t('learn-guitars.fig.p.frets')}
      </Label>
      <Leader x1="112" y1="320" x2="88" y2="320" />
      <Label x="84" y={320} anchor="end">
        {t('learn-guitars.fig.p.top')}
      </Label>
      <Leader x1="100.5" y1="372" x2="88" y2="372" />
      <Label x="84" y={372} anchor="end">
        {t('learn-guitars.fig.p.sides')}
      </Label>

      {/* repères à droite */}
      <Leader x1="190" y1="110" x2="236" y2="110" />
      <Label x="240" y={110}>
        {t('learn-guitars.fig.p.board')}
      </Label>
      <Leader x1="198" y1="238" x2="262" y2="238" />
      <Label x="266" y={238}>
        {t('learn-guitars.fig.p.rose')}
      </Label>
      <Leader x1="206" y1="391" x2="270" y2="391" />
      <Label x="274" y={391}>
        {t('learn-guitars.fig.p.bridge')}
      </Label>
      <Leader x1="188" y1="330" x2="262" y2="320" />
      <Label x="266" y={320}>
        {t('learn-guitars.fig.p.strings')}
      </Label>
      <text x="180" y="466" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        {t('learn-guitars.fig.ac.back')}
      </text>
    </svg>
  );
}

/** Anatomie d'une guitare électrique à corps plein, vue de face. */
export function ElectricAnatomy() {
  const { t } = useI18n();
  return (
    <svg viewBox="0 0 360 470" role="img" aria-label={t('learn-guitars.fig.el.aria')} style={{ width: '100%', maxWidth: 420 }}>
      {/* corps */}
      <path
        d="M150,195 C132,160 116,170 122,208 C90,238 94,300 100,350 C106,420 150,446 182,446 C216,446 256,420 260,350 C266,300 272,238 238,208 C246,170 228,160 210,195 Z"
        fill="var(--paper-2)"
        stroke="var(--ink)"
        strokeWidth="1.4"
      />
      <NeckParts neckBottom={232} />
      {/* micros */}
      <rect x="152" y="258" width="56" height="12" rx="3" fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth="1" />
      <rect x="152" y="300" width="56" height="12" rx="3" fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth="1" />
      {/* chevalet */}
      <rect x="152" y="344" width="56" height="12" rx="3" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />
      <Strings from={76} bridgeY={350} />
      {/* potards */}
      <circle cx="214" cy="392" r="8" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />
      <circle cx="238" cy="380" r="8" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />
      <line x1="214" y1="392" x2="214" y2="386" stroke="var(--ink)" strokeWidth="1.2" />
      <line x1="238" y1="380" x2="244" y2="378" stroke="var(--ink)" strokeWidth="1.2" />
      {/* sélecteur */}
      <rect x="134" y="364" width="26" height="6" rx="3" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />
      <circle cx="143" cy="367" r="3" fill="var(--ink)" />
      {/* prise jack */}
      <rect x="256" y="372" width="10" height="14" rx="2" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />

      {/* repères à gauche */}
      <Leader x1="157" y1="24" x2="118" y2="24" />
      <Label x="114" y={24} anchor="end">
        {t('learn-guitars.fig.p.tuners')}
      </Label>
      <Leader x1="166" y1="50" x2="118" y2="50" />
      <Label x="114" y={50} anchor="end">
        {t('learn-guitars.fig.p.head')}
      </Label>
      <Leader x1="169" y1="74.5" x2="118" y2="80" />
      <Label x="114" y={80} anchor="end">
        {t('learn-guitars.fig.p.nut')}
      </Label>
      <Leader x1="168" y1="134" x2="118" y2="124" />
      <Label x="114" y={124} anchor="end">
        {t('learn-guitars.fig.p.neck')}
      </Label>
      <Leader x1="170" y1="165" x2="118" y2="156" />
      <Label x="114" y={156} anchor="end">
        {t('learn-guitars.fig.p.frets')}
      </Label>
      <Leader x1="104" y1="300" x2="82" y2="300" />
      <Label x="78" y={300} anchor="end">
        {t('learn-guitars.fig.p.solid')}
      </Label>
      <Leader x1="140" y1="367" x2="82" y2="367" />
      <Label x="78" y={367} anchor="end">
        {t('learn-guitars.fig.p.selector')}
      </Label>

      {/* repères à droite */}
      <Leader x1="190" y1="110" x2="236" y2="110" />
      <Label x="240" y={110}>
        {t('learn-guitars.fig.p.board')}
      </Label>
      <Leader x1="208" y1="264" x2="262" y2="264" />
      <Label x="266" y={264}>
        {t('learn-guitars.fig.p.neckPickup')}
      </Label>
      <Leader x1="208" y1="306" x2="262" y2="306" />
      <Label x="266" y={306}>
        {t('learn-guitars.fig.p.bridgePickup')}
      </Label>
      <Leader x1="208" y1="350" x2="262" y2="344" />
      <Label x="266" y={344}>
        {t('learn-guitars.fig.p.bridge')}
      </Label>
      <Leader x1="246" y1="386" x2="272" y2="404" />
      <Label x="276" y={404}>
        {t('learn-guitars.fig.p.knobs')}
      </Label>
      <Leader x1="266" y1="380" x2="300" y2="372" />
      <Label x="304" y={372}>
        {t('learn-guitars.fig.p.jack')}
      </Label>
    </svg>
  );
}

interface Shape {
  name: string;
  note: string;
  len: number;
  wu: number;
  ww: number;
  wl: number;
}

/** Silhouettes (proportions indicatives, ordre de grandeur) : de la plus petite à la plus grande. */
const SHAPES: readonly Shape[] = [
  { name: 'Parlor', note: 'fig.shapes.small', len: 100, wu: 52, ww: 42, wl: 64 },
  { name: 'Concert', note: 'fig.shapes.compact', len: 112, wu: 58, ww: 46, wl: 72 },
  { name: 'OM / auditorium', note: 'fig.shapes.balanced', len: 118, wu: 62, ww: 49, wl: 76 },
  { name: 'Dreadnought', note: 'fig.shapes.large', len: 124, wu: 66, ww: 52, wl: 80 },
  { name: 'Jumbo', note: 'fig.shapes.xl', len: 130, wu: 70, ww: 56, wl: 88 },
];

function bodyPath(cx: number, y0: number, s: Shape): string {
  const { len: L, wu, ww, wl } = s;
  const yw = y0 + L * 0.46;
  const l = (w: number) => cx - w / 2;
  const r = (w: number) => cx + w / 2;
  return [
    `M${l(wu)},${y0}`,
    `C${l(wu)},${y0 + L * 0.22} ${l(ww)},${y0 + L * 0.3} ${l(ww)},${yw}`,
    `C${l(ww)},${yw + L * 0.1} ${l(wl)},${yw + L * 0.12} ${l(wl)},${y0 + L * 0.75}`,
    `C${l(wl)},${y0 + L * 0.93} ${cx - wl / 4},${y0 + L} ${cx},${y0 + L}`,
    `C${cx + wl / 4},${y0 + L} ${r(wl)},${y0 + L * 0.93} ${r(wl)},${y0 + L * 0.75}`,
    `C${r(wl)},${yw + L * 0.12} ${r(ww)},${yw + L * 0.1} ${r(ww)},${yw}`,
    `C${r(ww)},${y0 + L * 0.3} ${r(wu)},${y0 + L * 0.22} ${r(wu)},${y0}`,
    'Z',
  ].join(' ');
}

export function BodyShapes() {
  const { t } = useI18n();
  const slot = 72;
  return (
    <svg viewBox="0 0 360 215" role="img" aria-label={t('learn-guitars.fig.shapes.aria')} style={{ width: '100%', maxWidth: 460 }}>
      {SHAPES.map((s, i) => {
        const cx = slot / 2 + i * slot;
        const y0 = 34;
        return (
          <g key={s.name}>
            <rect x={cx - 4} y="12" width="8" height={y0 - 12} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1" />
            <path
              d={bodyPath(cx, y0, s)}
              fill={s.name === 'Dreadnought' ? 'var(--accent-soft)' : 'var(--paper-2)'}
              stroke="var(--ink)"
              strokeWidth="1.3"
            />
            <circle cx={cx} cy={y0 + s.len * 0.3} r={s.wu * 0.18} fill="var(--ink)" opacity="0.85" />
            <rect x={cx - 9} y={y0 + s.len * 0.72} width="18" height="3.5" rx="1" fill="var(--ink-3)" />
            <text x={cx} y="184" textAnchor="middle" fontFamily={FONT} fontSize="9.5" fontWeight="600" fill="var(--ink)">
              {s.name === 'OM / auditorium' ? 'OM' : s.name}
            </text>
            <text x={cx} y="198" textAnchor="middle" fontFamily={FONT} fontSize="9.5" fill="var(--ink-3)">
              {t(`learn-guitars.${s.note}`)}
            </text>
          </g>
        );
      })}
      <text x="180" y="9" textAnchor="middle" fontFamily={FONT} fontSize="9.5" fill="var(--ink-3)">
        {t('learn-guitars.fig.shapes.foot')}
      </text>
    </svg>
  );
}

/** Arbre de décision « je veux jouer… ». */
export function DecisionMap() {
  const { t } = useI18n();
  const rows: readonly { want: string[]; pick: string[]; extra: string }[] = [
    {
      want: [t('learn-guitars.fig.decision.r1a'), t('learn-guitars.fig.decision.r1b')],
      pick: [t('learn-guitars.fig.decision.p1a'), t('learn-guitars.fig.decision.p1b')],
      extra: t('learn-guitars.fig.decision.x1'),
    },
    {
      want: [t('learn-guitars.fig.decision.r2a'), t('learn-guitars.fig.decision.r2b')],
      pick: [t('learn-guitars.fig.decision.p2a'), t('learn-guitars.fig.decision.p2b')],
      extra: t('learn-guitars.fig.decision.x2'),
    },
    {
      want: [t('learn-guitars.fig.decision.r3a'), t('learn-guitars.fig.decision.r3b')],
      pick: [t('learn-guitars.fig.decision.p3a'), t('learn-guitars.fig.decision.p3b')],
      extra: t('learn-guitars.fig.decision.x3'),
    },
    {
      want: [t('learn-guitars.fig.decision.r4a'), t('learn-guitars.fig.decision.r4b')],
      pick: [t('learn-guitars.fig.decision.p4a'), t('learn-guitars.fig.decision.p4b')],
      extra: t('learn-guitars.fig.decision.x4'),
    },
  ];
  const rowH = 62;
  return (
    <svg viewBox="0 0 360 290" role="img" aria-label={t('learn-guitars.fig.decision.aria')} style={{ width: '100%', maxWidth: 460 }}>
      <text x="8" y="16" fontFamily={FONT} fontSize="13" fontWeight="600" fill="var(--accent-deep)">
        {t('learn-guitars.fig.decision.want')}
      </text>
      <text x="262" y="16" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="600" fill="var(--accent-deep)">
        {t('learn-guitars.fig.decision.take')}
      </text>
      {rows.map((r, i) => {
        const y = 28 + i * rowH;
        return (
          <g key={i}>
            <rect x="4" y={y} width="190" height="50" rx="6" fill="var(--paper-2)" stroke="var(--line)" strokeWidth="1" />
            {r.want.map((line, k) => (
              <text key={k} x="12" y={y + 21 + k * 15} fontFamily={FONT} fontSize="12" fill="var(--ink)">
                {line}
              </text>
            ))}
            <line x1="194" y1={y + 25} x2="212" y2={y + 25} stroke="var(--accent)" strokeWidth="1.5" />
            <path d={`M212,${y + 20} L220,${y + 25} L212,${y + 30} Z`} fill="var(--accent)" />
            <rect x="222" y={y} width="134" height="50" rx="6" fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth="1" />
            <text x="289" y={y + 19} textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill="var(--ink)">
              {r.pick[0]}
            </text>
            <text x="289" y={y + 33} textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--ink)">
              {r.pick[1]}
            </text>
            <text x="289" y={y + 45} textAnchor="middle" fontFamily={FONT} fontSize="9.5" fill="var(--ink-3)">
              {r.extra}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
