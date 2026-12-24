import { useCallback } from 'react';
import { href } from '@/app/router';
import { loadJson, saveJson } from '@/app/storage';
import type { Card, TheoryCourse, TheoryLesson } from '@/data/theorie/types';
import { useI18n } from '@/i18n';
import { CardBody, useText } from './cards';
import { BuildQuiz, EarQuiz, FindQuiz, Practice } from './exercises';
import { LessonDeck } from './LessonDeck';
import { type TheoryProgress, addTo, progressKey } from './logic';

export const loadProgress = (courseId: string): TheoryProgress => {
  const p = loadJson<Partial<TheoryProgress>>(progressKey(courseId), {});
  return { done: p.done ?? [], passed: p.passed ?? [] };
};

function Body({ card, onPass }: { card: Card; onPass: () => void }) {
  const tx = useText();
  switch (card.kind) {
    case 'ear':
      return <EarQuiz card={card} onPass={onPass} />;
    case 'find':
      return <FindQuiz card={card} onPass={onPass} />;
    case 'build':
      return <BuildQuiz card={card} onPass={onPass} />;
    case 'practice':
      return <Practice card={card} onPass={onPass} />;
    case 'recap':
      return <p className="th-formula">{tx(card.line)}</p>;
    default:
      return <CardBody card={card} />;
  }
}

export function LessonView({ course, lesson }: { course: TheoryCourse; lesson: TheoryLesson }) {
  const { t } = useI18n();
  const tx = useText();
  const mark = useCallback(
    (field: keyof TheoryProgress) => {
      const p = loadProgress(course.id);
      saveJson(progressKey(course.id), { ...p, [field]: addTo(p[field], lesson.id) });
    },
    [course.id, lesson.id],
  );
  const onPass = useCallback(() => mark('passed'), [mark]);
  const next = course.lessons[course.lessons.indexOf(lesson) + 1];
  return (
    <LessonDeck
      cards={lesson.cards.map((card, i) => ({
        title: tx(card.title),
        // La phrase de la carte « À retenir » vient sous la formule.
        text: card.text && card.kind !== 'recap' ? tx(card.text) : undefined,
        body:
          card.kind === 'recap' ? (
            <div className="th-recap">
              <Body card={card} onPass={onPass} />
              {card.text && <p>{tx(card.text)}</p>}
              <p>
                <b>{t('theorie.done-lesson')}</b>
              </p>
            </div>
          ) : (
            <Body key={i} card={card} onPass={onPass} />
          ),
      }))}
      onFinish={() => mark('done')}
      after={
        <a className="btn" href={href(next ? `/theorie/${course.id}/${next.id}` : `/theorie/${course.id}`)}>
          {t(next ? 'theorie.next-lesson' : 'theorie.back-course')}
        </a>
      }
    />
  );
}
