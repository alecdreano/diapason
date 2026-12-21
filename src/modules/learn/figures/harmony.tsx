const FONT = 'var(--font-ui)';

function Arrow({ id }: { id: string }) {
  return (
    <marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0 0 L8 4 L0 8 z" fill="var(--ink-3)" />
    </marker>
  );
}

/** Les trois fonctions : tonique, sous-dominante, dominante, et le trajet qui les relie. */
export function FunctionsFigure() {
  const boxes = [
    { x: 8, title: 'Tonique', roman: 'I', note: 'la maison', accent: false },
    { x: 118, title: 'Sous-dominante', roman: 'IV', note: 'on part', accent: false },
    { x: 228, title: 'Dominante', roman: 'V', note: 'la tension', accent: true },
  ];
  return (
    <svg
      viewBox="0 0 336 150"
      role="img"
      aria-label="Trois boîtes côte à côte : la tonique I (la maison), la sous-dominante IV (on part), la dominante V (la tension). Des flèches vont de I vers IV, de IV vers V, et une grande flèche ramène de V vers I."
      style={{ width: '100%', height: 'auto', display: 'block' }}
    >
      <defs>
        <Arrow id="hf-arrow" />
      </defs>
      {boxes.map((b) => (
        <g key={b.roman}>
          <rect
            x={b.x}
            y="14"
            width="100"
            height="66"
            rx="6"
            fill={b.accent ? 'var(--accent-soft)' : 'var(--paper-2)'}
            stroke={b.accent ? 'var(--accent-deep)' : 'var(--ink)'}
            strokeWidth="1"
          />
          <text x={b.x + 50} y="38" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="600" fill="var(--ink)">
            {b.roman}
          </text>
          <text x={b.x + 50} y="56" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--ink)">
            {b.title}
          </text>
          <text x={b.x + 50} y="71" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
            {b.note}
          </text>
        </g>
      ))}
      <line x1="110" y1="47" x2="116" y2="47" stroke="var(--ink-3)" strokeWidth="1.2" markerEnd="url(#hf-arrow)" />
      <line x1="220" y1="47" x2="226" y2="47" stroke="var(--ink-3)" strokeWidth="1.2" markerEnd="url(#hf-arrow)" />
      <path d="M278 82 C278 128 58 128 58 84" fill="none" stroke="var(--accent-deep)" strokeWidth="1.4" markerEnd="url(#hf-arrow)" />
      <text x="168" y="124" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--accent-deep)">
        résolution : on rentre à la maison
      </text>
      <text x="168" y="144" textAnchor="middle" fontFamily={FONT} fontSize="10" fill="var(--ink-3)">
        (le trajet n’est pas obligatoire : on peut aussi rester ou sauter une étape)
      </text>
    </svg>
  );
}

/** Le manche vu de côté, capo posé en case 2 : il devient un nouveau sillet. */
export function CapoFigure() {
  const nutX = 36;
  const fretW = 64;
  const stringYs = [34, 54, 74, 94, 114, 134];
  return (
    <svg
      viewBox="0 0 336 190"
      role="img"
      aria-label="Un manche vu de côté, la tête à gauche. Les six cordes courent horizontalement. Un capodastre est posé sur les cordes dans la case 2, juste derrière la frette 2 : il joue le rôle d’un nouveau sillet, et le manche utile commence après lui."
      style={{ width: '100%', height: 'auto', display: 'block' }}
    >
      <defs>
        <Arrow id="cf-arrow" />
      </defs>
      <rect x={nutX} y="24" width={fretW * 4.4} height="120" fill="var(--paper-2)" stroke="var(--line)" strokeWidth="1" />
      {/* sillet */}
      <line x1={nutX} y1="24" x2={nutX} y2="144" stroke="var(--ink)" strokeWidth="4" />
      {/* frettes 1 à 4 */}
      {[1, 2, 3, 4].map((f) => (
        <g key={f}>
          <line x1={nutX + f * fretW} y1="24" x2={nutX + f * fretW} y2="144" stroke="var(--ink-3)" strokeWidth="1.4" />
          <text x={nutX + f * fretW} y="160" textAnchor="middle" fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
            {f}
          </text>
        </g>
      ))}
      {stringYs.map((y) => (
        <line key={y} x1={nutX} y1={y} x2={nutX + fretW * 4.4} y2={y} stroke="var(--ink)" strokeWidth="0.9" />
      ))}
      {/* capo : juste derrière la frette 2 */}
      <rect
        x={nutX + 2 * fretW - 16}
        y="16"
        width="12"
        height="136"
        rx="5"
        fill="var(--accent-soft)"
        stroke="var(--accent-deep)"
        strokeWidth="1.4"
      />
      <text x={nutX + 2 * fretW - 10} y="10" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="600" fill="var(--accent-deep)">
        capo
      </text>
      <path
        d={`M${nutX + 2 * fretW + 44} 176 L${nutX + 2 * fretW + 4} 164`}
        fill="none"
        stroke="var(--ink-3)"
        strokeWidth="1.1"
        markerEnd="url(#cf-arrow)"
      />
      <text x={nutX + 2 * fretW + 48} y="180" fontFamily={FONT} fontSize="11" fill="var(--ink)">
        juste derrière la frette 2
      </text>
      <text x={nutX + 6} y="174" fontFamily={FONT} fontSize="11" fill="var(--ink-3)">
        sillet
      </text>
      <rect x={nutX + 2 * fretW + 24} y="76" width="124" height="32" rx="4" fill="var(--paper-2)" />
      <text x={nutX + 2 * fretW + 30} y="88" fontFamily={FONT} fontSize="11" fill="var(--ink)">
        nouveau « sillet » :
      </text>
      <text x={nutX + 2 * fretW + 30} y="103" fontFamily={FONT} fontSize="11" fill="var(--ink)">
        2 demi-tons plus haut
      </text>
    </svg>
  );
}
