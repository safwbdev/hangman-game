import { useEffect, useRef } from 'react';
import { KEYBOARD_ROWS } from '../../utils/gameUtils';
import { animateCorrectKey, animateWrongKey, animateKeyDisable } from '../../animations/gameAnimations';

export interface LastGuess {
  letter: string;
  correct: boolean;
  /** Unique id so the same letter/result pair can still retrigger an effect if ever needed. */
  id: number;
}

interface KeyboardProps {
  onGuess: (letter: string) => void;
  isLetterGuessed: (letter: string) => boolean;
  wasLetterCorrect: (letter: string) => boolean;
  disabled: boolean;
  lastGuess?: LastGuess | null;
  /** Called once with the button elements so a parent can drive the page-load stagger. */
  onButtonsReady?: (buttons: HTMLButtonElement[]) => void;
}

/**
 * On-screen QWERTY keyboard. Reflects guess state visually (correct,
 * incorrect, or untouched), disables all keys once the round ends, and
 * plays a bounce/shake micro-interaction on the specific key that was
 * just pressed via `lastGuess`.
 */
export function Keyboard({
  onGuess,
  isLetterGuessed,
  wasLetterCorrect,
  disabled,
  lastGuess,
  onButtonsReady,
}: KeyboardProps) {
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const readyReportedRef = useRef(false);

  useEffect(() => {
    if (!readyReportedRef.current) {
      readyReportedRef.current = true;
      onButtonsReady?.(Array.from(buttonRefs.current.values()));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!lastGuess) return;
    const button = buttonRefs.current.get(lastGuess.letter) ?? null;
    if (lastGuess.correct) {
      animateCorrectKey(button);
    } else {
      animateWrongKey(button);
    }
    animateKeyDisable(button);
  }, [lastGuess]);

  return (
    <div className="flex flex-col items-center gap-2 sm:gap-2.5 w-full" role="group" aria-label="On-screen keyboard">
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-1.5 sm:gap-2.5 w-full justify-center">
          {row.map((letter) => {
            const guessed = isLetterGuessed(letter);
            const correct = guessed && wasLetterCorrect(letter);
            const incorrect = guessed && !correct;
            const idleDisabled = disabled && !guessed;

            return (
              <button
                key={letter}
                ref={(el) => {
                  if (el) buttonRefs.current.set(letter, el);
                  else buttonRefs.current.delete(letter);
                }}
                type="button"
                disabled={disabled || guessed}
                onClick={() => onGuess(letter)}
                aria-label={`Guess letter ${letter}`}
                aria-pressed={guessed}
                className={[
                  'key-btn flex-1 max-w-11 sm:max-w-14 h-12 sm:h-14 text-sm sm:text-lg',
                  correct ? 'is-correct' : '',
                  incorrect ? 'is-incorrect' : '',
                  idleDisabled ? 'is-idle-disabled' : '',
                ].join(' ')}
              >
                {letter}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
