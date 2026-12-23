/** Illustrations au trait des cartes de la séance (couleur : `currentColor`). */
const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function GuitarArt() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="sn-art" {...common}>
      <rect x="55" y="5" width="10" height="11" rx="2.5" />
      <path d="M57 16 V56 M63 16 V56" />
      <path d="M46 66 C46 58 52 56 56 56 L64 56 C68 56 74 58 74 66 C74 74 68 76 68 80 C68 84 80 86 80 98 C80 110 70 114 60 114 C50 114 40 110 40 98 C40 86 52 84 52 80 C52 76 46 74 46 66 Z" />
      <circle cx="60" cy="91" r="7" />
      <path d="M52 104 H68" />
      <path d="M58 16 V104 M60 16 V104 M62 16 V104" strokeWidth="1" />
      <path d="M57 28 H63 M57 40 H63" strokeWidth="1.4" />
    </svg>
  );
}

export function EarArt() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="sn-art" {...common}>
      <path d="M62 106 C62 90 84 86 84 60 C84 36 70 18 52 18 C32 18 22 34 22 54 L22 66" />
      <path d="M38 66 C38 46 46 36 56 36 C67 36 72 44 70 54 C68 64 56 66 56 80 C56 88 52 94 46 96" />
      <path d="M10 46 Q4 58 10 70 M2 38 Q-8 58 2 78" strokeWidth="1.8" />
    </svg>
  );
}

/**
 * Fête de fin, jouée une seule fois : une portée se trace, puis une mélodie montante la remplit note après note
 * (couleurs des degrés), qui se termine par un accord. Figée (déjà complète) si l'animation est réduite.
 */
const MELODY: { x: number; y: number; deg: number }[] = [
  { x: 40, y: 78, deg: 1 },
  { x: 80, y: 66, deg: 2 },
  { x: 120, y: 54, deg: 3 },
  { x: 160, y: 42, deg: 5 },
  { x: 200, y: 30, deg: 6 },
];
export function Burst() {
  return (
    <svg className="sn-staff" viewBox="0 0 320 120" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} className="sn-line" d={`M10 ${30 + i * 12} H310`} style={{ animationDelay: `${i * 90}ms` }} />
      ))}
      {MELODY.map((n, i) => (
        <g key={i} className="sn-note" style={{ animationDelay: `${500 + i * 190}ms`, ['--c' as string]: `var(--deg-${n.deg})` }}>
          <path d={`M${n.x + 6} ${n.y} V${n.y - 30}`} className="sn-stem" />
          <ellipse cx={n.x} cy={n.y} rx="8" ry="6" transform={`rotate(-20 ${n.x} ${n.y})`} />
        </g>
      ))}
      <g className="sn-chord" style={{ animationDelay: `${500 + MELODY.length * 190 + 150}ms` }}>
        {[78, 66, 54].map((y, i) => (
          <ellipse
            key={i}
            cx="262"
            cy={y}
            rx="8"
            ry="6"
            transform={`rotate(-20 262 ${y})`}
            style={{ ['--c' as string]: `var(--deg-${[1, 3, 5][i]})` }}
          />
        ))}
        <path d="M268 78 V40" className="sn-stem" />
      </g>
    </svg>
  );
}

/** Petite flamme : la série de jours. */
export function FlameIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M12.5 2.5c.4 3-1.2 4.6-2.6 6.2C8.600 10.200 7 11.900 7 14.600A5 5 0 0 0 12 19.600a5 5 0 0 0 5-5c0-2.200-1-3.600-2-4.800-.2 1.200-.8 2-1.600 2.400.6-3.400-.2-6.800-.9-8.700z" />
    </svg>
  );
}

/**
 * Fête de fin pour l'oreille : deux croches liées se tracent et rebondissent, pendant que de petites notes s'envolent tout autour, une fois.
 * Deux teintes seulement (vermillon et encre). Figée (notes en place, sans envol) si l'animation est réduite.
 */
const FLOATERS = [
  { x: 6, dx: -16, delay: 400, size: 22, tone: '--accent' },
  { x: 20, dx: 10, delay: 700, size: 16, tone: '--ink-2' },
  { x: 34, dx: -8, delay: 1000, size: 26, tone: '--accent-deep' },
  { x: 50, dx: 12, delay: 550, size: 14, tone: '--accent' },
  { x: 64, dx: -12, delay: 900, size: 24, tone: '--ink-2' },
  { x: 78, dx: 16, delay: 1200, size: 18, tone: '--accent-deep' },
  { x: 92, dx: -10, delay: 650, size: 22, tone: '--accent' },
];
export function Notes() {
  return (
    <div className="sn-notes" aria-hidden="true">
      {FLOATERS.map((f, i) => (
        <svg
          key={i}
          className="sn-float"
          viewBox="0 0 24 24"
          width={f.size}
          height={f.size}
          style={{ left: `${f.x}%`, color: `var(${f.tone})`, animationDelay: `${f.delay}ms`, ['--dx' as string]: `${f.dx}px` }}
        >
          <ellipse cx="8" cy="18" rx="4.4" ry="3.2" transform="rotate(-20 8 18)" fill="currentColor" />
          <path d="M11.8 17 V4 C14 6 17.5 7 18.5 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ))}
      <svg
        className="sn-pair"
        viewBox="0 0 120 110"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className="stem" d="M44 78 V26 M92 70 V18" />
        <path className="beam" d="M44 26 L92 18 V32 L44 40 Z" fill="currentColor" />
        <g className="head">
          <ellipse cx="34" cy="80" rx="12" ry="8.5" transform="rotate(-20 34 80)" fill="currentColor" />
        </g>
        <g className="head h2">
          <ellipse cx="82" cy="72" rx="12" ry="8.5" transform="rotate(-20 82 72)" fill="currentColor" />
        </g>
      </svg>
    </div>
  );
}
