import { useI18n } from '@/i18n';

const FONT = 'var(--font-ui)';

function Arrow({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  return (
    <g stroke="var(--ink-3)" strokeWidth="1.5" fill="none">
      <line x1={x} y1={y1} x2={x} y2={y2 - 4} />
      <path d={`M${x - 4} ${y2 - 8} L${x} ${y2} L${x + 4} ${y2 - 8}`} />
    </g>
  );
}

function Box({ y, h = 44, title, sub, accent }: { y: number; h?: number; title: string; sub: string; accent?: boolean }) {
  return (
    <g>
      <rect
        x={20}
        y={y}
        width={280}
        height={h}
        rx={6}
        fill={accent ? 'var(--accent-soft)' : 'var(--paper-2)'}
        stroke={accent ? 'var(--accent-deep)' : 'var(--line)'}
        strokeWidth="1.2"
      />
      <text x={160} y={y + h / 2 - 3} textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="600" fill="var(--ink)">
        {title}
      </text>
      <text x={160} y={y + h / 2 + 14} textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        {sub}
      </text>
    </g>
  );
}

/** Chaîne du signal : guitare → câble → pédales → ampli → haut-parleur. */
export function SignalChainFigure() {
  const { t } = useI18n();
  return (
    <svg
      viewBox="0 0 320 400"
      role="img"
      aria-label={t('learn-amps.fig.chain.aria')}
      style={{ width: '100%', maxWidth: 360, height: 'auto' }}
    >
      <Box y={8} title={t('learn-amps.fig.chain.guitar')} sub={t('learn-amps.fig.chain.guitarSub')} />
      <Arrow x={160} y1={52} y2={80} />
      <text x={170} y={72} fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        {t('learn-amps.fig.chain.jack')}
      </text>
      <Box y={82} title={t('learn-amps.fig.chain.pedals')} sub={t('learn-amps.fig.chain.pedalsSub')} />
      <Arrow x={160} y1={126} y2={154} />
      <text x={170} y={146} fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        {t('learn-amps.fig.chain.jack')}
      </text>
      <Box y={156} h={52} title={t('learn-amps.fig.chain.amp')} sub={t('learn-amps.fig.chain.ampSub')} accent />
      <Arrow x={160} y1={208} y2={242} />
      <text x={170} y={230} fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        {t('learn-amps.fig.chain.speakerCable')}
      </text>
      <Box y={244} title={t('learn-amps.fig.chain.speaker')} sub={t('learn-amps.fig.chain.speakerSub')} />
      <Arrow x={160} y1={288} y2={316} />
      <text x={170} y={308} fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        {t('learn-amps.fig.chain.air')}
      </text>
      <Box y={318} title={t('learn-amps.fig.chain.ears')} sub={t('learn-amps.fig.chain.earsSub')} />
      <text x={160} y={386} textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        {t('learn-amps.fig.chain.foot')}
      </text>
    </svg>
  );
}

function Knob({ cx, cy, label, angle, sub }: { cx: number; cy: number; label: string; angle: number; sub?: string }) {
  const r = 17;
  const a = ((angle - 90) * Math.PI) / 180;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.4" />
      <line
        x1={cx}
        y1={cy}
        x2={cx + Math.cos(a) * (r - 3)}
        y2={cy + Math.sin(a) * (r - 3)}
        stroke="var(--accent-deep)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <text x={cx} y={cy + r + 14} textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="600" fill="var(--ink)">
        {label}
      </text>
      {sub && (
        <text x={cx} y={cy + r + 25} textAnchor="middle" fontFamily={FONT} fontSize="9" fill="var(--ink-3)">
          {sub}
        </text>
      )}
    </g>
  );
}

/** Façade type d'un ampli à canaux. */
export function AmpPanelFigure() {
  const { t } = useI18n();
  const [x0, x1, x2] = [60, 180, 300];
  return (
    <svg
      viewBox="0 0 360 340"
      role="img"
      aria-label={t('learn-amps.fig.panel.aria')}
      style={{ width: '100%', maxWidth: 400, height: 'auto' }}
    >
      <rect x={4} y={4} width={352} height={332} rx={6} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.4" />
      {/* rangée 0 : entrée, power, standby */}
      <circle cx={60} cy={36} r={9} fill="var(--ink)" />
      <circle cx={60} cy={36} r={4} fill="var(--paper-2)" />
      <text x={60} y={60} textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="600" fill="var(--ink)">
        Input
      </text>
      <text x={60} y={71} textAnchor="middle" fontFamily={FONT} fontSize="9" fill="var(--ink-3)">
        {t('learn-amps.fig.panel.inputSub')}
      </text>
      {[
        { x: 180, t: 'Power', s: t('learn-amps.fig.panel.power') },
        { x: 300, t: 'Standby', s: t('learn-amps.fig.panel.standby') },
      ].map((sw) => (
        <g key={sw.t}>
          <rect x={sw.x - 7} y={26} width={14} height={20} rx={3} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth="1.2" />
          <text x={sw.x} y={60} textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="600" fill="var(--ink)">
            {sw.t}
          </text>
          <text x={sw.x} y={71} textAnchor="middle" fontFamily={FONT} fontSize="9" fill="var(--ink-3)">
            {sw.s}
          </text>
        </g>
      ))}
      <line x1={14} y1={82} x2={346} y2={82} stroke="var(--line)" />
      {/* rangée 1 : canal, gain, volume */}
      <g>
        <rect x={40} y={98} width={40} height={14} rx={7} fill="var(--accent-soft)" stroke="var(--accent-deep)" />
        <circle cx={51} cy={105} r={4} fill="var(--accent-deep)" />
        <text x={60} y={130} textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="600" fill="var(--ink)">
          {t('learn-amps.fig.panel.channel')}
        </text>
        <text x={60} y={141} textAnchor="middle" fontFamily={FONT} fontSize="9" fill="var(--ink-3)">
          {t('learn-amps.fig.panel.channelSub')}
        </text>
      </g>
      <Knob cx={180} cy={108} label="Gain / Drive" angle={-20} sub={t('learn-amps.fig.panel.gainSub')} />
      <Knob cx={300} cy={108} label="Volume / Master" angle={20} sub={t('learn-amps.fig.panel.volumeSub')} />
      <line x1={14} y1={156} x2={346} y2={156} stroke="var(--line)" />
      {/* rangée 2 */}
      <Knob cx={x0} cy={182} label="Reverb" angle={-60} sub={t('learn-amps.fig.panel.reverbSub')} />
      <Knob cx={x1} cy={182} label={t('learn-amps.fig.panel.presence')} angle={10} sub={t('learn-amps.fig.panel.presenceSub')} />
      <text x={300} y={186} textAnchor="middle" fontFamily={FONT} fontSize="9" fill="var(--ink-3)">
        {t('learn-amps.fig.panel.models')}
      </text>
      <line x1={14} y1={230} x2={346} y2={230} stroke="var(--line)" />
      {/* rangée 3 : EQ */}
      <Knob cx={x0} cy={256} label={t('learn-amps.fig.panel.bass')} angle={0} sub="Bass" />
      <Knob cx={x1} cy={256} label={t('learn-amps.fig.panel.mid')} angle={-10} sub="Mid" />
      <Knob cx={x2} cy={256} label={t('learn-amps.fig.panel.treble')} angle={15} sub="Treble" />
      <text x={180} y={324} textAnchor="middle" fontFamily={FONT} fontSize="9" fill="var(--ink-3)">
        {t('learn-amps.fig.panel.foot')}
      </text>
    </svg>
  );
}

const ORDER: { k: string; t: string }[] = [
  { k: 'tuner', t: 'learn-amps.fig.order.tuner' },
  { k: 'wah', t: 'learn-amps.fig.order.wah' },
  { k: 'drive', t: 'learn-amps.fig.order.drive' },
  { k: 'chorus', t: 'learn-amps.fig.order.chorus' },
  { k: 'delay', t: 'learn-amps.fig.order.delay' },
  { k: 'reverb', t: 'learn-amps.fig.order.reverb' },
];

/** Ordre classique des pédales. */
export function PedalOrderFigure() {
  const { t } = useI18n();
  const h = 34;
  const gap = 14;
  const y0 = 40;
  return (
    <svg
      viewBox="0 0 320 400"
      role="img"
      aria-label={t('learn-amps.fig.order.aria')}
      style={{ width: '100%', maxWidth: 360, height: 'auto' }}
    >
      <text x={160} y={20} textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill="var(--ink)">
        {t('learn-amps.fig.order.guitar')}
      </text>
      <Arrow x={160} y1={26} y2={y0} />
      {ORDER.map((p, i) => {
        const y = y0 + i * (h + gap);
        return (
          <g key={p.k}>
            <rect x={20} y={y} width={280} height={h} rx={6} fill="var(--paper-2)" stroke="var(--line)" strokeWidth="1.2" />
            <circle cx={40} cy={y + h / 2} r={10} fill="var(--accent-soft)" stroke="var(--accent-deep)" />
            <text x={40} y={y + h / 2 + 4} textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="600" fill="var(--accent-deep)">
              {i + 1}
            </text>
            <text x={58} y={y + 15} fontFamily={FONT} fontSize="13" fontWeight="600" fill="var(--ink)">
              {t(p.t)}
            </text>
            <text x={58} y={y + 28} fontFamily={FONT} fontSize="10" fill="var(--ink-3)">
              {t(`${p.t}Sub`)}
            </text>
            {i < ORDER.length - 1 && <Arrow x={160} y1={y + h} y2={y + h + gap} />}
          </g>
        );
      })}
      <Arrow x={160} y1={y0 + 6 * (h + gap) - gap} y2={y0 + 6 * (h + gap) + 6} />
      <text x={160} y={y0 + 6 * (h + gap) + 24} textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill="var(--ink)">
        {t('learn-amps.fig.order.ampIn')}
      </text>
    </svg>
  );
}
