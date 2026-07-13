import { useCallback, useEffect, useState } from 'react';
import type { GameStatistics } from '../types/game';

const STORAGE_KEY = 'hangman-premium:statistics:v1';

const DEFAULT_STATS: GameStatistics = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  highestScore: 0,
  lastDailyCompletedDate: null,
};

function readStats(): GameStatistics {
  if (typeof window === 'undefined') return DEFAULT_STATS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<GameStatistics>;
    return { ...DEFAULT_STATS, ...parsed };
  } catch {
    return DEFAULT_STATS;
  }
}

function writeStats(stats: GameStatistics) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch { }
}

interface RecordRoundInput {
  won: boolean;
  score: number;
  isDaily?: boolean;
  dateKey?: string;
}

interface UseStatisticsApi {
  stats: GameStatistics;
  winPercentage: number;
  recordRound: (input: RecordRoundInput) => void;
  resetStats: () => void;
  hasPlayedDailyToday: (dateKey: string) => boolean;
}

export function useStatistics(): UseStatisticsApi {
  const [stats, setStats] = useState<GameStatistics>(() => readStats());

  useEffect(() => {
    writeStats(stats);
  }, [stats]);

  const recordRound = useCallback(({ won, score, isDaily, dateKey }: RecordRoundInput) => {
    setStats((prev) => ({
      gamesPlayed: prev.gamesPlayed + 1,
      wins: prev.wins + (won ? 1 : 0),
      losses: prev.losses + (won ? 0 : 1),
      highestScore: Math.max(prev.highestScore, score),
      lastDailyCompletedDate: isDaily && dateKey ? dateKey : prev.lastDailyCompletedDate,
    }));
  }, []);

  const resetStats = useCallback(() => {
    setStats(DEFAULT_STATS);
  }, []);

  const hasPlayedDailyToday = useCallback(
    (dateKey: string) => stats.lastDailyCompletedDate === dateKey,
    [stats.lastDailyCompletedDate]
  );

  const winPercentage = stats.gamesPlayed === 0 ? 0 : Math.round((stats.wins / stats.gamesPlayed) * 100);

  return { stats, winPercentage, recordRound, resetStats, hasPlayedDailyToday };
}
