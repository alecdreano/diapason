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
  return (
    <svg
      viewBox="0 0 320 400"
      role="img"
      aria-label="Chaîne du signal : la guitare envoie un signal faible par un câble jack, éventuellement à travers des pédales, vers l’ampli qui l’amplifie, puis vers le haut-parleur qui fait le son"
      style={{ width: '100%', maxWidth: 360, height: 'auto' }}
    >
      <Box y={8} title="1. Guitare" sub="les micros captent les cordes : signal très faible" />
      <Arrow x={160} y1={52} y2={80} />
      <text x={170} y={72} fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        câble jack
      </text>
      <Box y={82} title="2. Pédales (facultatif)" sub="elles transforment le son : drive, delay…" />
      <Arrow x={160} y1={126} y2={154} />
      <text x={170} y={146} fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        câble jack
      </text>
      <Box y={156} h={52} title="3. Ampli (préampli + puissance)" sub="renforce le signal et règle le timbre" accent />
      <Arrow x={160} y1={208} y2={242} />
      <text x={170} y={230} fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        câble d’enceinte
      </text>
      <Box y={244} title="4. Haut-parleur" sub="il fait vibrer l’air : c’est lui qu’on entend" />
      <Arrow x={160} y1={288} y2={316} />
      <text x={170} y={308} fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        air
      </text>
      <Box y={318} title="5. Tes oreilles" sub="(et celles des voisins)" />
      <text x={160} y={386} textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        Le son vient de la guitare, de l’ampli et du haut-parleur.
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
  const [x0, x1, x2] = [60, 180, 300];
  return (
    <svg
      viewBox="0 0 360 340"
      role="img"
      aria-label="Façade type d’un ampli : en haut l’entrée jack, l’interrupteur marche et standby ; puis le sélecteur de canal, Gain et Volume ; puis Reverb et Présence ; enfin les trois réglages de tonalité Basses, Médiums, Aigus"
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
        entrée jack
      </text>
      {[
        { x: 180, t: 'Power', s: 'marche' },
        { x: 300, t: 'Standby', s: 'attente (lampes)' },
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
          Canal
        </text>
        <text x={60} y={141} textAnchor="middle" fontFamily={FONT} fontSize="9" fill="var(--ink-3)">
          clean / crunch / lead
        </text>
      </g>
      <Knob cx={180} cy={108} label="Gain / Drive" angle={-20} sub="saturation" />
      <Knob cx={300} cy={108} label="Volume / Master" angle={20} sub="niveau sonore" />
      <line x1={14} y1={156} x2={346} y2={156} stroke="var(--line)" />
      {/* rangée 2 */}
      <Knob cx={x0} cy={182} label="Reverb" angle={-60} sub="écho de salle" />
      <Knob cx={x1} cy={182} label="Présence" angle={10} sub="brillance finale" />
      <text x={300} y={186} textAnchor="middle" fontFamily={FONT} fontSize="9" fill="var(--ink-3)">
        (selon les modèles)
      </text>
      <line x1={14} y1={230} x2={346} y2={230} stroke="var(--line)" />
      {/* rangée 3 : EQ */}
      <Knob cx={x0} cy={256} label="Basses" angle={0} sub="Bass" />
      <Knob cx={x1} cy={256} label="Médiums" angle={-10} sub="Mid" />
      <Knob cx={x2} cy={256} label="Aigus" angle={15} sub="Treble" />
      <text x={180} y={324} textAnchor="middle" fontFamily={FONT} fontSize="9" fill="var(--ink-3)">
        La position du repère indique le niveau, de 0 (à gauche) à 10 (à droite).
      </text>
    </svg>
  );
}

const ORDER: { t: string; s: string }[] = [
  { t: 'Accordeur', s: 'en tête : il reçoit le signal le plus propre' },
  { t: 'Wah', s: 'filtre qu’on balance du pied' },
  { t: 'Overdrive / Distortion', s: 'ajoute de la saturation' },
  { t: 'Chorus (modulation)', s: 'épaissit le son' },
  { t: 'Delay', s: 'répète les notes' },
  { t: 'Reverb', s: 'en dernier : ambiance de salle' },
];

/** Ordre classique des pédales. */
export function PedalOrderFigure() {
  const h = 34;
  const gap = 14;
  const y0 = 40;
  return (
    <svg
      viewBox="0 0 320 400"
      role="img"
      aria-label="Ordre classique des pédales, de la guitare vers l’ampli : accordeur, wah, overdrive ou distortion, chorus, delay, reverb"
      style={{ width: '100%', maxWidth: 360, height: 'auto' }}
    >
      <text x={160} y={20} textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill="var(--ink)">
        Guitare
      </text>
      <Arrow x={160} y1={26} y2={y0} />
      {ORDER.map((p, i) => {
        const y = y0 + i * (h + gap);
        return (
          <g key={p.t}>
            <rect x={20} y={y} width={280} height={h} rx={6} fill="var(--paper-2)" stroke="var(--line)" strokeWidth="1.2" />
            <circle cx={40} cy={y + h / 2} r={10} fill="var(--accent-soft)" stroke="var(--accent-deep)" />
            <text x={40} y={y + h / 2 + 4} textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="600" fill="var(--accent-deep)">
              {i + 1}
            </text>
            <text x={58} y={y + 15} fontFamily={FONT} fontSize="13" fontWeight="600" fill="var(--ink)">
              {p.t}
            </text>
            <text x={58} y={y + 28} fontFamily={FONT} fontSize="10" fill="var(--ink-3)">
              {p.s}
            </text>
            {i < ORDER.length - 1 && <Arrow x={160} y1={y + h} y2={y + h + gap} />}
          </g>
        );
      })}
      <Arrow x={160} y1={y0 + 6 * (h + gap) - gap} y2={y0 + 6 * (h + gap) + 6} />
      <text x={160} y={y0 + 6 * (h + gap) + 24} textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill="var(--ink)">
        Entrée de l’ampli
      </text>
    </svg>
  );
}
