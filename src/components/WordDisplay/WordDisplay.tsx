import { useEffect, useRef } from 'react';
import { flipLetterTile, animateWordTilesIn } from '../../animations/gameAnimations';

interface WordDisplayProps {
  word: string;
  guessedLetters: Set<string>;
  status: 'playing' | 'won' | 'lost';
  /** Called whenever the tile elements for the current word are (re)mounted, so a parent can drive load/restart animations. */
  onTilesReady?: (tiles: HTMLDivElement[]) => void;
}

/**
 * Renders the secret word as a row of glass letter tiles.
 * Newly-revealed letters play a 3D flip + glow via GSAP; unrevealed letters
 * show a blank tile. On loss, all letters are revealed so the player can
 * see the answer.
 */
export function WordDisplay({ word, guessedLetters, status, onTilesReady }: WordDisplayProps) {
  const letters = word.split('');
  const tileRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const prevGuessedRef = useRef<Set<string>>(new Set());
  // Seeded with the current word so the very first mount is treated as
  // "already accounted for" — the initial appearance is driven by the
  // parent's coordinated page-load timeline instead of firing twice.
  const prevWordRef = useRef<string>(word);
  const isFirstMountRef = useRef(true);

  // Report tile elements once on mount so the parent can include them in
  // its page-load timeline.
  useEffect(() => {
    onTilesReady?.(Array.from(tileRefs.current.values()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // New word from a restart (not the first mount): reset guess tracking and
  // play the sequential tile-appear animation locally.
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    if (prevWordRef.current !== word) {
      prevWordRef.current = word;
      prevGuessedRef.current = new Set();
      animateWordTilesIn(Array.from(tileRefs.current.values()));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word]);

  // Flip in any tile whose letter was newly guessed since the last render.
  useEffect(() => {
    letters.forEach((letter, index) => {
      if (letter === ' ') return;
      const newlyGuessed = guessedLetters.has(letter) && !prevGuessedRef.current.has(letter);
      if (newlyGuessed) {
        flipLetterTile(tileRefs.current.get(index) ?? null);
      }
    });
    prevGuessedRef.current = new Set(guessedLetters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guessedLetters, word]);

  return (
    <div
      className="flex flex-wrap justify-center items-center gap-2.5 sm:gap-4 py-2"
      role="group"
      aria-label="Word to guess"
    >
      {letters.map((letter, index) => {
        if (letter === ' ') {
          return <div key={index} className="w-4 sm:w-7" aria-hidden="true" />;
        }

        const revealed = guessedLetters.has(letter) || status === 'lost';
        const isMissedReveal = status === 'lost' && !guessedLetters.has(letter);

        return (
          <div
            key={index}
            ref={(el) => {
              if (el) tileRefs.current.set(index, el);
              else tileRefs.current.delete(index);
            }}
            className={`word-tile relative w-10 h-13 sm:w-16 sm:h-20 flex items-center justify-center ${
              isMissedReveal ? 'is-missed' : ''
            }`}
          >
            <span
              className={`font-mono text-xl sm:text-3xl font-semibold uppercase transition-opacity duration-200 ${
                revealed ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                color: isMissedReveal ? 'var(--color-coral-dark)' : 'var(--color-violet-dark)',
              }}
            >
              {letter}
            </span>
            {!revealed && (
              <span
                className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 w-4 sm:w-6 h-0.5 sm:h-1 rounded-full"
                style={{ background: 'rgba(108, 92, 231, 0.35)' }}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
