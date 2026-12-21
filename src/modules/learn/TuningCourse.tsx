import { getAudioContext, onStopAll, playNote, playSequence, scheduleClick } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import {
  ALT_TUNING_INFO,
  BEAT_BASE_HZ,
  BEAT_SEGMENTS,
  BEAT_TOTAL_SECONDS,
  FIFTH_FRET_STEPS,
  STANDARD_STRINGS,
  TUNING_ORDER,
  beatRate,
  formatHz,
  semitoneShift,
  tuningById,
  type FretStep,
} from '@/data/courseTuning';
import { STRING_NUMBERS, midiAt } from '@/theory';
import { PlayButton } from '@/ui/PlayButton';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, Photos, GoTo } from './blocks';
import { BeatsFigure, FifthFretFigure, HeadstockFigure } from './figures/tuning';

/** Deux sons purs (440 Hz fixe contre une seconde fréquence de plus en plus proche), coupés par `stopAll`. */
function playBeatDemo(): void {
  const c = getAudioContext();
  const nodes: OscillatorNode[] = [];
  const t0 = c.currentTime + 0.05;
  let t = t0;
  for (const seg of BEAT_SEGMENTS) {
    for (const hz of [BEAT_BASE_HZ, seg.hz]) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = hz;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.05);
      g.gain.setValueAtTime(0.12, t + seg.seconds - 0.05);
      g.gain.linearRampToValueAtTime(0, t + seg.seconds);
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + seg.seconds + 0.02);
      nodes.push(osc);
    }
    t += seg.seconds;
  }
  // Marqueur quasi muet : indique au bouton d'écoute que le son dure jusqu'à la fin.
  scheduleClick(t - 0.07, 'sub', 0, true);
  const off = onStopAll(() => {
    for (const o of nodes) {
      try {
        o.stop();
      } catch {
        /* déjà arrêté */
      }
    }
    off();
  });
}

function StandardStringsTable() {
  const { fmt } = usePreferences();
  return (
    <SymbolTable
      head={['Corde', 'Note à vide', 'Fréquence']}
      rows={STANDARD_STRINGS.map((s) => [
        `Corde ${s.string}`,
        `${fmt(s.note)}${s.octave}`,
        <>
          <b>{formatHz(s.hz)}</b> · {s.nickname}
        </>,
      ])}
    />
  );
}

function ReferenceNotes() {
  const { fmt } = usePreferences();
  return (
    <div className="play-row" style={{ flexWrap: 'wrap', gap: 'var(--s-2)' }}>
      {STANDARD_STRINGS.map((s) => (
        <PlayButton key={s.string} className="btn ghost" start={() => playNote(s.midi)} ariaLabel={`Jouer la corde ${s.string}`}>
          ▶ {s.string} · {fmt(s.note)}
        </PlayButton>
      ))}
      <PlayButton
        className="btn"
        start={() =>
          playSequence(
            STANDARD_STRINGS.map((s) => s.midi),
            900,
          )
        }
      >
        ▶ Les six, de la 6 à la 1
      </PlayButton>
    </div>
  );
}

function FifthFretRows() {
  const { fmt } = usePreferences();
  const nameOf = (m: number) => fmt(STANDARD_STRINGS.find((s) => s.midi % 12 === m % 12)!.note);
  return (
    <SymbolTable
      head={['Étape', 'Tu appuies…', 'Tu compares avec…']}
      rows={FIFTH_FRET_STEPS.map((st: FretStep) => [
        String(st.step),
        `corde ${st.string}, frette ${st.fret}`,
        <>
          corde {st.target} à vide ({nameOf(midiAt(st.target, 0))})
        </>,
      ])}
    />
  );
}

function FifthFretExamples() {
  const { fmt } = usePreferences();
  return (
    <div className="play-row" style={{ flexWrap: 'wrap', gap: 'var(--s-2)' }}>
      {FIFTH_FRET_STEPS.map((st) => (
        <PlayButton
          key={st.step}
          className="btn ghost"
          start={() => {
            const ref = midiAt(st.target, 0);
            const fretted = midiAt(st.string, st.fret);
            playNote(ref);
            playNote(fretted, { delay: 1.3 });
            playNote(ref, { delay: 2.8 });
            playNote(fretted, { delay: 2.8 });
          }}
        >
          ▶ Étape {st.step} ({fmt(STANDARD_STRINGS.find((s) => s.string === st.target)!.note)})
        </PlayButton>
      ))}
    </div>
  );
}

function AltTuningsTable() {
  const { fmt } = usePreferences();
  return (
    <SymbolTable
      head={['Accordage', 'Cordes 6 → 1', 'Écart avec le standard']}
      rows={ALT_TUNING_INFO.map((info) => {
        const t = tuningById(info.id);
        const shift = semitoneShift(info.id);
        const diff = STRING_NUMBERS.filter((s) => shift[s] !== 0)
          .sort((a, b) => b - a)
          .map((s) => `corde ${s} : ${shift[s] > 0 ? '+' : '−'}${Math.abs(shift[s])}`)
          .join(' · ');
        return [
          t.name,
          TUNING_ORDER.map((s) => fmt(t.notes[s])).join(' '),
          <>
            {diff} <span className="legend-text">(demi-tons)</span>
          </>,
        ];
      })}
    />
  );
}

function AltTuningDetails() {
  return (
    <ul>
      {ALT_TUNING_INFO.map((info) => {
        const t = tuningById(info.id);
        return (
          <li key={info.id}>
            <b>{t.name}</b> — {info.summary} {info.effect}{' '}
            <PlayButton
              className="btn ghost"
              start={() =>
                playSequence(
                  TUNING_ORDER.map((s) => t.midi[s]),
                  700,
                )
              }
              ariaLabel={`Écouter l’accordage ${t.name}`}
            >
              ▶ Écouter
            </PlayButton>
          </li>
        );
      })}
    </ul>
  );
}

function BeatDemo() {
  return (
    <div>
      <ul>
        {BEAT_SEGMENTS.map((s) => (
          <li key={s.hz}>
            {BEAT_BASE_HZ} Hz et {s.hz} Hz :{' '}
            {beatRate(BEAT_BASE_HZ, s.hz) > 0 ? `${beatRate(BEAT_BASE_HZ, s.hz)} battement(s) par seconde` : 'plus aucun battement'} —{' '}
            {s.label}.
          </li>
        ))}
      </ul>
      <div className="play-row">
        <PlayButton start={playBeatDemo}>▶ Écouter ({BEAT_TOTAL_SECONDS} s)</PlayButton>
      </div>
    </div>
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'why',
    title: 'Pourquoi accorder, et à quoi servent les mécaniques',
    goal: 'Comprendre qu’on accorde à chaque séance, et savoir quelle mécanique tourne quelle corde.',
    body: (
      <>
        <p>
          Une guitare juste, c’est ce qui fait la différence entre « je joue mal » et « je joue bien mais mes cordes sont fausses ». Même un
          accord parfaitement placé sonne faux si les cordes ne sont pas à la bonne hauteur. Et comme ta guitare se désaccorde un peu chaque
          jour, on <b>accorde au début de chaque séance</b>, avant de jouer. Ça prend une minute, et ça entraîne aussi ton oreille.
        </p>
        <h4>Ce que fait une mécanique</h4>
        <p>
          Chaque corde est enroulée sur l’axe d’une <b>mécanique</b>, à la tête de la guitare. Tourner le bouton, c’est{' '}
          <b>tendre ou détendre</b> la corde :
        </p>
        <ul>
          <li>
            <b>Plus tendue</b> → note <b>plus aiguë</b>. Tourne dans le sens qui enroule davantage la corde autour de son axe.
          </li>
          <li>
            <b>Plus détendue</b> → note <b>plus grave</b>. Tourne dans l’autre sens.
          </li>
        </ul>
        <Photos>
          <Photo id="headstock" caption="Les six mécaniques, vues de dos." />
          <Photo id="tuningPeg" caption="Une mécanique de près : la vis sans fin démultiplie ton geste." />
        </Photos>
        <Figure caption="Tête d’une guitare folk, vue de face, trois mécaniques de chaque côté. À gauche, du haut vers le bas : cordes 4, 5, 6 ; à droite : cordes 3, 2, 1. Le chiffre est le numéro de la corde, à côté de sa note à vide.">
          <HeadstockFigure />
        </Figure>
        <p>
          Cette disposition « 3 + 3 » est celle de la plupart des guitares folk. D’autres guitares (certaines électriques, par exemple) ont
          les six mécaniques alignées du même côté. Dans tous les cas, <b>ne devine pas</b> : suis la corde du doigt, du sillet jusqu’à sa
          mécanique, avant de tourner. Se tromper de bouton est l’erreur classique du débutant (et la manière la plus rapide de casser une
          corde).
        </p>
        <Callout title="Tourne doucement">
          <p>
            Fais des petits mouvements et écoute. Quand une corde est <b>très</b> désaccordée, ne tire pas d’un coup vers l’aigu : une corde
            trop tendue peut casser. Si la note ne monte plus ou devient très tendue, c’est sans doute que tu tournes la mauvaise mécanique,
            ou que tu vises la mauvaise note.
          </p>
        </Callout>
        <p>
          Pour en savoir plus sur les cordes elles-mêmes, voir <a href="#/bases/strings">le cours sur les cordes</a>.
        </p>
      </>
    ),
  },
  {
    id: 'standard',
    title: 'L’accordage standard',
    goal: 'Connaître les six notes à vide, leurs numéros de corde et leurs fréquences.',
    body: (
      <>
        <p>
          L’accordage standard, de la corde la plus <b>grave</b> (6) à la plus <b>aiguë</b> (1) : <b>Mi · La · Ré · Sol · Si · Mi</b>.
          Récite-les dans l’ordre, de la plus épaisse à la plus fine, jusqu’à ce que ça devienne automatique.
        </p>
        <StandardStringsTable />
        <p>
          Les <b>fréquences</b> sont en hertz (Hz) : le nombre de vibrations par seconde. Plus c’est grand, plus c’est aigu. Elles viennent
          d’une seule référence, le <b>La4 à 440 Hz</b>, et d’un tempérament égal : chaque demi-ton multiplie la fréquence par la même
          quantité. Remarque : la corde 1 (Mi4, 329,63 Hz) est exactement <b>deux octaves</b> au-dessus de la corde 6 (Mi2, 82,41 Hz) :
          82,41 × 4 = 329,63.
        </p>
        <Callout title="Écoute les six cordes">
          <p>Voici les notes de référence : joue-les et compare avec ta guitare.</p>
          <ReferenceNotes />
        </Callout>
        <p>
          Le <b>numéro de corde</b> n’est pas le numéro de la mécanique ni sa position : c’est la corde 1 = la plus fine (celle du bas sur
          une tablature). Pour te repérer sur le manche, voir <a href="#/manche">Le manche</a> ; pour les cordes elles-mêmes,{' '}
          <a href="#/bases/strings">le cours des cordes</a>.
        </p>
      </>
    ),
  },
  {
    id: 'tuner',
    title: 'Accorder avec un accordeur',
    goal: 'Accorder les six cordes rapidement et sans erreur avec un accordeur électronique ou une appli.',
    body: (
      <>
        <p>C’est la méthode la plus simple et la plus fiable pour débuter. Il en existe trois grandes familles :</p>
        <ul>
          <li>
            <b>Accordeur à pince (clip-on)</b> : se fixe sur la tête et « sent » la vibration de la guitare. Il fonctionne même quand il y a
            du bruit autour.
          </li>
          <li>
            <b>Accordeur pédale ou boîtier</b> : se branche entre la guitare et l’ampli ; pratique avec une guitare électrique.
          </li>
          <li>
            <b>Application sur téléphone</b> (ou l’accordeur de Diapason, sur <a href="#/">l’accueil</a>) : écoute avec le micro, donc
            demande <b>le calme</b>.
          </li>
        </ul>
        <h4>Pas à pas</h4>
        <ol>
          <li>
            Pince la corde <b>à vide</b> (sans appuyer sur le manche), assez fort pour que l’accordeur l’entende, mais sans gratter
            violemment.
          </li>
          <li>
            Lis l’indication : le nom de la note, et une <b>aiguille</b> (ou un curseur) qui dit si c’est <b>trop bas (♭)</b>,{' '}
            <b>juste (au milieu)</b> ou <b>trop haut (♯)</b>.
          </li>
          <li>Tourne la mécanique par petits à-coups, en pinçant à nouveau entre chaque réglage.</li>
          <li>
            Passe à la corde suivante. Habitude simple : <b>de la 6 à la 1</b>.
          </li>
          <li>
            Quand tu as fini, <b>repasse sur les six</b> : en tendant les cordes, le manche bouge un tout petit peu et les premières peuvent
            avoir bougé.
          </li>
        </ol>
        <Callout title="Monte vers la note par en dessous">
          <p>
            Si ta corde est <b>trop haute</b>, descends un peu <b>en dessous</b> de la bonne note, puis <b>remonte</b> en tendant jusqu’à
            l’aiguille. Une corde qu’on vient de détendre peut reprendre un peu de mou dans la mécanique ; en arrivant par en dessous, la
            corde est « calée » et se désaccorde moins vite.
          </p>
        </Callout>
        <p>
          <b>Les harmoniques</b> (toucher la corde au-dessus de la frette 12 sans appuyer) sont parfois utilisées pour accorder, et
          certaines pédales les affichent. Sans connaître la méthode, tu risques de t’y perdre ; reste sur les cordes à vide tant que tu
          débutes.
        </p>
        <p>
          <b>Accorde au calme</b> : coupe la télé, laisse la pièce silencieuse. Le micro d’une appli capte tout ; un bruit ou une autre note
          peut lui faire croire que c’est ta corde. Et tiens ta guitare dans sa position de jeu pour que la tension soit la même qu’en
          jouant.
        </p>
        <VideoLinks
          items={[
            { label: 'Accorder sa guitare avec un accordeur', query: 'accorder sa guitare avec un accordeur débutant' },
            { label: 'Utiliser un accordeur à pince', query: 'accordeur à pince guitare comment l’utiliser' },
          ]}
        />
        <GoTo to="home" />
      </>
    ),
  },
  {
    id: 'ear',
    title: 'Accorder à l’oreille : la méthode de la 5ᵉ frette',
    goal: 'Accorder la guitare sans accordeur en comparant une corde appuyée à la corde voisine à vide.',
    body: (
      <>
        <p>
          La corde 6 à la frette 5 donne la même note que la corde 5 à vide, et ainsi de suite. Il suffit de faire sonner les deux cordes
          l’une après l’autre, puis de régler la mécanique jusqu’à ce que les deux sons se confondent.
        </p>
        <Figure caption="Pastille pleine : où poser le doigt. Anneau du même numéro : la corde à vide à comparer.">
          <FifthFretFigure />
        </Figure>
        <FifthFretRows />
        <Callout title="L’exception : la corde 3">
          <p>
            Entre la corde 3 (Sol) et la corde 2 (Si), l’intervalle est plus petit d’un demi-ton : on appuie donc à la <b>frette 4</b> et
            non 5. Les quatre autres cas se font à la frette 5.
          </p>
        </Callout>
        <h4>La méthode</h4>
        <ol>
          <li>
            Il faut d’abord une <b>référence</b> pour la corde 6 : un diapason (La à 440 Hz), un piano, ou un accordeur. À défaut, une corde
            6 « à peu près juste » sera cohérente avec elle-même, mais la guitare pourra être plus haute ou plus basse que les autres
            instruments.
          </li>
          <li>
            Corde 6 à la frette 5 = corde 5 à vide. Règle la <b>corde 5</b> pour qu’elle sonne comme la 6 appuyée.
          </li>
          <li>Continue de proche en proche, comme dans le tableau : 5 → 4, 4 → 3, 3 → 2 (frette 4), 2 → 1.</li>
        </ol>
        <p>
          Écoute les exemples : tu entends d’abord la note de la corde à vide, puis celle de la corde appuyée, puis les deux ensemble. Ici
          elles sont parfaitement justes ; sur ta guitare, ce sera la même note si l’accord est bon.
        </p>
        <FifthFretExamples />
        <p>
          Quand les deux sons sont <i>presque</i> les mêmes, tu entends un <b>battement</b>, un « wouah-wouah » : c’est ce qui te guide
          (voir la leçon suivante).
        </p>
        <Callout title="Limites">
          <p>
            Cette méthode est utile en dépannage, mais l’erreur s’accumule de corde en corde. Quand tu en as la possibilité, vérifie avec un
            accordeur — et utilise <a href="#/">l’accordeur de Diapason</a> pour contrôler.
          </p>
        </Callout>
        <VideoLinks
          items={[{ label: 'Accorder sa guitare à l’oreille (5ᵉ frette)', query: 'accorder sa guitare à l’oreille méthode 5ème frette' }]}
        />
        <GoTo to="ear-pitch" />
      </>
    ),
  },
  {
    id: 'beats',
    title: 'Comprendre les battements',
    goal: 'Entendre le battement qui ralentit puis disparaît quand deux cordes arrivent à la même hauteur.',
    body: (
      <>
        <p>
          Quand deux notes sont <b>presque</b> identiques, tes oreilles n’entendent pas deux sons : elles entendent un seul son dont le
          volume <b>gonfle puis faiblit</b> régulièrement — un « wouah-wouah-wouah ». C’est le <b>battement</b>.
        </p>
        <Figure caption="Deux notes à peine différentes : tantôt leurs vibrations s’ajoutent (le son gonfle), tantôt elles s’annulent en partie (il faiblit).">
          <BeatsFigure />
        </Figure>
        <p>
          Le nombre de battements par seconde est la <b>différence de fréquence</b> : 440 Hz contre 443 Hz, c’est 3 battements par seconde.
          Plus tu rapproches les deux notes, plus le battement <b>ralentit</b> ; quand elles sont identiques, il disparaît.
        </p>
        <Callout title="Écoute-le">
          <p>
            Deux sons purs, 440 Hz toujours, contre une seconde note de plus en plus proche (ce ne sont pas des sons de guitare, mais le
            principe est le même).
          </p>
          <BeatDemo />
        </Callout>
        <p>
          <b>En pratique</b> : accorde la corde en tournant lentement la mécanique et <b>écoute le rythme du battement</b>. S’il s’accélère,
          tu t’éloignes : tourne dans l’autre sens. S’il ralentit, tu t’approches. Quand il s’arrête, c’est juste. Les cordes de guitare ne
          sont pas des sons purs, donc il reste un peu de « grain », mais la pulsation lente disparaît bien.
        </p>
      </>
    ),
  },
  {
    id: 'drift',
    title: 'Pourquoi la guitare se désaccorde, et que faire',
    goal: 'Connaître les causes d’un désaccordage et savoir stabiliser des cordes neuves.',
    body: (
      <>
        <p>C’est normal : toutes les guitares se désaccordent. Les causes habituelles :</p>
        <ul>
          <li>
            <b>Cordes neuves</b> : elles s’étirent les premiers jours, donc la tension baisse et la note descend.
          </li>
          <li>
            <b>Température et humidité</b> : le bois et le métal se dilatent ou se contractent. Une guitare sortie du froid se désaccorde en
            se réchauffant ; laisse-la s’adapter avant de l’accorder (voir <a href="#/bases/care">l’entretien</a>).
          </li>
          <li>
            <b>Les mécaniques</b> : si la corde est mal enroulée ou qu’une mécanique est lâche ou fatiguée, la corde « glisse ».
          </li>
          <li>
            <b>Ton jeu</b> : les bends (tirés de corde) et le jeu appuyé étirent les cordes.
          </li>
        </ul>
        <h4>Après un changement de cordes</h4>
        <p>
          Les cordes neuves ont besoin d’être <b>stabilisées</b>. Après les avoir accordées, tire doucement chaque corde vers le haut, à
          quelques endroits le long du manche, puis ré-accorde. Répète quelques fois : elle perd moins la hauteur ensuite. Elles se
          stabilisent complètement en quelques jours.
        </p>
        <Callout title="Que faire si ça se désaccorde tout le temps">
          <ul>
            <li>Une seule corde qui tombe : vérifie son enroulement autour de l’axe de la mécanique.</li>
            <li>Toutes les cordes en même temps après le froid ou la chaleur : laisse la guitare se stabiliser.</li>
            <li>Vieilles cordes qui ne tiennent plus : change-les.</li>
            <li>Rien n’y fait : montre-la à un luthier ou en magasin ; cela peut être la mécanique ou le sillet.</li>
          </ul>
        </Callout>
        <p>
          Le changement de cordes, pas à pas : <a href="#/bases/strings">le cours des cordes</a>.
        </p>
        <VideoLinks
          items={[
            { label: 'Stabiliser des cordes neuves', query: 'étirer cordes neuves guitare pour qu’elles tiennent l’accord' },
            { label: 'Pourquoi ma guitare se désaccorde', query: 'pourquoi ma guitare se désaccorde tout le temps' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'alternatives',
    title: 'Les accordages alternatifs, en bref',
    goal: 'Savoir qu’ils existent, ce que chacun change aux cordes, et quand en essayer un.',
    body: (
      <>
        <p>
          Il existe d’autres accordages que le standard. Pour débuter, <b>reste en standard</b> : c’est lui qu’utilisent presque tous les
          diagrammes d’accords et les tablatures. Voici les plus courants, pour la culture et pour jouer avec.
        </p>
        <AltTuningsTable />
        <AltTuningDetails />
        <Callout title="Un conseil de prudence">
          <p>
            Ces accordages <b>descendent</b> presque toujours des cordes : c’est sans danger. Remonter fortement une corde au-dessus de son
            accordage normal, en revanche, risque de la casser. Après un accordage alternatif, <b>remets bien le standard</b> et vérifie à
            l’accordeur.
          </p>
        </Callout>
        <p>
          Dans un accordage alternatif, les doigtés des accords que tu connais <b>changent</b> (sauf pour le demi-ton plus bas, où ils
          restent identiques). L’accordeur de l’accueil propose ces accordages ; pour les doigtés, il faudra les redécouvrir.
        </p>
        <VideoLinks
          items={[
            { label: 'Accordages alternatifs de guitare', query: 'accordages alternatifs guitare Drop D DADGAD open G' },
            { label: 'Jouer en Drop D', query: 'jouer en drop D guitare débutant' },
          ]}
        />
        <GoTo to="home" />
      </>
    ),
  },
];

export const TUNING_COURSE: CourseDef = {
  id: 'tuning',
  group: 'play',
  title: 'Accorder sa guitare',
  blurb: 'À l’oreille, avec un accordeur, et pourquoi elle se désaccorde.',
  lessons: LESSONS,
};
