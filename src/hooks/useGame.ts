import { useCallback, useMemo, useState } from 'react';
import type { Category, Difficulty, GameMode, GameState, LetterGuessResult } from '../types/game';
import { CATEGORIES, DIFFICULTY_CONFIG } from '../types/game';
import {
  calculateScoreGain,
  isWordFullyRevealed,
  pickDailyWord,
  pickRandomCategory,
  pickRandomWord,
  todayDateKey,
} from '../utils/gameUtils';

interface UseGameOptions {
  /** Lock the game to a single category instead of picking randomly. */
  fixedCategory?: Category;
  initialDifficulty?: Difficulty;
}

interface UseGameApi {
  state: GameState;
  guessLetter: (letter: string) => LetterGuessResult | null;
  restart: (category?: Category) => void;
  startDailyChallenge: () => void;
  setDifficulty: (difficulty: Difficulty) => void;
  livesRemaining: number;
  isLetterGuessed: (letter: string) => boolean;
  wasLetterCorrect: (letter: string) => boolean;
}

function createInitialState(fixedCategory: Category | undefined, difficulty: Difficulty): GameState {
  const category = fixedCategory ?? pickRandomCategory(CATEGORIES);
  const entry = pickRandomWord(category);
  return {
    category,
    word: entry.word,
    hint: entry.hint,
    guessedLetters: new Set<string>(),
    mistakes: 0,
    maxMistakes: DIFFICULTY_CONFIG[difficulty].lives,
    status: 'playing',
    score: 0,
    streak: 0,
    difficulty,
    mode: 'standard',
    roundStartedAt: Date.now(),
    elapsedMs: null,
  };
}

/* 
  Center of all game logic: 
  word selection, guess, validation, mistake tracking, win/loss detection, scoring, difficulty, daily-challenge mode, and restarts. 
*/
export function useGame(options: UseGameOptions = {}): UseGameApi {
  const { fixedCategory, initialDifficulty = 'normal' } = options;

  const [state, setState] = useState<GameState>(() =>
    createInitialState(fixedCategory, initialDifficulty)
  );

  const guessLetter = useCallback(
    (rawLetter: string): LetterGuessResult | null => {
      const letter = rawLetter.toLowerCase();
      if (!/^[a-z]$/.test(letter)) return null;

      let result: LetterGuessResult | null = null;

      setState((prev) => {
        if (prev.status !== 'playing') return prev;
        if (prev.guessedLetters.has(letter)) {
          result = { correct: false, alreadyGuessed: true };
          return prev;
        }

        const nextGuessed = new Set(prev.guessedLetters);
        nextGuessed.add(letter);

        const correct = prev.word.includes(letter);
        result = { correct, alreadyGuessed: false };

        const nextMistakes = correct ? prev.mistakes : prev.mistakes + 1;
        const lost = nextMistakes >= prev.maxMistakes;
        const won = !lost && isWordFullyRevealed(prev.word, nextGuessed);

        let nextScore = prev.score;
        let nextStreak = prev.streak;
        let elapsedMs = prev.elapsedMs;

        if (won) {
          elapsedMs = Date.now() - prev.roundStartedAt;
          nextScore += calculateScoreGain({
            word: prev.word,
            mistakes: nextMistakes,
            maxMistakes: prev.maxMistakes,
            difficulty: prev.difficulty,
            elapsedMs,
          });
          nextStreak += 1;
        } else if (lost) {
          elapsedMs = Date.now() - prev.roundStartedAt;
          nextStreak = 0;
        }

        return {
          ...prev,
          guessedLetters: nextGuessed,
          mistakes: nextMistakes,
          status: lost ? 'lost' : won ? 'won' : 'playing',
          score: nextScore,
          streak: nextStreak,
          elapsedMs,
        };
      });

      return result;
    },
    []
  );

  const restart = useCallback(
    (category?: Category) => {
      setState((prev) => {
        const nextCategory = category ?? fixedCategory ?? pickRandomCategory(CATEGORIES);
        const entry = pickRandomWord(nextCategory);
        return {
          ...prev,
          category: nextCategory,
          word: entry.word,
          hint: entry.hint,
          guessedLetters: new Set<string>(),
          mistakes: 0,
          maxMistakes: DIFFICULTY_CONFIG[prev.difficulty].lives,
          status: 'playing',
          mode: 'standard' as GameMode,
          roundStartedAt: Date.now(),
          elapsedMs: null,
        };
      });
    },
    [fixedCategory]
  );

  const startDailyChallenge = useCallback(() => {
    setState((prev) => {
      const dateKey = todayDateKey();
      const { category, entry } = pickDailyWord(dateKey);
      return {
        ...prev,
        category,
        word: entry.word,
        hint: entry.hint,
        guessedLetters: new Set<string>(),
        mistakes: 0,
        maxMistakes: DIFFICULTY_CONFIG[prev.difficulty].lives,
        status: 'playing',
        mode: 'daily' as GameMode,
        roundStartedAt: Date.now(),
        elapsedMs: null,
      };
    });
  }, []);

  const setDifficulty = useCallback((difficulty: Difficulty) => {
    setState((prev) => {
      if (difficulty === prev.difficulty) return prev;
      const nextCategory = fixedCategory ?? pickRandomCategory(CATEGORIES);
      const entry = pickRandomWord(nextCategory);
      return {
        ...prev,
        difficulty,
        category: nextCategory,
        word: entry.word,
        hint: entry.hint,
        guessedLetters: new Set<string>(),
        mistakes: 0,
        maxMistakes: DIFFICULTY_CONFIG[difficulty].lives,
        status: 'playing',
        mode: 'standard' as GameMode,
        roundStartedAt: Date.now(),
        elapsedMs: null,
      };
    });
  }, [fixedCategory]);

  const isLetterGuessed = useCallback(
    (letter: string) => state.guessedLetters.has(letter.toLowerCase()),
    [state.guessedLetters]
  );

  const wasLetterCorrect = useCallback(
    (letter: string) => state.word.includes(letter.toLowerCase()),
    [state.word]
  );

  const livesRemaining = useMemo(
    () => state.maxMistakes - state.mistakes,
    [state.maxMistakes, state.mistakes]
  );

  return {
    state,
    guessLetter,
    restart,
    startDailyChallenge,
    setDifficulty,
    livesRemaining,
    isLetterGuessed,
    wasLetterCorrect,
  };
}
