import { DIFFICULTIES, DIFFICULTY_CONFIG, type Difficulty } from '../../types/game';

interface DifficultySelectorProps {
  difficulty: Difficulty;
  onChange: (difficulty: Difficulty) => void;
  disabled?: boolean;
}

const DIFFICULTY_COLORS: Record<Difficulty, { bg: string; text: string; border: string; glow: string }> = {
  easy: {
    bg: 'var(--color-teal)',
    text: 'white',
    border: 'var(--color-teal-dark)',
    glow: 'var(--shadow-glow-teal)',
  },
  normal: {
    bg: 'var(--color-violet)',
    text: 'white',
    border: 'var(--color-violet-dark)',
    glow: 'var(--shadow-glow-violet)',
  },
  hard: {
    bg: 'var(--color-coral)',
    text: 'white',
    border: 'var(--color-coral-dark)',
    glow: 'var(--shadow-glow-coral)',
  },
};

/** Lets the player choose Easy / Normal / Hard, each mapped to a different life count, styled as a segmented control. */
export function DifficultySelector({ difficulty, onChange, disabled }: DifficultySelectorProps) {
  return (
    <div className="flex flex-col items-center gap-2" role="radiogroup" aria-label="Difficulty">
      <div className="glass-panel rounded-pill p-1 flex gap-1">
        {DIFFICULTIES.map((level) => {
          const active = level === difficulty;
          const colors = DIFFICULTY_COLORS[level];
          const config = DIFFICULTY_CONFIG[level];
          return (
            <button
              key={level}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onChange(level)}
              title={config.description}
              className="btn px-4 py-1.5 text-xs sm:text-sm border-0"
              style={{
                background: active ? colors.bg : 'transparent',
                color: active ? colors.text : 'var(--color-ink-soft)',
                boxShadow: active ? colors.glow : 'none',
              }}
            >
              {config.label}
            </button>
          );
        })}
      </div>
      <span className="text-[11px] sm:text-xs text-[var(--color-ink-faint)]">
        {DIFFICULTY_CONFIG[difficulty].description}
      </span>
    </div>
  );
}
