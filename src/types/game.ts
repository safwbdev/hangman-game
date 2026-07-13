/* Core domain types */

export type Category = 'Movies' | 'Technology' | 'Animals' | 'Countries' | 'Anime';

export type GameStatus = 'playing' | 'won' | 'lost';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type GameMode = 'standard' | 'daily';

export interface WordEntry {
  word: string;
  hint?: string;
}

export type WordBank = Record<Category, WordEntry[]>;

export interface GameState {
  category: Category;
  word: string;
  hint?: string;
  guessedLetters: Set<string>;
  mistakes: number;
  maxMistakes: number;
  status: GameStatus;
  score: number;
  streak: number;
  difficulty: Difficulty;
  mode: GameMode;
  roundStartedAt: number;
  elapsedMs: number | null;
}

export interface LetterGuessResult {
  correct: boolean;
  alreadyGuessed: boolean;
}

export interface GameStatistics {
  gamesPlayed: number;
  wins: number;
  losses: number;
  highestScore: number;
  lastDailyCompletedDate: string | null;
}

export const CATEGORIES: Category[] = [
  'Movies',
  'Technology',
  'Animals',
  'Countries',
  'Anime',
];

export const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

export const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; lives: number; scoreMultiplier: number; description: string }> = {
  easy: { label: 'Easy', lives: 8, scoreMultiplier: 1, description: '8 lives — a relaxed pace' },
  normal: { label: 'Normal', lives: 6, scoreMultiplier: 1.25, description: '6 lives — the classic challenge' },
  hard: { label: 'Hard', lives: 4, scoreMultiplier: 1.6, description: '4 lives — for the confident' },
};

export const MAX_MISTAKES = DIFFICULTY_CONFIG.normal.lives;
