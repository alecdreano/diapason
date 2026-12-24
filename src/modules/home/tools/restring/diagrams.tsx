import type { ReactNode } from 'react';
import { type GuitarType, type Headstock, headSides, postTurn } from '@/data/restringing';

/**
 * Schémas originaux du cours, volontairement réduits à l'essentiel. Couleurs par classes (restring.css) :
 * bois, pièce, corde neuve (vermillon), flèche d'un geste.
 */
function Scheme({
  label,
  box = '0 0 320 180',
  tall = false,
  children,
}: {
  label: string;
  box?: string;
  tall?: boolean;
  children: ReactNode;
}) {
  return (
    <svg className={tall ? 'rs-svg tall' : 'rs-svg'} viewBox={box} role="img" aria-label={label}>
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

/** Deux vignettes : détendre à la mécanique, puis couper la corde devenue molle. */
export function RemoveDiagram({ label, loosen, cut }: { label: string; loosen: string; cut: string }) {
  return (
    <Scheme label={label} box="0 0 320 170">
      <Num x={20} y={18} n={1} />
      <Text x={38} y={23} anchor="start">
        {loosen}
      </Text>
      {/* La mécanique vue de dessus : le bois, le poteau et sa corde, la tige et le papillon qu'on tourne. */}
      <rect className="rs-wood" x="14" y="46" width="66" height="112" rx="10" />
      <path className="rs-string" d="M38 158 V102" />
      <circle className="rs-part" cx="47" cy="102" r="12" />
      <rect className="rs-part" x="80" y="97" width="22" height="10" />
      <rect className="rs-part" x="102" y="80" width="20" height="44" rx="10" />
      <CurvedArrow cx={112} cy={102} r={32} from={-70} sweep={140} />

      <path className="rs-rule" d="M160 12 V158" />

      <Num x={186} y={18} n={2} />
      <Text x={204} y={23} anchor="start">
        {cut}
      </Text>
      {/* La corde pend : on la coupe au milieu. */}
      <path className="rs-string" d="M178 66 C198 116 222 122 236 122" />
      <path className="rs-string" d="M258 122 C274 120 292 104 306 66" />
      <circle className="rs-ball" cx="178" cy="66" r="5" />
      <circle className="rs-ball" cx="306" cy="66" r="5" />
      <g className="rs-tool" transform="translate(247 118)">
        <path d="M-11 27 L9 -20 M11 27 L-9 -20" />
        <circle cx="-15" cy="36" r="10" />
        <circle cx="15" cy="36" r="10" />
      </g>
    </Scheme>
  );
}

/**
 * Flèche en arc de cercle avec une pointe pleine. Angles en degrés, 0 = vers la droite ;
 * `sweep` positif = sens des aiguilles d'une montre (l'axe vertical de l'écran descend).
 */
function CurvedArrow({ cx, cy, r, from, sweep }: { cx: number; cy: number; r: number; from: number; sweep: number }) {
  const at = (deg: number) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)] as const;
  const [x0, y0] = at(from);
  const [x1, y1] = at(from + sweep);
  const way = sweep > 0 ? 1 : -1;
  return (
    <g className="rs-turn">
      <path d={`M${x0} ${y0} A${r} ${r} 0 ${Math.abs(sweep) > 180 ? 1 : 0} ${way > 0 ? 1 : 0} ${x1} ${y1}`} />
      {/* La pointe suit la tangente, un peu au-delà de la fin du trait. */}
      <path className="head" d="M-1 -5.5 L8 0 L-1 5.5 Z" transform={`translate(${x1} ${y1}) rotate(${from + sweep + way * 90})`} />
    </g>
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
export function LengthDiagram({ label, post, extra, cut }: { label: string; post: string; extra: string; cut?: string }) {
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
      {/* Pas de ciseaux quand on ne coupe pas encore (nylon). */}
      {cut && (
        <>
          <g className="rs-tool" transform="translate(250 91)">
            <circle cx="-9" cy="46" r="7" />
            <circle cx="11" cy="46" r="7" />
            <path d="M-6 40 L6 -12 M8 40 L-4 -12" />
          </g>
          <Text x={296} y={164} anchor="end">
            {cut}
          </Text>
        </>
      )}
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
  labels: Record<'label' | 'first' | 'next' | 'wheel' | 'roller' | 'nut', string>;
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

/** Silhouette de la tête, vue de face, sillet en bas (y = 240). La tête inversée est le miroir de la tête à 6 graves. */
const HEAD_SHAPES: Record<'three' | 'six', string> = {
  three: 'M128 240 L100 40 Q98 18 120 16 Q140 26 160 14 Q180 26 200 16 Q222 18 220 40 L192 240 Z',
  six: 'M130 240 L130 40 Q130 6 172 6 Q222 8 226 44 Q228 66 208 70 Q188 76 192 110 L192 240 Z',
};

/** Poteaux de chaque côté, de la mécanique la plus proche du sillet à la plus éloignée, et point du sillet de la corde. */
function posts(head: Headstock) {
  if (head === 'three') {
    return [0, 1, 2].flatMap((i) => [
      { side: 'bass' as const, x: 124 - i * 5, y: 184 - i * 62, nut: 136 + i * 9 },
      { side: 'treble' as const, x: 196 + i * 5, y: 184 - i * 62, nut: 184 - i * 9 },
    ]);
  }
  const bass = [0, 1, 2, 3, 4, 5].map((i) => ({ side: 'bass' as const, x: 147, y: 200 - i * 34, nut: 141 + i * 8 }));
  return head === 'six' ? bass : bass.map((p) => ({ side: 'treble' as const, x: 320 - p.x, y: p.y, nut: 320 - p.nut }));
}

/** Tête vue de face, à la forme choisie : la corde arrive par l'intérieur, chaque poteau tourne comme indiqué. */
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
      <Scheme label={labels.label} box="0 0 320 180">
        {/* Un rouleau vu en bout : la corde vient du manche, passe dessus, puis s'enroule. */}
        <circle className="rs-part" cx="196" cy="112" r="34" />
        <circle className="rs-hole" cx="196" cy="112" r="7" />
        <path className="rs-string" d="M16 150 L180 82 C202 72 230 88 230 112" />
        <CurvedArrow cx={196} cy={112} r={52} from={-130} sweep={120} />
        <Text x={66} y={170}>
          {labels.neck}
        </Text>
        <Text x={196} y={36}>
          {labels.over}
        </Text>
      </Scheme>
    );
  }
  const sides = headSides(head);
  const shape = head === 'three' ? HEAD_SHAPES.three : HEAD_SHAPES.six;
  return (
    <Scheme label={labels.label} box="0 0 320 272" tall>
      <path className="rs-wood" d={shape} transform={head === 'reverse' ? 'translate(320 0) scale(-1 1)' : undefined} />
      <rect className="rs-part" x="126" y="236" width="68" height="9" rx="3" />
      <rect className="rs-wood" x="130" y="245" width="60" height="27" />
      {posts(head).map(({ side, x, y }) => (
        <circle key={side + y} className="rs-part" cx={x} cy={y} r="6" />
      ))}
      {/* Une seule corde par sens : elle suffit à montrer comment tournent toutes celles du même côté. */}
      {sides.map((side) => {
        const { x, y, nut } = posts(head).filter((p) => p.side === side)[head === 'three' ? 1 : 2]!;
        // La corde touche le poteau du côté intérieur de la tête ; l'ouverture de la flèche est de ce côté.
        const inner = side === 'bass' ? x + 6 : x - 6;
        return (
          <g key={side}>
            <path className="rs-string" d={`M${nut} 272 L${nut} 240 L${inner} ${y}`} />
            {/* Antihoraire côté graves, horaire côté aigus. */}
            {postTurn(side) === 'ccw' ? (
              <CurvedArrow cx={x} cy={y} r={24} from={-55} sweep={-250} />
            ) : (
              <CurvedArrow cx={x} cy={y} r={24} from={235} sweep={250} />
            )}
          </g>
        );
      })}
      {sides.includes('bass') && (
        <Text x={40} y={262}>
          {labels.bass}
        </Text>
      )}
      {sides.includes('treble') && (
        <Text x={280} y={262}>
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
