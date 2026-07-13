import gsap from 'gsap';

const DURATION_SCALE = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0.01 : 1;

function d(seconds: number): number {
  return seconds * DURATION_SCALE;
}

/* * Animation helpers for the hangman figure. */

export type SvgDrawable = SVGGeometryElement | null;

/** Sets a shape's dasharray/dashoffset so it starts fully hidden */
export function primeForDraw(el: SvgDrawable): number {
  if (!el) return 0;
  const length = el.getTotalLength();
  gsap.set(el, { strokeDasharray: length, strokeDashoffset: length });
  return length;
}

/** Instantly hides a shape */
export function hideInstantly(el: SvgDrawable) {
  if (!el) return;
  const length = el.getTotalLength();
  gsap.killTweensOf(el);
  gsap.set(el, { strokeDasharray: length, strokeDashoffset: length });
}

/* Draws the gallow parts */
export function drawGallows(parts: SvgDrawable[]): gsap.core.Timeline {
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
  parts.forEach((part, index) => {
    if (!part) return;
    tl.to(part, { strokeDashoffset: 0, duration: d(0.5) }, index === 0 ? 0 : '-=0.15');
  });
  return tl;
}

/* Draws a single body part in response to a wrong guess */
export function revealBodyPart(el: SvgDrawable): gsap.core.Timeline {
  const tl = gsap.timeline();
  if (!el) return tl;

  tl.to(el, { strokeDashoffset: 0, duration: d(0.55), ease: 'power2.out' });
  tl.fromTo(
    el,
    { scale: 1.15, transformOrigin: '50% 50%' },
    { scale: 1, duration: d(0.3), ease: 'back.out(3)' },
    '-=0.15'
  );
  return tl;
}

/* Pendulum swing animation used when the player loses */
export function swingOnLose(figureGroup: SVGGElement | null): gsap.core.Timeline {
  const tl = gsap.timeline();
  if (!figureGroup) return tl;

  gsap.set(figureGroup, { transformOrigin: '50% 0%' });
  tl.to(figureGroup, { rotation: 14, duration: d(0.25), ease: 'power1.out' })
    .to(figureGroup, { rotation: -10, duration: d(0.4), ease: 'power1.inOut' })
    .to(figureGroup, { rotation: 6, duration: d(0.35), ease: 'power1.inOut' })
    .to(figureGroup, { rotation: 0, duration: d(0.5), ease: 'elastic.out(1, 0.5)' });

  return tl;
}

/* Stops any running swing and resets the figure's rotation. */
export function resetSwing(figureGroup: SVGGElement | null) {
  if (!figureGroup) return;
  gsap.killTweensOf(figureGroup);
  gsap.set(figureGroup, { rotation: 0 });
}
