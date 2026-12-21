import type { TabStep } from '@/data/tablature';
import { PENTA_BOXES, ROOT, boxPositions, rootPositions } from '@/data/courseSolo';
import { midiAt, mod, pitchClass } from '@/theory';

/** Schémas du cours « La pentatonique et les premiers solos ». Couleurs via variables CSS uniquement ; tout est calculé depuis les données. */
const FONT = 'var(--font-ui)';

/** Les cinq boîtes le long du manche (frettes 5 à 17), chacune sur sa ligne, avec la position de la note La. */
export function BoxMapFigure() {
  const X0 = 24,
    STEP = 18.5,
    TOP = 30,
    rowH = 24;
  const x = (fret: number) => X0 + fret * STEP;
  const marks = [0, 3, 5, 7, 9, 12, 15, 17];
  const H = TOP + PENTA_BOXES.length * rowH + 14;
  const W = X0 + 17 * STEP + 24;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Les cinq boîtes de la pentatonique mineure de La le long du manche : boîte 1 aux frettes 5 à 8, boîte 2 aux frettes 7 à 10, boîte 3 aux frettes 9 à 13, boîte 4 aux frettes 12 à 15, boîte 5 aux frettes 14 à 17. Elles se recouvrent et se suivent."
      style={{ width: '100%', maxWidth: 520 }}
    >
      {marks.map((f) => (
        <g key={f}>
          <line x1={x(f)} x2={x(f)} y1={TOP - 8} y2={H - 14} stroke="var(--line)" strokeWidth={1} />
          <text x={x(f)} y={TOP - 14} fontSize={11} textAnchor="middle" fill="var(--ink-3)" fontFamily={FONT}>
            {f}
          </text>
        </g>
      ))}
      {PENTA_BOXES.map((b, i) => {
        const y = TOP + i * rowH;
        const roots = rootPositions(boxPositions(b), ROOT);
        return (
          <g key={b.n}>
            <rect
              x={x(b.from) - STEP / 2}
              y={y}
              width={(b.to - b.from + 1) * STEP}
              height={rowH - 6}
              rx={9}
              fill="var(--accent-soft)"
              stroke="var(--accent-deep)"
              strokeWidth={1}
            />
            <text x={x(b.from) - STEP / 2 + 8} y={y + 12} fontSize={11} fontWeight={600} fill="var(--ink)" fontFamily={FONT}>
              {b.n}
            </text>
            {[...new Set(roots.map((p) => p.fret))].map((f) => (
              <circle key={f} cx={x(f)} cy={y + (rowH - 6) / 2} r={3.5} fill="var(--accent-deep)" />
            ))}
          </g>
        );
      })}
      <text x={W - 4} y={H - 2} fontSize={10} textAnchor="end" fill="var(--ink-3)" fontFamily={FONT}>
        chiffres du haut = frettes · points = la note La
      </text>
    </svg>
  );
}

/**
 * La « silhouette » d'une phrase : une barre par note (plus haut = plus aigu, plus long = plus longue), les silences en clair.
 * Calculée à partir de la tablature, donc toujours fidèle à ce qu'on entend.
 */
export function PhraseShapeFigure({ steps, beatsPerBar = 4 }: { steps: readonly TabStep[]; beatsPerBar?: number }) {
  const PX = 20,
    LEFT = 8,
    TOP = 16,
    H = 100;
  const total = steps.reduce((s, st) => s + (st.beats ?? 1), 0);
  const all = steps.flatMap((s) => s.notes.map((x) => midiAt(x.string, x.fret)));
  const lo = Math.min(...all),
    hi = Math.max(...all);
  const y = (m: number) => TOP + (H - 28) * (1 - (m - lo) / Math.max(1, hi - lo)) + 6;
  const rootPc = pitchClass(ROOT);
  const items = steps.map((s, i) => {
    const b = s.beats ?? 1;
    const at = steps.slice(0, i).reduce((sum, st) => sum + (st.beats ?? 1), 0);
    return { s, i, at, b };
  });
  const W = LEFT * 2 + total * PX;
  const bars = Math.ceil(total / beatsPerBar);
  return (
    <svg
      viewBox={`0 0 ${W} ${TOP + H + 10}`}
      role="img"
      aria-label="Silhouette de la phrase : quatre mesures, avec des notes courtes qui montent un peu, des silences entre les idées, puis une dernière note longue et grave sur la tonique ; les La sont en rouge"
      style={{ width: '100%', maxWidth: 520 }}
    >
      {Array.from({ length: bars + 1 }, (_, k) => (
        <line
          key={k}
          x1={LEFT + k * beatsPerBar * PX}
          x2={LEFT + k * beatsPerBar * PX}
          y1={TOP - 6}
          y2={TOP + H - 8}
          stroke="var(--line)"
          strokeWidth={1}
        />
      ))}
      {items.map(({ s, i, at, b }) =>
        s.notes.length === 0 ? (
          <g key={i}>
            <rect x={LEFT + at * PX + 2} y={TOP} width={b * PX - 4} height={H - 20} rx={4} fill="var(--paper-2)" />
            <text
              x={LEFT + (at + b / 2) * PX}
              y={TOP + (H - 20) / 2 + 4}
              fontSize={10}
              textAnchor="middle"
              fill="var(--ink-3)"
              fontFamily={FONT}
            >
              silence
            </text>
          </g>
        ) : (
          s.notes.map((x) => {
            const m = midiAt(x.string, x.fret);
            return (
              <rect
                key={`${i}-${x.string}`}
                x={LEFT + at * PX + 1}
                y={y(m) - 5}
                width={Math.max(4, b * PX - 3)}
                height={10}
                rx={5}
                fill={mod(m, 12) === rootPc ? 'var(--accent)' : 'var(--accent-deep)'}
              />
            );
          })
        ),
      )}
      {Array.from({ length: bars }, (_, k) => (
        <text
          key={k}
          x={LEFT + (k * beatsPerBar + beatsPerBar / 2) * PX}
          y={TOP + H + 6}
          fontSize={11}
          textAnchor="middle"
          fill="var(--ink-3)"
          fontFamily={FONT}
        >
          mesure {k + 1}
        </text>
      ))}
    </svg>
  );
}
