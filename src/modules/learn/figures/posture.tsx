import type { ReactNode } from 'react';

/* Schémas du cours « Tenir sa guitare et régler la sangle ». Style papier : traits fins, couleurs via variables CSS. */

const UI = 'var(--font-ui)';

function Label({
  x,
  y,
  children,
  anchor = 'start',
  accent = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: 'start' | 'middle' | 'end';
  accent?: boolean;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={UI} fontSize={11} fill={accent ? 'var(--accent-deep)' : 'var(--ink-2)'}>
      {children}
    </text>
  );
}

function Head({ cx, cy }: { cx: number; cy: number }) {
  return <circle cx={cx} cy={cy} r={15} fill="var(--paper-2)" stroke="var(--ink-3)" strokeWidth={1.5} />;
}

const LIMB = { stroke: 'var(--line)', strokeWidth: 13, strokeLinecap: 'round' as const, fill: 'none' };
const LIMB_EDGE = { stroke: 'var(--ink-3)', strokeWidth: 15, strokeLinecap: 'round' as const, fill: 'none' };

/** Un membre : contour fin + remplissage clair. */
function Limb({ d }: { d: string }) {
  return (
    <>
      <path d={d} {...LIMB_EDGE} />
      <path d={d} {...LIMB} />
    </>
  );
}

/** Guitare vue de face, axe le long de +x : corps centré en (0,0), manche vers +x. */
function Guitar({ x, y, angle = 0, scale = 1 }: { x: number; y: number; angle?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${-angle}) scale(${scale})`} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth={1.5}>
      <ellipse cx={-30} cy={0} rx={36} ry={42} />
      <ellipse cx={20} cy={0} rx={26} ry={31} />
      <rect x={40} y={-5} width={105} height={10} />
      <rect x={145} y={-7} width={26} height={14} rx={2} />
      <circle cx={-6} cy={0} r={11} fill="var(--ink)" stroke="none" />
    </g>
  );
}

function Svg({ label, viewBox, children }: { label: string; viewBox: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={label} style={{ width: '100%', maxWidth: 460, display: 'block', margin: '0 auto' }}>
      {children}
    </svg>
  );
}

/** Assis, vue de face : posture folk (guitare sur la jambe droite) ou classique (jambe gauche, repose-pied). */
export function SeatedFront({ classical = false }: { classical?: boolean }) {
  return (
    <Svg
      viewBox="0 0 320 250"
      label={
        classical
          ? 'Guitariste droitier assis, vue de face : la guitare repose sur la cuisse gauche, le pied gauche est surélevé sur un repose-pied, le manche monte à environ 45 degrés'
          : 'Guitariste droitier assis, vue de face : la guitare repose sur la cuisse droite, le manche part vers la gauche en montant légèrement'
      }
    >
      {/* chaise */}
      <line x1={90} y1={178} x2={230} y2={178} stroke="var(--ink-3)" strokeWidth={1.5} />
      <line x1={110} y1={178} x2={110} y2={240} stroke="var(--ink-3)" strokeWidth={1.5} />
      <line x1={210} y1={178} x2={210} y2={240} stroke="var(--ink-3)" strokeWidth={1.5} />
      {/* jambes */}
      <Limb d="M 140 170 L 130 205 L 128 238" />
      {classical ? <Limb d="M 180 170 L 190 205 L 196 222" /> : <Limb d="M 180 170 L 190 205 L 192 238" />}
      {classical && (
        <rect x={178} y={222} width={44} height={14} rx={2} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.2} />
      )}
      {/* tronc, tête */}
      <path d="M 135 175 L 140 75 Q 160 62 180 75 L 185 175 Z" fill="var(--paper-2)" stroke="var(--ink-3)" strokeWidth={1.5} />
      <Head cx={160} cy={44} />
      {/* guitare */}
      {classical ? <Guitar x={180} y={150} angle={45} scale={0.9} /> : <Guitar x={140} y={150} angle={12} scale={0.9} />}
      {/* bras gauche (main sur le manche) */}
      {classical ? (
        <>
          <Limb d="M 186 88 L 215 120 L 235 86" />
          <Limb d="M 140 88 L 120 130 L 168 150" />
        </>
      ) : (
        <>
          <Limb d="M 186 88 L 215 112 L 235 118" />
          <Limb d="M 140 88 L 122 130 L 148 158" />
        </>
      )}
      {classical ? (
        <>
          <Label x={12} y={30}>
            Guitare sur la cuisse gauche
          </Label>
          <Label x={12} y={46}>
            Pied gauche surélevé
          </Label>
          <Label x={308} y={30} anchor="end" accent>
            Manche à ~45°
          </Label>
        </>
      ) : (
        <>
          <Label x={12} y={30}>
            Guitare sur la cuisse droite
          </Label>
          <Label x={12} y={46}>
            Caisse contre le ventre
          </Label>
          <Label x={308} y={30} anchor="end" accent>
            Manche un peu relevé
          </Label>
        </>
      )}
    </Svg>
  );
}

/** Assis, de profil : les repères du dos, des épaules, du bras droit. */
export function SeatedSide() {
  return (
    <Svg
      viewBox="0 0 320 250"
      label="Guitariste assis, vu de profil : dos droit contre un dossier, épaules basses, tête dans l’alignement, guitare contre le ventre et sur la cuisse, avant-bras droit posé sur le bord de la caisse, pied à plat"
    >
      {/* chaise */}
      <line x1={70} y1={70} x2={70} y2={180} stroke="var(--ink-3)" strokeWidth={1.5} />
      <line x1={70} y1={180} x2={170} y2={180} stroke="var(--ink-3)" strokeWidth={1.5} />
      <line x1={78} y1={180} x2={78} y2={242} stroke="var(--ink-3)" strokeWidth={1.5} />
      {/* jambes et tronc */}
      <Limb d="M 100 170 L 190 170 L 192 238" />
      <Limb d="M 100 170 L 100 80" />
      <Limb d="M 100 78 L 100 66" />
      <Head cx={106} cy={46} />
      {/* guitare : caisse vue de côté, contre le ventre */}
      <rect x={112} y={100} width={30} height={72} rx={14} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth={1.5} />
      <line x1={142} y1={110} x2={175} y2={96} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="4 3" />
      {/* bras */}
      <Limb d="M 100 84 L 104 122" />
      <Limb d="M 104 122 L 140 108" />
      {/* annotations */}
      <line x1={100} y1={52} x2={100} y2={170} stroke="var(--accent)" strokeWidth={1} strokeDasharray="3 3" />
      <Label x={168} y={36} accent>
        Tête dans l’axe
      </Label>
      <Label x={168} y={52}>
        (ni en avant, ni penchée)
      </Label>
      <Label x={160} y={86}>
        Épaules basses
      </Label>
      <Label x={160} y={134}>
        Avant-bras sur
      </Label>
      <Label x={160} y={148}>
        le bord de la caisse
      </Label>
      <Label x={14} y={120}>
        Dos soutenu
      </Label>
      <Label x={14} y={134}>
        par le dossier
      </Label>
      <Label x={200} y={236}>
        Pied à plat
      </Label>
    </Svg>
  );
}

/** Main gauche : coupe du manche, pouce derrière, doigts arqués. */
export function LeftHand() {
  return (
    <Svg
      viewBox="0 0 320 210"
      label="Schéma de la main gauche : vue en coupe du manche, le pouce est derrière le manche à peu près en face de l’index et du majeur, les doigts sont arqués et tombent perpendiculairement aux cordes, près de la frette"
    >
      <Label x={14} y={22} accent>
        Vue en coupe du manche (côté caisse)
      </Label>
      {/* manche : touche en haut, dos arrondi en bas */}
      <path d="M 90 60 L 230 60 L 230 78 Q 160 150 90 78 Z" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth={1.5} />
      {/* cordes */}
      {[120, 136, 152, 168, 184, 200].map((x) => (
        <circle key={x} cx={x} cy={57} r={2} fill="var(--ink)" />
      ))}
      {/* doigts arqués posés sur la touche */}
      <path d="M 120 57 Q 112 20 140 12" fill="none" stroke="var(--ink-3)" strokeWidth={9} strokeLinecap="round" />
      <path d="M 150 57 Q 144 20 172 12" fill="none" stroke="var(--ink-3)" strokeWidth={9} strokeLinecap="round" />
      <path d="M 180 57 Q 176 20 204 12" fill="none" stroke="var(--ink-3)" strokeWidth={9} strokeLinecap="round" />
      {/* pouce derrière */}
      <ellipse cx={160} cy={112} rx={22} ry={11} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.5} />
      <Label x={160} y={146} anchor="middle" accent>
        Pouce derrière, détendu
      </Label>
      <Label x={160} y={162} anchor="middle">
        à peu près en face de l’index et du majeur
      </Label>
      <line x1={238} y1={36} x2={216} y2={56} stroke="var(--ink-3)" strokeWidth={1} />
      <Label x={242} y={36}>
        Doigts arqués,
      </Label>
      <Label x={242} y={50}>
        bouts sur la touche
      </Label>
      <Label x={14} y={196}>
        Les doigts tombent d’aplomb, près de la frette, pas dessus.
      </Label>
    </Svg>
  );
}

/** Main droite : avant-bras sur le bord de la caisse, poignet dans le prolongement. */
export function RightArm() {
  return (
    <Svg
      viewBox="0 0 320 200"
      label="Schéma de la main droite vu de dessus : l’avant-bras est posé sur le bord de la caisse, le poignet est dans le prolongement de l’avant-bras, la main arrive au-dessus de la rosace, les doigts ou le médiator touchent les cordes"
    >
      <Label x={14} y={22} accent>
        Vue d’en haut, côté caisse
      </Label>
      <ellipse cx={200} cy={115} rx={96} ry={58} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth={1.5} />
      <circle cx={200} cy={115} r={22} fill="var(--ink)" />
      <Limb d="M 8 38 L 140 62 L 200 90" />
      <line x1={146} y1={30} x2={146} y2={70} stroke="var(--accent)" strokeWidth={1.2} strokeDasharray="3 3" />
      <Label x={152} y={36} accent>
        Le bras repose ici
      </Label>
      <Label x={152} y={50}>
        (poids du bras, sans serrer)
      </Label>
      <Label x={14} y={176}>
        Poignet droit dans le prolongement de l’avant-bras, jamais cassé.
      </Label>
    </Svg>
  );
}

/** Deux hauteurs de sangle, debout, vue de face. */
export function StrapHeights() {
  const person = (cx: number, y: number, angle: number, title: string) => (
    <g>
      <Head cx={cx} cy={30} />
      <Limb d={`M ${cx} 46 L ${cx} 140`} />
      <Limb d={`M ${cx} 140 L ${cx - 14} 232`} />
      <Limb d={`M ${cx} 140 L ${cx + 14} 232`} />
      <Guitar x={cx} y={y} angle={angle} scale={0.7} />
      <Label x={cx + 6} y={250} anchor="middle" accent>
        {title}
      </Label>
    </g>
  );
  return (
    <Svg
      viewBox="0 0 320 262"
      label="Deux guitaristes debout, vue de face : à gauche une sangle courte, la guitare à hauteur de la ceinture avec le manche relevé ; à droite une sangle longue, la guitare sur les hanches avec le manche presque horizontal"
    >
      <line x1={8} y1={130} x2={312} y2={130} stroke="var(--accent)" strokeWidth={1} strokeDasharray="4 4" />
      <Label x={312} y={124} anchor="end">
        ceinture
      </Label>
      {person(76, 124, 20, 'Haute')}
      {person(220, 168, 5, 'Basse')}
    </Svg>
  );
}

/** Où fixer la sangle sur une acoustique. */
export function StrapPins() {
  return (
    <Svg
      viewBox="0 0 320 300"
      label="Guitare acoustique vue de face avec ses points d’attache : un bouton de sangle sur l’éclisse tout en bas de la caisse, et deux solutions en haut, soit un lacet attaché à la tête au-dessus du sillet, soit un second bouton au talon du manche"
    >
      <Guitar x={110} y={215} angle={90} scale={0.95} />
      <circle cx={110} cy={258} r={6} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.5} />
      <line x1={118} y1={264} x2={190} y2={284} stroke="var(--ink-3)" strokeWidth={1} />
      <Label x={194} y={288} accent>
        A · Bouton à l’éclisse (bas)
      </Label>
      {/* tête : en haut */}
      <circle cx={110} cy={28} r={6} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.5} />
      <line x1={118} y1={28} x2={160} y2={28} stroke="var(--ink-3)" strokeWidth={1} />
      <Label x={164} y={32} accent>
        B · Lacet autour de la tête
      </Label>
      <Label x={164} y={46}>
        (au-dessus du sillet)
      </Label>
      {/* talon du manche */}
      <circle cx={110} cy={118} r={6} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.5} />
      <line x1={118} y1={118} x2={160} y2={118} stroke="var(--ink-3)" strokeWidth={1} />
      <Label x={164} y={116} accent>
        C · 2ᵉ bouton au talon
      </Label>
      <Label x={164} y={130}>
        (pose par un luthier)
      </Label>
    </Svg>
  );
}

/** Réglage de la sangle en quatre étapes. */
export function StrapSteps() {
  const steps: [string, string, string][] = [
    ['1', 'Rallonge', 'Mets la sangle'],
    ['2', 'Accroche', 'Aux deux points'],
    ['3', 'Raccourcis', 'Par petits crans'],
    ['4', 'Teste', 'Lâche les mains'],
  ];
  return (
    <Svg
      viewBox="0 0 320 250"
      label="Quatre étapes pour régler la sangle : 1 rallonger la sangle, 2 l’accrocher aux deux points, 3 la raccourcir par petits crans, 4 tester en lâchant les mains"
    >
      {steps.map(([n, title, sub], i) => {
        const x = 8 + (i % 2) * 156;
        const y = 8 + Math.floor(i / 2) * 122;
        return (
          <g key={n}>
            <rect x={x} y={y} width={148} height={114} rx={6} fill="none" stroke="var(--line)" strokeWidth={1.5} />
            <circle cx={x + 20} cy={y + 22} r={12} fill="var(--accent-deep)" />
            <text x={x + 20} y={y + 27} textAnchor="middle" fontFamily={UI} fontSize={14} fontWeight={600} fill="var(--paper)">
              {n}
            </text>
            <text x={x + 40} y={y + 27} fontFamily={UI} fontSize={14} fontWeight={600} fill="var(--ink)">
              {title}
            </text>
            <text x={x + 74} y={y + 50} textAnchor="middle" fontFamily={UI} fontSize={11} fill="var(--ink-2)">
              {i === 0 ? 'au maximum de sa longueur' : sub}
            </text>
            {/* mini-schéma */}
            {i === 0 && (
              <>
                <path d={`M ${x + 20} ${y + 98} L ${x + 128} ${y + 98}`} stroke="var(--ink-3)" strokeWidth={5} strokeLinecap="round" />
                <rect x={x + 60} y={y + 88} width={18} height={20} rx={2} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth={1.5} />
                <path d={`M ${x + 84} ${y + 76} L ${x + 120} ${y + 76}`} stroke="var(--accent)" strokeWidth={1.5} markerEnd="url(#arr)" />
              </>
            )}
            {i === 1 && (
              <>
                <circle cx={x + 40} cy={y + 90} r={6} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.5} />
                <circle cx={x + 108} cy={y + 90} r={6} fill="var(--accent-soft)" stroke="var(--accent-deep)" strokeWidth={1.5} />
                <path
                  d={`M ${x + 40} ${y + 90} Q ${x + 74} ${y + 70} ${x + 108} ${y + 90}`}
                  fill="none"
                  stroke="var(--ink-3)"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              </>
            )}
            {i === 2 && (
              <>
                <path d={`M ${x + 20} ${y + 98} L ${x + 128} ${y + 98}`} stroke="var(--ink-3)" strokeWidth={5} strokeLinecap="round" />
                <rect x={x + 40} y={y + 88} width={18} height={20} rx={2} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth={1.5} />
                <path d={`M ${x + 100} ${y + 76} L ${x + 64} ${y + 76}`} stroke="var(--accent)" strokeWidth={1.5} markerEnd="url(#arr)" />
              </>
            )}
            {i === 3 && (
              <>
                <Guitar x={x + 56} y={y + 90} angle={12} scale={0.4} />
                <text x={x + 128} y={y + 98} textAnchor="middle" fontFamily={UI} fontSize={26} fill="var(--accent-deep)">
                  ✓
                </text>
              </>
            )}
          </g>
        );
      })}
      <defs>
        <marker id="arr" viewBox="0 0 8 8" refX={7} refY={4} markerWidth={7} markerHeight={7} orient="auto">
          <path d="M 0 0 L 8 4 L 0 8 Z" fill="var(--accent)" />
        </marker>
      </defs>
    </Svg>
  );
}

/** Le test des mains lâchées : la guitare reste en place, ou la tête plonge. */
export function BalanceTest() {
  return (
    <Svg
      viewBox="0 0 320 190"
      label="Deux guitares tenues par la sangle, mains lâchées : à gauche le manche reste à peu près en place, c’est bon ; à droite la tête plonge vers le bas, la guitare est déséquilibrée, c’est à corriger"
    >
      <Guitar x={74} y={100} angle={10} scale={0.58} />
      <text x={74} y={30} textAnchor="middle" fontFamily={UI} fontSize={22} fill="var(--accent-deep)">
        ✓
      </text>
      <Label x={74} y={178} anchor="middle" accent>
        Reste en place
      </Label>
      <Guitar x={234} y={90} angle={-30} scale={0.58} />
      <text x={234} y={30} textAnchor="middle" fontFamily={UI} fontSize={22} fill="var(--ink-2)">
        ✕
      </text>
      <Label x={234} y={178} anchor="middle">
        La tête plonge
      </Label>
    </Svg>
  );
}
