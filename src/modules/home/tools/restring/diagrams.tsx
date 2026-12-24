import type { ReactNode } from 'react';
import { type GuitarType, type Headstock, headSides, postTurn } from '@/data/restringing';

/**
 * Schémas originaux du cours, volontairement réduits à l'essentiel. Couleurs par classes (restring.css) :
 * bois, pièce, corde neuve (vermillon), flèche d'un geste.
 */
function Scheme({ label, box = '0 0 320 180', children }: { label: string; box?: string; children: ReactNode }) {
  return (
    <svg className="rs-svg" viewBox={box} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/** Flèche : trait + pointe orientée selon le dernier segment (`angle` en degrés, 0 = vers la droite). */
function Arrow({ d, tip, angle }: { d: string; tip: [number, number]; angle: number }) {
  return (
    <g className="rs-arrow">
      <path d={d} />
      <path d="M-9 -6 L0 0 L-9 6" transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`} />
    </g>
  );
}

const Num = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g className="rs-num">
    <circle cx={x} cy={y} r="10" />
    <text x={x} y={y + 4}>
      {n}
    </text>
  </g>
);

const Text = ({
  x,
  y,
  children,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: 'start' | 'middle' | 'end';
}) => (
  <text className="rs-text" x={x} y={y} textAnchor={anchor}>
    {children}
  </text>
);

/** Détendre, puis couper au milieu. */
export function RemoveDiagram({ label, loosen, cut }: { label: string; loosen: string; cut: string }) {
  return (
    <Scheme label={label}>
      <rect className="rs-wood" x="236" y="62" width="76" height="80" rx="10" />
      <rect className="rs-part" x="262" y="48" width="14" height="48" rx="6" />
      <path className="rs-string slack" d="M8 120 Q80 148 140 116 T262 70" />
      <Arrow d="M248 40 A26 14 0 1 1 292 44" tip={[292, 44]} angle={120} />
      <Text x={269} y={18}>
        1 · {loosen}
      </Text>
      <g className="rs-tool" transform="translate(140 116)">
        <circle cx="-14" cy="34" r="8" />
        <circle cx="14" cy="34" r="8" />
        <path d="M-9 28 L8 -10 M9 28 L-8 -10" />
      </g>
      <Text x={140} y={174}>
        2 · {cut}
      </Text>
    </Scheme>
  );
}

/** Folk : la boule passe sous le chevalet, la cheville la bloque, on tire la corde. */
function PinBridge({ label, pin, ball, pull }: { label: string; pin: string; ball: string; pull: string }) {
  return (
    <Scheme label={label}>
      <rect className="rs-part" x="84" y="54" width="152" height="24" rx="6" />
      <rect className="rs-wood" x="20" y="78" width="280" height="22" />
      <rect className="rs-part" x="104" y="100" width="112" height="12" />
      <rect className="rs-hole" x="150" y="54" width="20" height="58" />
      <path className="rs-pin" d="M145 38 h30 v12 l-10 6 v52 h-10 v-52 l-10 -6 z" />
      <path className="rs-string" d="M22 26 L148 58 L148 118" />
      <circle className="rs-ball" cx="150" cy="120" r="8" />
      <Arrow d="M84 30 L40 19" tip={[40, 19]} angle={-166} />
      <Text x={70} y={52}>
        {pull}
      </Text>
      <Text x={210} y={30}>
        {pin}
      </Text>
      <path className="rs-lead" d="M196 34 L174 42" />
      <Text x={232} y={146}>
        {ball}
      </Text>
      <path className="rs-lead" d="M206 138 L162 124" />
    </Scheme>
  );
}

/** Électrique : la boule reste bloquée à l'arrière du corps ou dans le cordier. */
function ThroughBridge({ label, ball, pull }: { label: string; ball: string; pull: string }) {
  return (
    <Scheme label={label}>
      <rect className="rs-wood" x="20" y="74" width="280" height="62" rx="8" />
      <rect className="rs-part" x="180" y="62" width="84" height="12" rx="3" />
      <rect className="rs-hole" x="224" y="62" width="18" height="74" />
      <path className="rs-part" d="M188 62 l10 -14 h10 l10 14 z" />
      <path className="rs-string" d="M22 30 L203 47 L233 66 L233 140" />
      <circle className="rs-ball" cx="233" cy="146" r="9" />
      <Arrow d="M120 24 L60 18" tip={[60, 18]} angle={-174} />
      <Text x={104} y={60}>
        {pull}
      </Text>
      <Text x={142} y={166}>
        {ball}
      </Text>
      <path className="rs-lead" d="M186 160 L220 148" />
    </Scheme>
  );
}

/** Classique : le nœud du chevalet en trois vignettes, vu de dessus (le manche est à gauche). */
function TieBridge({ label, neck, tail }: { label: string; neck: string; tail: string }) {
  // Chaque vignette fait 104 de large : le bloc du chevalet, la corde longue, puis le bout court.
  const block = <rect className="rs-wood" x="28" y="34" width="56" height="84" rx="5" />;
  const long = 'M4 88 H28';
  const through = <path className="rs-string hidden" d="M28 88 H84" />;
  const over = (d: string) => (
    <>
      <path className="rs-casing" d={d} />
      <path className="rs-string" d={d} />
    </>
  );
  return (
    <Scheme label={label} box="0 0 320 160">
      <g>
        {block}
        <path className="rs-string" d={long} />
        {through}
        <path className="rs-string" d="M84 88 H100" />
        <Num x={14} y={16} n={1} />
      </g>
      <g transform="translate(108 0)">
        {block}
        {through}
        <path className="rs-string" d="M84 88 C100 88 100 56 82 56 H34 C18 56 14 70 16 92 C18 108 30 108 34 100" />
        {over(long + ' H30')}
        <Num x={14} y={16} n={2} />
      </g>
      <g transform="translate(216 0)">
        {block}
        {through}
        <path className="rs-string" d="M84 88 C100 88 100 56 82 56 H34 C18 56 14 70 16 92 C18 108 30 108 34 100" />
        {over(long + ' H30')}
        {over('M34 100 C38 88 32 62 40 48 C50 40 50 72 56 68 C60 64 54 44 62 46 C72 48 66 72 74 68 C80 64 74 46 82 46 L96 40')}
        <Num x={14} y={16} n={3} />
      </g>
      <Text x={4} y={140} anchor="start">
        {neck}
      </Text>
      <Text x={312} y={140} anchor="end">
        {tail}
      </Text>
    </Scheme>
  );
}

export function BridgeDiagram({
  guitar,
  labels,
}: {
  guitar: GuitarType;
  labels: Record<'label' | 'pin' | 'ball' | 'pull' | 'neck' | 'tail', string>;
}) {
  if (guitar === 'classical') return <TieBridge {...labels} />;
  if (guitar === 'folk') return <PinBridge {...labels} />;
  return <ThroughBridge {...labels} />;
}

/** La marge à garder au-delà du poteau avant de couper (mécaniques classiques). */
export function LengthDiagram({ label, post, extra, cut }: { label: string; post: string; extra: string; cut: string }) {
  return (
    <Scheme label={label}>
      <rect className="rs-wood" x="30" y="60" width="270" height="62" rx="10" />
      <circle className="rs-part" cx="120" cy="91" r="15" />
      <circle className="rs-hole" cx="120" cy="91" r="4" />
      <path className="rs-string" d="M6 91 L250 91" />
      <path className="rs-rule strong" d="M120 40 V66 M250 40 V66 M120 48 H250" />
      <Text x={185} y={34}>
        {extra}
      </Text>
      <g className="rs-tool" transform="translate(250 91)">
        <circle cx="-9" cy="46" r="7" />
        <circle cx="11" cy="46" r="7" />
        <path d="M-6 40 L6 -12 M8 40 L-4 -12" />
      </g>
      <Text x={296} y={164} anchor="end">
        {cut}
      </Text>
      <Text x={84} y={142}>
        {post}
      </Text>
      <path className="rs-lead" d="M92 130 L112 108" />
    </Scheme>
  );
}

/** Le trou face au manche, puis les tours qui descendent. */
export function PostDiagram({
  guitar,
  locking,
  labels,
}: {
  guitar: GuitarType;
  locking: boolean;
  labels: Record<'label' | 'hole' | 'first' | 'next' | 'wheel' | 'roller' | 'nut', string>;
}) {
  if (guitar === 'classical') {
    return (
      <Scheme label={labels.label}>
        <rect className="rs-wood" x="30" y="30" width="40" height="120" />
        <rect className="rs-wood" x="250" y="30" width="40" height="120" />
        <rect className="rs-part" x="70" y="72" width="180" height="36" rx="4" />
        <circle className="rs-hole" cx="160" cy="84" r="7" />
        <path className="rs-string" d="M160 176 L160 84 C160 58 196 58 196 84 C196 106 176 116 166 104 L150 84" />
        <path className="rs-string" d="M150 74 V108 M138 74 V108 M126 74 V108" />
        <Num x={178} y={142} n={1} />
        <Num x={208} y={62} n={2} />
        <Num x={108} y={126} n={3} />
        <Text x={160} y={22}>
          {labels.roller}
        </Text>
      </Scheme>
    );
  }
  if (locking) {
    return (
      <Scheme label={labels.label}>
        <rect className="rs-wood" x="40" y="70" width="250" height="34" />
        <rect className="rs-part" x="170" y="28" width="28" height="42" rx="5" />
        <rect className="rs-part" x="162" y="104" width="44" height="30" rx="6" />
        <path className="rs-rule strong" d="M168 109 V129 M176 109 V129 M184 109 V129 M192 109 V129 M200 109 V129" />
        <path className="rs-string" d="M10 46 L198 46 L220 24" />
        <Arrow d="M152 146 A36 14 0 0 0 214 148" tip={[214, 148]} angle={-35} />
        <Text x={184} y={172}>
          {labels.wheel}
        </Text>
        <Text x={60} y={36}>
          {labels.nut}
        </Text>
      </Scheme>
    );
  }
  return (
    <Scheme label={labels.label}>
      <rect className="rs-wood" x="40" y="146" width="250" height="24" />
      <rect className="rs-part" x="164" y="26" width="40" height="120" rx="6" />
      <circle className="rs-hole" cx="184" cy="58" r="6" />
      <path className="rs-string" d="M10 120 C70 118 120 96 164 82 M204 62 L236 46" />
      <path className="rs-string" d="M164 42 L204 46" />
      <path className="rs-string" d="M164 82 L204 86 M164 98 L204 102 M164 114 L204 118" />
      <path className="rs-string hidden" d="M184 58 L204 62 M204 86 L164 98 M204 102 L164 114" />
      <Text x={84} y={46}>
        {labels.first}
      </Text>
      <path className="rs-lead" d="M126 42 L158 42" />
      <Text x={312} y={132} anchor="end">
        {labels.next}
      </Text>
      <path className="rs-lead" d="M234 118 L210 102" />
      <Text x={66} y={142}>
        {labels.nut}
      </Text>
    </Scheme>
  );
}

/** Flèche circulaire autour d'un poteau, vu de face. */
function Spin({ x, y, turn }: { x: number; y: number; turn: 'cw' | 'ccw' }) {
  // Arc ouvert en bas ; la pointe est à droite pour le sens horaire, à gauche (miroir) sinon.
  return (
    <g className="rs-arrow" transform={`translate(${x} ${y})${turn === 'ccw' ? ' scale(-1 1)' : ''}`}>
      <path d="M-12 12 A17 17 0 1 1 12 12" />
      <path d="M-9 -6 L0 0 L-9 6" transform="translate(12 12) rotate(135)" />
    </g>
  );
}

/** Tête vue de face : la corde arrive par l'intérieur, chaque poteau tourne comme indiqué. */
export function DirectionDiagram({
  head,
  classical,
  labels,
}: {
  head: Headstock;
  classical: boolean;
  labels: Record<'label' | 'nut' | 'bass' | 'treble' | 'over' | 'neck', string>;
}) {
  if (classical) {
    return (
      <Scheme label={labels.label}>
        <circle className="rs-part" cx="180" cy="100" r="44" />
        <circle className="rs-hole" cx="180" cy="100" r="7" />
        <path className="rs-string" d="M12 140 L164 58 C176 52 214 56 220 90" />
        <Arrow d="M128 62 A64 64 0 0 1 226 46" tip={[226, 46]} angle={38} />
        <Text x={70} y={164}>
          {labels.neck}
        </Text>
        <Text x={180} y={20}>
          {labels.over}
        </Text>
      </Scheme>
    );
  }
  const sides = headSides(head);
  const ys = sides.length === 2 ? [44, 92, 140] : [30, 58, 86, 114, 142, 170];
  const gap = sides.length === 2 ? 1 : 0.62;
  const x = { bass: sides.length === 2 ? 104 : 124, treble: sides.length === 2 ? 216 : 196 };
  return (
    <Scheme label={labels.label} box="0 0 320 232">
      <path className="rs-wood" d="M92 14 Q160 -2 228 14 L212 196 H108 Z" />
      <rect className="rs-part" x="104" y="196" width="112" height="9" rx="3" />
      <rect className="rs-wood" x="114" y="205" width="92" height="27" />
      {sides.map((side) =>
        ys.map((y, i) => {
          const px = x[side];
          const inner = side === 'bass' ? px + 9 : px - 9;
          // La corde la plus au bord du sillet va à la mécanique la plus proche : aucune ne se croise.
          const rank = ys.length - 1 - i;
          const step = gap === 1 ? 10 : 7;
          const nutX = side === 'bass' ? 128 + rank * step : 192 - rank * step;
          return (
            <g key={side + i}>
              <path className="rs-string thin" d={`M${nutX} 232 L${nutX} 200 L${inner} ${y}`} />
              <circle className="rs-part" cx={px} cy={y} r={gap === 1 ? 9 : 7} />
              {(gap === 1 || i % 2 === 0) && <Spin x={px + (side === 'bass' ? -36 : 36)} y={y} turn={postTurn(side)} />}
            </g>
          );
        }),
      )}
      {sides.includes('bass') && (
        <Text x={36} y={222}>
          {labels.bass}
        </Text>
      )}
      {sides.includes('treble') && (
        <Text x={284} y={222}>
          {labels.treble}
        </Text>
      )}
    </Scheme>
  );
}

/** Tirer la corde au-dessus du milieu du manche. */
export function StretchDiagram({ label, pull, fret }: { label: string; pull: string; fret: string }) {
  return (
    <Scheme label={label}>
      <rect className="rs-wood" x="10" y="112" width="300" height="24" />
      <path className="rs-rule strong" d="M52 112 V104 M100 112 V104 M148 112 V104 M196 112 V104 M244 112 V104" />
      <path className="rs-part" d="M10 112 h12 V88 h-12 z M298 112 h12 V88 h-12 z" />
      <path className="rs-string hidden" d="M16 88 H304" />
      <path className="rs-string" d="M16 88 Q160 16 304 88" />
      <Arrow d="M160 84 V44" tip={[160, 44]} angle={-90} />
      <Arrow d="M112 86 V60" tip={[112, 60]} angle={-90} />
      <Arrow d="M208 86 V60" tip={[208, 60]} angle={-90} />
      <Text x={160} y={24}>
        {pull}
      </Text>
      <Text x={160} y={160}>
        {fret}
      </Text>
    </Scheme>
  );
}
