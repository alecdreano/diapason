import type { ReactNode } from 'react';
import { GAUGE_SETS, gaugeLabel, milsToMm } from '@/data/courseStrings';
import './strings.css';

/** Pastille numérotée d'étape. */
function Step({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={10} fill="var(--accent-deep)" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={12} className="sfig-num" fontFamily="var(--font-ui)">
        {n}
      </text>
    </g>
  );
}

const Arrow = () => (
  <marker id="sarrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="var(--accent-deep)" />
  </marker>
);

/** Coupe d'une corde : âme + filetage (rond, plat) ; corde nylon. */
export function StringSectionsFigure() {
  const row = (y: number, label: string, note: string, kind: 'plain' | 'round' | 'flat' | 'nylon') => (
    <g key={label}>
      <text x={8} y={y + 4} fontSize={13} fontFamily="var(--font-ui)" fontWeight={600}>
        {label}
      </text>
      <text x={8} y={y + 20} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
        {note}
      </text>
      {kind === 'plain' && <rect x={170} y={y - 4} width={330} height={7} rx={3} fill="none" stroke="var(--ink)" strokeWidth={1.2} />}
      {kind === 'nylon' && (
        <rect x={170} y={y - 5} width={330} height={10} rx={5} fill="var(--accent-soft)" stroke="var(--ink)" strokeWidth={1.2} />
      )}
      {(kind === 'round' || kind === 'flat') && (
        <g>
          <rect x={170} y={y - 7} width={330} height={14} rx={kind === 'round' ? 6 : 2} fill="none" stroke="var(--ink)" strokeWidth={1.2} />
          <rect x={170} y={y - 2} width={330} height={4} fill="var(--ink-3)" />
          {Array.from({ length: 27 }, (_, i) => (
            <line
              key={i}
              x1={174 + i * 12.2}
              y1={y - 7}
              x2={174 + i * 12.2}
              y2={y + 7}
              stroke={kind === 'round' ? 'var(--ink)' : 'var(--line)'}
              strokeWidth={kind === 'round' ? 1.2 : 0.8}
            />
          ))}
        </g>
      )}
    </g>
  );
  return (
    <svg
      className="sfig"
      viewBox="0 0 520 230"
      role="img"
      aria-label="Coupe schématique de quatre types de cordes : corde pleine, corde filée ronde, corde filée plate, corde en nylon"
    >
      {row(30, 'Corde pleine', 'les aiguës (acier ou nylon)', 'plain')}
      {row(85, 'Filée ronde', 'âme + fil rond enroulé', 'round')}
      {row(140, 'Filée plate', 'fil aplati : surface lisse', 'flat')}
      {row(195, 'Nylon', 'cordes classiques', 'nylon')}
    </svg>
  );
}

/** Épaisseurs relatives (à l'échelle des diamètres) de trois jeux. */
export function GaugeFigure() {
  const ids = ['el-9', 'el-10', 'el-11'];
  const sets = ids.map((id) => GAUGE_SETS.find((s) => s.id === id)!);
  const scale = 7; // px par millième de pouce
  return (
    <svg
      className="sfig"
      viewBox="0 0 520 250"
      role="img"
      aria-label="Épaisseur comparée des cordes de trois jeux électriques, du .009 au .011 : chaque trait est une corde, de la 1 à la 6"
    >
      {sets.map((s, k) => (
        <g key={s.id} transform={`translate(0 ${k * 82})`}>
          <text x={8} y={22} fontSize={13} fontWeight={600} fontFamily="var(--font-ui)">
            {gaugeLabel(s)}
          </text>
          <text x={8} y={38} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
            1re : {milsToMm(s.mils[0]).toFixed(2)} mm
          </text>
          <text x={8} y={52} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
            6e : {milsToMm(s.mils[5]).toFixed(2)} mm
          </text>
          {s.mils.map((m, i) => (
            <g key={i}>
              <rect x={130 + i * 60} y={20} width={m * scale * 0.5} height={46} fill="var(--ink)" />
              <text
                x={130 + i * 60 + (m * scale * 0.5) / 2}
                y={78}
                textAnchor="middle"
                fontSize={10}
                className="sfig-muted"
                fontFamily="var(--font-ui)"
              >
                {i + 1}
              </text>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/** Chevalet à chevilles, vue de côté, 4 étapes. */
export function PinBridgeFigure() {
  return (
    <svg
      className="sfig"
      viewBox="0 0 560 300"
      role="img"
      aria-label="Chevalet à chevilles vu de côté : 1 retirer la cheville, 2 glisser la bille dans le trou, 3 remettre la cheville avec la rainure vers le manche, 4 tirer la corde pour caler la bille contre la cheville"
    >
      <defs>
        <Arrow />
      </defs>
      {/* table et chevalet */}
      <rect x={20} y={150} width={520} height={14} fill="var(--paper-2)" stroke="var(--ink)" />
      <text x={30} y={186} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
        table d’harmonie
      </text>
      <path d="M180 150 L180 108 Q180 100 190 100 L400 100 Q410 100 410 108 L410 150 Z" fill="var(--paper-2)" stroke="var(--ink)" />
      <text x={230} y={92} fontSize={12} fontWeight={600} fontFamily="var(--font-ui)">
        chevalet
      </text>
      {/* sillet / sommier (os) */}
      <rect x={352} y={94} width={10} height={6} fill="var(--ink)" />
      <text x={332} y={84} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
        sillet
      </text>
      {/* trou incliné */}
      <path d="M262 100 L262 128 L282 164" fill="none" stroke="var(--ink)" strokeDasharray="3 3" />
      {/* cheville */}
      <g>
        <rect x={262 - 9} y={80} width={18} height={44} rx={5} fill="var(--accent-soft)" stroke="var(--ink)" />
        <circle cx={262} cy={78} r={10} fill="var(--accent-soft)" stroke="var(--ink)" />
        <line x1={262 + 9} y1={84} x2={262 + 9} y2={124} stroke="var(--accent-deep)" strokeWidth={3} />
      </g>
      {/* corde vers le sillet / chevalet */}
      <path d="M271 100 L352 94 L545 82" fill="none" stroke="var(--ink)" strokeWidth={1.4} />
      <text x={440} y={72} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
        vers le manche →
      </text>
      {/* bille */}
      <circle cx={262} cy={130} r={5} fill="var(--ink)" />
      <path d="M271 100 L271 125" stroke="var(--ink)" strokeWidth={1.4} />
      {/* légende rainure */}
      <text x={20} y={30} fontSize={12} fontWeight={600} fontFamily="var(--font-ui)">
        La rainure de la cheville doit regarder vers le manche
      </text>
      <line x1={310} y1={44} x2={274} y2={98} stroke="var(--accent-deep)" strokeWidth={1.4} markerEnd="url(#sarrow)" />
      <text x={314} y={46} fontSize={11} fontFamily="var(--font-ui)" fill="var(--accent-deep)">
        rainure : la corde y passe
      </text>
      {/* étapes */}
      <Step x={60} y={232} n={1} />
      <text x={76} y={236} fontSize={12} fontFamily="var(--font-ui)">
        Retire la cheville
      </text>
      <Step x={60} y={256} n={2} />
      <text x={76} y={260} fontSize={12} fontFamily="var(--font-ui)">
        Glisse la bille au fond du trou
      </text>
      <Step x={300} y={232} n={3} />
      <text x={316} y={236} fontSize={12} fontFamily="var(--font-ui)">
        Remets la cheville (rainure côté corde)
      </text>
      <Step x={300} y={256} n={4} />
      <text x={316} y={260} fontSize={12} fontFamily="var(--font-ui)">
        Tire la corde : la bille se cale
      </text>
    </svg>
  );
}

/** Enroulement autour de la mécanique : vue de côté du fût, tours qui descendent. */
export function PostWindingFigure() {
  const turns = [0, 1, 2];
  return (
    <svg
      className="sfig"
      viewBox="0 0 560 330"
      role="img"
      aria-label="Enroulement d'une corde autour du fût d'une mécanique : 1 passer la corde dans le trou, 2 laisser un peu de mou, 3 plier la corde vers l'intérieur de la tête, 4 enrouler en descendant, deux à trois tours, sans croiser"
    >
      <defs>
        <Arrow />
      </defs>
      {/* fût */}
      <rect x={170} y={40} width={34} height={190} rx={4} fill="var(--paper-2)" stroke="var(--ink)" />
      <circle cx={187} cy={80} r={5} fill="var(--ink)" />
      <text x={214} y={60} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
        trou du fût
      </text>
      {/* tours */}
      {turns.map((t) => (
        <path
          key={t}
          d={`M168 ${130 + t * 18} Q187 ${142 + t * 18} 206 ${130 + t * 18 + 8}`}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={2}
        />
      ))}
      {/* corde libre qui arrive */}
      <path d="M187 80 L187 106 Q187 124 168 130" fill="none" stroke="var(--accent-deep)" strokeWidth={2} />
      {/* corde tendue vers le chevalet */}
      <path d="M206 192 Q250 196 380 196 L550 196" fill="none" stroke="var(--ink)" strokeWidth={1.6} />
      <text x={400} y={188} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
        vers le sillet et le chevalet →
      </text>
      <text x={20} y={140} fontSize={12} fontWeight={600} fontFamily="var(--font-ui)">
        2 à 3 tours
      </text>
      <line x1={86} y1={136} x2={160} y2={150} stroke="var(--accent-deep)" strokeWidth={1.4} markerEnd="url(#sarrow)" />
      <text x={20} y={156} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
        (les tours se suivent,
      </text>
      <text x={20} y={170} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
        sans se chevaucher)
      </text>
      {/* sens du tour : flèche vers le bas */}
      <line x1={232} y1={112} x2={232} y2={178} stroke="var(--accent-deep)" strokeWidth={1.4} markerEnd="url(#sarrow)" />
      <text x={242} y={150} fontSize={11} fontFamily="var(--font-ui)" fill="var(--accent-deep)">
        on enroule
      </text>
      <text x={242} y={164} fontSize={11} fontFamily="var(--font-ui)" fill="var(--accent-deep)">
        vers le bas
      </text>
      {/* étapes */}
      <Step x={30} y={252} n={1} />
      <text x={46} y={256} fontSize={12} fontFamily="var(--font-ui)">
        Passe la corde dans le trou du fût
      </text>
      <Step x={30} y={276} n={2} />
      <text x={46} y={280} fontSize={12} fontFamily="var(--font-ui)">
        Tire-la, puis recule d’environ 2 à 3 cm : ce mou fera les tours
      </text>
      <Step x={30} y={300} n={3} />
      <text x={46} y={304} fontSize={12} fontFamily="var(--font-ui)">
        Plie-la vers l’intérieur de la tête, puis tourne la clé : tours vers le bas
      </text>
      <text x={430} y={50} fontSize={11} className="sfig-muted" fontFamily="var(--font-ui)">
        Vue de côté
      </text>
    </svg>
  );
}

/** Nœud classique au chevalet, 4 étapes schématiques. */
export function ClassicalKnotFigure() {
  const panel = (x: number, n: number, title: string, children: ReactNode) => (
    <g transform={`translate(${x} 0)`} key={n}>
      <rect x={0} y={0} width={128} height={186} rx={6} fill="none" stroke="var(--line)" />
      <Step x={16} y={18} n={n} />
      <text x={64} y={166} textAnchor="middle" fontSize={11} fontFamily="var(--font-ui)">
        {title}
      </text>
      {children}
    </g>
  );
  const block = (
    <g>
      <rect x={30} y={50} width={68} height={22} fill="var(--paper-2)" stroke="var(--ink)" />
      <text x={64} y={44} textAnchor="middle" fontSize={10} className="sfig-muted" fontFamily="var(--font-ui)">
        chevalet
      </text>
    </g>
  );
  return (
    <svg
      className="sfig"
      viewBox="0 0 540 190"
      role="img"
      aria-label="Nœud d'une corde classique au chevalet en quatre étapes schématiques : passer la corde dans le trou, la ramener par-dessus, la glisser sous la partie longue, la serrer"
    >
      {panel(
        4,
        1,
        'Passe dans le trou',
        <g>
          {block}
          <path d="M64 130 L64 62 L90 62" fill="none" stroke="var(--ink)" strokeWidth={2} />
          <text x={72} y={146} fontSize={10} className="sfig-muted" fontFamily="var(--font-ui)">
            ~10 cm dépassent
          </text>
        </g>,
      )}
      {panel(
        138,
        2,
        'Reviens par-dessus',
        <g>
          {block}
          <path d="M50 130 L50 62 L90 62 L90 100" fill="none" stroke="var(--ink)" strokeWidth={2} />
          <path d="M70 130 L70 62" fill="none" stroke="var(--accent-deep)" strokeWidth={2} />
        </g>,
      )}
      {panel(
        272,
        3,
        'Glisse sous la boucle',
        <g>
          {block}
          <path d="M50 130 L50 62 L90 62 L90 100 L60 100 L60 80" fill="none" stroke="var(--ink)" strokeWidth={2} />
          <path d="M70 130 L70 62" fill="none" stroke="var(--accent-deep)" strokeWidth={2} />
        </g>,
      )}
      {panel(
        406,
        4,
        'Serre, coupe le reste',
        <g>
          {block}
          <path d="M60 130 L60 62 L84 62 L84 90 L68 90" fill="none" stroke="var(--ink)" strokeWidth={3} />
          <text x={64} y={152} textAnchor="middle" fontSize={10} className="sfig-muted" fontFamily="var(--font-ui)">
            tire fort
          </text>
        </g>,
      )}
    </svg>
  );
}
