import type { Category, Difficulty, WordEntry } from '../types/game';
import { DIFFICULTY_CONFIG } from '../types/game';
import { WORD_BANK } from '../data/words';

/** Picks a random category from all available categories. */
export function pickRandomCategory(categories: Category[]): Category {
  const index = Math.floor(Math.random() * categories.length);
  return categories[index];
}

/** Picks a random word entry from a given category's word bank. */
export function pickRandomWord(category: Category): WordEntry {
  const entries = WORD_BANK[category];
  const index = Math.floor(Math.random() * entries.length);
  return entries[index];
}

/** Returns true if every letter in the word has been guessed. */
export function isWordFullyRevealed(word: string, guessed: Set<string>): boolean {
  return word
    .split('')
    .every((char) => char === ' ' || guessed.has(char));
}

/** Formats a raw word into display segments (splits multi-word anime titles if needed). */
export function normalizeWord(raw: string): string {
  return raw.toLowerCase().trim();
}

export interface ScoreGainInput {
  word: string;
  mistakes: number;
  maxMistakes: number;
  difficulty: Difficulty;
  /** How long the round took, in milliseconds. */
  elapsedMs: number;
}

/**
 * Computes the score awarded for a completed win. Rewards three things:
 * accuracy (fewer mistakes), speed (faster completion), and word length —
 * then scales the total by the chosen difficulty's multiplier.
 */
export function calculateScoreGain({ word, mistakes, maxMistakes, difficulty, elapsedMs }: ScoreGainInput): number {
  const letterCount = word.replace(/\s/g, '').length;
  const basePoints = letterCount * 10;

  const livesRemaining = maxMistakes - mistakes;
  const accuracyBonus = Math.max(livesRemaining, 0) * 15;

  const elapsedSeconds = elapsedMs / 1000;
  const speedBudgetSeconds = 45;
  const speedBonus = Math.max(0, speedBudgetSeconds - elapsedSeconds) * 2;

  const multiplier = DIFFICULTY_CONFIG[difficulty].scoreMultiplier;

  return Math.round((basePoints + accuracyBonus + speedBonus) * multiplier);
}

/** Returns today's date as YYYY-MM-DD in the player's local timezone. */
export function todayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Small deterministic string hash (djb2) used to seed the daily word pick. */
function hashString(input: string): number {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return Math.abs(hash);
}

/**
 * Deterministically picks the same category + word for every player on a
 * given date, so a "daily challenge" is shared. Uses a simple string hash
 * rather than Math.random so the result is stable and reproducible.
 */
export function pickDailyWord(dateKey: string): { category: Category; entry: WordEntry } {
  const categories = Object.keys(WORD_BANK) as Category[];
  const categoryHash = hashString(`${dateKey}-category`);
  const category = categories[categoryHash % categories.length];

  const entries = WORD_BANK[category];
  const wordHash = hashString(`${dateKey}-word`);
  const entry = entries[wordHash % entries.length];

  return { category, entry };
}

/** Milliseconds remaining until local midnight, used for the daily-challenge reset countdown. */
export function msUntilNextMidnight(): number {
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return nextMidnight.getTime() - now.getTime();
}

/** Formats a millisecond duration as "Hh Mm" for the daily-challenge countdown. */
export function formatCountdown(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

/** The QWERTY keyboard rows used for the on-screen keyboard. */
export const KEYBOARD_ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];
