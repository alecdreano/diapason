import { R } from '@/data/courseRhythm';
import {
  SESSION_PLANS,
  WEEK_ITEM_LABEL,
  WEEK_PLAN,
  cleanRunsNeeded,
  secondsPerChange,
  startTempo,
  tempoLadder,
  weeklyMinutes,
} from '@/data/coursePractice';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, RhythmPlayer, SymbolTable, VideoLinks, GoTo } from './blocks';
import { TempoLadderFigure, WeekFigure } from './figures/practice';

const LADDER = tempoLadder(60, 80);

const LESSONS: Lesson[] = [
  {
    id: 'often',
    title: 'Peu, mais souvent',
    goal: 'Comprendre pourquoi de courtes séances régulières battent une longue séance rare, et installer l’habitude.',
    body: (
      <>
        <p>
          Tes doigts apprennent par <b>répétition</b>, et le cerveau fixe mieux ce qu’il retrouve souvent. Résultat : à temps total égal,
          plusieurs courtes séances valent mieux qu’une seule longue. Par exemple, {weeklyMinutes(20, 6)} minutes en une fois le samedi, ou{' '}
          <b>20 minutes six jours de suite</b> : le deuxième cas est plus efficace, et beaucoup moins fatigant pour les doigts.
        </p>
        <p>
          Viser <b>10 à 20 minutes par jour</b> est déjà excellent. Mieux vaut 10 minutes tous les jours qu’une grande ambition qu’on
          abandonne au bout de deux semaines.
        </p>
        <Callout title="Installer l’habitude">
          <ul>
            <li>
              <b>Laisse la guitare sortie</b> (sur un support ou au mur), pas au fond de sa housse : le plus dur est de commencer.
            </li>
            <li>
              <b>Accroche la séance à un moment fixe</b> : juste après le café, avant le dîner…
            </li>
            <li>
              <b>Fixe-toi un minimum ridicule</b> (5 minutes). Souvent, une fois lancé, tu joues plus longtemps ; sinon, ce n’est pas grave
              : l’habitude est préservée.
            </li>
            <li>Un jour raté ne compte pas. Reprends le lendemain, sans te culpabiliser.</li>
          </ul>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Combien de temps jouer par jour à la guitare', query: 'guitare débutant combien de temps travailler par jour' },
            { label: 'Créer une routine de guitare', query: 'routine de travail guitare débutant' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'session',
    title: 'Structurer une séance',
    goal: 'Suivre un plan en quatre temps adapté à 15, 30 ou 60 minutes.',
    body: (
      <>
        <p>Une séance efficace suit toujours la même trame, quelle que soit sa durée :</p>
        <ol>
          <li>
            <b>Échauffement</b> : doigts et poignets en douceur, à vide ou sur des choses faciles.
          </li>
          <li>
            <b>Technique</b> : un ou deux exercices ciblés (changements d’accords, rythmique, arpège).
          </li>
          <li>
            <b>Répertoire</b> : le morceau en cours, par petits passages.
          </li>
          <li>
            <b>Plaisir</b> : finir sur ce que tu aimes jouer. On a envie de revenir demain.
          </li>
        </ol>
        {SESSION_PLANS.map((p) => (
          <div key={p.total}>
            <h4>Séance de {p.total} minutes</h4>
            <SymbolTable head={['Durée', 'Bloc', 'Exemple']} rows={p.blocks.map((b) => [`${b.minutes} min`, b.label, b.what] as const)} />
          </div>
        ))}
        <Callout title="Astuce">
          <p>
            Note le plan sur un papier posé près de ta guitare : tu n’as plus à décider quoi jouer, et tu ne passes pas toute la séance à
            rejouer ce que tu sais déjà.
          </p>
        </Callout>
        <GoTo to="technique" />
      </>
    ),
  },
  {
    id: 'metronome',
    title: 'Le métronome : commencer lentement',
    goal: 'Utiliser le métronome avec la règle « 3 fois sans erreur, puis +5 BPM ».',
    body: (
      <>
        <p>
          Le métronome bat un tempo régulier. Il t’apprend à jouer <b>en place</b>, et surtout il te montre honnêtement ce que tu sais
          vraiment faire : un passage n’est maîtrisé que s’il tient <b>au tempo</b>.
        </p>
        <p>
          Commence <b>plus lentement que tu ne le crois nécessaire</b> : à un tempo où tu joues sans effort ni hésitation. Pour un morceau
          visé à 100 BPM, un départ vers {startTempo(100)} BPM est raisonnable.
        </p>
        <Callout title="La règle des trois">
          <ol>
            <li>Joue le passage au tempo choisi.</li>
            <li>
              Si tu le joues <b>sans erreur 3 fois de suite</b>, monte de <b>5 BPM</b>.
            </li>
            <li>À la moindre erreur, la série repart à zéro (sur le même tempo, ou 5 BPM plus bas si ça coince).</li>
          </ol>
        </Callout>
        <Figure
          caption={`De ${LADDER[0]} à ${LADDER[LADDER.length - 1]} BPM : ${LADDER.length} marches, soit ${cleanRunsNeeded(60, 80)} passages réussis. À répartir sur plusieurs jours, sans forcer.`}
        >
          <TempoLadderFigure />
        </Figure>
        <p>Écoute la différence entre deux tempos, avec un simple clic :</p>
        <RhythmPlayer
          pattern={R.accentOne}
          bpm={60}
          ariaLabel="Deux mesures à 60 BPM, clic du métronome"
          caption="60 BPM : un temps par seconde."
        />
        <RhythmPlayer
          pattern={R.accentOne}
          bpm={80}
          ariaLabel="Deux mesures à 80 BPM, clic du métronome"
          caption="80 BPM : un temps un peu plus rapide."
        />
        <p>
          Le métronome de l’app est sur <a href="#/">l’accueil</a> (avec le tap tempo pour trouver le tempo d’un morceau). Plus de détails
          sur le rythme dans <a href="#/bases/rhythm">le cours Rythme</a>.
        </p>
        <VideoLinks
          items={[{ label: 'Bien utiliser un métronome à la guitare', query: 'comment utiliser un métronome guitare débutant' }]}
        />
        <GoTo to={['home', 'ear-tempo']} />
      </>
    ),
  },
  {
    id: 'slow',
    title: 'Lentement, en petits morceaux',
    goal: 'Découper un morceau et boucler les passages difficiles.',
    body: (
      <>
        <p>
          Quand un morceau semble trop dur, c’est rarement tout le morceau : ce sont <b>deux ou trois mesures</b>. Inutile de rejouer dix
          fois le début facile pour buter toujours au même endroit.
        </p>
        <ol>
          <li>
            <b>Découpe</b> en passages (une phrase, deux à quatre mesures).
          </li>
          <li>
            <b>Repère la mesure difficile</b> et travaille-la seule, puis avec la mesure d’avant et celle d’après.
          </li>
          <li>
            <b>Boucle-la</b> : rejoue-la plusieurs fois de suite, sans t’arrêter entre deux tours.
          </li>
          <li>
            <b>Ralentis</b> jusqu’à ce que ce soit propre, puis remonte avec la règle des trois.
          </li>
          <li>
            <b>Recolle</b> les morceaux : passage 1 + 2, puis le tout.
          </li>
        </ol>
        <Callout title="Un changement d’accord raté ?">
          <p>
            Isole-le : travaille seulement le passage de l’accord A vers l’accord B, en regardant ta main. Pense à <b>anticiper</b> : les
            doigts qui restent en place ne bougent pas, les autres se préparent avant le temps 1.
          </p>
        </Callout>
        <p>
          Jouer lentement n’est pas un détour : c’est ce qui laisse à ton cerveau le temps de bien enregistrer le geste. Si tu t’entraînes
          avec des erreurs, ce sont elles que tu apprends.
        </p>
      </>
    ),
  },
  {
    id: 'memory',
    title: 'Mémoire et répétition espacée',
    goal: 'Étaler le travail sur la semaine pour mieux retenir.',
    body: (
      <>
        <p>
          On retient mieux ce qu’on revoit <b>plusieurs fois, avec des pauses entre les révisions</b>, que ce qu’on répète d’un bloc. C’est
          la <b>répétition espacée</b> : revoir juste avant d’oublier.
        </p>
        <Figure caption="Le morceau nouveau revient souvent au début ; les plus anciens, moins souvent. Les cases colorées = jours où tu le joues.">
          <WeekFigure />
        </Figure>
        <ul>
          {WEEK_PLAN.filter((d) => d.items.length > 0).map((d) => (
            <li key={d.day}>
              <b>{d.day}</b> :{' '}
              {d.items
                .map((i) => WEEK_ITEM_LABEL[i])
                .join(', ')
                .toLowerCase()}
              .
            </li>
          ))}
          <li>
            <b>Dimanche</b> : repos (ou juste du plaisir).
          </li>
        </ul>
        <Callout title="Le sommeil aide">
          <p>
            Une bonne partie de l’apprentissage d’un geste se consolide pendant la nuit. Il arrive qu’un passage qui résistait le soir passe
            mieux le lendemain : c’est normal. Une courte séance avant de dormir, ou le matin, est souvent plus utile qu’un marathon.
          </p>
        </Callout>
        <p>
          Et <b>ne répète pas tout dans la même séance</b> : choisis deux ou trois points à travailler, pas dix. Le reste attendra son tour
          dans la semaine.
        </p>
      </>
    ),
  },
  {
    id: 'track',
    title: 'S’enregistrer et mesurer ses progrès',
    goal: 'T’écouter, tenir un carnet et te fixer des objectifs précis.',
    body: (
      <>
        <p>
          <b>S’enregistrer</b> est la manière la plus rapide de se voir de l’extérieur : un téléphone suffit. On entend des choses qu’on ne
          remarque pas en jouant (tempo qui flotte, accord étouffé). Écoute sans te juger : repère <b>une seule</b> chose à améliorer. Voir{' '}
          <a href="#/bases/recording">le cours Enregistrer</a> pour le matériel et la méthode.
        </p>
        <p>
          Tiens un <b>carnet de progrès</b> (papier ou notes du téléphone) : la date, ce que tu as travaillé, le tempo atteint, un point à
          retravailler. Relire un mois plus tard, c’est voir le chemin parcouru, ce qui motive.
        </p>
        <Callout title="Des objectifs précis et mesurables">
          <p>« Mieux jouer » ne se mesure pas. Préfère :</p>
          <ul>
            <li>
              « Changer entre Sol et Do <b>40 fois en une minute</b> » : c’est {secondsPerChange(40)} seconde par changement.
            </li>
            <li>« Jouer ce couplet à 80 BPM sans erreur 3 fois de suite. »</li>
            <li>« Jouer le morceau en entier, accompagné d’un enregistrement, d’ici dimanche. »</li>
          </ul>
        </Callout>
        <p>
          Le module <a href="#/technique">Technique</a> propose justement un <b>défi d’une minute</b> pour compter tes changements d’accords
          : note ton score, refais-le la semaine suivante et compare.
        </p>
        <VideoLinks
          items={[
            { label: 'Suivre ses progrès à la guitare', query: 'suivre ses progrès guitare carnet objectifs' },
            { label: 'S’enregistrer avec son téléphone', query: 'enregistrer sa guitare avec son téléphone débutant' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'motivation',
    title: 'Rester motivé, éviter les blocages',
    goal: 'Traverser les plateaux, jouer pour le plaisir, demander de l’aide et ménager ses mains.',
    body: (
      <>
        <p>
          La progression n’est pas régulière : il y a des phases où tout avance, puis des <b>plateaux</b> où rien ne semble bouger. C’est
          normal et fréquent, même chez les guitaristes expérimentés.
        </p>
        <Callout title="Quand ça coince">
          <ul>
            <li>
              <b>Change d’exercice</b> ou de morceau pour quelques jours, puis reviens.
            </li>
            <li>
              <b>Ralentis</b> et reviens à ce que tu maîtrises pour retrouver de bonnes sensations.
            </li>
            <li>
              <b>Relis ton carnet</b> : tu as sûrement avancé sans t’en rendre compte.
            </li>
            <li>
              Une <b>frustration</b> forte ? Arrête cinq minutes, bois un verre d’eau, reprends plus tard.
            </li>
          </ul>
        </Callout>
        <p>
          <b>Joue pour le plaisir</b> : si tu ne fais que des exercices, tu finiras par te lasser. Garde toujours un morceau que tu aimes
          dans ta séance. <b>Joue avec d’autres</b> dès que possible (un ami, un atelier, un jam) : c’est le meilleur entraînement à tenir
          le rythme, et très motivant.
        </p>
        <p>
          <b>Quand demander de l’aide ?</b> Si tu bloques depuis longtemps sur la même chose, si tu as l’impression de prendre de mauvais
          plis (posture, main droite), un <b>professeur</b> ou quelques cours ponctuels peuvent t’éviter des semaines de tâtonnement. Un œil
          extérieur voit vite ce qui cloche.
        </p>
        <Callout title="Ménager ses mains">
          <ul>
            <li>
              Fais une <b>pause</b> toutes les 20 à 30 minutes : secoue les mains, étire doucement les doigts.
            </li>
            <li>
              Une gêne légère aux doigts (bout des doigts sensible au début) est courante ; une <b>douleur vive ou qui persiste</b>, c’est
              le signal de t’arrêter.
            </li>
            <li>
              Garde les épaules et le poignet détendus : voir <a href="#/bases/posture">le cours Posture</a>.
            </li>
          </ul>
          <p>Si une douleur revient souvent, parles-en à un professionnel de santé.</p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Sortir d’un plateau à la guitare', query: 'guitare plateau progression motivation débutant' },
            { label: 'Éviter les douleurs en jouant de la guitare', query: 'éviter douleurs mains poignet guitare débutant' },
          ]}
        />
        <GoTo to="songs" />
      </>
    ),
  },
];

export const PRACTICE_COURSE: CourseDef = {
  id: 'practice',
  group: 'play',
  title: 'S’entraîner efficacement',
  blurb: 'Une routine simple, le métronome, et comment progresser vraiment.',
  lessons: LESSONS,
};
