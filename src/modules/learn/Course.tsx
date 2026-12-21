import { type ReactNode, useEffect, useRef, useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import { useI18n } from '@/i18n';
import type { Locale } from '@/i18n';

export interface Lesson {
  id: string;
  /** Titre en français (source de vérité du rendu FR). */
  title: string;
  /** Une phrase : ce qu'on saura faire à la fin (français). */
  goal: string;
  /** Version anglaise du titre et de l'objectif. Obligatoire pour tout cours livré (vérifié par test). */
  en?: {
    title: string;
    goal: string;
    /** Corps anglais, écrit en JSX (alternative aux dictionnaires). Sinon `body` est utilisé. */ body?: ReactNode;
  };
  /** Contenu. Pour du texte localisé, utiliser un élément de composant (`<Lesson1 />`) qui appelle `useI18n()`. */
  body: ReactNode;
}

export type CourseGroup = 'read' | 'play' | 'gear' | 'culture';

/** Un cours : identifiant stable (sert d'adresse et de clé de sauvegarde), groupe d'affichage, leçons. */
export interface CourseDef {
  id: string;
  group: CourseGroup;
  /** Titre en français. */
  title: string;
  /** Une ou deux phrases pour la page d'accueil des cours (français). */
  blurb: string;
  /** Version anglaise du titre et du résumé. */
  en?: { title: string; blurb: string };
  lessons: readonly Lesson[];
}

/** Titre / résumé d'un cours dans la langue donnée (repli sur le français si `en` manque). */
export const courseTitle = (c: CourseDef, locale: Locale): string => (locale === 'en' ? (c.en?.title ?? c.title) : c.title);
export const courseBlurb = (c: CourseDef, locale: Locale): string => (locale === 'en' ? (c.en?.blurb ?? c.blurb) : c.blurb);
/** Titre / objectif d'une leçon dans la langue donnée. */
export const lessonTitle = (l: Lesson, locale: Locale): string => (locale === 'en' ? (l.en?.title ?? l.title) : l.title);
export const lessonGoal = (l: Lesson, locale: Locale): string => (locale === 'en' ? (l.en?.goal ?? l.goal) : l.goal);

export const progressKey = (courseId: string): string => `learn.${courseId}`;

export interface Progress {
  current: number;
  done: string[];
}

/** Cours à leçons : liste à gauche, leçon à droite, Précédent / Suivant. La progression est sauvegardée. */
export function Course({ def, lessonId }: { def: CourseDef; lessonId?: string }) {
  const { t, locale } = useI18n();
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
  // Sur petit écran la liste des leçons défile à l'horizontale : la leçon courante reste visible.
  const navRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = navRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (el?.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'center' });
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
        <nav aria-label={t('learn.lessons')}>
          <ol className="course-nav" ref={navRef}>
            {lessons.map((l, i) => (
              <li key={l.id}>
                <button type="button" aria-current={i === progress.current} onClick={() => go(i)}>
                  <span className="num">{i + 1}</span>
                  <span>{lessonTitle(l, locale)}</span>
                  {progress.done.includes(l.id) && (
                    <span className="done" aria-label={t('learn.done')}>
                      ✓
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <article className="lesson" id="lesson-top" key={lesson.id}>
          <h2>{lessonTitle(lesson, locale)}</h2>
          <p className="legend-text">{lessonGoal(lesson, locale)}</p>
          {locale === 'en' ? (lesson.en?.body ?? lesson.body) : lesson.body}
          <div className="lesson-foot">
            <button type="button" className="btn ghost" disabled={progress.current === 0} onClick={() => go(progress.current - 1)}>
              {t('learn.prev')}
            </button>
            {last ? (
              <button
                type="button"
                className="btn"
                onClick={() => setProgress((p) => ({ current: 0, done: p.done.includes(lesson.id) ? p.done : [...p.done, lesson.id] }))}
              >
                {t('learn.finish')}
              </button>
            ) : (
              <button type="button" className="btn" onClick={next}>
                {t('learn.next')}
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
