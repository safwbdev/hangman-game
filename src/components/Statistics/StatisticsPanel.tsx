import { forwardRef } from 'react';
import type { GameStatistics } from '../../types/game';

interface StatisticsPanelProps {
  stats: GameStatistics;
  winPercentage: number;
  onClose: () => void;
}

interface StatCardProps {
  label: string;
  value: string | number;
  accent?: string;
}

function StatCard({ label, value, accent }: StatCardProps) {
  return (
    <div className="glass-panel rounded-panel px-4 py-4 flex flex-col items-center gap-1 text-center">
      <span className="text-stat text-xl sm:text-2xl" style={{ color: accent ?? 'var(--color-ink)' }}>
        {value}
      </span>
      <span className="text-label text-[var(--color-ink-faint)]">{label}</span>
    </div>
  );
}

/** Displays lifetime statistics persisted in localStorage, with a friendly empty state. */
export const StatisticsPanel = forwardRef<HTMLButtonElement, StatisticsPanelProps>(function StatisticsPanel(
  { stats, winPercentage, onClose },
  closeButtonRef
) {
  const hasPlayed = stats.gamesPlayed > 0;

  return (
    <div className="text-left">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-section-title text-[var(--color-ink)]">Your Statistics</h2>
        <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Close statistics" className="btn-icon">
          ✕
        </button>
      </div>

      {hasPlayed ? (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          <StatCard label="Games played" value={stats.gamesPlayed} />
          <StatCard label="Win rate" value={`${winPercentage}%`} accent="var(--color-violet-dark)" />
          <StatCard label="Wins" value={stats.wins} accent="var(--color-teal-dark)" />
          <StatCard label="Losses" value={stats.losses} accent="var(--color-coral-dark)" />
          <StatCard label="Highest score" value={stats.highestScore} accent="var(--color-amber-dark)" />
        </div>
      ) : (
        <div className="flex flex-col items-center text-center gap-3 py-10">
          <span className="text-4xl" aria-hidden="true">📊</span>
          <p className="text-sm text-[var(--color-ink-soft)] max-w-[220px]">
            No games played yet. Finish a round to start building your stats.
          </p>
        </div>
      )}
    </div>
  );
});
