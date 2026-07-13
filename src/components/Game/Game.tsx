import { useCallback, useEffect, useRef, useState } from 'react';
import { useGame } from '../../hooks/useGame';
import { useKeyboard } from '../../hooks/useKeyboard';
import { useStatistics } from '../../hooks/useStatistics';
import { CATEGORIES, type Category, type Difficulty } from '../../types/game';
import { Hangman } from '../Hangman/Hangman';
import { WordDisplay } from '../WordDisplay/WordDisplay';
import { Keyboard, type LastGuess } from '../Keyboard/Keyboard';
import { ScoreBoard } from '../ScoreBoard/ScoreBoard';
import { Modal } from '../Modal/Modal';
import { DifficultySelector } from '../DifficultySelector/DifficultySelector';
import { StatisticsPanel } from '../Statistics/StatisticsPanel';
import { AnimatedBackground } from '../Background/AnimatedBackground';
import { animatePageLoad, shakeScreen, playWinTimeline, playLoseTimeline } from '../../animations/gameAnimations';
import { formatCountdown, msUntilNextMidnight, todayDateKey } from '../../utils/gameUtils';
import { CalendarDays, ChartColumnIncreasing, PartyPopper, Skull } from 'lucide-react';

export function Game() {
  const {
    state,
    guessLetter,
    restart,
    startDailyChallenge,
    setDifficulty,
    livesRemaining,
    isLetterGuessed,
    wasLetterCorrect,
  } = useGame({ initialDifficulty: 'normal' });

  const { stats, winPercentage, recordRound } = useStatistics();

  const [lastResult, setLastResult] = useState<'correct' | 'incorrect' | null>(null);
  const [lastGuess, setLastGuess] = useState<LastGuess | null>(null);
  const [showStats, setShowStats] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [countdown, setCountdown] = useState(() => formatCountdown(msUntilNextMidnight()));
  const guessIdRef = useRef(0);
  const roundRecordedRef = useRef(false);

  const isPlaying = state.status === 'playing';

  // To orchestrate GSAP timelines.
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wordTilesRef = useRef<HTMLDivElement[]>([]);
  const keyboardButtonsRef = useRef<HTMLButtonElement[]>([]);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLHeadingElement>(null);
  const scoreTextRef = useRef<HTMLSpanElement>(null);
  const confettiOverlayRef = useRef<HTMLDivElement>(null);
  const answerLetterRefs = useRef<Map<number, HTMLSpanElement>>(new Map());
  const prevScoreRef = useRef(0);
  const pageLoadPlayedRef = useRef(false);
  const closeStatsButtonRef = useRef<HTMLButtonElement>(null);

  const handleGuess = useCallback(
    (letter: string) => {
      const result = guessLetter(letter);
      if (result && !result.alreadyGuessed) {
        setLastResult(result.correct ? 'correct' : 'incorrect');
        guessIdRef.current += 1;
        setLastGuess({ letter, correct: result.correct, id: guessIdRef.current });
        if (!result.correct) {
          shakeScreen(containerRef.current);
        }
      }
    },
    [guessLetter]
  );

  useKeyboard(handleGuess, !isPlaying || showStats);

  const withTransition = useCallback((action: () => void) => {
    setIsTransitioning(true);
    setLastResult(null);
    setLastGuess(null);
    window.setTimeout(() => {
      action();
      setIsTransitioning(false);
    }, 320);
  }, []);

  const handleCategoryChange = (category: Category) => withTransition(() => restart(category));
  const handleRestart = () => withTransition(() => restart());
  const handleDifficultyChange = (difficulty: Difficulty) => withTransition(() => setDifficulty(difficulty));
  const handleDailyChallenge = () => withTransition(() => startDailyChallenge());

  // Initial page-load sequence. Runs once.
  useEffect(() => {
    if (pageLoadPlayedRef.current) return;
    pageLoadPlayedRef.current = true;
    animatePageLoad({
      container: containerRef.current,
      title: titleRef.current,
      wordTiles: wordTilesRef.current,
      keyboardButtons: keyboardButtonsRef.current,
    });
  }, []);

  // Keep the daily-challenge reset countdown fresh.
  useEffect(() => {
    const id = window.setInterval(() => setCountdown(formatCountdown(msUntilNextMidnight())), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Focus the close button when the statistics panel opens, for keyboard users.
  useEffect(() => {
    if (showStats) closeStatsButtonRef.current?.focus();
  }, [showStats]);

  // Let Escape close the statistics panel.
  useEffect(() => {
    if (!showStats) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setShowStats(false);
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [showStats]);

  // Keep the "score before a win" baseline in sync while not celebrating a win.
  useEffect(() => {
    if (state.status !== 'won') {
      prevScoreRef.current = state.score;
    }
  }, [state.score, state.status]);

  useEffect(() => {
    if (state.status === 'playing') {
      roundRecordedRef.current = false;
    }
  }, [state.status, state.word]);

  // Win celebration timeline + stats recording.
  useEffect(() => {
    if (state.status !== 'won') return;
    playWinTimeline({
      wordTiles: wordTilesRef.current,
      modal: modalContentRef.current,
      message: messageRef.current,
      scoreEl: scoreTextRef.current,
      confettiContainer: confettiOverlayRef.current,
      scoreFrom: prevScoreRef.current,
      scoreTo: state.score,
    });
    if (!roundRecordedRef.current) {
      roundRecordedRef.current = true;
      recordRound({ won: true, score: state.score, isDaily: state.mode === 'daily', dateKey: todayDateKey() });
    }
  }, [state.status, state.score]);

  // Lose sequence
  useEffect(() => {
    if (state.status !== 'lost') return;
    playLoseTimeline({
      modal: modalContentRef.current,
      answerLetters: Array.from(answerLetterRefs.current.values()),
    });
    if (!roundRecordedRef.current) {
      roundRecordedRef.current = true;
      recordRound({ won: false, score: state.score, isDaily: state.mode === 'daily', dateKey: todayDateKey() });
    }
  }, [state.status]);

  return (
    <div ref={containerRef} className="relative min-h-screen w-full flex flex-col items-center px-4 py-8 sm:py-12">
      <AnimatedBackground />
      <header className="w-full max-w-3xl flex flex-col items-center text-center mb-8 sm:mb-10">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5">
          <button
            type="button"
            onClick={handleDailyChallenge}
            aria-pressed={state.mode === 'daily'}
            className="btn btn-chip"
            style={
              state.mode === 'daily'
                ? { background: 'var(--color-amber)', color: 'white', borderColor: 'var(--color-amber-dark)', boxShadow: 'var(--shadow-glow-amber)' }
                : undefined
            }
          >
            <span aria-hidden="true"><CalendarDays /></span>
            <span className="hidden sm:inline">Daily Challenge</span>
            <span className="sm:hidden">Daily</span>
          </button>

          <button type="button" onClick={() => setShowStats(true)} aria-haspopup="dialog" className="btn btn-chip">
            <span aria-hidden="true"><ChartColumnIncreasing /></span> Stats
          </button>
        </div>

        <h1 ref={titleRef} className="text-hero text-[var(--color-ink)]">
          Hang<span style={{ color: 'var(--color-violet)' }}>man</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[var(--color-ink-soft)] max-w-md">
          {state.mode === 'daily'
            ? `Today's word — the same puzzle for everyone. Resets in ${countdown}.`
            : 'Guess the word one letter at a time before you run out of lives.'}
        </p>
      </header>
      <main className="w-full max-w-3xl flex flex-col gap-6 sm:gap-8">
        {/* Score | Category | Lives */}
        <ScoreBoard
          category={state.category}
          mode={state.mode}
          score={state.score}
          streak={state.streak}
          livesRemaining={livesRemaining}
          maxMistakes={state.maxMistakes}
        />

        <div className="h-5 flex justify-center -mt-2 sm:-mt-4" role="status" aria-live="polite">
          {lastResult && isPlaying && (
            <span
              className="text-xs sm:text-sm font-medium font-display transition-opacity duration-300"
              style={{ color: lastResult === 'correct' ? 'var(--color-teal-dark)' : 'var(--color-coral-dark)' }}
            >
              {lastResult === 'correct' ? 'Nice guess!' : 'Not in the word.'}
            </span>
          )}
        </div>

        {/* Difficulty + category controls */}
        <div className="flex flex-col items-center gap-4">
          <DifficultySelector difficulty={state.difficulty} onChange={handleDifficultyChange} disabled={isTransitioning} />

          <div className="flex flex-wrap gap-2 justify-center" role="group" aria-label="Word category">
            {CATEGORIES.map((category) => {
              const active = category === state.category && state.mode === 'standard';
              return (
                <button
                  key={category}
                  type="button"
                  disabled={isTransitioning}
                  onClick={() => handleCategoryChange(category)}
                  aria-pressed={active}
                  className="btn btn-chip text-xs sm:text-sm"
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hangman figure */}
        <Hangman mistakes={state.mistakes} maxMistakes={state.maxMistakes} status={state.status} />

        {/* Word display */}
        <div className="glass-panel rounded-card p-6 sm:p-10 flex flex-col items-center justify-center gap-3 relative overflow-hidden min-h-[140px] sm:min-h-[180px]">
          {isTransitioning ? (
            <div className="flex flex-col items-center gap-2 py-6" aria-live="polite">
              <span
                className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: 'var(--color-violet)', borderTopColor: 'transparent' }}
                aria-hidden="true"
              />
              <span className="text-xs sm:text-sm text-[var(--color-ink-soft)]">Shuffling word…</span>
            </div>
          ) : (
            <>
              {state.hint && (
                <p className="text-xs sm:text-sm text-[var(--color-ink-soft)] italic text-center max-w-md">
                  Hint: {state.hint}
                </p>
              )}
              <WordDisplay
                word={state.word}
                guessedLetters={state.guessedLetters}
                status={state.status}
                onTilesReady={(tiles) => {
                  wordTilesRef.current = tiles;
                }}
              />
            </>
          )}
        </div>

        {/* Keyboard */}
        <div className="glass-panel rounded-card p-4 sm:p-7">
          <Keyboard
            onGuess={handleGuess}
            isLetterGuessed={isLetterGuessed}
            wasLetterCorrect={wasLetterCorrect}
            disabled={!isPlaying || isTransitioning}
            lastGuess={lastGuess}
            onButtonsReady={(buttons) => {
              keyboardButtonsRef.current = buttons;
            }}
          />
        </div>

        {/* Restart */}
        <div className="flex justify-center pt-1">
          <button type="button" onClick={handleRestart} className="btn btn-primary">
            Restart Game
          </button>
        </div>
      </main>


      {/* Fixed, click-through overlay confetti particles render into. */}
      <div ref={confettiOverlayRef} className="fixed inset-0 z-[60] pointer-events-none overflow-hidden" aria-hidden="true" />

      <Modal open={showStats} onClose={() => setShowStats(false)}>
        <StatisticsPanel
          ref={closeStatsButtonRef}
          stats={stats}
          winPercentage={winPercentage}
          onClose={() => setShowStats(false)}
        />
      </Modal>

      <Modal ref={modalContentRef} open={state.status !== 'playing'}>
        <p className="text-5xl mb-3 flex items-center justify-center" aria-hidden="true">
          {state.status === 'won' ? <PartyPopper /> : <Skull />}
        </p>
        <h2
          ref={messageRef}
          className="text-section-title mb-2"
          style={{
            color: state.status === 'won' ? 'var(--color-teal-dark)' : 'var(--color-coral-dark)',
          }}
        >
          {state.status === 'won' ? 'You won!' : 'Out of lives'}
        </h2>

        {state.status === 'won' ? (
          <>
            <p className="text-sm sm:text-base text-[var(--color-ink-soft)] mb-1">
              You guessed the word before running out of lives.
            </p>
            <p className="font-mono text-lg sm:text-xl font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--color-ink)' }}>
              {state.word}
            </p>
            <p className="text-xs sm:text-sm text-[var(--color-ink-soft)] mb-7">
              Score: <span ref={scoreTextRef} className="text-stat text-[var(--color-ink)]">{state.score}</span>
            </p>
          </>
        ) : (
          <>
            <p className="text-sm sm:text-base text-[var(--color-ink-soft)] mb-1">The word was:</p>
            <p className="font-mono text-lg sm:text-xl font-semibold uppercase tracking-wide mb-7">
              {state.word.split('').map((char, index) => (
                <span
                  key={index}
                  ref={(el) => {
                    if (char === ' ') return;
                    if (el) answerLetterRefs.current.set(index, el);
                    else answerLetterRefs.current.delete(index);
                  }}
                  className="inline-block"
                  style={{ color: 'var(--color-ink)' }}
                >
                  {char === ' ' ? '\u00A0' : char}
                </span>
              ))}
            </p>
          </>
        )}

        <button type="button" onClick={handleRestart} className="btn btn-primary">
          Play again
        </button>
      </Modal>
    </div>
  );
}
