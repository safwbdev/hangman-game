import { useEffect, useRef } from 'react';
import type { GameStatus } from '../../types/game';
import {
  drawGallows,
  hideInstantly,
  primeForDraw,
  resetSwing,
  revealBodyPart,
  swingOnLose,
  type SvgDrawable,
} from '../../animations/hangmanAnimations';
import { pulseLostLife } from '../../animations/gameAnimations';

interface HangmanProps {
  mistakes: number;
  maxMistakes: number;
  status: GameStatus;
}

/** Ordered keys for the 6 body parts that appear one-per-mistake. */
const BODY_PART_KEYS = ['head', 'body', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'] as const;

/**
 * Animated SVG hangman figure.
 *
 * The gallows (base, pole, top beam, rope) draws itself once on mount as
 * part of the page-load moment. Each of the 6 body parts is a separate
 * stroke-based shape that stays hidden (dashoffset = length) until its
 * matching mistake occurs, at which point it is drawn in via GSAP. On loss
 * the whole body group swings from the rope; on restart everything resets.
 */
export function Hangman({ mistakes, maxMistakes, status }: HangmanProps) {
  const baseRef = useRef<SVGLineElement>(null);
  const poleRef = useRef<SVGLineElement>(null);
  const topBeamRef = useRef<SVGLineElement>(null);
  const ropeRef = useRef<SVGLineElement>(null);

  const headRef = useRef<SVGCircleElement>(null);
  const bodyRef = useRef<SVGLineElement>(null);
  const leftArmRef = useRef<SVGLineElement>(null);
  const rightArmRef = useRef<SVGLineElement>(null);
  const leftLegRef = useRef<SVGLineElement>(null);
  const rightLegRef = useRef<SVGLineElement>(null);

  const figureGroupRef = useRef<SVGGElement>(null);

  const bodyPartRefs = {
    head: headRef,
    body: bodyRef,
    leftArm: leftArmRef,
    rightArm: rightArmRef,
    leftLeg: leftLegRef,
    rightLeg: rightLegRef,
  } as const;

  const prevMistakesRef = useRef(0);
  const prevRevealedRef = useRef(0);
  const gallowsDrawnRef = useRef(false);
  const prevStatusRef = useRef<GameStatus>(status);
  const pipRefs = useRef<Map<number, HTMLSpanElement>>(new Map());

  // Prime every shape as hidden, then draw the gallows once on mount.
  useEffect(() => {
    const gallowsParts: SvgDrawable[] = [baseRef.current, poleRef.current, topBeamRef.current, ropeRef.current];
    gallowsParts.forEach((part) => primeForDraw(part));
    BODY_PART_KEYS.forEach((key) => primeForDraw(bodyPartRefs[key].current));

    if (!gallowsDrawnRef.current) {
      gallowsDrawnRef.current = true;
      drawGallows(gallowsParts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reveal (or reset) body parts as `mistakes` changes. The reveal count is
  // scaled proportionally against `maxMistakes` so Easy (8 lives) and Hard
  // (4 lives) both still end with the complete figure exactly on the final
  // mistake, not just Normal's 1-part-per-mistake case.
  useEffect(() => {
    const prevMistakes = prevMistakesRef.current;

    if (mistakes < prevMistakes) {
      // Restart or difficulty change: hide every body part instantly and reset any swing.
      BODY_PART_KEYS.forEach((key) => hideInstantly(bodyPartRefs[key].current));
      resetSwing(figureGroupRef.current);
      prevRevealedRef.current = 0;
    } else if (mistakes > prevMistakes) {
      const targetRevealed = Math.min(
        BODY_PART_KEYS.length,
        Math.ceil((mistakes / maxMistakes) * BODY_PART_KEYS.length)
      );
      for (let i = prevRevealedRef.current; i < targetRevealed; i += 1) {
        revealBodyPart(bodyPartRefs[BODY_PART_KEYS[i]].current);
      }
      prevRevealedRef.current = targetRevealed;
      pulseLostLife(pipRefs.current.get(mistakes - 1) ?? null);
    }

    prevMistakesRef.current = mistakes;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mistakes, maxMistakes]);

  // Swing the figure when the game transitions into "lost".
  useEffect(() => {
    if (status === 'lost' && prevStatusRef.current !== 'lost') {
      swingOnLose(figureGroupRef.current);
    }
    if (status === 'playing' && prevStatusRef.current !== 'playing') {
      resetSwing(figureGroupRef.current);
    }
    prevStatusRef.current = status;
  }, [status]);

  const strokeColor = status === 'lost' ? 'var(--color-coral-dark)' : 'var(--color-violet-dark)';

  return (
    <div className="glass-panel-strong rounded-card p-5 sm:p-8 flex flex-col items-center justify-center gap-4 h-full min-h-[260px] sm:min-h-[320px]">
      <span className="text-label text-[var(--color-ink-faint)]">Gallows</span>

      <svg
        viewBox="0 0 200 220"
        className="w-full max-w-[200px] sm:max-w-[260px] h-auto overflow-visible"
        style={{ filter: 'drop-shadow(0 10px 18px rgba(76, 29, 149, 0.15))' }}
      >
        {/* Gallows */}
        <line ref={baseRef} x1="20" y1="200" x2="140" y2="200" stroke="var(--color-ink-soft)" strokeWidth="6" strokeLinecap="round" />
        <line ref={poleRef} x1="45" y1="200" x2="45" y2="20" stroke="var(--color-ink-soft)" strokeWidth="6" strokeLinecap="round" />
        <line ref={topBeamRef} x1="45" y1="20" x2="125" y2="20" stroke="var(--color-ink-soft)" strokeWidth="6" strokeLinecap="round" />
        <line ref={ropeRef} x1="125" y1="20" x2="125" y2="42" stroke="var(--color-ink-soft)" strokeWidth="4" strokeLinecap="round" />

        {/* Body group, swings as a unit on loss */}
        <g ref={figureGroupRef}>
          <circle
            ref={headRef}
            cx="125"
            cy="58"
            r="16"
            fill="none"
            stroke={strokeColor}
            strokeWidth="5"
          />
          <line ref={bodyRef} x1="125" y1="74" x2="125" y2="135" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
          <line ref={leftArmRef} x1="125" y1="90" x2="100" y2="118" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
          <line ref={rightArmRef} x1="125" y1="90" x2="150" y2="118" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
          <line ref={leftLegRef} x1="125" y1="135" x2="102" y2="172" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
          <line ref={rightLegRef} x1="125" y1="135" x2="148" y2="172" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
        </g>
      </svg>

      <div className="flex gap-1.5 sm:gap-2">
        {Array.from({ length: maxMistakes }).map((_, index) => {
          const used = index < mistakes;
          return (
            <span
              key={index}
              ref={(el) => {
                if (el) pipRefs.current.set(index, el);
                else pipRefs.current.delete(index);
              }}
              aria-hidden="true"
              className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-all duration-300"
              style={{
                background: used ? 'var(--color-coral)' : 'rgba(108, 92, 231, 0.16)',
                boxShadow: used ? 'var(--shadow-glow-coral)' : 'none',
                display: 'inline-block',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
