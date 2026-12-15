import { gsap, motionMode } from './motion';

/**
 * Depth drift inside sections: elements marked [data-parallax] move against
 * the scroll at their own speed. The scene changes between sections live in
 * lib/scenes.ts. Visitors who ask for reduced motion get no drift.
 * Returns a cleanup that removes everything it added.
 */
export function initSectionMotion(): () => void {
  if (motionMode() === 'reduced') return () => {};
  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('main [data-parallax]').forEach((p) => {
      const speed = Number(p.dataset.parallax || 1);
      gsap.fromTo(
        p,
        { yPercent: 18 * speed },
        {
          yPercent: -18 * speed,
          ease: 'none',
          scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    });
  });
  return () => ctx.revert();
}
