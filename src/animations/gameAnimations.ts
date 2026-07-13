import gsap from 'gsap';

const DURATION_SCALE = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0.01 : 1;

function d(seconds: number): number {
  return seconds * DURATION_SCALE;
}

/* ---------------------------------- Page load ---------------------------------- */

interface PageLoadRefs {
  container: HTMLElement | null;
  title: HTMLElement | null;
  wordTiles: HTMLElement[];
  keyboardButtons: HTMLElement[];
}

export function animatePageLoad({ container, title, wordTiles, keyboardButtons }: PageLoadRefs) {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (container) {
    tl.fromTo(container, { opacity: 0 }, { opacity: 1, duration: d(0.4) }, 0);
  }
  if (title) {
    tl.fromTo(title, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: d(0.55) }, 0.05);
  }
  if (wordTiles.length) {
    const tilesTween = animateWordTilesIn(wordTiles);
    if (tilesTween) tl.add(tilesTween, 0.25);
  }
  if (keyboardButtons.length) {
    tl.fromTo(
      keyboardButtons,
      { y: 14, opacity: 0, scale: 0.8 },
      { y: 0, opacity: 1, scale: 1, duration: d(0.35), stagger: { each: 0.015, from: 'start' } },
      0.4
    );
  }

  return tl;
}

/** Sequential "slot appears" stagger for word tiles */
export function animateWordTilesIn(tiles: HTMLElement[]) {
  if (!tiles.length) return;
  gsap.killTweensOf(tiles);
  return gsap.fromTo(
    tiles,
    { y: 16, opacity: 0, scale: 0.85 },
    { y: 0, opacity: 1, scale: 1, duration: d(0.4), stagger: 0.05, ease: 'power3.out' }
  );
}

/** Animates score counter */
export function animateScoreCounter(el: HTMLElement | null, from: number, to: number) {
  if (!el || from === to) return;
  const counter = { value: from };
  gsap.killTweensOf(counter);
  return gsap.to(counter, {
    value: to,
    duration: d(0.6),
    ease: 'power2.out',
    onUpdate: () => {
      el.textContent = String(Math.round(counter.value));
    },
  });
}

/* ---------------------------------- Keyboard feedback ---------------------------------- */

export function animateCorrectKey(button: HTMLElement | null) {
  if (!button) return;
  gsap.killTweensOf(button);
  const tl = gsap.timeline();
  tl.to(button, { scale: 1.18, duration: d(0.14), ease: 'power2.out' }).to(button, {
    scale: 1,
    duration: d(0.35),
    ease: 'elastic.out(1, 0.4)',
  });
  return tl;
}

/** for incorrect key press. */
export function animateWrongKey(button: HTMLElement | null) {
  if (!button) return;
  gsap.killTweensOf(button);
  const tl = gsap.timeline();
  tl.to(button, { x: -6, duration: d(0.06) })
    .to(button, { x: 6, duration: d(0.06) })
    .to(button, { x: -4, duration: d(0.06) })
    .to(button, { x: 4, duration: d(0.06) })
    .to(button, { x: 0, duration: d(0.08) });
  return tl;
}

/**  disabled/Attempted Key */
export function animateKeyDisable(button: HTMLElement | null) {
  if (!button) return;
  gsap.fromTo(button, { opacity: 0.7 }, { opacity: 1, duration: d(0.3), ease: 'power1.out' });
}

/* ---------------------------------- Word tile reveal ---------------------------------- */

/** Animate newly revealed letter */
export function flipLetterTile(tile: HTMLElement | null) {
  if (!tile) return;
  gsap.killTweensOf(tile);
  const tl = gsap.timeline();
  tl.set(tile, { transformPerspective: 600, transformOrigin: '50% 50%' })
    .fromTo(
      tile,
      { rotateY: -90, scale: 0.7 },
      { rotateY: 0, scale: 1.08, duration: d(0.35), ease: 'back.out(2)' }
    )
    .to(tile, { scale: 1, duration: d(0.2), ease: 'power1.out' }, '-=0.05')
    .fromTo(
      tile,
      { boxShadow: '0 0 0 rgba(108, 92, 231, 0)' },
      {
        boxShadow: '0 0 22px rgba(108, 92, 231, 0.55)',
        duration: d(0.25),
        yoyo: true,
        repeat: 1,
        ease: 'power1.inOut',
      },
      '-=0.3'
    );
  return tl;
}

/* ---------------------------------- Wrong guess / shake ---------------------------------- */

/** Screen shake for the whole game panel on a wrong guess. */
export function shakeScreen(container: HTMLElement | null) {
  if (!container) return;
  gsap.killTweensOf(container);
  const tl = gsap.timeline();
  tl.to(container, { x: -8, duration: d(0.05) })
    .to(container, { x: 8, duration: d(0.05) })
    .to(container, { x: -5, duration: d(0.05) })
    .to(container, { x: 5, duration: d(0.05) })
    .to(container, { x: 0, duration: d(0.08) });
  return tl;
}

/** Pulses the most-recently-lost life */
export function pulseLostLife(pip: HTMLElement | null) {
  if (!pip) return;
  gsap.killTweensOf(pip);
  const tl = gsap.timeline();
  tl.to(pip, { scale: 1.6, duration: d(0.15), ease: 'power2.out' }).to(pip, {
    scale: 1,
    duration: d(0.3),
    ease: 'back.out(3)',
  });
  return tl;
}

/* ---------------------------------- Win celebration ---------------------------------- */

interface WinRefs {
  wordTiles: HTMLElement[];
  modal: HTMLElement | null;
  message: HTMLElement | null;
  scoreEl: HTMLElement | null;
  confettiContainer: HTMLElement | null;
  scoreFrom: number;
  scoreTo: number;
}

/** Animate confetti particles then clean up. */
function burstConfetti(container: HTMLElement | null) {
  if (!container) return;
  if (DURATION_SCALE < 1) return; // Reduced motion: skip the purely decorative burst.
  const colors = ['#FF6B9D', '#6C5CE7', '#3FCBC0', '#FFB84D'];
  const pieceCount = 28;
  const pieces: HTMLElement[] = [];

  for (let i = 0; i < pieceCount; i += 1) {
    const piece = document.createElement('span');
    const color = colors[i % colors.length];
    piece.style.position = 'absolute';
    piece.style.top = '0';
    piece.style.left = '50%';
    piece.style.width = i % 3 === 0 ? '6px' : '9px';
    piece.style.height = i % 3 === 0 ? '6px' : '9px';
    piece.style.borderRadius = i % 2 === 0 ? '50%' : '2px';
    piece.style.background = color;
    piece.style.willChange = 'transform, opacity';
    container.appendChild(piece);
    pieces.push(piece);
  }

  pieces.forEach((piece, i) => {
    const angle = (Math.PI * 2 * i) / pieces.length + Math.random() * 0.5;
    const distance = 90 + Math.random() * 140;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance * 0.6 - 40;

    gsap.fromTo(
      piece,
      { x: 0, y: 0, opacity: 1, rotation: 0, scale: 1 },
      {
        x,
        y: y + 220,
        rotation: Math.random() * 360 * (Math.random() > 0.5 ? 1 : -1),
        opacity: 0,
        scale: 0.6,
        duration: d(1.1 + Math.random() * 0.6),
        ease: 'power2.out',
        onComplete: () => piece.remove(),
      }
    );
  });
}

/** Full win sequence */
export function playWinTimeline({
  wordTiles,
  modal,
  message,
  scoreEl,
  confettiContainer,
  scoreFrom,
  scoreTo,
}: WinRefs) {
  const tl = gsap.timeline();

  if (wordTiles.length) {
    tl.to(wordTiles, {
      y: -10,
      duration: d(0.25),
      stagger: 0.04,
      ease: 'power2.out',
      yoyo: true,
      repeat: 1,
    });
  }

  if (modal) {
    tl.fromTo(
      modal,
      { opacity: 0, scale: 0.85 },
      { opacity: 1, scale: 1, duration: d(0.4), ease: 'back.out(2)' },
      wordTiles.length ? '-=0.2' : 0
    );
  }
  if (message) {
    tl.fromTo(message, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: d(0.35), ease: 'power2.out' }, '-=0.2');
  }

  tl.add(() => burstConfetti(confettiContainer), '-=0.15');

  if (scoreEl) {
    const counter = { value: scoreFrom };
    tl.to(
      counter,
      {
        value: scoreTo,
        duration: d(0.8),
        ease: 'power1.out',
        onUpdate: () => {
          if (scoreEl) scoreEl.textContent = String(Math.round(counter.value));
        },
      },
      '-=0.1'
    );
  }

  return tl;
}

/* ---------------------------------- Lose sequence ---------------------------------- */

interface LoseRefs {
  modal: HTMLElement | null;
  answerLetters: HTMLElement[];
}

/** Modal followed by a staggered reveal of the answer's letters. */
export function playLoseTimeline({ modal, answerLetters }: LoseRefs) {
  const tl = gsap.timeline();

  if (modal) {
    tl.fromTo(
      modal,
      { opacity: 0, scale: 0.9, y: 8 },
      { opacity: 1, scale: 1, y: 0, duration: d(0.4), ease: 'power2.out' }
    );
  }
  if (answerLetters.length) {
    tl.fromTo(
      answerLetters,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: d(0.3), stagger: 0.04, ease: 'power2.out' },
      '-=0.15'
    );
  }

  return tl;
}
