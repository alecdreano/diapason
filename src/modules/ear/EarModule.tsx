import { type ReactNode, Suspense, lazy, useState } from 'react';
import './ear.css';
import { href } from '@/app/router';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { Segmented } from '@/ui/Controls';
import { type EarCourse, EAR_COURSES, bestOf, coursesFor, courseById, courseKeys, levelOf } from './earHub';
import { IntervalDiscover } from './IntervalDiscover';

// Les jeux se chargent à la demande, comme sur l'accueil.
const RecognizeGame = lazy(() => import('@/modules/home/games/RecognizeGame').then((m) => ({ default: m.RecognizeGame })));
const PitchMatchGame = lazy(() => import('@/modules/home/games/PitchMatchGame').then((m) => ({ default: m.PitchMatchGame })));
const TempoGame = lazy(() => import('@/modules/home/games/TempoGame').then((m) => ({ default: m.TempoGame })));
const MelodyGame = lazy(() => import('./MelodyGame').then((m) => ({ default: m.MelodyGame })));

function Hub() {
  const { level: userLevel } = usePreferences();
  const { t, tp } = useI18n();
  const visible = coursesFor(userLevel);
  const hidden = EAR_COURSES.length - visible.length;
  return (
    <>
      <div className="page-title">
        <h1>{t('ear.hub.title')}</h1>
      </div>
      <ul className="ear-hub">
        {visible.map((c, i) => {
          const level = levelOf(c, userLevel);
          const best = bestOf(c);
          const keys = courseKeys(c);
          return (
            <li key={c.id} style={{ ['--i' as string]: i }}>
              <a className="ear-card" href={href(`/oreille/${c.id}`)}>
                <span className="ear-card-title">{t(keys.title)}</span>
                <span className="ear-card-blurb">{t(keys.blurb)}</span>
                <span className="ear-card-meta">
                  {level && <span>{t(`ear.hub.level.${level}`)}</span>}
                  {best > 0 && <span>{t('ear.hub.best', { n: best })}</span>}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      {hidden > 0 && (
        <p className="ear-hidden" role="note">
          {tp('ear.hub.hiddenLevel', hidden)}
        </p>
      )}
    </>
  );
}

function Page({ course, children, nav }: { course: EarCourse; children: ReactNode; nav?: ReactNode }) {
  const { t } = useI18n();
  return (
    <>
      <div className="page-title">
        <p className="eyebrow">
          <a href={href('/oreille')}>{t('ear.hub.back')}</a>
        </p>
        <h1>{t(courseKeys(course).title)}</h1>
        {nav}
      </div>
      <div className="ear-stage" key={course.id}>
        <Suspense fallback={<p className="muted">{t('ear.loading')}</p>}>{children}</Suspense>
      </div>
    </>
  );
}

function IntervalsPage({ course }: { course: EarCourse }) {
  const [tab, setTab] = useState<'discover' | 'train'>('discover');
  const { t } = useI18n();
  return (
    <Page
      course={course}
      nav={
        <Segmented
          label={t('ear.section')}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'discover', label: t('ear.tab.discover') },
            { value: 'train', label: t('ear.tab.train') },
          ]}
        />
      }
    >
      {tab === 'discover' ? <IntervalDiscover /> : <RecognizeGame focus="intervals" />}
    </Page>
  );
}

/** « L'oreille » : page de parcours (`#/oreille`) ou parcours ouvert (`#/oreille/<id>`). */
export function EarModule({ section }: { section?: string }) {
  const course = courseById(section);
  if (!course) return <Hub />;
  if (course.id === 'intervalles') return <IntervalsPage course={course} />;
  return (
    <Page course={course}>
      {course.family ? (
        <RecognizeGame focus={course.family} />
      ) : course.id === 'melodie' ? (
        <MelodyGame />
      ) : course.id === 'hauteur' ? (
        <PitchMatchGame />
      ) : (
        <TempoGame />
      )}
    </Page>
  );
}
