import { useEffect, useRef } from 'react';
import type { Category, GameMode } from '../../types/game';
import { animateScoreCounter } from '../../animations/gameAnimations';

interface ScoreBoardProps {
  category: Category;
  mode: GameMode;
  score: number;
  streak: number;
  livesRemaining: number;
  maxMistakes: number;
}

const CATEGORY_STYLES: Record<Category, { bg: string; text: string }> = {
  Movies: { bg: 'var(--color-coral-tint)', text: 'var(--color-coral-dark)' },
  Technology: { bg: 'var(--color-violet-tint)', text: 'var(--color-violet-dark)' },
  Animals: { bg: 'var(--color-teal-tint)', text: 'var(--color-teal-dark)' },
  Countries: { bg: 'var(--color-amber-tint)', text: 'var(--color-amber-dark)' },
  Anime: { bg: 'var(--color-violet-tint)', text: 'var(--color-violet-dark)' },
};

/**
 * Three-panel status row: Score (+ streak) / active Category / Lives.
 * Score animates via GSAP whenever it changes; everything else is a plain,
 * presentational readout of props the parent already computes.
 */
export function ScoreBoard({ category, mode, score, streak, livesRemaining, maxMistakes }: ScoreBoardProps) {
  const categoryStyle = CATEGORY_STYLES[category];
  const scoreRef = useRef<HTMLSpanElement>(null);
  const prevScoreRef = useRef(score);

  useEffect(() => {
    const from = prevScoreRef.current;
    if (from !== score) {
      animateScoreCounter(scoreRef.current, from, score);
      prevScoreRef.current = score;
    }
  }, [score]);

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-4" aria-live="polite">
      {/* Score */}
      <div className="glass-panel rounded-panel px-3 py-3 sm:px-5 sm:py-4 flex flex-col items-center justify-center gap-0.5">
        <span className="text-label text-[var(--color-ink-soft)]">Score</span>
        <span ref={scoreRef} className="text-stat text-lg sm:text-2xl text-[var(--color-ink)]">
          {score}
        </span>
        <span className="text-[10px] sm:text-xs text-[var(--color-ink-faint)] font-medium">
          Streak {streak}
        </span>
      </div>

      {/* Category */}
      <div className="glass-panel rounded-panel px-3 py-3 sm:px-5 sm:py-4 flex flex-col items-center justify-center gap-1.5">
        <span
          className="px-3 py-1 rounded-pill text-xs sm:text-sm font-semibold tracking-wide font-display text-center"
          style={{ background: categoryStyle.bg, color: categoryStyle.text }}
        >
          {category}
        </span>
        {mode === 'daily' && (
          <span
            className="px-2 py-0.5 rounded-pill text-[10px] font-semibold tracking-wide font-display"
            style={{ background: 'var(--color-amber-tint)', color: 'var(--color-amber-dark)' }}
          >
            Daily
          </span>
        )}
      </div>

      {/* Lives */}
      <div className="glass-panel rounded-panel px-3 py-3 sm:px-5 sm:py-4 flex flex-col items-center justify-center gap-1.5">
        <span className="text-label text-[var(--color-ink-soft)]">Lives</span>
        <span className="text-stat text-lg sm:text-2xl" style={{ color: 'var(--color-coral-dark)' }}>
          {livesRemaining}/{maxMistakes}
        </span>
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: maxMistakes }).map((_, index) => (
            <span
              key={index}
              className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-colors duration-300"
              style={{
                background: index < livesRemaining ? 'var(--color-coral)' : 'rgba(108, 92, 231, 0.16)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
