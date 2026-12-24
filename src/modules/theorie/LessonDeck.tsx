import { type ReactNode, useEffect, useRef, useState } from 'react';
import { stopAll } from '@/audio/engine';
import { useI18n } from '@/i18n';

export interface Card {
  id: string;
  title: string;
  /** Une phrase courte, pas plus. */
  text?: string;
  body: ReactNode;
}

/** Leçon en cartes : une idée par écran, une barre de progression, Précédent / Suivant au pouce. */
export function LessonDeck({ cards, onFinish }: { cards: readonly Card[]; onFinish: () => void }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const card = cards[index]!;
  const last = index === cards.length - 1;
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  // Changer de carte coupe le son et ramène le titre au focus (lecteurs d'écran, clavier).
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index]);
  useEffect(() => stopAll, []);
  const go = (i: number) => {
    stopAll();
    moved.current = true;
    setIndex(i);
    if (i === cards.length - 1) onFinish();
  };
  return (
    <div className="th-deck">
      <div className="th-progress" role="img" aria-label={t('theorie.step', { n: index + 1, total: cards.length })}>
        {cards.map((c, i) => (
          <span key={c.id} data-on={i <= index} />
        ))}
      </div>
      <article className="th-card" key={card.id}>
        <h2 ref={heading} tabIndex={-1}>
          {card.title}
        </h2>
        {card.text && <p className="th-text">{card.text}</p>}
        {card.body}
      </article>
      <div className="th-foot">
        <button type="button" className="btn ghost" disabled={index === 0} onClick={() => go(index - 1)}>
          {t('theorie.prev')}
        </button>
        {last ? (
          <button type="button" className="btn" onClick={() => go(0)}>
            {t('theorie.again')}
          </button>
        ) : (
          <button type="button" className="btn" onClick={() => go(index + 1)}>
            {t('theorie.next')}
          </button>
        )}
      </div>
    </div>
  );
}
