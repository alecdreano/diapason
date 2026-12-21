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
import { useI18n, type I18n } from '@/i18n';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, RhythmPlayer, SymbolTable, VideoLinks, GoTo } from './blocks';
import { TempoLadderFigure, WeekFigure } from './figures/practice';

const LADDER = tempoLadder(60, 80);

/** Les textes viennent du dictionnaire `learn-practice` ; titres et objectifs (FR / EN) sont écrits dans les leçons. */
const P = (k: string) => `learn-practice.${k}`;
const video = (t: I18n['t'], k: string) => ({ label: t(P(`${k}.label`)), query: t(P(`${k}.query`)) });

function Often() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr(P('often.p1'), { total: weeklyMinutes(20, 6) })}</p>
      <p>{tr(P('often.p2'))}</p>
      <Callout title={t(P('often.habit.title'))}>
        <ul>
          <li>{tr(P('often.habit.1'))}</li>
          <li>{tr(P('often.habit.2'))}</li>
          <li>{tr(P('often.habit.3'))}</li>
          <li>{tr(P('often.habit.4'))}</li>
        </ul>
      </Callout>
      <VideoLinks items={[video(t, 'often.v1'), video(t, 'often.v2')]} />
    </>
  );
}

function Session() {
  const { t, tr, l } = useI18n();
  return (
    <>
      <p>{tr(P('session.intro'))}</p>
      <ol>
        <li>{tr(P('session.s1'))}</li>
        <li>{tr(P('session.s2'))}</li>
        <li>{tr(P('session.s3'))}</li>
        <li>{tr(P('session.s4'))}</li>
      </ol>
      {SESSION_PLANS.map((p) => (
        <div key={p.total}>
          <h4>{t(P('session.planTitle'), { total: p.total })}</h4>
          <SymbolTable
            head={[t(P('session.head.duration')), t(P('session.head.block')), t(P('session.head.example'))]}
            rows={p.blocks.map((b) => [t(P('session.min'), { n: b.minutes }), l(b.label), l(b.what)] as const)}
          />
        </div>
      ))}
      <Callout title={t(P('session.tip.title'))}>
        <p>{tr(P('session.tip.body'))}</p>
      </Callout>
      <GoTo to="technique" />
    </>
  );
}

function MetronomeLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr(P('metronome.p1'))}</p>
      <p>{tr(P('metronome.p2'), { start: startTempo(100) })}</p>
      <Callout title={t(P('metronome.rule.title'))}>
        <ol>
          <li>{tr(P('metronome.rule.1'))}</li>
          <li>{tr(P('metronome.rule.2'))}</li>
          <li>{tr(P('metronome.rule.3'))}</li>
        </ol>
      </Callout>
      <Figure
        caption={t(P('metronome.ladder.caption'), {
          from: LADDER[0]!,
          to: LADDER[LADDER.length - 1]!,
          steps: LADDER.length,
          runs: cleanRunsNeeded(60, 80),
        })}
      >
        <TempoLadderFigure />
      </Figure>
      <p>{t(P('metronome.listen'))}</p>
      <RhythmPlayer pattern={R.accentOne} bpm={60} ariaLabel={t(P('metronome.click60.aria'))} caption={t(P('metronome.click60.caption'))} />
      <RhythmPlayer pattern={R.accentOne} bpm={80} ariaLabel={t(P('metronome.click80.aria'))} caption={t(P('metronome.click80.caption'))} />
      <p>
        {tr(P('metronome.where'), {
          home: (c) => <a href="#/">{c}</a>,
          rhythm: (c) => <a href="#/bases/rhythm">{c}</a>,
        })}
      </p>
      <VideoLinks items={[video(t, 'metronome.v1')]} />
      <GoTo to={['home', 'ear-tempo']} />
    </>
  );
}

function Slow() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr(P('slow.p1'))}</p>
      <ol>
        <li>{tr(P('slow.s1'))}</li>
        <li>{tr(P('slow.s2'))}</li>
        <li>{tr(P('slow.s3'))}</li>
        <li>{tr(P('slow.s4'))}</li>
        <li>{tr(P('slow.s5'))}</li>
      </ol>
      <Callout title={t(P('slow.change.title'))}>
        <p>{tr(P('slow.change.body'))}</p>
      </Callout>
      <p>{t(P('slow.p2'))}</p>
    </>
  );
}

function Memory() {
  const { t, tr, l } = useI18n();
  return (
    <>
      <p>{tr(P('memory.p1'))}</p>
      <Figure caption={t(P('memory.caption'))}>
        <WeekFigure />
      </Figure>
      <ul>
        {WEEK_PLAN.filter((d) => d.items.length > 0).map((d) => (
          <li key={l(d.day)}>
            <b>{l(d.day)}</b>
            {t(P('memory.colon'))}
            {d.items
              .map((i) => l(WEEK_ITEM_LABEL[i]!))
              .join(', ')
              .toLowerCase()}
            .
          </li>
        ))}
        <li>{tr(P('memory.sunday'))}</li>
      </ul>
      <Callout title={t(P('memory.sleep.title'))}>
        <p>{t(P('memory.sleep.body'))}</p>
      </Callout>
      <p>{tr(P('memory.p2'))}</p>
    </>
  );
}

function Track() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr(P('track.p1'), { recording: (c) => <a href="#/bases/recording">{c}</a> })}</p>
      <p>{tr(P('track.p2'))}</p>
      <Callout title={t(P('track.goals.title'))}>
        <p>{t(P('track.goals.intro'))}</p>
        <ul>
          <li>{tr(P('track.goals.1'), { secs: secondsPerChange(40) })}</li>
          <li>{t(P('track.goals.2'))}</li>
          <li>{t(P('track.goals.3'))}</li>
        </ul>
      </Callout>
      <p>{tr(P('track.p3'), { technique: (c) => <a href="#/technique">{c}</a> })}</p>
      <VideoLinks items={[video(t, 'track.v1'), video(t, 'track.v2')]} />
    </>
  );
}

function Motivation() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr(P('motivation.p1'))}</p>
      <Callout title={t(P('motivation.stuck.title'))}>
        <ul>
          <li>{tr(P('motivation.stuck.1'))}</li>
          <li>{tr(P('motivation.stuck.2'))}</li>
          <li>{tr(P('motivation.stuck.3'))}</li>
          <li>{tr(P('motivation.stuck.4'))}</li>
        </ul>
      </Callout>
      <p>{tr(P('motivation.p2'))}</p>
      <p>{tr(P('motivation.p3'))}</p>
      <Callout title={t(P('motivation.hands.title'))}>
        <ul>
          <li>{tr(P('motivation.hands.1'))}</li>
          <li>{tr(P('motivation.hands.2'))}</li>
          <li>{tr(P('motivation.hands.3'), { posture: (c) => <a href="#/bases/posture">{c}</a> })}</li>
        </ul>
        <p>{t(P('motivation.hands.4'))}</p>
      </Callout>
      <VideoLinks items={[video(t, 'motivation.v1'), video(t, 'motivation.v2')]} />
      <GoTo to="songs" />
    </>
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'often',
    title: 'Peu, mais souvent',
    goal: 'Comprendre pourquoi de courtes séances régulières battent une longue séance rare, et installer l’habitude.',
    en: { title: 'Little and often', goal: 'Understand why short, regular sessions beat one long, rare session, and build the habit.' },
    body: <Often />,
  },
  {
    id: 'session',
    title: 'Structurer une séance',
    goal: 'Suivre un plan en quatre temps adapté à 15, 30 ou 60 minutes.',
    en: { title: 'Structuring a session', goal: 'Follow a four-part plan adapted to 15, 30 or 60 minutes.' },
    body: <Session />,
  },
  {
    id: 'metronome',
    title: 'Le métronome : commencer lentement',
    goal: 'Utiliser le métronome avec la règle « 3 fois sans erreur, puis +5 BPM ».',
    en: { title: 'The metronome: start slowly', goal: 'Use the metronome with the “3 clean runs, then +5 BPM” rule.' },
    body: <MetronomeLesson />,
  },
  {
    id: 'slow',
    title: 'Lentement, en petits morceaux',
    goal: 'Découper un morceau et boucler les passages difficiles.',
    en: { title: 'Slowly, in small pieces', goal: 'Break a song into sections and loop the hard parts.' },
    body: <Slow />,
  },
  {
    id: 'memory',
    title: 'Mémoire et répétition espacée',
    goal: 'Étaler le travail sur la semaine pour mieux retenir.',
    en: { title: 'Memory and spaced repetition', goal: 'Spread your work over the week to remember better.' },
    body: <Memory />,
  },
  {
    id: 'track',
    title: 'S’enregistrer et mesurer ses progrès',
    goal: 'T’écouter, tenir un carnet et te fixer des objectifs précis.',
    en: { title: 'Recording yourself and measuring progress', goal: 'Listen back, keep a notebook and set precise goals.' },
    body: <Track />,
  },
  {
    id: 'motivation',
    title: 'Rester motivé, éviter les blocages',
    goal: 'Traverser les plateaux, jouer pour le plaisir, demander de l’aide et ménager ses mains.',
    en: {
      title: 'Staying motivated, avoiding blocks',
      goal: 'Get through plateaus, play for fun, ask for help and look after your hands.',
    },
    body: <Motivation />,
  },
];

export const PRACTICE_COURSE: CourseDef = {
  id: 'practice',
  group: 'play',
  title: 'S’entraîner efficacement',
  blurb: 'Une routine simple, le métronome, et comment progresser vraiment.',
  lessons: LESSONS,
};
