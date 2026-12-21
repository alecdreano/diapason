import type { ReactNode } from 'react';

const F = 'var(--font-ui)';

function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  accent,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill={accent ? 'var(--accent-soft)' : 'var(--paper-2)'}
        stroke={accent ? 'var(--accent-deep)' : 'var(--line)'}
        strokeWidth={1.2}
      />
      <text
        x={x + w / 2}
        y={y + (sub ? h / 2 - 3 : h / 2 + 5)}
        textAnchor="middle"
        fontFamily={F}
        fontSize={14}
        fontWeight={600}
        fill="var(--ink)"
      >
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" fontFamily={F} fontSize={11.5} fill="var(--ink-3)">
          {sub}
        </text>
      )}
    </g>
  );
}

function Arrow({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  return (
    <g stroke="var(--ink-3)" strokeWidth={1.4} fill="none">
      <line x1={x} y1={y1} x2={x} y2={y2 - 2} />
      <path d={`M${x - 5} ${y2 - 8} L${x} ${y2 - 1} L${x + 5} ${y2 - 8}`} />
    </g>
  );
}

function Svg({ viewBox, label, children }: { viewBox: string; label: string; children: ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={label}
      style={{ width: '100%', maxWidth: 420, height: 'auto', display: 'block', margin: '0 auto' }}
    >
      {children}
    </svg>
  );
}

/** La chaîne d'enregistrement, de la guitare au casque. */
export function SignalChainFigure() {
  return (
    <Svg
      viewBox="0 0 320 400"
      label="Chaîne d'enregistrement : la guitare, puis un micro ou une entrée directe, l'interface audio, l'ordinateur avec le logiciel, et enfin le casque ou les enceintes."
    >
      <Box x={60} y={8} w={200} h={46} title="1 · La guitare" sub="le son, en vibrations" />
      <Arrow x={160} y1={54} y2={84} />
      <Box x={60} y={84} w={200} h={46} title="2 · Micro ou câble" sub="micro, piézo, jack direct" />
      <Arrow x={160} y1={130} y2={160} />
      <Box x={60} y={160} w={200} h={56} title="3 · Interface audio" sub="préampli + convertisseur" accent />
      <Arrow x={160} y1={216} y2={246} />
      <Box x={60} y={246} w={200} h={46} title="4 · Ordinateur + logiciel" sub="DAW : on enregistre ici" />
      <Arrow x={160} y1={292} y2={322} />
      <Box x={60} y={322} w={200} h={46} title="5 · Casque / enceintes" sub="on s'écoute" />
      <text x={270} y={193} fontFamily={F} fontSize={11} fill="var(--ink-3)">
        USB
      </text>
      <text x={270} y={313} fontFamily={F} fontSize={11} fill="var(--ink-3)">
        retour
      </text>
      <path d="M262 345 H300 V190 H264" fill="none" stroke="var(--ink-3)" strokeWidth={1} strokeDasharray="4 3" />
      <text x={160} y={392} textAnchor="middle" fontFamily={F} fontSize={11} fill="var(--ink-3)">
        Le casque se branche en général sur l'interface.
      </text>
    </Svg>
  );
}

/** Placement d'un micro devant une guitare acoustique (vue de face). */
export function MicPlacementFigure() {
  return (
    <Svg
      viewBox="0 0 340 360"
      label="Guitare acoustique vue de face. Un micro placé à 15 à 30 centimètres, légèrement sur le côté, vise la zone où le manche rejoint la caisse, plutôt que la rosace."
    >
      <rect x={118} y={8} width={34} height={150} rx={4} fill="var(--paper-2)" stroke="var(--line)" strokeWidth={1.2} />
      <path
        d="M135 150 C 92 150 78 178 92 205 C 70 225 62 270 92 305 C 112 335 158 335 178 305 C 208 270 200 225 178 205 C 192 178 178 150 135 150 Z"
        fill="var(--paper-2)"
        stroke="var(--ink-3)"
        strokeWidth={1.4}
      />
      <circle cx={135} cy={238} r={26} fill="var(--ink)" fillOpacity={0.08} stroke="var(--ink-3)" strokeWidth={1.2} />
      <text x={135} y={242} textAnchor="middle" fontFamily={F} fontSize={11} fill="var(--ink-3)">
        rosace
      </text>
      <circle cx={135} cy={172} r={9} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.4} />
      <text x={135} y={34} textAnchor="middle" fontFamily={F} fontSize={11} fill="var(--ink-3)">
        manche
      </text>
      <g transform="translate(262 118) rotate(-38)">
        <rect x={-10} y={-26} width={20} height={52} rx={10} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.4} />
        <line x1={-6} y1={-10} x2={6} y2={-10} stroke="var(--accent-deep)" />
        <line x1={-6} y1={-2} x2={6} y2={-2} stroke="var(--accent-deep)" />
        <line x1={-6} y1={6} x2={6} y2={6} stroke="var(--accent-deep)" />
      </g>
      <line x1={246} y1={142} x2={148} y2={170} stroke="var(--accent-deep)" strokeWidth={1.4} strokeDasharray="5 4" />
      <path d="M156 160 L146 171 L159 175" fill="none" stroke="var(--accent-deep)" strokeWidth={1.4} />
      <text x={296} y={80} textAnchor="end" fontFamily={F} fontSize={12} fontWeight={600} fill="var(--accent-deep)">
        micro
      </text>
      <text x={300} y={196} textAnchor="end" fontFamily={F} fontSize={12} fill="var(--ink)">
        15 à 30 cm
      </text>
      <text x={300} y={212} textAnchor="end" fontFamily={F} fontSize={11} fill="var(--ink-3)">
        à tester
      </text>
      <text x={20} y={186} fontFamily={F} fontSize={11} fill="var(--accent-deep)">
        <tspan x={20} dy={0}>
          jonction
        </tspan>
        <tspan x={20} dy={14}>
          manche / caisse
        </tspan>
      </text>
      <line x1={78} y1={186} x2={124} y2={175} stroke="var(--accent-deep)" strokeWidth={1} />
      <text x={170} y={352} textAnchor="middle" fontFamily={F} fontSize={11} fill="var(--ink-3)">
        Viser la rosace de face donne souvent un son « boomy ».
      </text>
    </Svg>
  );
}

const SCALE: { db: number; label: string }[] = [
  { db: 0, label: '0 dBFS' },
  { db: -6, label: '−6' },
  { db: -12, label: '−12' },
  { db: -24, label: '−24' },
  { db: -48, label: '−48' },
];

/** Échelle de niveaux numérique avec la zone visée. */
export function LevelScaleFigure() {
  const top = 20;
  const h = 300;
  const y = (db: number) => top + (-db / 48) * h;
  return (
    <Svg
      viewBox="0 0 320 350"
      label="Échelle de niveau en dBFS de 0 à moins 48. Au-dessus de 0, le son est écrêté. La zone idéale pour les crêtes va de moins 12 à moins 6. En dessous de moins 24, le signal est faible."
    >
      <rect x={40} y={y(0)} width={50} height={y(-6) - y(0)} fill="var(--accent)" fillOpacity={0.35} stroke="var(--line)" />
      <rect x={40} y={y(-6)} width={50} height={y(-12) - y(-6)} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.4} />
      <rect x={40} y={y(-12)} width={50} height={y(-48) - y(-12)} fill="var(--paper-2)" stroke="var(--line)" />
      {SCALE.map((s) => (
        <g key={s.db}>
          <line x1={90} y1={y(s.db)} x2={100} y2={y(s.db)} stroke="var(--ink-3)" />
          <text x={104} y={y(s.db) + 4} fontFamily={F} fontSize={11} fill="var(--ink-3)">
            {s.label}
          </text>
        </g>
      ))}
      <text x={150} y={y(-3) + 4} fontFamily={F} fontSize={12} fill="var(--ink)">
        trop chaud : danger
      </text>
      <text x={150} y={y(-9) + 4} fontFamily={F} fontSize={12} fontWeight={600} fill="var(--accent-deep)">
        ← zone visée
      </text>
      <text x={150} y={y(-30) + 4} fontFamily={F} fontSize={12} fill="var(--ink-3)">
        trop faible (bruit)
      </text>
      <text x={45} y={14} fontFamily={F} fontSize={11} fill="var(--ink)">
        0 = écrêtage
      </text>
    </Svg>
  );
}
