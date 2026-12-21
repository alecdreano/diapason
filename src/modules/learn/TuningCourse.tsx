import { getAudioContext, onStopAll, playNote, playSequence, scheduleClick } from '@/audio/engine';
import type { ReactNode } from 'react';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import {
  ALT_TUNING_INFO,
  BEAT_BASE_HZ,
  BEAT_SEGMENTS,
  BEAT_TOTAL_SECONDS,
  FIFTH_FRET_STEPS,
  STANDARD_STRINGS,
  TUNING_ORDER,
  beatRate,
  formatHzL,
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
  const { t, l, locale } = useI18n();
  return (
    <SymbolTable
      head={[t('learn-tuning.standard.head.1'), t('learn-tuning.standard.head.2'), t('learn-tuning.standard.head.3')]}
      rows={STANDARD_STRINGS.map((s) => [
        t('learn-tuning.standard.string', { n: s.string }),
        `${fmt(s.note)}${s.octave}`,
        <>
          <b>{formatHzL(locale, s.hz)}</b> · {l(s.nickname)}
        </>,
      ])}
    />
  );
}

function ReferenceNotes() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  return (
    <div className="play-row" style={{ flexWrap: 'wrap', gap: 'var(--s-2)' }}>
      {STANDARD_STRINGS.map((s) => (
        <PlayButton
          key={s.string}
          className="btn ghost"
          start={() => playNote(s.midi)}
          ariaLabel={t('learn-tuning.standard.play-string', { n: s.string })}
        >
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
        {t('learn-tuning.standard.play-all')}
      </PlayButton>
    </div>
  );
}

function FifthFretRows() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const nameOf = (m: number) => fmt(STANDARD_STRINGS.find((s) => s.midi % 12 === m % 12)!.note);
  return (
    <SymbolTable
      head={[t('learn-tuning.ear.head.1'), t('learn-tuning.ear.head.2'), t('learn-tuning.ear.head.3')]}
      rows={FIFTH_FRET_STEPS.map((st: FretStep) => [
        String(st.step),
        t('learn-tuning.ear.row.press', { string: st.string, fret: st.fret }),
        t('learn-tuning.ear.row.compare', { string: st.target, note: nameOf(midiAt(st.target, 0)) }),
      ])}
    />
  );
}

function FifthFretExamples() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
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
          {t('learn-tuning.ear.example', { step: st.step, note: fmt(STANDARD_STRINGS.find((s) => s.string === st.target)!.note) })}
        </PlayButton>
      ))}
    </div>
  );
}

const useAltName = () => {
  const { locale } = useI18n();
  return (id: string) => (locale === 'fr' ? tuningById(id).name : ALT_TUNING_INFO.find((i) => i.id === id)!.nameEn);
};

function AltTuningsTable() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const altName = useAltName();
  return (
    <SymbolTable
      head={[t('learn-tuning.alt.head.1'), t('learn-tuning.alt.head.2'), t('learn-tuning.alt.head.3')]}
      rows={ALT_TUNING_INFO.map((info) => {
        const tuning = tuningById(info.id);
        const shift = semitoneShift(info.id);
        const diff = STRING_NUMBERS.filter((s) => shift[s] !== 0)
          .sort((a, b) => b - a)
          .map((s) => t('learn-tuning.alt.diff', { string: s, sign: shift[s] > 0 ? '+' : '−', n: Math.abs(shift[s]) }))
          .join(' · ');
        return [
          altName(info.id),
          TUNING_ORDER.map((s) => fmt(tuning.notes[s])).join(' '),
          <>
            {diff} <span className="legend-text">{t('learn-tuning.alt.semitones')}</span>
          </>,
        ];
      })}
    />
  );
}

function AltTuningDetails() {
  const { t, l } = useI18n();
  const altName = useAltName();
  return (
    <ul>
      {ALT_TUNING_INFO.map((info) => {
        const tuning = tuningById(info.id);
        return (
          <li key={info.id}>
            <b>{altName(info.id)}</b> — {l(info.summary)} {l(info.effect)}{' '}
            <PlayButton
              className="btn ghost"
              start={() =>
                playSequence(
                  TUNING_ORDER.map((s) => tuning.midi[s]),
                  700,
                )
              }
              ariaLabel={t('learn-tuning.alt.listen-aria', { name: altName(info.id) })}
            >
              {t('learn.listen')}
            </PlayButton>
          </li>
        );
      })}
    </ul>
  );
}

function BeatDemo() {
  const { t, tp, l } = useI18n();
  return (
    <div>
      <ul>
        {BEAT_SEGMENTS.map((s) => (
          <li key={s.hz}>
            {t('learn-tuning.beats.row', {
              base: BEAT_BASE_HZ,
              hz: s.hz,
              rate:
                beatRate(BEAT_BASE_HZ, s.hz) > 0
                  ? tp('learn-tuning.beats.rate', beatRate(BEAT_BASE_HZ, s.hz))
                  : t('learn-tuning.beats.none'),
              label: l(s.label),
            })}
          </li>
        ))}
      </ul>
      <div className="play-row">
        <PlayButton start={playBeatDemo}>{t('learn-tuning.beats.play', { n: BEAT_TOTAL_SECONDS })}</PlayButton>
      </div>
    </div>
  );
}

const link = (href: string) => (c: ReactNode) => <a href={href}>{c}</a>;

function WhyLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-tuning.why.1')}</p>
      <h4>{t('learn-tuning.why.machine.h')}</h4>
      <p>{tr('learn-tuning.why.machine')}</p>
      <ul>
        <li>{tr('learn-tuning.why.tight')}</li>
        <li>{tr('learn-tuning.why.loose')}</li>
      </ul>
      <Photos>
        <Photo id="headstock" caption={t('learn-tuning.why.photo-1')} />
        <Photo id="tuningPeg" caption={t('learn-tuning.why.photo-2')} />
      </Photos>
      <Figure caption={t('learn-tuning.why.fig.cap')}>
        <HeadstockFigure />
      </Figure>
      <p>{tr('learn-tuning.why.layout')}</p>
      <Callout title={t('learn-tuning.why.gentle.title')}>
        <p>{tr('learn-tuning.why.gentle')}</p>
      </Callout>
      <p>{tr('learn-tuning.why.strings', { a: link('#/bases/strings') })}</p>
    </>
  );
}

function StandardLesson() {
  const { t, tr } = useI18n();
  const { fmt } = usePreferences();
  const notes = TUNING_ORDER.map((s) => fmt(STANDARD_STRINGS.find((x) => x.string === s)!.note)).join(' · ');
  return (
    <>
      <p>{tr('learn-tuning.standard.1', { notes })}</p>
      <StandardStringsTable />
      <p>{tr('learn-tuning.standard.2')}</p>
      <Callout title={t('learn-tuning.standard.listen.title')}>
        <p>{t('learn-tuning.standard.listen')}</p>
        <ReferenceNotes />
      </Callout>
      <p>{tr('learn-tuning.standard.3', { a1: link('#/manche'), a2: link('#/bases/strings') })}</p>
    </>
  );
}

function TunerLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{t('learn-tuning.tuner.intro')}</p>
      <ul>
        <li>{tr('learn-tuning.tuner.clip')}</li>
        <li>{tr('learn-tuning.tuner.pedal')}</li>
        <li>{tr('learn-tuning.tuner.app', { a: link('#/') })}</li>
      </ul>
      <h4>{t('learn-tuning.tuner.steps.h')}</h4>
      <ol>
        {[1, 2, 3, 4, 5].map((n) => (
          <li key={n}>{tr(`learn-tuning.tuner.step.${n}`)}</li>
        ))}
      </ol>
      <Callout title={t('learn-tuning.tuner.below.title')}>
        <p>{tr('learn-tuning.tuner.below')}</p>
      </Callout>
      <p>{tr('learn-tuning.tuner.harmonics')}</p>
      <p>{tr('learn-tuning.tuner.quiet')}</p>
      <VideoLinks
        items={[1, 2].map((n) => ({ label: t(`learn-tuning.tuner.video.${n}.label`), query: t(`learn-tuning.tuner.video.${n}.query`) }))}
      />
      <GoTo to="home" />
    </>
  );
}

function EarLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{t('learn-tuning.ear.1')}</p>
      <Figure caption={t('learn-tuning.ear.fig.cap')}>
        <FifthFretFigure />
      </Figure>
      <FifthFretRows />
      <Callout title={t('learn-tuning.ear.exception.title')}>
        <p>{tr('learn-tuning.ear.exception')}</p>
      </Callout>
      <h4>{t('learn-tuning.ear.method.h')}</h4>
      <ol>
        <li>{tr('learn-tuning.ear.method.1')}</li>
        <li>{tr('learn-tuning.ear.method.2')}</li>
        <li>{t('learn-tuning.ear.method.3')}</li>
      </ol>
      <p>{t('learn-tuning.ear.examples')}</p>
      <FifthFretExamples />
      <p>{tr('learn-tuning.ear.beat')}</p>
      <Callout title={t('learn-tuning.ear.limits.title')}>
        <p>{tr('learn-tuning.ear.limits', { a: link('#/') })}</p>
      </Callout>
      <VideoLinks items={[{ label: t('learn-tuning.ear.video.label'), query: t('learn-tuning.ear.video.query') }]} />
      <GoTo to="ear-pitch" />
    </>
  );
}

function BeatsLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-tuning.beats.1')}</p>
      <Figure caption={t('learn-tuning.beats.fig.cap')}>
        <BeatsFigure />
      </Figure>
      <p>{tr('learn-tuning.beats.2')}</p>
      <Callout title={t('learn-tuning.beats.listen.title')}>
        <p>{t('learn-tuning.beats.listen')}</p>
        <BeatDemo />
      </Callout>
      <p>{tr('learn-tuning.beats.practice')}</p>
    </>
  );
}

function DriftLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{t('learn-tuning.drift.intro')}</p>
      <ul>
        <li>{tr('learn-tuning.drift.1')}</li>
        <li>{tr('learn-tuning.drift.2', { a: link('#/bases/care') })}</li>
        <li>{tr('learn-tuning.drift.3')}</li>
        <li>{tr('learn-tuning.drift.4')}</li>
      </ul>
      <h4>{t('learn-tuning.drift.new.h')}</h4>
      <p>{tr('learn-tuning.drift.new')}</p>
      <Callout title={t('learn-tuning.drift.what.title')}>
        <ul>
          {[1, 2, 3, 4].map((n) => (
            <li key={n}>{t(`learn-tuning.drift.what.${n}`)}</li>
          ))}
        </ul>
      </Callout>
      <p>{tr('learn-tuning.drift.strings', { a: link('#/bases/strings') })}</p>
      <VideoLinks
        items={[1, 2].map((n) => ({ label: t(`learn-tuning.drift.video.${n}.label`), query: t(`learn-tuning.drift.video.${n}.query`) }))}
      />
    </>
  );
}

function AlternativesLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-tuning.alt.intro')}</p>
      <AltTuningsTable />
      <AltTuningDetails />
      <Callout title={t('learn-tuning.alt.caution.title')}>
        <p>{tr('learn-tuning.alt.caution')}</p>
      </Callout>
      <p>{tr('learn-tuning.alt.fingerings')}</p>
      <VideoLinks
        items={[1, 2].map((n) => ({ label: t(`learn-tuning.alt.video.${n}.label`), query: t(`learn-tuning.alt.video.${n}.query`) }))}
      />
      <GoTo to="home" />
    </>
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'why',
    title: 'Pourquoi accorder, et à quoi servent les mécaniques',
    goal: 'Comprendre qu’on accorde à chaque séance, et savoir quelle mécanique tourne quelle corde.',
    en: {
      title: 'Why tune, and what the tuning machines do',
      goal: 'Understand that you tune at every session, and know which machine turns which string.',
    },
    body: <WhyLesson />,
  },
  {
    id: 'standard',
    title: 'L’accordage standard',
    goal: 'Connaître les six notes à vide, leurs numéros de corde et leurs fréquences.',
    en: { title: 'Standard tuning', goal: 'Know the six open notes, their string numbers and their frequencies.' },
    body: <StandardLesson />,
  },
  {
    id: 'tuner',
    title: 'Accorder avec un accordeur',
    goal: 'Accorder les six cordes rapidement et sans erreur avec un accordeur électronique ou une appli.',
    en: { title: 'Tuning with a tuner', goal: 'Tune all six strings quickly and accurately with an electronic tuner or an app.' },
    body: <TunerLesson />,
  },
  {
    id: 'ear',
    title: 'Accorder à l’oreille : la méthode de la 5ᵉ frette',
    goal: 'Accorder la guitare sans accordeur en comparant une corde appuyée à la corde voisine à vide.',
    en: {
      title: 'Tuning by ear: the 5th-fret method',
      goal: 'Tune the guitar without a tuner by comparing a fretted string with the neighbouring open string.',
    },
    body: <EarLesson />,
  },
  {
    id: 'beats',
    title: 'Comprendre les battements',
    goal: 'Entendre le battement qui ralentit puis disparaît quand deux cordes arrivent à la même hauteur.',
    en: { title: 'Understanding beats', goal: 'Hear the beat that slows down and then vanishes as two strings reach the same pitch.' },
    body: <BeatsLesson />,
  },
  {
    id: 'drift',
    title: 'Pourquoi la guitare se désaccorde, et que faire',
    goal: 'Connaître les causes d’un désaccordage et savoir stabiliser des cordes neuves.',
    en: {
      title: 'Why the guitar goes out of tune, and what to do',
      goal: 'Know the causes of going out of tune and how to stabilise new strings.',
    },
    body: <DriftLesson />,
  },
  {
    id: 'alternatives',
    title: 'Les accordages alternatifs, en bref',
    goal: 'Savoir qu’ils existent, ce que chacun change aux cordes, et quand en essayer un.',
    en: { title: 'Alternative tunings, in brief', goal: 'Know they exist, what each one changes on the strings, and when to try one.' },
    body: <AlternativesLesson />,
  },
];

export const TUNING_COURSE: CourseDef = {
  id: 'tuning',
  group: 'play',
  title: 'Accorder sa guitare',
  blurb: 'À l’oreille, avec un accordeur, et pourquoi elle se désaccorde.',
  lessons: LESSONS,
};
