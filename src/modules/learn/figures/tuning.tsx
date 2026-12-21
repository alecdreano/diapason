import { type StringNumber } from '@/theory';
import { usePreferences } from '@/app/preferences';
import { FIFTH_FRET_STEPS, STANDARD_STRINGS } from '@/data/courseTuning';
import './tuning.css';

const noteOf = (s: StringNumber) => STANDARD_STRINGS.find((x) => x.string === s)!.note;

/** Tête de guitare folk vue de face, mécaniques 3 + 3 : à gauche les cordes 4-5-6, à droite 3-2-1. */
export function HeadstockFigure() {
  const { fmt } = usePreferences();
  const cx = 170;
  const x = (s: StringNumber) => cx + (3.5 - s) * 14; // corde 6 à gauche
  const nutY = 190;
  const posts: { s: StringNumber; side: 'L' | 'R'; y: number }[] = [
    { s: 4, side: 'L', y: 45 },
    { s: 5, side: 'L', y: 95 },
    { s: 6, side: 'L', y: 145 },
    { s: 3, side: 'R', y: 45 },
    { s: 2, side: 'R', y: 95 },
    { s: 1, side: 'R', y: 145 },
  ];
  return (
    <svg
      className="tfig"
      viewBox="0 0 340 290"
      role="img"
      aria-label="Schéma d’une tête de guitare folk : trois mécaniques de chaque côté. À gauche, de haut en bas : cordes 4, 5 et 6 ; à droite, de haut en bas : cordes 3, 2 et 1."
    >
      <path
        d="M118 190 L118 38 Q118 18 138 18 L202 18 Q222 18 222 38 L222 190 Z"
        fill="var(--paper-2)"
        stroke="var(--ink)"
        strokeWidth={1.2}
      />
      <rect x={132} y={190} width={76} height={92} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth={1.2} />
      <line x1={130} y1={nutY} x2={210} y2={nutY} stroke="var(--ink)" strokeWidth={3} />
      <text x={170} y={nutY + 14} textAnchor="middle" fontSize={11} className="tfig-muted">
        sillet
      </text>
      {([6, 5, 4, 3, 2, 1] as StringNumber[]).map((s) => (
        <line key={s} x1={x(s)} y1={282} x2={x(s)} y2={nutY} stroke="var(--ink-3)" strokeWidth={1} />
      ))}
      {posts.map(({ s, side, y }) => {
        const px = side === 'L' ? 124 : 216;
        const kx = side === 'L' ? 98 : 242;
        return (
          <g key={s}>
            <line x1={x(s)} y1={nutY} x2={px} y2={y} stroke="var(--ink-3)" strokeWidth={1} />
            <circle cx={px} cy={y} r={4} fill="var(--ink)" />
            <line x1={px} y1={y} x2={kx} y2={y} stroke="var(--ink)" strokeWidth={2} />
            <rect x={kx - 9} y={y - 11} width={18} height={22} rx={6} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.2} />
            <circle cx={side === 'L' ? 62 : 278} cy={y} r={11} fill="var(--accent-deep)" />
            <text x={side === 'L' ? 62 : 278} y={y + 4} textAnchor="middle" fontSize={12} className="tfig-num">
              {s}
            </text>
            <text x={side === 'L' ? 46 : 294} y={y + 5} textAnchor={side === 'L' ? 'end' : 'start'} fontSize={13} fontWeight={600}>
              {fmt(noteOf(s))}
            </text>
          </g>
        );
      })}
      <text x={170} y={12} textAnchor="middle" fontSize={11} className="tfig-muted">
        bout de la tête
      </text>
    </svg>
  );
}

/** Méthode de la 5ᵉ frette : pastille pleine = où appuyer, anneau = corde à vide à comparer. */
export function FifthFretFigure() {
  const sx = (s: StringNumber) => 60 + (6 - s) * 40;
  const fy = (k: number) => 44 + k * 34;
  return (
    <svg
      className="tfig"
      viewBox="0 0 320 262"
      role="img"
      aria-label="Manche vu de face, cordes 6 à 1 de gauche à droite. Quatre étapes appuient la corde à la 5e frette, une étape à la 4e frette sur la corde 3, pour comparer avec la corde à vide suivante."
    >
      <line x1={sx(6)} y1={fy(0)} x2={sx(1)} y2={fy(0)} stroke="var(--ink)" strokeWidth={4} />
      {[1, 2, 3, 4, 5].map((k) => (
        <g key={k}>
          <line x1={sx(6)} y1={fy(k)} x2={sx(1)} y2={fy(k)} stroke="var(--line)" strokeWidth={1.2} />
          <text x={22} y={fy(k) - 11} textAnchor="middle" fontSize={11} className="tfig-muted">
            {k}
          </text>
        </g>
      ))}
      {([6, 5, 4, 3, 2, 1] as StringNumber[]).map((s) => (
        <g key={s}>
          <line x1={sx(s)} y1={fy(0)} x2={sx(s)} y2={fy(5)} stroke="var(--ink-3)" strokeWidth={1.2 + (s - 1) * 0.25} />
          <text x={sx(s)} y={fy(5) + 20} textAnchor="middle" fontSize={12} fontWeight={600}>
            {s}
          </text>
        </g>
      ))}
      <text x={22} y={fy(0) - 4} textAnchor="middle" fontSize={10} className="tfig-muted">
        frette
      </text>
      {FIFTH_FRET_STEPS.map((st) => (
        <g key={st.step}>
          <circle cx={sx(st.string)} cy={fy(st.fret - 0.5)} r={11} fill="var(--accent-deep)" />
          <text x={sx(st.string)} y={fy(st.fret - 0.5) + 4} textAnchor="middle" fontSize={12} className="tfig-num">
            {st.step}
          </text>
          <circle cx={sx(st.target)} cy={fy(0) - 18} r={11} fill="var(--paper)" stroke="var(--accent-deep)" strokeWidth={2} />
          <text x={sx(st.target)} y={fy(0) - 14} textAnchor="middle" fontSize={12} fontWeight={600}>
            {st.step}
          </text>
        </g>
      ))}
    </svg>
  );
}

const wave = (cycles: number, amp: number, cy: number, w: number): string => {
  const pts: string[] = [];
  for (let i = 0; i <= 600; i++) {
    const t = i / 600;
    pts.push(`${(t * w).toFixed(1)} ${(cy - amp * Math.sin(2 * Math.PI * cycles * t)).toFixed(2)}`);
  }
  return 'M' + pts.join(' L');
};

/** Deux notes presque identiques : leur somme gonfle puis s'éteint. */
export function BeatsFigure() {
  const w = 320;
  const x0 = 20;
  const a = 10;
  const b = 12; // 2 battements sur la largeur
  const sum: string[] = [];
  const envUp: string[] = [];
  const envDown: string[] = [];
  const cy = 190;
  for (let i = 0; i <= 600; i++) {
    const t = i / 600;
    const v = Math.sin(2 * Math.PI * a * t) + Math.sin(2 * Math.PI * b * t);
    const e = Math.abs(2 * Math.cos(Math.PI * (b - a) * t));
    sum.push(`${(t * w).toFixed(1)} ${(cy - 12 * v).toFixed(2)}`);
    envUp.push(`${(t * w).toFixed(1)} ${(cy - 12 * e).toFixed(2)}`);
    envDown.push(`${(t * w).toFixed(1)} ${(cy + 12 * e).toFixed(2)}`);
  }
  return (
    <svg
      className="tfig"
      viewBox="0 0 360 250"
      role="img"
      aria-label="Trois courbes : une note, une note un peu plus aiguë, puis leur somme dont le volume gonfle et s’éteint à intervalles réguliers. Ces gonflements sont les battements."
    >
      <text x={x0} y={14} fontSize={11} className="tfig-muted">
        Note A
      </text>
      <g transform={`translate(${x0} 0)`}>
        <path d={wave(a, 11, 34, w)} fill="none" stroke="var(--ink)" strokeWidth={1.2} />
      </g>
      <text x={x0} y={64} fontSize={11} className="tfig-muted">
        Note B, un tout petit peu plus aiguë
      </text>
      <g transform={`translate(${x0} 0)`}>
        <path d={wave(b, 11, 88, w)} fill="none" stroke="var(--ink)" strokeWidth={1.2} />
      </g>
      <text x={x0} y={130} fontSize={11} className="tfig-muted">
        A + B ensemble : ce que tu entends
      </text>
      <g transform={`translate(${x0} 0)`}>
        <path d={'M' + envUp.join(' L')} fill="none" stroke="var(--accent-deep)" strokeWidth={1} strokeDasharray="4 3" />
        <path d={'M' + envDown.join(' L')} fill="none" stroke="var(--accent-deep)" strokeWidth={1} strokeDasharray="4 3" />
        <path d={'M' + sum.join(' L')} fill="none" stroke="var(--ink)" strokeWidth={1.2} />
      </g>
      <g stroke="var(--accent-deep)" strokeWidth={1.2} fill="none">
        <line x1={x0} y1={228} x2={x0 + w / 2} y2={228} />
        <line x1={x0} y1={223} x2={x0} y2={233} />
        <line x1={x0 + w / 2} y1={223} x2={x0 + w / 2} y2={233} />
      </g>
      <text x={x0 + w / 4} y={244} textAnchor="middle" fontSize={11} style={{ fill: 'var(--accent-deep)' }}>
        1 battement
      </text>
    </svg>
  );
}
