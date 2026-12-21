import { type ReactNode, useEffect, useRef, useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';

export interface Lesson {
  id: string;
  title: string;
  /** Une phrase : ce qu'on saura faire à la fin. */
  goal: string;
  body: ReactNode;
}

export type CourseGroup = 'read' | 'play' | 'gear';

/** Un cours : identifiant stable (sert d'adresse et de clé de sauvegarde), groupe d'affichage, leçons. */
export interface CourseDef {
  id: string;
  group: CourseGroup;
  title: string;
  /** Une ou deux phrases pour la page d'accueil des cours. */
  blurb: string;
  lessons: readonly Lesson[];
}

export const progressKey = (courseId: string): string => `learn.${courseId}`;

export interface Progress {
  current: number;
  done: string[];
}

/** Cours à leçons : liste à gauche, leçon à droite, Précédent / Suivant. La progression est sauvegardée. */
export function Course({ def, lessonId }: { def: CourseDef; lessonId?: string }) {
  const storageKey = progressKey(def.id);
  const lessons = def.lessons;
  const [progress, setProgress] = useState<Progress>(() => {
    const p = loadJson<Progress>(storageKey, { current: 0, done: [] });
    const wanted = lessonId ? lessons.findIndex((l) => l.id === lessonId) : -1;
    if (wanted >= 0) p.current = wanted;
    return { current: Math.min(Math.max(0, p.current), lessons.length - 1), done: p.done.filter((d) => lessons.some((l) => l.id === d)) };
  });
  useEffect(() => saveJson(storageKey, progress), [storageKey, progress]);
  const index = progress.current;
  const lesson = lessons[index]!;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    document.getElementById('lesson-top')?.scrollIntoView?.({ block: 'start' });
  }, [index]);
  const go = (i: number) => {
    setProgress((p) => ({ current: i, done: p.done }));
  };
  const next = () => {
    setProgress((p) => ({
      current: Math.min(lessons.length - 1, p.current + 1),
      done: p.done.includes(lesson.id) ? p.done : [...p.done, lesson.id],
    }));
  };
  const last = progress.current === lessons.length - 1;
  return (
    <div className="tool">
      <div className="tool-body course">
        <nav aria-label="Leçons">
          <ol className="course-nav">
            {lessons.map((l, i) => (
              <li key={l.id}>
                <button type="button" aria-current={i === progress.current} onClick={() => go(i)}>
                  <span className="num">{i + 1}</span>
                  <span>{l.title}</span>
                  {progress.done.includes(l.id) && (
                    <span className="done" aria-label="terminée">
                      ✓
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <article className="lesson" id="lesson-top" key={lesson.id}>
          <h2>{lesson.title}</h2>
          <p className="legend-text">{lesson.goal}</p>
          {lesson.body}
          <div className="lesson-foot">
            <button type="button" className="btn ghost" disabled={progress.current === 0} onClick={() => go(progress.current - 1)}>
              ← Précédent
            </button>
            {last ? (
              <button
                type="button"
                className="btn"
                onClick={() => setProgress((p) => ({ current: 0, done: p.done.includes(lesson.id) ? p.done : [...p.done, lesson.id] }))}
              >
                Terminer ✓
              </button>
            ) : (
              <button type="button" className="btn" onClick={next}>
                Suivant →
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
