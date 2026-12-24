import { href } from '@/app/router';
import { THEORY_COURSES, theoryCourse } from '@/data/theorie';
import { hasExercise } from '@/data/theorie/types';
import { useI18n } from '@/i18n';
import '../learn/learn.css';
import { useText } from './cards';
import { LessonView, loadProgress } from './LessonView';
import './theorie.css';

/** Module Théorie : quatre parcours (`#/theorie`), leurs leçons (`#/theorie/<cours>`), une leçon (`…/<leçon>`). */
export function TheorieModule({ courseId, lessonId }: { courseId?: string; lessonId?: string }) {
  const { t, tp } = useI18n();
  const tx = useText();
  const course = courseId ? theoryCourse(courseId) : undefined;
  const lesson = course?.lessons.find((l) => l.id === lessonId);

  if (course && lesson) {
    return (
      <>
        <div className="page-title th-title">
          <p className="eyebrow">
            <a href={href(`/theorie/${course.id}`)}>← {tx(course.title)}</a>
          </p>
          <h1>{tx(lesson.title)}</h1>
        </div>
        <LessonView course={course} lesson={lesson} key={`${course.id}/${lesson.id}`} />
      </>
    );
  }

  if (course) {
    const p = loadProgress(course.id);
    const nextAt = course.lessons.findIndex((l) => !p.done.includes(l.id));
    return (
      <>
        <div className="page-title th-title">
          <p className="eyebrow">
            <a href={href('/theorie')}>← {t('theorie.title')}</a>
          </p>
          <h1>{tx(course.title)}</h1>
          <p className="lede">{tx(course.blurb)}</p>
        </div>
        <ol className="th-list">
          {course.lessons.map((l, i) => (
            <li key={l.id}>
              <a href={href(`/theorie/${course.id}/${l.id}`)} data-next={i === nextAt}>
                <span className="th-num" data-done={p.done.includes(l.id)}>
                  {p.done.includes(l.id) ? '✓' : i + 1}
                </span>
                <span className="th-name">{tx(l.title)}</span>
                <span className="th-meta">
                  {hasExercise(l) && (
                    <span className="th-ex" data-passed={p.passed.includes(l.id)}>
                      {t(p.passed.includes(l.id) ? 'theorie.passed' : 'theorie.exercise')}
                    </span>
                  )}
                  <span role="img" aria-label={t(`theorie.level.${l.level}`)}>
                    {'●'.repeat(l.level)}
                    <i>{'●'.repeat(3 - l.level)}</i>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </>
    );
  }

  return (
    <>
      <div className="page-title">
        <h1>{t('theorie.title')}</h1>
        <p className="lede">{t('theorie.lede')}</p>
      </div>
      <ul className="ccard-grid th-courses">
        {THEORY_COURSES.map((c, i) => {
          const done = c.lessons.filter((l) => loadProgress(c.id).done.includes(l.id)).length;
          return (
            <li key={c.id}>
              <a className="ccard-link" href={href(`/theorie/${c.id}`)}>
                <span className="eyebrow">{i + 1}</span>
                <span className="ccard-title">{tx(c.title)}</span>
                <span className="ccard-blurb">{tx(c.blurb)}</span>
                <span className="ccard-meta">
                  {tp('theorie.lessons-count', c.lessons.length)}
                  {done > 0 && ` · ${t('theorie.progress', { done, total: c.lessons.length })}`}
                </span>
                <span className="th-bar" aria-hidden="true">
                  <span style={{ width: `${(100 * done) / c.lessons.length}%` }} />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
