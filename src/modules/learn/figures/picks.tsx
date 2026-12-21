import './picks.css';

const LABEL = { fontFamily: 'var(--font-ui)', fontSize: 12, fill: 'var(--ink)', textAnchor: 'middle' } as const;
const SMALL = { fontFamily: 'var(--font-ui)', fontSize: 10.5, fill: 'var(--ink-3)', textAnchor: 'middle' } as const;
const SHAPE = { fill: 'var(--paper-2)', stroke: 'var(--ink)', strokeWidth: 1.5, strokeLinejoin: 'round' } as const;

/** Formes de médiators, côte à côte (échelle indicative). */
export function PickShapes() {
  const cx = [60, 170, 280, 390, 500];
  return (
    <svg
      className="pick-fig"
      viewBox="0 0 560 190"
      role="img"
      aria-label="Cinq formes de médiators : standard, jazz, triangle, goutte et gros triangle, avec la pointe vers le bas"
    >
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
          Standard
        </text>
        <text x={170} y={128}>
          Jazz
        </text>
        <text x={280} y={128}>
          Triangle
        </text>
        <text x={390} y={128}>
          Goutte
        </text>
        <text x={500} y={128}>
          Grand triangle
        </text>
      </g>
      <g {...SMALL}>
        <text x={60} y={146}>
          le plus courant
        </text>
        <text x={170} y={146}>
          petit, pointe fine
        </text>
        <text x={280} y={146}>
          3 pointes utilisables
        </text>
        <text x={390} y={146}>
          pointe marquée
        </text>
        <text x={500} y={146}>
          prise large
        </text>
        <text x={280} y={174}>
          Cercle pointillé : l’endroit où se placent le pouce et l’index.
        </text>
      </g>
    </svg>
  );
}

/** Épaisseurs : vue de profil de trois médiators. */
export function PickThickness() {
  const rows = [
    { y: 36, h: 3, name: 'Fin', note: 'souple, claquant : grattage' },
    { y: 86, h: 7, name: 'Moyen', note: 'polyvalent' },
    { y: 136, h: 14, name: 'Épais', note: 'rigide : notes seules, solos' },
  ];
  return (
    <svg
      className="pick-fig"
      viewBox="0 0 560 190"
      role="img"
      aria-label="Trois médiators vus de profil, de plus en plus épais : fin, moyen et épais. Le fin plie sous la pression, l'épais reste droit"
    >
      {rows.map((r, i) => (
        <g key={r.name}>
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
        corde (l’épais ne plie pas, le fin si)
      </text>
    </svg>
  );
}

/** Prise du médiator : vue de face (pince pouce-index). */
export function PickGripFront() {
  return (
    <svg
      className="pick-fig"
      viewBox="0 0 560 250"
      role="img"
      aria-label="Vue de face de la prise : le médiator est pincé entre la pulpe du pouce et le côté de l'index, la pointe dépasse de quelques millimètres"
    >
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
        pointe visible :
      </text>
      <text x={428} y={174} style={{ fontFamily: 'var(--font-ui)', fontSize: 12, fill: 'var(--accent-deep)' }}>
        quelques mm
      </text>
      {/* légendes numérotées */}
      <g style={{ fontFamily: 'var(--font-ui)', fontSize: 12, fill: 'var(--ink)' }}>
        <text x={20} y={30}>
          ① Index replié : le médiator repose sur le côté
        </text>
        <text x={20} y={50}>
          ② Pouce posé dessus : il pince sans écraser
        </text>
        <text x={20} y={70}>
          ③ Zone pincée : le médiator dépasse de peu
        </text>
      </g>
      <text x={66} y={226} style={{ ...SMALL, textAnchor: 'start' }}>
        (schéma simplifié, main droite pour un droitier)
      </text>
    </svg>
  );
}

/** Prise du médiator : vue de côté, angle de la pointe par rapport à la corde. */
export function PickAngle() {
  return (
    <svg
      className="pick-fig"
      viewBox="0 0 560 240"
      role="img"
      aria-label="Vue de côté : trois inclinaisons du médiator par rapport à la corde, à plat (bruyant), légèrement incliné (recommandé) et très incliné"
    >
      {[0, 1, 2].map((i) => {
        const x = 20 + i * 180;
        const angle = [0, 20, 55][i]!;
        return (
          <g key={i} transform={`translate(${x},0)`}>
            <rect x={0} y={20} width={160} height={176} rx={6} fill="none" stroke="var(--line)" />
            {/* corde en coupe */}
            <circle cx={80} cy={130} r={5} fill="var(--accent)" />
            <text x={96} y={134} style={{ fontFamily: 'var(--font-ui)', fontSize: 10.5, fill: 'var(--accent-deep)' }}>
              corde
            </text>
            {/* médiator vu de profil, pointe en bas à la corde, tourné autour de la pointe */}
            <g transform={`translate(80,126) rotate(${angle})`}>
              <line x1={0} y1={-70} x2={0} y2={0} stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" />
            </g>
            <text x={80} y={214} style={{ ...LABEL, fontWeight: 600 }}>
              {['À plat', 'Légèrement incliné', 'Très incliné'][i]}
            </text>
            <text x={80} y={232} style={SMALL}>
              {['bruit de frottement', 'bon compromis', 'attaque feutrée, accroche'][i]}
            </text>
          </g>
        );
      })}
      <text x={280} y={14} style={SMALL}>
        Le médiator « glisse » sur la corde sans se bloquer devant elle
      </text>
    </svg>
  );
}

/** Amplitude du geste : poignet contre coude, avec axe de rotation. */
export function PickMotion() {
  return (
    <svg
      className="pick-fig"
      viewBox="0 0 560 200"
      role="img"
      aria-label="Deux gestes : à gauche le poignet pivote et la main fait un petit arc, à droite le bras entier bouge depuis le coude avec un grand arc"
    >
      <g>
        <rect x={10} y={10} width={260} height={170} rx={6} fill="none" stroke="var(--line)" />
        <line x1={30} y1={120} x2={250} y2={120} stroke="var(--ink-3)" strokeWidth={1.5} />
        <line x1={30} y1={110} x2={250} y2={110} stroke="var(--ink-3)" strokeWidth={1.5} />
        <circle cx={80} cy={60} r={6} fill="var(--accent)" />
        <path d="M80 60 L150 100" stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
        <path d="M150 100 Q168 108 186 100" fill="none" stroke="var(--accent-deep)" strokeWidth={2} strokeDasharray="4 3" />
        <text x={80} y={46} style={SMALL}>
          poignet
        </text>
        <text x={140} y={150} style={{ ...LABEL, fontWeight: 600 }}>
          Poignet : petit arc
        </text>
        <text x={140} y={168} style={SMALL}>
          rapide, précis, peu fatigant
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
          coude
        </text>
        <text x={420} y={160} style={{ ...LABEL, fontWeight: 600 }}>
          Coude : grand arc
        </text>
        <text x={420} y={176} style={SMALL}>
          pour les grands grattages
        </text>
      </g>
    </svg>
  );
}
