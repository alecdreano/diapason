import { usePreferences } from '@/app/preferences';
import {
  CHROMATIC_FLATS,
  CHROMATIC_SHARPS,
  CIRCLE_OF_FIFTHS,
  MAJOR_FORMULA,
  NATURALS,
  ONE_STRING,
  naturalsOnString,
  scaleSteps,
  stepLabel,
} from '@/data/courseNotes';
import { SCALES, pitchClass, scaleTones, note, type StringNumber } from '@/theory';
import './notes.css';

/** Un octave de clavier de piano : la meilleure image pour « demi-ton » (deux touches voisines, noires comprises). */
export function PianoFigure({ blackLabels = false, steps = false }: { blackLabels?: boolean; steps?: boolean }) {
  const { fmt } = usePreferences();
  const x0 = 5;
  const w = 40;
  const whites = [...NATURALS, NATURALS[0]!]; // Do … Si, Do (octave)
  const blacks = [0, 1, 3, 4, 5]; // une touche noire après Do, Ré, Fa, Sol, La
  const blackPc = [1, 3, 6, 8, 10];
  return (
    <svg
      className="nfig"
      viewBox="0 0 330 175"
      role="img"
      aria-label={
        steps
          ? 'Un octave de clavier de piano, de Do à Do. Entre deux touches blanches voisines il y a un ton, sauf entre Mi et Fa et entre Si et Do où il y a un demi-ton.'
          : 'Un octave de clavier de piano, de Do à Do, avec les touches blanches et noires.'
      }
    >
      {whites.map((n, i) => (
        <g key={i}>
          <rect x={x0 + i * w} y={5} width={w} height={125} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1} />
          <text x={x0 + i * w + w / 2} y={122} textAnchor="middle" fontSize={13} className="nfig-name">
            {fmt(n)}
          </text>
        </g>
      ))}
      {blacks.map((after, k) => (
        <g key={k}>
          <rect x={x0 + (after + 1) * w - 12} y={5} width={24} height={78} fill="var(--ink)" />
          {blackLabels && (
            <>
              <text x={x0 + (after + 1) * w} y={44} textAnchor="middle" fontSize={9} className="nfig-on-dark">
                {fmt(CHROMATIC_SHARPS[blackPc[k]!]!)}
              </text>
              <text x={x0 + (after + 1) * w} y={58} textAnchor="middle" fontSize={9} className="nfig-on-dark">
                {fmt(CHROMATIC_FLATS[blackPc[k]!]!)}
              </text>
            </>
          )}
        </g>
      ))}
      {steps &&
        NATURALS.map((n, i) => {
          const half = pitchClass(whites[i + 1]!) - pitchClass(n) === 1 || pitchClass(n) === 11;
          const xa = x0 + i * w + w / 2;
          const xb = xa + w;
          return (
            <g key={i}>
              <path
                d={`M${xa} 142 V148 H${xb} V142`}
                fill="none"
                stroke={half ? 'var(--accent-deep)' : 'var(--ink-3)'}
                strokeWidth={half ? 1.6 : 1}
              />
              <text x={(xa + xb) / 2} y={164} textAnchor="middle" fontSize={13} className={half ? 'nfig-accent' : 'nfig-muted'}>
                {half ? '½' : 'T'}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

/** Les notes naturelles des frettes 0 à 12 sur les cordes de La et de Mi grave. */
export function LowStringsFigure() {
  const { fmt } = usePreferences();
  const cell = 38;
  const nut = 52;
  const xAt = (f: number) => (f === 0 ? 28 : nut + (f - 0.5) * cell);
  const rows: { s: StringNumber; y: number; label: string }[] = [
    { s: 5, y: 40, label: 'corde 5' },
    { s: 6, y: 80, label: 'corde 6' },
  ];
  const markers = [3, 5, 7, 9, 12];
  return (
    <svg
      className="nfig"
      viewBox="0 0 530 130"
      role="img"
      aria-label="Les notes naturelles sur la corde de La (corde 5) et la corde de Mi grave (corde 6), de la frette 0 à la frette 12. Mi grave : Mi, Fa à la frette 1, Sol à la 3, La à la 5, Si à la 7, Do à la 8, Ré à la 10, Mi à la 12. La : La, Si à la frette 2, Do à la 3, Ré à la 5, Mi à la 7, Fa à la 8, Sol à la 10, La à la 12."
    >
      {Array.from({ length: 13 }, (_, f) => (
        <line
          key={f}
          x1={nut + f * cell}
          x2={nut + f * cell}
          y1={28}
          y2={92}
          stroke={f === 0 ? 'var(--ink)' : 'var(--line)'}
          strokeWidth={f === 0 ? 3 : 1}
        />
      ))}
      {rows.map((r) => (
        <g key={r.s}>
          <line x1={nut} x2={nut + 12 * cell} y1={r.y} y2={r.y} stroke="var(--ink-3)" strokeWidth={r.s === 6 ? 1.8 : 1.4} />
          <text x={4} y={r.y - 14} fontSize={9} className="nfig-muted">
            {r.label}
          </text>
          {Array.from({ length: 13 }, (_, f) => {
            const natural = naturalsOnString(r.s).find((p) => p.fret === f);
            if (!natural) return <circle key={f} cx={xAt(f)} cy={r.y} r={3} fill="var(--line)" />;
            const open = f === 0;
            return (
              <g key={f}>
                <circle cx={xAt(f)} cy={r.y} r={13} fill={open ? 'var(--surface)' : 'var(--ink)'} stroke="var(--ink)" strokeWidth={1} />
                <text x={xAt(f)} y={r.y + 4} textAnchor="middle" fontSize={10} className={open ? 'nfig-name' : 'nfig-on-dark'}>
                  {fmt(natural.note)}
                </text>
              </g>
            );
          })}
        </g>
      ))}
      {Array.from({ length: 13 }, (_, f) => (
        <text key={f} x={xAt(f)} y={114} textAnchor="middle" fontSize={11} className={markers.includes(f) ? 'nfig-accent' : 'nfig-muted'}>
          {f}
        </text>
      ))}
    </svg>
  );
}

/** Do majeur sur une seule corde : les écarts de 2 frettes (ton) et 1 frette (demi-ton). */
export function OneStringFigure() {
  const { fmt } = usePreferences();
  const unit = 42;
  const x = (fret: number) => 30 + (fret - 3) * unit;
  const tones = scaleTones(note(0), SCALES.major).map((t) => t.note);
  const frets = ONE_STRING.frets;
  const steps = scaleSteps('major');
  const y = 78;
  return (
    <svg
      className="nfig"
      viewBox="0 0 560 130"
      role="img"
      aria-label={`Do majeur sur la corde de La, de la frette 3 à la frette 15. Écarts entre les notes : ${MAJOR_FORMULA.join(', ')} (T = ton = 2 frettes, ½ = demi-ton = 1 frette).`}
    >
      {Array.from({ length: 14 }, (_, k) => (
        <line key={k} x1={x(3 + k) - unit / 2} x2={x(3 + k) - unit / 2} y1={58} y2={98} stroke="var(--line)" />
      ))}
      <line x1={x(3) - unit / 2} x2={x(15) + unit / 2} y1={y} y2={y} stroke="var(--ink-3)" strokeWidth={1.5} />
      {frets.map((f, i) => (
        <g key={f}>
          <circle cx={x(f)} cy={y} r={14} fill="var(--ink)" />
          <text x={x(f)} y={y + 4} textAnchor="middle" fontSize={10} className="nfig-on-dark">
            {fmt(tones[i % 7]!)}
          </text>
          <text x={x(f)} y={116} textAnchor="middle" fontSize={11} className="nfig-muted">
            {f}
          </text>
        </g>
      ))}
      {steps.slice(0, 7).map((s, i) => {
        const xa = x(frets[i]!);
        const xb = x(frets[i + 1]!);
        const half = s === 1;
        return (
          <g key={i}>
            <path
              d={`M${xa} 54 V46 H${xb} V54`}
              fill="none"
              stroke={half ? 'var(--accent-deep)' : 'var(--ink-3)'}
              strokeWidth={half ? 1.6 : 1}
            />
            <text x={(xa + xb) / 2} y={36} textAnchor="middle" fontSize={13} className={half ? 'nfig-accent' : 'nfig-muted'}>
              {stepLabel(s)}
            </text>
          </g>
        );
      })}
      <text x={4} y={126} fontSize={9} className="nfig-muted">
        frette
      </text>
    </svg>
  );
}

/** Le cycle des quintes : tonalités majeures à l'extérieur, leur relative mineure à l'intérieur (facultative). */
export function CircleOfFifthsFigure({ minors = false }: { minors?: boolean }) {
  const { fmt } = usePreferences();
  const cx = 170;
  const cy = 172;
  const pos = (i: number, r: number) => {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  const sig = (k: { sharps: number; flats: number }) => (k.sharps ? `${k.sharps}♯` : k.flats ? `${k.flats}♭` : '0');
  return (
    <svg
      className="nfig"
      viewBox="0 0 340 344"
      style={{ maxWidth: 420 }}
      role="img"
      aria-label="Le cycle des quintes : douze tonalités majeures disposées en cercle. En tournant vers la droite à partir de Do en haut, on monte d'une quinte et on ajoute un dièse à chaque pas ; en tournant vers la gauche, on ajoute un bémol. Fa dièse et Sol bémol se rejoignent en bas."
    >
      <circle cx={cx} cy={cy} r={118} fill="none" stroke="var(--line)" />
      {minors && <circle cx={cx} cy={cy} r={70} fill="none" stroke="var(--line)" />}
      {CIRCLE_OF_FIFTHS.map((k, i) => {
        const p = pos(i, 118);
        const q = pos(i, 152);
        const m = pos(i, 70);
        const bottom = i === 6;
        const major = bottom ? `${fmt(k.major)}/${fmt(note(4, -1))}` : fmt(k.major);
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={22} fill={i === 0 ? 'var(--accent-soft)' : 'var(--surface)'} stroke="var(--ink)" strokeWidth={1} />
            <text x={p.x} y={p.y + (bottom ? 0 : 5)} textAnchor="middle" fontSize={bottom ? 10 : 14} className="nfig-name">
              {major}
            </text>
            {bottom && (
              <text x={p.x} y={p.y + 12} textAnchor="middle" fontSize={9} className="nfig-muted">
                6♯ = 6♭
              </text>
            )}
            <text x={q.x} y={q.y + 4} textAnchor="middle" fontSize={11} className={k.sharps ? 'nfig-accent' : 'nfig-muted'}>
              {bottom ? '' : sig(k)}
            </text>
            {minors && (
              <g>
                <circle cx={m.x} cy={m.y} r={17} fill="var(--paper-2)" stroke="var(--line)" />
                <text x={m.x} y={m.y + 4} textAnchor="middle" fontSize={bottom ? 8 : 10} className="nfig-name">
                  {fmt(k.minor)}m
                </text>
              </g>
            )}
          </g>
        );
      })}
      {minors ? null : (
        <>
          <text x={cx} y={cy - 6} textAnchor="middle" fontSize={11} className="nfig-muted">
            vers la droite : +1 ♯
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" fontSize={11} className="nfig-muted">
            vers la gauche : +1 ♭
          </text>
        </>
      )}
    </svg>
  );
}
