import type { ReactNode } from 'react';

const FONT = 'var(--font-ui)';

function T({
  x,
  y,
  anchor = 'start',
  size = 12,
  bold = false,
  children,
}: {
  x: number;
  y: number;
  anchor?: 'start' | 'middle' | 'end';
  size?: number;
  bold?: boolean;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={FONT}
      fontSize={size}
      fontWeight={bold ? 600 : 400}
      fill="var(--ink)"
      dominantBaseline="middle"
    >
      {children}
    </text>
  );
}

function Pin({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="2.4" fill="var(--accent)" />;
}

/** Vue de face : où est la tige de réglage (truss rod) et quels points surveiller. */
export function TrussRodFigure() {
  return (
    <svg
      viewBox="0 0 320 330"
      role="img"
      aria-label="Guitare acoustique vue de face : la tige de réglage (truss rod) court dans le manche sous la touche ; son écrou est sous un cache à la tête ou dans la rosace. Points de contrôle : mécaniques, sillet, frettes, chevalet, jack."
      style={{ width: '100%', height: 'auto', maxWidth: 360 }}
    >
      {/* tête */}
      <rect x="132" y="8" width="36" height="58" rx="6" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />
      {[20, 38, 56].map((y) => (
        <g key={y}>
          <circle cx="124" cy={y} r="4" fill="var(--paper-2)" stroke="var(--ink)" />
          <circle cx="176" cy={y} r="4" fill="var(--paper-2)" stroke="var(--ink)" />
        </g>
      ))}
      {/* manche */}
      <rect x="138" y="66" width="24" height="124" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />
      <rect x="138" y="67" width="24" height="3.5" fill="var(--ink)" />
      {[88, 106, 122, 137, 151, 164, 176].map((y) => (
        <line key={y} x1="140" y1={y} x2="160" y2={y} stroke="var(--ink-3)" strokeWidth="1.2" />
      ))}
      {/* corps */}
      <path
        d="M138 190 C 90 190 70 215 70 245 C 70 262 82 270 82 282 C 82 306 108 322 150 322 C 192 322 218 306 218 282 C 218 270 230 262 230 245 C 230 215 210 190 162 190 Z"
        fill="var(--paper-2)"
        stroke="var(--ink)"
        strokeWidth="1.2"
      />
      <circle cx="150" cy="226" r="17" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.2" />
      <rect x="132" y="282" width="36" height="8" rx="2" fill="var(--ink-3)" />
      <line x1="141" y1="70" x2="141" y2="282" stroke="var(--ink-3)" strokeWidth="0.6" />
      <line x1="159" y1="70" x2="159" y2="282" stroke="var(--ink-3)" strokeWidth="0.6" />
      {/* tige de réglage */}
      <line x1="150" y1="30" x2="150" y2="200" stroke="var(--accent-deep)" strokeWidth="2" strokeDasharray="5 3" />
      <rect x="143" y="22" width="14" height="9" rx="2" fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth="1.2" />
      {/* annotations */}
      <line x1="143" y1="26" x2="70" y2="26" stroke="var(--accent-deep)" strokeWidth="0.8" />
      <T x={64} y={14} anchor="end" bold>
        Écrou du truss rod
      </T>
      <T x={64} y={30} anchor="end" size={11}>
        (sous un cache, ou dans la rosace)
      </T>
      <T x={206} y={110}>
        Tige cachée dans
      </T>
      <T x={206} y={126}>
        le manche (en pointillés)
      </T>
      <line x1="154" y1="110" x2="200" y2="110" stroke="var(--accent-deep)" strokeWidth="0.8" />
      <Pin x={154} y={110} />

      <line x1="124" y1="56" x2="40" y2="56" stroke="var(--ink-3)" strokeWidth="0.8" />
      <Pin x={124} y={56} />
      <T x={36} y={56} anchor="end">
        1 Mécaniques
      </T>
      <line x1="138" y1="69" x2="40" y2="69" stroke="var(--ink-3)" strokeWidth="0.8" />
      <Pin x={138} y={69} />
      <T x={36} y={80} anchor="end">
        2 Sillet
      </T>
      <line x1="140" y1="137" x2="40" y2="137" stroke="var(--ink-3)" strokeWidth="0.8" />
      <Pin x={140} y={137} />
      <T x={36} y={137} anchor="end">
        3 Frettes
      </T>
      <line x1="132" y1="286" x2="40" y2="286" stroke="var(--ink-3)" strokeWidth="0.8" />
      <Pin x={132} y={286} />
      <T x={36} y={286} anchor="end">
        4 Chevalet
      </T>
      <line x1="218" y1="270" x2="262" y2="270" stroke="var(--ink-3)" strokeWidth="0.8" />
      <Pin x={218} y={270} />
      <T x={266} y={270}>
        5 Éclisses,
      </T>
      <T x={266} y={285}>
        table, jack
      </T>
    </svg>
  );
}

/** Vue de côté : appuyer à la 1re et à la 14e frette, regarder l'espace vers la 7e-8e. */
export function NeckReliefFigure() {
  const x1 = 40;
  const x14 = 250;
  const y = 70;
  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label="Vue de côté du manche. En appuyant la corde à la 1re et à la 14e frette, elle forme une règle droite. Vers la 7e frette, on regarde l'espace entre la corde et la frette : quelques dixièmes de millimètre pour un manche légèrement creusé."
      style={{ width: '100%', height: 'auto', maxWidth: 420 }}
    >
      {/* manche vu de côté, légèrement creusé au milieu */}
      <path
        d={`M20 ${y + 6} L${x1} ${y + 6} Q145 ${y + 26} ${x14} ${y + 6} L300 ${y + 6} L300 ${y + 40} L20 ${y + 40} Z`}
        fill="var(--paper-2)"
        stroke="var(--ink)"
        strokeWidth="1.2"
      />
      {/* frettes */}
      {[40, 78, 112, 142, 168, 192, 214, 233, 250, 268, 284].map((x, i) => {
        const t = (x - x1) / (x14 - x1);
        const dip = x <= x14 ? 10 * 4 * t * (1 - t) : 0;
        return <line key={i} x1={x} y1={y + 6 + dip - 2} x2={x} y2={y + 6 + dip + 1} stroke="var(--ink-3)" strokeWidth="2" />;
      })}
      {/* règle = corde appuyée */}
      <line x1={x1} y1={y + 4} x2={x14} y2={y + 4} stroke="var(--accent-deep)" strokeWidth="1.4" />
      {/* doigts */}
      <circle cx={x1} cy={y - 8} r="7" fill="var(--accent-soft)" stroke="var(--accent-deep)" />
      <T x={x1} y={y - 8} anchor="middle" size={10} bold>
        1
      </T>
      <circle cx={x14} cy={y - 8} r="7" fill="var(--accent-soft)" stroke="var(--accent-deep)" />
      <T x={x14} y={y - 8} anchor="middle" size={9} bold>
        2
      </T>
      <T x={x1} y={y - 28} anchor="middle" size={11}>
        1re frette
      </T>
      <T x={x14} y={y - 28} anchor="middle" size={11}>
        14e frette
      </T>
      {/* espace */}
      <line x1="145" y1={y + 4} x2="145" y2={y + 16} stroke="var(--accent)" strokeWidth="1.2" />
      <Pin x={145} y={y + 4} />
      <T x={156} y={y + 56} anchor="middle" bold>
        Espace vers la 7e frette
      </T>
      <T x={156} y={y + 72} anchor="middle" size={11}>
        faible : un peu de « creux » (quelques dixièmes de mm)
      </T>
      <T x={156} y={y + 88} anchor="middle" size={11}>
        nul ou négatif : manche trop droit ou bombé
      </T>
      <T x={156} y={y + 104} anchor="middle" size={11}>
        grand : manche trop creusé
      </T>
    </svg>
  );
}

/** Vue de côté de la 12e frette : hauteur des cordes. */
export function ActionFigure() {
  return (
    <svg
      viewBox="0 0 320 150"
      role="img"
      aria-label="Gros plan de côté sur la 12e frette : la hauteur des cordes (action) se mesure entre le dessus de la frette et le dessous de la corde, en millimètres."
      style={{ width: '100%', height: 'auto', maxWidth: 420 }}
    >
      {/* touche */}
      <rect x="10" y="92" width="300" height="34" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.2" />
      {/* frettes */}
      {[50, 110, 215, 275].map((x) => (
        <rect key={x} x={x - 2} y="86" width="4" height="7" rx="2" fill="var(--ink-3)" />
      ))}
      <rect x="158" y="84" width="4" height="9" rx="2" fill="var(--ink)" />
      <T x={160} y={140} anchor="middle" size={11}>
        12e frette (la moitié de la corde)
      </T>
      {/* corde */}
      <line x1="10" y1="40" x2="310" y2="56" stroke="var(--ink)" strokeWidth="2" />
      {/* cote */}
      <line x1="160" y1="44" x2="160" y2="84" stroke="var(--accent-deep)" strokeWidth="1.2" />
      <line x1="154" y1="44" x2="166" y2="44" stroke="var(--accent-deep)" strokeWidth="1.2" />
      <line x1="154" y1="84" x2="166" y2="84" stroke="var(--accent-deep)" strokeWidth="1.2" />
      <T x={172} y={64} bold>
        Hauteur de corde
      </T>
      <T x={172} y={80} size={11}>
        (action), en mm
      </T>
      <T x={14} y={22} size={11}>
        corde
      </T>
      <Pin x={160} y={44} />
    </svg>
  );
}
