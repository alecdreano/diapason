import { useState } from 'react';
import { playNote, playSequence } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { PlayButton } from '@/ui/PlayButton';
import {
  A_MINOR_MIDI,
  CHROMATIC_MIDI,
  CIRCLE_OF_FIFTHS,
  C_MAJOR_MIDI,
  C_MINOR_MIDI,
  KEY_TABLE_ROOTS,
  MAJOR_FORMULA,
  MINOR_FORMULA,
  NATURALS,
  NATURALS_MIDI,
  OCTAVE_MIDI,
  cMajorTab,
  keySignature,
  naturalsTab,
  noteMidi,
  relativeMinor,
} from '@/data/courseNotes';
import { COMMON_ROOTS, SCALES, formatNote, note, parseNote, scaleRunMidi, scaleTones } from '@/theory';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, TabPlayer, VideoLinks, GoTo } from './blocks';
import { CircleOfFifthsFigure, LowStringsFigure, OneStringFigure, PianoFigure } from './figures/notes';

/** Une note citée dans le texte (écrite en notation anglaise ici, affichée selon la préférence de l'utilisateur). */
function N({ n }: { n: string }) {
  const { fmt } = usePreferences();
  return <b>{fmt(parseNote(n))}</b>;
}

/** Une liste de notes séparées par des espaces (« C D E »), affichée selon la préférence. */
function NL({ list, sep = ' ' }: { list: string; sep?: string }) {
  const { fmt } = usePreferences();
  return (
    <b>
      {list
        .split(' ')
        .map((x) => fmt(parseNote(x)))
        .join(sep)}
    </b>
  );
}

const acc = (k: { sharps: number; flats: number }): string =>
  k.sharps ? `${k.sharps} dièse${k.sharps > 1 ? 's' : ''}` : k.flats ? `${k.flats} bémol${k.flats > 1 ? 's' : ''}` : 'aucune altération';

/** Les sept notes, chacune jouable, puis la suite complète. */
function NaturalNotesPlayer() {
  const { fmt } = usePreferences();
  return (
    <div className="note-row">
      {NATURALS.map((n, i) => (
        <PlayButton key={i} className="btn ghost" start={() => playNote(NATURALS_MIDI[i]!)} ariaLabel={`Écouter ${fmt(n)}`}>
          {fmt(n)}
        </PlayButton>
      ))}
      <PlayButton start={() => playSequence(OCTAVE_MIDI, 420)}>▶ Toutes, jusqu’à l’octave</PlayButton>
    </div>
  );
}

/** Fa♯ et Sol♭ : deux noms, un seul son. */
function SameKeyPlayer() {
  const { fmt } = usePreferences();
  const fs = parseNote('F#');
  const gb = parseNote('Gb');
  return (
    <div className="note-row">
      <PlayButton className="btn ghost" start={() => playNote(noteMidi(fs, 4))} ariaLabel={`Écouter ${fmt(fs)}`}>
        {fmt(fs)}
      </PlayButton>
      <PlayButton className="btn ghost" start={() => playNote(noteMidi(gb, 4))} ariaLabel={`Écouter ${fmt(gb)}`}>
        {fmt(gb)}
      </PlayButton>
      <PlayButton start={() => playSequence([noteMidi(fs, 4), noteMidi(gb, 4)], 700)}>▶ L’un après l’autre</PlayButton>
    </div>
  );
}

function NaturalsTab({ string }: { string: 5 | 6 }) {
  const { fmt } = usePreferences();
  return (
    <TabPlayer
      steps={naturalsTab(string, fmt)}
      bpm={80}
      ariaLabel={`Tablature : les notes naturelles de la corde ${string}, de la frette 0 à la frette 12`}
      caption={
        string === 6
          ? 'Corde de Mi grave : frettes 0, 1, 3, 5, 7, 8, 10, 12. Le nom de chaque note est écrit au-dessus.'
          : 'Corde de La : frettes 0, 2, 3, 5, 7, 8, 10, 12. Le nom de chaque note est écrit au-dessus.'
      }
    />
  );
}

function CMajorTab() {
  const { fmt } = usePreferences();
  return (
    <TabPlayer
      steps={cMajorTab(fmt)}
      bpm={84}
      ariaLabel="Tablature : la gamme de Do majeur sur trois cordes, de la corde de La frette 3 à la corde de Si frette 1"
      caption="Do majeur sur trois cordes : 3 sur la corde 5, puis 0, 2, 3 sur la corde 4, 0, 2 sur la corde 3, 0, 1 sur la corde 2. Aucune altération : que des notes naturelles."
    />
  );
}

/** Choisis une tonalité : la gamme majeure s'affiche, les notes altérées ressortent. */
function KeyExplorer() {
  const { fmt } = usePreferences();
  const [pc, setPc] = useState(7); // Sol par défaut
  const root = COMMON_ROOTS[pc]!;
  const tones = scaleTones(root, SCALES.major);
  const sig = keySignature(root);
  return (
    <div className="kx">
      <div className="chips" role="group" aria-label="Choisis une tonalité majeure">
        {COMMON_ROOTS.map((r, i) => (
          <button key={i} type="button" className="chip" aria-pressed={i === pc} onClick={() => setPc(i)}>
            {fmt(r)}
          </button>
        ))}
      </div>
      <div className="kx-scale">
        {tones.map((t, i) => (
          <div key={i} className={'kx-note' + (t.note.accidental !== 0 ? ' alt' : '')}>
            {fmt(t.note)}
            <small>{MAJOR_FORMULA[i - 1] ? `après ${MAJOR_FORMULA[i - 1]}` : 'départ'}</small>
          </div>
        ))}
      </div>
      <p>
        <b>{fmt(root)} majeur</b> : {acc(sig)}
        {sig.altered.length > 0 && <> ({sig.altered.map((a) => fmt(a)).join(', ')})</>}.
      </p>
      <PlayButton start={() => playSequence(scaleRunMidi(48 + pc, SCALES.major), 400)}>▶ Écouter {fmt(root)} majeur</PlayButton>
    </div>
  );
}

function KeyTable() {
  const { fmt } = usePreferences();
  return (
    <SymbolTable
      head={['Tonalité majeure', 'Armure', 'Notes altérées']}
      rows={KEY_TABLE_ROOTS.map((r) => {
        const k = keySignature(r);
        return [fmt(r), acc(k), k.altered.length ? k.altered.map((a) => fmt(a)).join(', ') : '—'] as const;
      })}
    />
  );
}

function RelativeTable() {
  const { fmt } = usePreferences();
  const sorted = [0, 1, 2, 3, 4, 11, 10].map((i) => CIRCLE_OF_FIFTHS[i]!);
  return (
    <SymbolTable
      head={['Majeure', 'Relative mineure', 'Armure commune']}
      rows={sorted.map((k) => [`${fmt(k.major)} majeur`, `${fmt(relativeMinor(k.major))} mineur`, acc(k)] as const)}
    />
  );
}

function CompareScales() {
  const { fmt } = usePreferences();
  const c = note(0);
  const a = note(5);
  return (
    <div className="note-row">
      <PlayButton start={() => playSequence(C_MAJOR_MIDI, 420)}>▶ {fmt(c)} majeur</PlayButton>
      <PlayButton start={() => playSequence(A_MINOR_MIDI, 420)}>▶ {fmt(a)} mineur</PlayButton>
      <PlayButton start={() => playSequence(C_MINOR_MIDI, 420)}>▶ {fmt(c)} mineur</PlayButton>
    </div>
  );
}

const REMARKS = ['', '', '', '', '', 'La note de référence : le diapason (440 Hz) donne un La.', ''];

const formula = (f: readonly string[]) => f.join(' – ');

const LESSONS: Lesson[] = [
  {
    id: 'seven',
    title: 'Les sept notes',
    goal: 'Connaître les sept notes de base, leurs deux écritures (Do Ré Mi / C D E) et le principe de l’octave.',
    body: (
      <>
        <p>
          Toute la musique occidentale repose sur <b>sept noms de notes</b> qui se répètent en boucle : <NL list="C D E F G A B" />. En
          anglais, on les note par des lettres. Tu rencontreras les deux écritures (accords sur Internet, partitions, vidéos), donc autant
          connaître les deux.
        </p>
        <SymbolTable
          head={['Français', 'Anglais', 'À retenir']}
          rows={NATURALS.map((n, i) => [formatNote(n, 'fr'), formatNote(n, 'en'), REMARKS[i]!])}
        />
        <p>
          Après la septième note (<N n="B" />
          ), on ne continue pas avec de nouveaux noms : on <b>repart au début</b>. Le <N n="C" /> suivant est la même note, simplement{' '}
          <b>plus aiguë</b>. Cette distance d’un <N n="C" /> au <N n="C" /> suivant s’appelle une <b>octave</b>. Les deux sons se
          ressemblent parce que l’un vibre exactement deux fois plus vite que l’autre.
        </p>
        <p>Écoute les sept notes, puis l’octave :</p>
        <NaturalNotesPlayer />
        <Callout title="Sur la guitare">
          <p>
            Tes six cordes à vide sont des notes de cet alphabet : de la plus grave à la plus aiguë, <NL list="E A D G B E" />. Le premier{' '}
            <N n="E" /> et le dernier sont à deux octaves de distance. Tu peux les écouter dans le cours{' '}
            <a href="#/bases/tabs">Les tablatures</a> ou les accorder dans <a href="#/bases/tuning">Accorder sa guitare</a>.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'steps',
    title: 'Demi-tons et tons',
    goal: 'Mesurer la distance entre deux notes en demi-tons et en tons, et comprendre pourquoi il y a 12 notes.',
    body: (
      <>
        <p>
          La plus petite distance qu’on utilise d’habitude s’appelle le <b>demi-ton</b>. Sur le piano, c’est deux touches voisines (noires
          comprises) ; sur la guitare, c’est <b>une frette</b>. Deux demi-tons font un <b>ton</b> : deux frettes.
        </p>
        <Figure
          caption={
            <>
              Entre deux notes naturelles voisines, il y a un ton (<b>T</b>)… sauf entre <N n="E" /> et <N n="F" />, et entre <N n="B" /> et{' '}
              <N n="C" />, où il y a seulement un demi-ton (<b>½</b>) : il n’y a pas de touche noire entre eux.
            </>
          }
        >
          <PianoFigure steps />
        </Figure>
        <p>
          Voilà pourquoi <NL list="E F" sep="–" /> et <NL list="B C" sep="–" /> sont des demi-tons. Sans se poser de question, retiens :{' '}
          <b>
            « <NL list="E F" sep="–" /> et <NL list="B C" sep="–" /> sont collés »
          </b>
          . Ailleurs, il y a une note « cachée » entre les deux.
        </p>
        <p>
          Au total, d’un <N n="C" /> au <N n="C" /> suivant : 5 tons + 2 demi-tons = <b>12 demi-tons</b> = les <b>12 notes</b> de la musique
          occidentale (7 naturelles + 5 intermédiaires). Écoute-les toutes, demi-ton par demi-ton :
        </p>
        <div className="note-row">
          <PlayButton start={() => playSequence(CHROMATIC_MIDI, 280)}>▶ Les 12 demi-tons</PlayButton>
        </div>
        <Callout title="Astuce : compter en frettes">
          <p>
            Sur une corde, monte d’une frette = un demi-ton, de deux frettes = un ton. Si tu poses ton doigt à la frette 4, la note est deux
            demi-tons plus haut qu’à la frette 2. Tu retrouves cette distance en <b>intervalle</b> dans le cours{' '}
            <a href="#/bases/intervals">Les intervalles</a>.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'accidentals',
    title: 'Dièses, bémols et bécarres',
    goal: 'Lire et nommer les notes « intermédiaires » : ♯, ♭, ♮, et savoir que Fa♯ et Sol♭ sont la même touche.',
    body: (
      <>
        <p>
          Les cinq notes « cachées » (les touches noires du piano) n’ont pas de nom propre : on les nomme à partir de leurs voisines, avec
          un petit signe.
        </p>
        <SymbolTable
          rows={[
            [
              '♯',
              'dièse',
              <>
                Monte la note d’un demi-ton. <N n="F#" /> est un demi-ton au-dessus de <N n="F" />.
              </>,
            ],
            [
              '♭',
              'bémol',
              <>
                Baisse la note d’un demi-ton. <N n="Bb" /> est un demi-ton sous <N n="B" />.
              </>,
            ],
            ['♮', 'bécarre', 'Annule un dièse ou un bémol : on revient à la note naturelle.'],
          ]}
        />
        <Figure caption="Chaque touche noire porte deux noms : le dièse de la note à sa gauche, le bémol de la note à sa droite.">
          <PianoFigure blackLabels />
        </Figure>
        <p>
          Regarde les touches noires : chacune porte <b>deux noms</b>. La touche entre <N n="F" /> et <N n="G" /> est le <N n="F#" /> (« un
          demi-ton au-dessus de Fa ») <i>et</i> le <N n="Gb" /> (« un demi-ton sous Sol »). C’est la <b>même touche</b>, donc le{' '}
          <b>même son</b>. Écoute :
        </p>
        <SameKeyPlayer />
        <p>
          On dit que ces deux notes sont <b>enharmoniques</b>. Pourtant, selon le contexte, on choisit l’une ou l’autre. La règle des gammes
          : <b>chaque lettre apparaît une seule fois</b>. Dans la gamme de <N n="G" /> majeur, on a déjà un « Sol », on écrit donc{' '}
          <N n="F#" /> (et pas <N n="Gb" />) pour avoir une lettre de chaque, de <N n="C" /> à <N n="B" />. C’est ce qu’on appelle
          l’orthographe d’une note.
        </p>
        <Callout title="Bon à savoir">
          <ul>
            <li>
              Un dièse ou un bémol peut aussi s’appliquer à une note naturelle voisine : <N n="E#" /> sonne comme <N n="F" />, et{' '}
              <N n="Cb" /> comme <N n="B" />. C’est rare, mais ça existe (par exemple <N n="E#" /> dans la gamme de <N n="F#" /> majeur).
            </li>
            <li>
              Sur la guitare, une frette plus haut = un demi-ton plus haut : d’une note naturelle à la suivante, tu passes par la note
              intermédiaire quand il y en a une.
            </li>
          </ul>
        </Callout>
        <GoTo to="fretboard" />
      </>
    ),
  },
  {
    id: 'low-strings',
    title: 'Les notes sur les cordes graves',
    goal: 'Repérer les notes naturelles sur les cordes de Mi grave et de La, jusqu’à la douzième frette.',
    body: (
      <>
        <p>
          Les notes de ces deux cordes sont les plus utiles à connaître : elles donnent le nom de la <b>fondamentale</b> de la plupart des
          accords (celle qui porte le nom de l’accord). Elles suivent la logique des demi-tons et des tons de la leçon 2.
        </p>
        <Figure caption="Les notes naturelles seulement ; les petits points gris sont les notes à dièse ou à bémol. La douzième frette redonne la note à vide, une octave plus haut.">
          <LowStringsFigure />
        </Figure>
        <p>Les repères à retenir :</p>
        <ul>
          <li>
            Sur la corde de Mi grave : <NL list="E F G A B C D E" sep=" – " /> aux frettes <b>0, 1, 3, 5, 7, 8, 10, 12</b>. Les deux
            demi-tons tombent entre les frettes 0–1 (<NL list="E F" sep="–" />) et 7–8 (<NL list="B C" sep="–" />
            ).
          </li>
          <li>
            Sur la corde de La : <NL list="A B C D E F G A" sep=" – " /> aux frettes <b>0, 2, 3, 5, 7, 8, 10, 12</b>. Cette fois, les
            demi-tons sont aux frettes 2–3 (<NL list="B C" sep="–" />) et 7–8 (<NL list="E F" sep="–" />
            ).
          </li>
          <li>
            La même note à la <b>frette 5</b> de la corde de Mi grave et à vide sur la corde de La : c’est le <N n="A" />. C’est le principe
            de l’accordage « par la 5ᵉ frette » (voir <a href="#/bases/tuning">Accorder sa guitare</a>).
          </li>
        </ul>
        <NaturalsTab string={6} />
        <NaturalsTab string={5} />
        <Callout title="Pour mémoriser">
          <p>
            Ne cherche pas tout à la fois : apprends d’abord les frettes <b>3, 5, 7</b> de ces deux cordes (elles tombent sur les repères
            pointés de la touche), puis ajoute la 1, la 8 et la 10. Ensuite, le module <a href="#/manche">Le manche</a> propose un{' '}
            <b>quiz</b> sur les notes qui s’adapte à tes erreurs : dix minutes par jour valent mieux qu’une heure par semaine.
          </p>
        </Callout>
        <GoTo to="fretboard" />
      </>
    ),
  },
  {
    id: 'major-scale',
    title: 'La gamme majeure',
    goal: 'Construire une gamme majeure avec sa formule (T T ½ T T T ½) et la jouer sur le manche.',
    body: (
      <>
        <p>
          Une <b>gamme</b> est une suite de notes montantes qui sonnent bien ensemble. La plus connue, celle que tout le monde a chantée (
          <NL list="C D E F G A B C" />
          ), est la <b>gamme majeure</b>. Elle est faite de 7 notes différentes (la huitième est l’octave).
        </p>
        <p>
          Ce qui la définit, ce n’est pas les noms des notes, c’est <b>l’enchaînement de tons et de demi-tons</b> :
        </p>
        <Callout title="La formule de la gamme majeure">
          <p>
            <b>{formula(MAJOR_FORMULA)}</b>
          </p>
          <p>
            (T = un ton, soit 2 frettes ; ½ = un demi-ton, soit 1 frette.) Les deux demi-tons sont entre les 3ᵉ et 4ᵉ notes, et entre les 7ᵉ
            et 8ᵉ.
          </p>
        </Callout>
        <p>
          Pour <N n="C" /> majeur, il n’y a que des notes naturelles (les touches blanches du piano) : la formule est celle de la leçon 2.
          Voici la gamme sur <b>une seule corde</b> (la corde de La) : on avance de deux frettes pour un ton, d’une seule pour un demi-ton.
        </p>
        <Figure caption="Do majeur sur la corde de La, de la frette 3 à la frette 15 (distances schématiques : une case = une frette). Les ½ en vermillon sont les demi-tons.">
          <OneStringFigure />
        </Figure>
        <p>
          Sur une seule corde, c’est pratique pour comprendre mais encombrant pour jouer (la frette 15 est loin). En pratique, on répartit
          la gamme sur <b>plusieurs cordes</b>, sans quitter la même zone du manche :
        </p>
        <CMajorTab />
        <Callout title="Pour aller plus loin">
          <p>
            Le module <a href="#/gammes">Gammes</a> montre cette gamme (et toutes les autres) sur tout le manche, par « boîtes ». La formule
            en tons et demi-tons n’est qu’une façon d’exprimer ce que le cours <a href="#/bases/intervals">Les intervalles</a> décrit
            autrement : la distance de chaque note à la tonique.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'La gamme majeure à la guitare, expliquée simplement', query: 'gamme majeure guitare débutant explication' },
            { label: 'Do majeur sur le manche, premières positions', query: 'gamme de Do majeur guitare tablature débutant' },
          ]}
        />
        <GoTo to="scales" />
      </>
    ),
  },
  {
    id: 'other-keys',
    title: 'La gamme majeure dans d’autres tonalités',
    goal: 'Construire une gamme majeure sur n’importe quelle note et comprendre d’où viennent les dièses et les bémols.',
    body: (
      <>
        <p>
          La formule <b>{formula(MAJOR_FORMULA)}</b> marche à partir de <b>n’importe quelle note de départ</b> (la « tonique »). Seul le
          résultat change. Prenons <N n="G" /> :
        </p>
        <ul>
          <li>
            <NL list="G A B C D E" sep=" – " /> : jusqu’ici, tout va bien (T, T, ½, T, T).
          </li>
          <li>
            Pour la 7ᵉ note, il faut un <b>ton</b> au-dessus de <N n="E" />. Or le <N n="F" /> n’est qu’un demi-ton plus haut : il faut donc
            le monter, c’est le <N n="F#" />.
          </li>
          <li>
            Et la dernière note, <N n="G" />, est bien un demi-ton au-dessus du <N n="F#" />. La formule est respectée.
          </li>
        </ul>
        <p>
          C’est tout le secret : <b>pour respecter la formule, il faut parfois des ♯ ou des ♭</b>. On les regroupe dans l’<b>armure</b>{' '}
          d’une tonalité : la liste des notes altérées de sa gamme. <N n="G" /> majeur a une armure à <b>un dièse</b>.
        </p>
        <p>Essaie avec chaque tonalité. Les notes altérées apparaissent en couleur :</p>
        <KeyExplorer />
        <p>Quelques tonalités courantes en guitare, avec leurs armures :</p>
        <KeyTable />
        <Callout title="L’orthographe, c’est important">
          <p>
            Dans <N n="F#" /> majeur, la 7ᵉ note est <N n="E#" /> (et non <N n="F" />) : chaque lettre doit apparaître une fois. Les calculs
            de ce cours et de l’application viennent du même moteur théorique, qui respecte cette règle.
          </p>
        </Callout>
        <p>
          Pour retrouver les accords qui vont dans chaque tonalité, ou pour changer de tonalité avec un capodastre, va dans le cours{' '}
          <a href="#/bases/harmony">Tonalités, degrés et capo</a>.
        </p>
      </>
    ),
  },
  {
    id: 'circle',
    title: 'Le cycle des quintes',
    goal: 'Utiliser le cycle des quintes pour retrouver l’armure d’une tonalité majeure.',
    body: (
      <>
        <p>
          Les tonalités ne sont pas rangées au hasard : si tu pars de <N n="C" /> et que tu <b>montes d’une quinte</b> (de 7 demi-tons, soit
          cinq notes : <NL list="C D E F G" sep=" – " />) tu arrives sur <N n="G" />. Une quinte de plus : <N n="D" />, puis <N n="A" />,{' '}
          <N n="E" />, <N n="B" />… Chaque fois, la nouvelle gamme ressemble beaucoup à la précédente :{' '}
          <b>six notes sur sept sont les mêmes</b>.
        </p>
        <Figure caption="Les tonalités majeures rangées par quintes. Vers la droite, on ajoute un dièse à chaque pas ; vers la gauche, un bémol.">
          <CircleOfFifthsFigure />
        </Figure>
        <p>La règle, très simple :</p>
        <ul>
          <li>
            <b>Une quinte vers la droite = un dièse de plus.</b> Le nouveau dièse est toujours la 7ᵉ note de la nouvelle gamme. Les dièses
            arrivent dans cet ordre, à connaître par cœur : <NL list="F C G D A E B" sep=" – " />. Ainsi <N n="D" /> majeur (2 ♯) a{' '}
            <N n="F#" /> et <N n="C#" />.
          </li>
          <li>
            <b>Une quinte vers la gauche = un bémol de plus.</b> Les bémols arrivent dans l’ordre inverse :{' '}
            <NL list="B E A D G C F" sep=" – " />.
          </li>
          <li>
            Tout en bas, <N n="F#" /> (6 dièses) et <N n="Gb" /> (6 bémols) sont la même touche : le cercle se referme.
          </li>
        </ul>
        <Callout title="Pourquoi les guitaristes aiment ces tonalités">
          <p>
            Les tonalités proches de <N n="C" /> (<N n="C" />, <N n="G" />, <N n="D" />, <N n="A" />, <N n="E" />) ont peu de dièses, et les
            accords « ouverts » (avec des cordes à vide) de la guitare y sont à l’aise. C’est la raison pour laquelle on joue tant de
            morceaux dans ces tonalités. Les accords de chaque tonalité sont détaillés dans le module <a href="#/accords">Accords</a>{' '}
            (section Tonalités et capo).
          </p>
        </Callout>
        <GoTo to="keys" />
      </>
    ),
  },
  {
    id: 'minor',
    title: 'La gamme mineure et sa relative',
    goal: 'Reconnaître la gamme mineure naturelle, sa formule, sa relative majeure et son ambiance.',
    body: (
      <>
        <p>
          La <b>gamme mineure naturelle</b> est l’autre grande famille de la musique populaire. Elle a sa propre formule :
        </p>
        <Callout title="La formule de la gamme mineure naturelle">
          <p>
            <b>{formula(MINOR_FORMULA)}</b>
          </p>
          <p>Comparée à la majeure, la 3ᵉ, la 6ᵉ et la 7ᵉ note sont un demi-ton plus bas : c’est elles qui donnent la couleur.</p>
        </Callout>
        <p>
          <b>Surprise :</b> prends la gamme de <N n="C" /> majeur et commence-la sur sa 6ᵉ note, <N n="A" />. Tu obtiens{' '}
          <NL list="A B C D E F G A" sep=" – " />, c’est-à-dire la formule mineure ! <N n="A" /> mineur et <N n="C" /> majeur utilisent{' '}
          <b>exactement les mêmes notes</b> : on dit que <N n="A" /> mineur est la <b>relative mineure</b> de <N n="C" /> majeur. Pour la
          trouver : une tierce mineure (3 demi-tons) <b>sous</b> la tonique majeure.
        </p>
        <RelativeTable />
        <p>
          Chaque tonalité majeure a donc sa relative mineure, avec la <b>même armure</b> (on les voit côte à côte, dans les deux anneaux du
          cycle des quintes) :
        </p>
        <Figure caption="Dans l’anneau intérieur, la relative mineure de chaque tonalité majeure.">
          <CircleOfFifthsFigure minors />
        </Figure>
        <p>
          Écoute la différence d’ambiance. La gamme majeure a souvent un caractère clair et ouvert ; la mineure, plutôt sombre, plus
          mélancolique (c’est une impression, pas une règle). Compare aussi <N n="C" /> majeur et <N n="C" /> mineur, qui partagent la même
          tonique mais pas les mêmes notes :
        </p>
        <CompareScales />
        <Callout title="Attention à ne pas confondre">
          <p>
            Relatives : <b>mêmes notes, toniques différentes</b> (<N n="C" /> majeur et <N n="A" /> mineur). Homonymes :{' '}
            <b>même tonique, notes différentes</b> (<N n="C" /> majeur et <N n="C" /> mineur). Le <N n="C" /> mineur a trois bémols :{' '}
            <NL list="Eb Ab Bb" sep=", " />.
          </p>
        </Callout>
        <p>
          Retrouve ces gammes (et leurs autres variantes) dans le module <a href="#/gammes">Gammes</a>, et leurs accords dans le cours{' '}
          <a href="#/bases/harmony">Tonalités, degrés et capo</a>.
        </p>
        <GoTo to={['scales', 'ear-scales']} />
      </>
    ),
  },
];

export const NOTES_COURSE: CourseDef = {
  id: 'notes',
  group: 'read',
  title: 'Les notes et la gamme majeure',
  blurb: 'Do Ré Mi, dièses et bémols, tons et demi-tons, la gamme majeure et le cycle des quintes.',
  lessons: LESSONS,
};
