import { type ReactNode, Suspense, lazy, useState } from 'react';
import './ear.css';
import { href } from '@/app/router';
import { usePreferences } from '@/app/preferences';
import { Segmented } from '@/ui/Controls';
import { type EarCourse, EAR_COURSES, bestOf, courseById, levelOf } from './earHub';
import { IntervalDiscover } from './IntervalDiscover';

// Les jeux se chargent à la demande, comme sur l'accueil.
const RecognizeGame = lazy(() => import('@/modules/home/games/RecognizeGame').then((m) => ({ default: m.RecognizeGame })));
const PitchMatchGame = lazy(() => import('@/modules/home/games/PitchMatchGame').then((m) => ({ default: m.PitchMatchGame })));
const TempoGame = lazy(() => import('@/modules/home/games/TempoGame').then((m) => ({ default: m.TempoGame })));
const MelodyGame = lazy(() => import('./MelodyGame').then((m) => ({ default: m.MelodyGame })));

function Hub() {
  const { expert } = usePreferences();
  return (
    <>
      <div className="page-title">
        <h1>L’oreille</h1>
      </div>
      <ul className="ear-hub">
        {EAR_COURSES.map((c, i) => {
          const level = levelOf(c, expert);
          const best = bestOf(c);
          return (
            <li key={c.id} style={{ ['--i' as string]: i }}>
              <a className="ear-card" href={href(`/oreille/${c.id}`)}>
                <span className="ear-card-title">{c.title}</span>
                <span className="ear-card-blurb">{c.blurb}</span>
                <span className="ear-card-meta">
                  {level && <span>{level}</span>}
                  {best > 0 && <span>Meilleure série : {best}</span>}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Page({ course, children, nav }: { course: EarCourse; children: ReactNode; nav?: ReactNode }) {
  return (
    <>
      <div className="page-title">
        <p className="eyebrow">
          <a href={href('/oreille')}>← L’oreille</a>
        </p>
        <h1>{course.title}</h1>
        {nav}
      </div>
      <div className="ear-stage" key={course.id}>
        <Suspense fallback={<p className="muted">Chargement…</p>}>{children}</Suspense>
      </div>
    </>
  );
}

function IntervalsPage({ course }: { course: EarCourse }) {
  const [tab, setTab] = useState<'discover' | 'train'>('discover');
  return (
    <Page
      course={course}
      nav={
        <Segmented
          label="Section"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'discover', label: 'Explorer' },
            { value: 'train', label: 'S’entraîner' },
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
