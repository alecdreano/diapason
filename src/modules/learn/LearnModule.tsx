import { href } from '@/app/router';
import { useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import { COURSES, GROUPS, STARTER_PATH, courseById } from './catalog';
import { Course, type CourseDef, type Progress, progressKey } from './Course';

function doneCount(c: CourseDef): number {
  const p = loadJson<Progress>(progressKey(c.id), { current: 0, done: [] });
  return c.lessons.filter((l) => p.done.includes(l.id)).length;
}

function CourseCard({ c }: { c: CourseDef }) {
  const done = doneCount(c);
  const total = c.lessons.length;
  return (
    <li>
      <a className="ccard-link" href={href(`/bases/${c.id}`)}>
        <span className="ccard-title">{c.title}</span>
        <span className="ccard-blurb">{c.blurb}</span>
        <span className="ccard-meta">
          {total} leçon{total > 1 ? 's' : ''}
          {done > 0 && <> · {done === total ? 'terminé ✓' : `${done}/${total} faites`}</>}
        </span>
      </a>
    </li>
  );
}

/** Page d'accueil des cours (par thème) ou cours ouvert d'après l'adresse `#/bases/<cours>`. */
export function LearnModule({ courseId, lessonId }: { courseId?: string; lessonId?: string }) {
  const course = courseId ? courseById(courseId) : undefined;
  const [pathOpen, setPathOpen] = useState(() => loadJson<boolean>('learn.pathOpen', false));
  const setPath = (v: boolean) => {
    setPathOpen(v);
    saveJson('learn.pathOpen', v);
  };
  if (course) {
    return (
      <>
        <div className="page-title">
          <p className="eyebrow">
            <a href={href('/bases')}>← Les bases</a>
          </p>
          <h1>{course.title}</h1>
          <nav aria-label="Autres cours" className="course-switch">
            {COURSES.filter((c) => c.group === course.group).map((c) => (
              <a key={c.id} href={href(`/bases/${c.id}`)} aria-current={c.id === course.id ? 'page' : undefined}>
                {c.title}
              </a>
            ))}
          </nav>
        </div>
        <Course def={course} key={course.id} lessonId={lessonId} />
      </>
    );
  }
  return (
    <>
      <div className="page-title">
        <h1>Les bases</h1>
      </div>
      <details className="start-path" open={pathOpen} onToggle={(e) => setPath(e.currentTarget.open)}>
        <summary>
          <span className="sub-title">Par où commencer ?</span>
        </summary>
        <ol className="path">
          {STARTER_PATH.map((id, n) => {
            const c = courseById(id);
            if (!c) return null;
            const done = doneCount(c);
            return (
              <li key={id} className="path-step" data-done={done === c.lessons.length}>
                <a className="path-link" href={href(`/bases/${id}`)}>
                  <span className="path-num" aria-hidden="true">
                    {done === c.lessons.length ? '✓' : n + 1}
                  </span>
                  <span className="path-body">
                    <span className="path-title">{c.title}</span>
                    <span className="path-meta">
                      {c.lessons.length} leçon{c.lessons.length > 1 ? 's' : ''}
                      {done > 0 && done < c.lessons.length ? ` · ${done}/${c.lessons.length} faites` : ''}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </details>
      {GROUPS.map((g) => (
        <section key={g.id} className="course-group" aria-labelledby={`g-${g.id}`}>
          <h2 id={`g-${g.id}`} className="sub-title">
            {g.title}
          </h2>
          <ul className="ccard-grid">
            {COURSES.filter((c) => c.group === g.id).map((c) => (
              <CourseCard key={c.id} c={c} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
