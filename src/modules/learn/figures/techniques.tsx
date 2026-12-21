/** Schémas du cours « Les techniques de guitare ». Couleurs via variables CSS uniquement. */
const FONT = 'var(--font-ui)';

/** Descendant / montant : le sens du mouvement du médiator par rapport aux six cordes (vue du guitariste). */
export function PickDirections() {
  const ys = [26, 46, 66, 86, 106, 126];
  const panel = (x0: number, down: boolean) => {
    const y1 = down ? 14 : 140;
    const y2 = down ? 140 : 14;
    const head = down
      ? `${x0 + 100},${y2} ${x0 + 94},${y2 - 9} ${x0 + 106},${y2 - 9}`
      : `${x0 + 100},${y2} ${x0 + 94},${y2 + 9} ${x0 + 106},${y2 + 9}`;
    return (
      <g>
        {ys.map((y, i) => (
          <g key={y}>
            <line x1={x0 + 14} x2={x0 + 170} y1={y} y2={y} stroke="var(--ink-3)" strokeWidth={1 + (5 - i) * 0.25} />
            <text x={x0 + 4} y={y + 4} fontSize="10" fill="var(--ink-3)" fontFamily={FONT} textAnchor="middle">
              {6 - i}
            </text>
          </g>
        ))}
        <line x1={x0 + 100} x2={x0 + 100} y1={y1} y2={down ? y2 - 8 : y2 + 8} stroke="var(--accent-deep)" strokeWidth="2" />
        <polygon points={head} fill="var(--accent-deep)" />
        <path d={`M${x0 + 94} ${y1} h12 l-6 ${down ? -12 : 12} z`} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth="1" />
        <text x={x0 + 90} y={160} fontSize="12" fill="var(--ink)" fontFamily={FONT} textAnchor="middle" fontWeight="600">
          {down ? '↓ descendant' : '↑ montant'}
        </text>
      </g>
    );
  };
  return (
    <svg
      viewBox="0 0 380 172"
      role="img"
      aria-label="Deux schémas : le médiator descend de la corde 6 grave vers la corde 1 aiguë pour un coup descendant, et remonte de la corde 1 vers la corde 6 pour un coup montant"
      style={{ width: '100%', maxWidth: 440 }}
    >
      {panel(0, true)}
      {panel(200, false)}
    </svg>
  );
}

/** Où se trouvent les nœuds de vibration pour les harmoniques des frettes 12, 7 et 5. */
export function HarmonicNodes() {
  const x0 = 70;
  const len = 270;
  const rows = [
    { fret: 12, parts: 2, y: 40, text: 'frette 12 : moitiés' },
    { fret: 7, parts: 3, y: 100, text: 'frette 7 : tiers' },
    { fret: 5, parts: 4, y: 160, text: 'frette 5 : quarts' },
  ];
  return (
    <svg
      viewBox="0 0 360 196"
      role="img"
      aria-label="Trois cordes dessinées avec leurs nœuds de vibration : la corde se divise en 2 parties pour l'harmonique de la frette 12, en 3 pour la frette 7, en 4 pour la frette 5"
      style={{ width: '100%', maxWidth: 440 }}
    >
      {rows.map(({ fret, parts, y, text }) => {
        const seg = len / parts;
        const amp = parts === 2 ? 16 : parts === 3 ? 13 : 10;
        let d = `M${x0} ${y}`;
        for (let i = 0; i < parts; i++) {
          const sign = i % 2 === 0 ? -1 : 1;
          d += ` Q${x0 + seg * i + seg / 2} ${y + sign * amp * 2} ${x0 + seg * (i + 1)} ${y}`;
        }
        return (
          <g key={fret}>
            <line x1={x0} x2={x0 + len} y1={y} y2={y} stroke="var(--line)" strokeWidth="1" />
            <path d={d} fill="none" stroke="var(--accent-deep)" strokeWidth="1.5" />
            {Array.from({ length: parts + 1 }, (_, i) => (
              <circle
                key={i}
                cx={x0 + seg * i}
                cy={y}
                r={i === 1 ? 4.5 : 3}
                fill={i === 1 ? 'var(--accent)' : 'var(--paper-2)'}
                stroke="var(--ink-3)"
                strokeWidth="1"
              />
            ))}
            <text x={x0} y={y - 24} fontSize="10" fill="var(--ink-3)" fontFamily={FONT} textAnchor="middle">
              sillet
            </text>
            <text x={x0 + len} y={y - 24} fontSize="10" fill="var(--ink-3)" fontFamily={FONT} textAnchor="middle">
              chevalet
            </text>
            <text x={x0 + len / 2} y={y + 42} fontSize="12" fill="var(--ink)" fontFamily={FONT} textAnchor="middle" fontWeight="600">
              {text}
            </text>
            <text x={x0 + seg} y={y + 16} fontSize="9" fill="var(--accent-deep)" fontFamily={FONT} textAnchor="middle">
              effleurer ici ({fret})
            </text>
          </g>
        );
      })}
    </svg>
  );
}
