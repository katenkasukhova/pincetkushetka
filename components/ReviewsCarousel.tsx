'use client';

import { useEffect, useRef, useState } from 'react';

import { Sparkle } from './Sparkle';
import styles from './ReviewsCarousel.module.css';

type Review = {
  id: string;
  author: string;
  text: string;
  source: string;
};

export function ReviewsCarousel({ reviews }: { reviews: Review[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const resetTimerRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const total = reviews.length;
  const technicalReviews = [...reviews, ...reviews, ...reviews];

  const getCards = () => Array.from(trackRef.current?.querySelectorAll<HTMLElement>('[data-review-card]') ?? []);

  const scrollToTechnicalCard = (index: number, behavior: ScrollBehavior) => {
    const track = trackRef.current;
    const target = getCards()[index];
    if (!track || !target) return;

    track.scrollTo?.({ left: target.offsetLeft, behavior });
  };

  useEffect(() => {
    const track = trackRef.current;
    const target = track?.querySelectorAll<HTMLElement>('[data-review-card]')[total];
    if (track && target) track.scrollTo?.({ left: target.offsetLeft, behavior: 'auto' });

    return () => {
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, [total]);

  const getRealIndex = (technicalIndex: number) => ((technicalIndex % total) + total) % total;

  const updateActiveCard = () => {
    const track = trackRef.current;
    if (!track) return;

    const cards = getCards();
    const technicalIndex = cards.reduce((currentIndex, card, index) => (
      Math.abs(card.offsetLeft - track.scrollLeft) < Math.abs(cards[currentIndex].offsetLeft - track.scrollLeft) ? index : currentIndex
    ), 0);
    setActiveIndex(getRealIndex(technicalIndex));

    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => {
      if (technicalIndex < total) scrollToTechnicalCard(technicalIndex + total, 'auto');
      if (technicalIndex >= total * 2) scrollToTechnicalCard(technicalIndex - total, 'auto');
    }, 140);
  };

  const move = (direction: -1 | 1) => {
    const nextIndex = getRealIndex(activeIndex + direction);
    scrollToTechnicalCard(total + activeIndex + direction, 'smooth');
    setActiveIndex(nextIndex);
  };

  if (total === 0) return null;

  return (
    <div className={styles.carousel} role="region" aria-label="Отзывы клиентов">
      <div className={styles.viewport}>
        <button className={`${styles.navigation} ${styles.previous}`} type="button" aria-label="Предыдущий отзыв" onClick={() => move(-1)}>←</button>
        <div
          className={styles.track}
          ref={trackRef}
          tabIndex={0}
          onScroll={updateActiveCard}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              move(1);
            }
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              move(-1);
            }
          }}
        >
          {technicalReviews.map((review, technicalIndex) => {
            const realIndex = getRealIndex(technicalIndex);
            const isClone = technicalIndex < total || technicalIndex >= total * 2;
            return (
              <article className={styles.card} data-review-card key={`${review.id}-${technicalIndex}`} aria-hidden={isClone || undefined} aria-roledescription="слайд" aria-label={`Отзыв ${realIndex + 1} из ${total}`}>
                <blockquote>«{review.text}»</blockquote>
                <cite><span className={styles.sparkle} aria-hidden="true"><Sparkle /></span>{review.author}, {review.source}</cite>
              </article>
            );
          })}
        </div>
        <button className={`${styles.navigation} ${styles.next}`} type="button" aria-label="Следующий отзыв" onClick={() => move(1)}>→</button>
      </div>
      <div className={styles.controls}>
        <output className={styles.indicator} aria-live="polite">{String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</output>
      </div>
    </div>
  );
}
