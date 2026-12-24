import type { ReactNode } from 'react';
import type { CourseDef, Lesson } from './Course';
import { Callout, ChordFigure, Figure, Figures, RhythmPlayer, SymbolTable, VideoLinks, GoTo } from './blocks';
import { R } from '@/data/courseRhythm';
import { progressionById } from '@/data/courseFirstChords';
import { useI18n } from '@/i18n';
import { ChangeTimingFigure, FirstChordFigure, ProgressionPlayer } from './figures/first';

const link = (href: string) => (c: ReactNode) => <a href={href}>{c}</a>;

function BeforeLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{t('learn-first.before.intro')}</p>
      <h3>{t('learn-first.before.left.h')}</h3>
      <ul>
        <li>{tr('learn-first.before.left.1')}</li>
        <li>{tr('learn-first.before.left.2')}</li>
        <li>{tr('learn-first.before.left.3')}</li>
        <li>{tr('learn-first.before.left.4')}</li>
      </ul>
      <h3>{t('learn-first.before.right.h')}</h3>
      <ul>
        <li>{tr('learn-first.before.right.1')}</li>
        <li>{tr('learn-first.before.right.2')}</li>
        <li>{tr('learn-first.before.right.3', { a: link('#/bases/picks') })}</li>
      </ul>
      <Callout title={t('learn-first.before.tune.title')}>
        <p>{tr('learn-first.before.tune.text', { a1: link('#/bases/tuning'), a2: link('#/') })}</p>
      </Callout>
      <h3>{t('learn-first.before.diagram.h')}</h3>
      <p>{tr('learn-first.before.diagram.text', { a: link('#/bases/chords') })}</p>
      <Figures>
        <ChordFigure id="Em" caption={t('learn-first.before.diagram.cap')} />
      </Figures>
      <GoTo to="home" />
    </>
  );
}

function MinorsLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-first.minors.intro')}</p>
      <Figures>
        <ChordFigure id="Em" caption={t('learn-first.minors.cap-em')} />
        <ChordFigure id="Am" caption={t('learn-first.minors.cap-am')} />
      </Figures>
      <p>{tr('learn-first.minors.fingers')}</p>
      <Callout title={t('learn-first.minors.test.title')}>
        <ol>
          <li>{t('learn-first.minors.test.1')}</li>
          <li>{tr('learn-first.minors.test.2')}</li>
          <li>{tr('learn-first.minors.test.3')}</li>
          <li>{t('learn-first.minors.test.4')}</li>
        </ol>
      </Callout>
      <p>{tr('learn-first.minors.am')}</p>
      <p>{tr('learn-first.minors.compare', { a: link('#/accords/explorer') })}</p>
    </>
  );
}

function ThreeLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-first.three.intro')}</p>
      <Figures>
        <FirstChordFigure id="A" caption={t('learn-first.three.cap-a')} />
        <FirstChordFigure id="D" caption={t('learn-first.three.cap-d')} />
        <FirstChordFigure id="E" caption={t('learn-first.three.cap-e')} />
      </Figures>
      <Callout title={t('learn-first.three.e.title')}>
        <p>{tr('learn-first.three.e.text')}</p>
      </Callout>
      <h3>{t('learn-first.three.why.h')}</h3>
      <p>{tr('learn-first.three.why.1')}</p>
      <p>{tr('learn-first.three.why.2', { a: link('#/bases/harmony') })}</p>
      <ProgressionPlayer prog={progressionById('a-d-e')} />
      <Callout title={t('learn-first.three.e.hard.title')}>
        <p>{t('learn-first.three.e.hard.text')}</p>
      </Callout>
      <GoTo to="chords" />
    </>
  );
}

function CgdLesson() {
  const { t, tr } = useI18n();
  const k = (s: string) => t(`learn-first.cgd.${s}`);
  return (
    <>
      <p>{tr('learn-first.cgd.intro')}</p>
      <Figures>
        <ChordFigure id="C" caption={k('cap-c')} />
        <ChordFigure id="G" caption={k('cap-g')} />
        <ChordFigure id="D" caption={k('cap-d')} />
      </Figures>
      <p>{tr('learn-first.cgd.same-key')}</p>
      <SymbolTable
        head={[k('table.chord'), k('table.fingers'), k('table.strings')]}
        rows={[
          ['Em', k('table.em-f'), k('table.em-s')],
          ['Am', k('table.am-f'), k('table.5')],
          ['C', k('table.am-f'), k('table.5')],
          ['G', k('table.g-f'), k('table.em-s')],
          ['D', k('table.d-f'), k('table.d-s')],
        ]}
      />
      <Callout title={k('learn.title')}>
        <ul>
          <li>{k('learn.1')}</li>
          <li>{tr('learn-first.cgd.learn.2')}</li>
          <li>{tr('learn-first.cgd.learn.3', { a: link('#/accords') })}</li>
        </ul>
      </Callout>
      <p>{tr('learn-first.cgd.hard', { a: link('#/bases/practice') })}</p>
      <GoTo to="chords" />
    </>
  );
}

function ChangesLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-first.changes.intro')}</p>
      <h3>{t('learn-first.changes.ex.h')}</h3>
      <ol>
        <li>{t('learn-first.changes.ex.1')}</li>
        <li>{tr('learn-first.changes.ex.2', { a: link('#/') })}</li>
        <li>{tr('learn-first.changes.ex.3')}</li>
        <li>{t('learn-first.changes.ex.4')}</li>
      </ol>
      <h3>{t('learn-first.changes.anticipate.h')}</h3>
      <p>{tr('learn-first.changes.anticipate.text')}</p>
      <Figure caption={t('learn-first.changes.timing.cap')}>
        <ChangeTimingFigure />
      </Figure>
      <h3>{t('learn-first.changes.guide.h')}</h3>
      <p>{tr('learn-first.changes.guide.intro')}</p>
      <Figures>
        <ChordFigure id="Am" caption={t('learn-first.changes.cap-am')} />
        <ChordFigure id="C" caption={t('learn-first.changes.cap-c')} />
      </Figures>
      <ul>
        <li>{tr('learn-first.changes.guide.am-c')}</li>
        <li>{tr('learn-first.changes.guide.em-am')}</li>
      </ul>
      <h3>{t('learn-first.changes.together.h')}</h3>
      <p>{tr('learn-first.changes.together.text')}</p>
      <Callout title={t('learn-first.changes.step.title')}>
        <p>{tr('learn-first.changes.step.text', { a: link('#/technique') })}</p>
      </Callout>
      <GoTo to="technique" />
    </>
  );
}

function ProgressionsLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-first.prog.intro')}</p>
      <h3>{t('learn-first.prog.simple.h')}</h3>
      <RhythmPlayer
        pattern={R.accentOne}
        bpm={70}
        ariaLabel={t('learn-first.prog.simple.aria')}
        caption={t('learn-first.prog.simple.cap')}
      />
      <p>{tr('learn-first.prog.next', { a: link('#/bases/rhythm') })}</p>
      <RhythmPlayer pattern={R.mixed} bpm={70} ariaLabel={t('learn-first.prog.mixed.aria')} caption={t('learn-first.prog.mixed.cap')} />
      <h3>{t('learn-first.prog.grids.h')}</h3>
      <p>{t('learn-first.prog.grids.intro')}</p>
      <ProgressionPlayer prog={progressionById('em-am')} />
      <ProgressionPlayer prog={progressionById('g-c')} />
      <ProgressionPlayer prog={progressionById('g-c-d')} />
      <ProgressionPlayer prog={progressionById('g-d-em-c')} />
      <ProgressionPlayer prog={progressionById('em-c-g-d')} />
      <Callout title={t('learn-first.prog.tip.title')}>
        <p>{tr('learn-first.prog.tip.text', { a: link('#/bases/song') })}</p>
      </Callout>
      <p>{tr('learn-first.prog.other-keys', { a: link('#/accords') })}</p>
      <GoTo to="songs" />
    </>
  );
}

function TroubleLesson() {
  const { t, tr } = useI18n();
  const k = (s: string) => t(`learn-first.trouble.${s}`);
  return (
    <>
      <p>{tr('learn-first.trouble.intro')}</p>
      <SymbolTable
        head={[k('head.1'), k('head.2'), k('head.3')]}
        rows={[1, 2, 3, 4, 5].map((n) => [k(`r${n}.a`), k(`r${n}.b`), k(`r${n}.c`)] as const)}
      />
      <h3>{k('pressure.h')}</h3>
      <p>{tr('learn-first.trouble.pressure.text')}</p>
      <h3>{k('sore.h')}</h3>
      <ul>
        <li>{tr('learn-first.trouble.sore.1')}</li>
        <li>{tr('learn-first.trouble.sore.2')}</li>
        <li>{k('sore.3')}</li>
        <li>{tr('learn-first.trouble.sore.4', { a1: link('#/bases/strings'), a2: link('#/bases/care') })}</li>
      </ul>
      <Callout title={k('stop.title')}>
        <p>{tr('learn-first.trouble.stop.text', { a: link('#/bases/posture') })}</p>
      </Callout>
      <p>{tr('learn-first.trouble.nails')}</p>
    </>
  );
}

function BarreLesson() {
  const { t, tr } = useI18n();
  const k = (s: string) => t(`learn-first.barre.${s}`);
  return (
    <>
      <p>{tr('learn-first.barre.intro')}</p>
      <h3>{k('when.h')}</h3>
      <p>{tr('learn-first.barre.when.text')}</p>
      <h3>{k('steps.h')}</h3>
      <Figures>
        <FirstChordFigure id="Fmaj7" caption={k('cap-1')} />
        <FirstChordFigure id="Fmini" caption={k('cap-2')} />
        <ChordFigure id="F" caption={k('cap-3')} />
      </Figures>
      <ol>
        <li>{tr('learn-first.barre.step.1')}</li>
        <li>{tr('learn-first.barre.step.2')}</li>
        <li>{tr('learn-first.barre.step.3')}</li>
      </ol>
      <Callout title={k('index.title')}>
        <ul>
          <li>{tr('learn-first.barre.index.1')}</li>
          <li>{k('index.2')}</li>
          <li>{tr('learn-first.barre.index.3')}</li>
          <li>{k('index.4')}</li>
        </ul>
      </Callout>
      <h3>{k('plan.h')}</h3>
      <SymbolTable
        head={[k('plan.head.1'), k('plan.head.2'), k('plan.head.3')]}
        rows={[1, 2, 3, 4].map((n) => [String(n), k(`plan.${n}.a`), k(`plan.${n}.b`)] as const)}
      />
      <p>{tr('learn-first.barre.outro', { a1: link('#/accords'), a2: link('#/technique') })}</p>
      <VideoLinks
        items={[
          { label: k('video.1.label'), query: k('video.1.query') },
          { label: k('video.2.label'), query: k('video.2.query') },
        ]}
      />
      <GoTo to="chords" />
    </>
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'before',
    title: 'Avant de commencer',
    goal: 'Placer ses deux mains, accorder sa guitare et savoir lire un diagramme.',
    en: { title: 'Before you start', goal: 'Position both hands, tune your guitar and know how to read a chord diagram.' },
    body: <BeforeLesson />,
  },
  {
    id: 'minors',
    title: 'Mi mineur et La mineur',
    goal: 'Poser tes deux premiers accords et vérifier que chaque corde sonne.',
    en: { title: 'E minor and A minor', goal: 'Place your first two chords and check that every string rings.' },
    body: <MinorsLesson />,
  },
  {
    id: 'three',
    title: 'Les trois accords « magiques »',
    goal: 'Connaître Mi, La et Ré majeurs et comprendre pourquoi trois accords suffisent à faire de la musique.',
    en: {
      title: 'The three “magic” chords',
      goal: 'Know E, A and D major and understand why three chords are enough to make music.',
    },
    body: <ThreeLesson />,
  },
  {
    id: 'cgd',
    title: 'Do, Sol, Ré et la famille des cinq',
    goal: 'Ajouter C, G et D pour posséder les cinq accords ouverts les plus utiles.',
    en: { title: 'C, G, D and the family of five', goal: 'Add C, G and D to own the five most useful open chords.' },
    body: <CgdLesson />,
  },
  {
    id: 'changes',
    title: 'Changer d’accord sans s’arrêter',
    goal: 'Enchaîner deux accords sans casser le rythme, grâce à l’anticipation et aux doigts-guides.',
    en: {
      title: 'Changing chords without stopping',
      goal: 'Link two chords without breaking the rhythm, using anticipation and guide fingers.',
    },
    body: <ChangesLesson />,
  },
  {
    id: 'progressions',
    title: 'Enchaînements prêts à jouer',
    goal: 'Jouer de vraies grilles d’accords avec un grattage simple.',
    en: { title: 'Ready-to-play progressions', goal: 'Play real chord progressions with a simple strumming pattern.' },
    body: <ProgressionsLesson />,
  },
  {
    id: 'trouble',
    title: 'Quand ça fait mal ou que ça sonne mal',
    goal: 'Reconnaître les problèmes courants de débutant et savoir les corriger.',
    en: { title: 'When it hurts or sounds bad', goal: 'Recognise common beginner problems and know how to fix them.' },
    body: <TroubleLesson />,
  },
  {
    id: 'barre',
    title: 'Le premier barré : Fa majeur',
    goal: 'Savoir quand s’attaquer au barré et suivre un plan de progression sur quatre semaines.',
    en: { title: 'Your first barre chord: F major', goal: 'Know when to take on the barre and follow a four-week progression plan.' },
    body: <BarreLesson />,
  },
];

export const FIRST_CHORDS_COURSE: CourseDef = {
  id: 'first',
  group: 'play',
  title: 'Tes premiers accords',
  blurb: 'Quels accords apprendre d’abord, comment les poser, les enchaîner et aborder le premier barré.',
  lessons: LESSONS,
};
