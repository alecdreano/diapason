import { WEEK_PLAN, daysWith, tempoLadder } from '@/data/coursePractice';

/* Schémas du cours « S'entraîner efficacement ». Style papier : traits fins, couleurs via variables CSS. */

const UI = 'var(--font-ui)';

/** Escalier de tempo : chaque marche = 3 passages sans erreur, puis +5 BPM. */
export function TempoLadderFigure() {
  const steps = tempoLadder(60, 80);
  const w = 300;
  const x0 = 20;
  const bw = (w - x0 - 10) / steps.length;
  return (
    <svg
      viewBox="0 0 320 170"
      role="img"
      aria-label="Escalier de tempo : 60, 65, 70, 75, 80 BPM ; on monte d’une marche après trois passages sans erreur"
    >
      {steps.map((bpm, i) => {
        const h = 30 + i * 22;
        const x = x0 + i * bw;
        return (
          <g key={bpm}>
            <rect
              x={x + 2}
              y={140 - h}
              width={bw - 4}
              height={h}
              fill={i === 0 ? 'var(--accent-soft)' : 'var(--paper-2)'}
              stroke="var(--ink-3)"
              strokeWidth={1}
            />
            <text x={x + bw / 2} y={140 - h + 18} textAnchor="middle" fontFamily={UI} fontSize={13} fontWeight={600} fill="var(--ink)">
              {bpm}
            </text>
            <text x={x + bw / 2} y={156} textAnchor="middle" fontFamily={UI} fontSize={10} fill="var(--ink-3)">
              ✓ ✓ ✓
            </text>
          </g>
        );
      })}
      <text x={x0} y={16} fontFamily={UI} fontSize={11} fill="var(--accent-deep)">
        BPM : 3 réussites de suite, puis +5
      </text>
    </svg>
  );
}

/** Semaine type : où revient chaque morceau. */
export function WeekFigure() {
  const rows = [
    { id: 'new', label: 'Nouveau' },
    { id: 'old1', label: 'Récent' },
    { id: 'old2', label: 'Ancien' },
  ];
  const days = WEEK_PLAN.map((d) => d.day[0]!);
  const x0 = 62;
  const cw = 36;
  return (
    <svg
      viewBox="0 0 320 150"
      role="img"
      aria-label="Semaine type : le morceau nouveau revient lundi, mardi, jeudi et samedi ; les morceaux plus anciens moins souvent ; dimanche est un jour de repos"
    >
      {days.map((d, i) => (
        <text key={i} x={x0 + i * cw + cw / 2} y={20} textAnchor="middle" fontFamily={UI} fontSize={12} fill="var(--ink-2)">
          {d}
        </text>
      ))}
      {rows.map((r, ri) => {
        const on = daysWith(r.id);
        const y = 36 + ri * 34;
        return (
          <g key={r.id}>
            <text x={x0 - 8} y={y + 20} textAnchor="end" fontFamily={UI} fontSize={11} fill="var(--ink-2)">
              {r.label}
            </text>
            {days.map((_, i) => (
              <rect
                key={i}
                x={x0 + i * cw + 3}
                y={y}
                width={cw - 6}
                height={28}
                rx={4}
                fill={on.includes(i) ? 'var(--accent-soft)' : 'none'}
                stroke={on.includes(i) ? 'var(--accent-deep)' : 'var(--line)'}
                strokeWidth={1}
              />
            ))}
          </g>
        );
      })}
      <text x={x0 + 6 * cw + cw / 2} y={142} textAnchor="middle" fontFamily={UI} fontSize={10} fill="var(--ink-3)">
        repos
      </text>
    </svg>
  );
}
