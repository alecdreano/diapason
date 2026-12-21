import { useI18n } from '@/i18n';
import './song.css';

/* Schémas du cours « Accompagner une chanson ». Couleurs via variables CSS uniquement. */
const FONT = 'var(--font-ui)';

/** Une chanson en blocs : intro, couplet, refrain, couplet, refrain, pont, refrain, fin. */
export function SongStructure() {
  const { t } = useI18n();
  const blocks: { name: string; w: number; accent?: boolean }[] = [
    { name: t('learn-song.fig.s.intro'), w: 1 },
    { name: t('learn-song.fig.s.verse1'), w: 2 },
    { name: t('learn-song.fig.s.chorus'), w: 2, accent: true },
    { name: t('learn-song.fig.s.verse2'), w: 2 },
    { name: t('learn-song.fig.s.chorus'), w: 2, accent: true },
    { name: t('learn-song.fig.s.bridge'), w: 1.4 },
    { name: t('learn-song.fig.s.chorus'), w: 2, accent: true },
    { name: t('learn-song.fig.s.outro'), w: 1 },
  ];
  const unit = 36;
  const gap = 4;
  let x = 6;
  const cells = blocks.map((b, i) => {
    const w = b.w * unit;
    const el = { ...b, x, w, i };
    x += w + gap;
    return el;
  });
  const total = x + 2;
  return (
    <svg viewBox={`0 0 ${total} 120`} role="img" aria-label={t('learn-song.fig.s.aria')} width="100%">
      <text x={6} y={16} fontFamily={FONT} fontSize={11} fill="var(--ink-3)">
        {t('learn-song.fig.s.time')}
      </text>
      {cells.map((c) => (
        <g key={c.i}>
          <rect
            x={c.x}
            y={28}
            width={c.w}
            height={48}
            rx={6}
            fill={c.accent ? 'var(--accent-soft)' : 'var(--paper-2)'}
            stroke={c.accent ? 'var(--accent-deep)' : 'var(--ink-3)'}
            strokeWidth={1}
          />
          <text
            x={c.x + c.w / 2}
            y={56}
            textAnchor="middle"
            fontFamily={FONT}
            fontSize={c.w < 50 ? 8 : 9.5}
            fill={c.accent ? 'var(--accent-deep)' : 'var(--ink)'}
          >
            {c.name}
          </text>
        </g>
      ))}
      <text x={6} y={100} fontFamily={FONT} fontSize={11} fill="var(--ink-2)">
        {t('learn-song.fig.s.note1')}
      </text>
      <text x={6} y={114} fontFamily={FONT} fontSize={9} fill="var(--ink-3)">
        {t('learn-song.fig.s.note2')}
      </text>
    </svg>
  );
}

/** Anatomie d'une grille : mesures, deux accords dans une mesure, « % », barres de reprise. */
export function GridAnatomy() {
  const { t } = useI18n();
  const bx = (i: number) => 30 + i * 70;
  return (
    <svg viewBox="0 0 340 150" role="img" aria-label={t('learn-song.fig.g.aria')} width="100%">
      {/* barres de reprise */}
      <line x1={26} x2={26} y1={30} y2={70} stroke="var(--ink)" strokeWidth={3} />
      <line x1={31} x2={31} y1={30} y2={70} stroke="var(--ink)" strokeWidth={1} />
      <circle cx={36} cy={44} r={2} fill="var(--ink)" />
      <circle cx={36} cy={56} r={2} fill="var(--ink)" />
      {[1, 2, 3].map((i) => (
        <line key={i} x1={bx(i) + 4} x2={bx(i) + 4} y1={30} y2={70} stroke="var(--ink-3)" strokeWidth={1} />
      ))}
      <line x1={bx(4) + 4 - 5} x2={bx(4) + 4 - 5} y1={30} y2={70} stroke="var(--ink)" strokeWidth={1} />
      <line x1={bx(4) + 4} x2={bx(4) + 4} y1={30} y2={70} stroke="var(--ink)" strokeWidth={3} />
      <circle cx={bx(4) - 5 - 5} cy={44} r={2} fill="var(--ink)" />
      <circle cx={bx(4) - 5 - 5} cy={56} r={2} fill="var(--ink)" />
      <line x1={31} x2={bx(4) + 4} y1={30} y2={30} stroke="var(--ink-3)" strokeWidth={1} />
      <line x1={31} x2={bx(4) + 4} y1={70} y2={70} stroke="var(--ink-3)" strokeWidth={1} />
      <g fontFamily="var(--font-display)" fontSize={20} fill="var(--ink)" textAnchor="middle">
        <text x={bx(0) + 38} y={58}>
          {t('learn-song.fig.g.G')}
        </text>
        <text x={bx(1) + 38} y={58} fill="var(--ink-3)">
          %
        </text>
        <text x={bx(2) + 38} y={58}>
          {t('learn-song.fig.g.C')}
        </text>
        <text x={bx(3) + 20} y={58} fontSize={15}>
          {t('learn-song.fig.g.Am')}
        </text>
        <text x={bx(3) + 58} y={58} fontSize={15}>
          {t('learn-song.fig.g.D')}
        </text>
      </g>
      <line x1={bx(3) + 38} x2={bx(3) + 38} y1={34} y2={66} stroke="var(--ink-3)" strokeDasharray="2 3" />
      {/* annotations */}
      <g fontFamily={FONT} fontSize={10} fill="var(--accent-deep)" textAnchor="middle">
        <text x={bx(0) + 38} y={96}>
          {t('learn-song.fig.g.a1')}
        </text>
        <text x={bx(0) + 38} y={108}>
          {t('learn-song.fig.g.a2')}
        </text>
        <text x={bx(1) + 38} y={96}>
          {t('learn-song.fig.g.b1')}
        </text>
        <text x={bx(1) + 38} y={108}>
          {t('learn-song.fig.g.b2')}
        </text>
        <text x={bx(3) + 38} y={96}>
          {t('learn-song.fig.g.c1')}
        </text>
        <text x={bx(3) + 38} y={108}>
          {t('learn-song.fig.g.c2')}
        </text>
        <text x={bx(2) + 38} y={96}>
          {t('learn-song.fig.g.d1')}
        </text>
        <text x={bx(2) + 38} y={108}>
          {t('learn-song.fig.g.d2')}
        </text>
      </g>
      <g fontFamily={FONT} fontSize={10} fill="var(--ink-2)" textAnchor="middle">
        <text x={26} y={20}>
          {t('learn-song.fig.g.start')}
        </text>
        <text x={bx(4) + 4} y={20}>
          {t('learn-song.fig.g.repeat')}
        </text>
      </g>
      <text x={170} y={140} textAnchor="middle" fontFamily={FONT} fontSize={10} fill="var(--ink-3)">
        {t('learn-song.fig.g.foot')}
      </text>
    </svg>
  );
}

/** Quatre temps : on prépare la main gauche pendant le dernier temps, on change à l'instant du temps 1. */
export function ChangeTimeline() {
  const { t } = useI18n();
  const x = (b: number) => 50 + b * 62;
  return (
    <svg viewBox="0 0 340 150" role="img" aria-label={t('learn-song.fig.c.aria')} width="100%">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((b) => (
        <g key={b}>
          <circle
            cx={x(b) - 20}
            cy={40}
            r={11}
            fill={b === 3 ? 'var(--accent-soft)' : 'var(--paper-2)'}
            stroke={b === 3 ? 'var(--accent-deep)' : 'var(--ink-3)'}
          />
          <text x={x(b) - 20} y={44} textAnchor="middle" fontFamily={FONT} fontSize={11} fill="var(--ink)">
            {(b % 4) + 1}
          </text>
        </g>
      ))}
      <line x1={x(4) - 51} x2={x(4) - 51} y1={20} y2={62} stroke="var(--ink)" strokeWidth={1.5} />
      <text x={x(0) - 20} y={16} fontFamily="var(--font-display)" fontSize={14} fill="var(--ink)" textAnchor="middle">
        {t('learn-song.fig.g.G')}
      </text>
      <text x={x(4) - 20} y={16} fontFamily="var(--font-display)" fontSize={14} fill="var(--ink)" textAnchor="middle">
        {t('learn-song.fig.g.C')}
      </text>
      <rect x={x(3) - 33} y={74} width={54} height={20} rx={10} fill="var(--accent-soft)" stroke="var(--accent-deep)" />
      <text x={x(3) - 6} y={88} textAnchor="middle" fontFamily={FONT} fontSize={10} fill="var(--accent-deep)">
        {t('learn-song.fig.c.prep')}
      </text>
      <path d={`M${x(3) + 22} 84 L${x(4) - 33} 84`} stroke="var(--accent-deep)" strokeWidth={1.5} fill="none" />
      <polygon points={`${x(4) - 33},84 ${x(4) - 40},80 ${x(4) - 40},88`} fill="var(--accent-deep)" />
      <text x={x(4) - 20} y={108} textAnchor="middle" fontFamily={FONT} fontSize={10} fill="var(--accent-deep)">
        {t('learn-song.fig.c.land')}
      </text>
      <text x={170} y={136} textAnchor="middle" fontFamily={FONT} fontSize={10} fill="var(--ink-2)">
        {t('learn-song.fig.c.foot')}
      </text>
    </svg>
  );
}
