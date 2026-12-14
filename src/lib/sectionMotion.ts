import { gsap, motionMode } from './motion';

/**
 * Shared entrances for every section after the hero, on every screen size:
 * - a line of light sweeps across the top edge as the section arrives,
 * - the section title rises out of a mask,
 * - elements marked [data-parallax] drift against the scroll.
 * Visitors who ask for reduced motion get fades instead of movement.
 * Returns a cleanup that removes everything it added.
 */
export function initSectionMotion(): () => void {
  const mode = motionMode();
  const added: HTMLElement[] = [];

  const ctx = gsap.context(() => {
    const sections = gsap.utils.toArray<HTMLElement>('main > section:not(.hero)');

    sections.forEach((sec) => {
      const wipe = document.createElement('span');
      wipe.className = 'sec-wipe';
      wipe.setAttribute('aria-hidden', 'true');
      sec.prepend(wipe);
      added.push(wipe);

      if (mode === 'reduced') {
        gsap.fromTo(wipe, { opacity: 0 }, { opacity: 1, duration: 1.2, scrollTrigger: { trigger: sec, start: 'top 85%', once: true } });
      } else {
        gsap.fromTo(
          wipe,
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 98%', end: 'top 30%', scrub: 0.6 } },
        );
      }

      const titles = sec.querySelectorAll<HTMLElement>('h2:not(.sr-only):not(.contact__title)');
      titles.forEach((h) => {
        h.classList.add('sec-title');
        const st = { trigger: h, start: 'top 88%', once: true };
        if (mode === 'reduced') {
          gsap.fromTo(h, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power1.out', scrollTrigger: st });
          return;
        }
        gsap.fromTo(
          h,
          { clipPath: 'inset(0% 0% 100% 0%)', yPercent: 45, skewY: 3 },
          { clipPath: 'inset(0% 0% -20% 0%)', yPercent: 0, skewY: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: st },
        );
      });

      if (mode !== 'reduced') {
        sec.querySelectorAll<HTMLElement>('[data-parallax]').forEach((p) => {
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
      }
    });
  });

  return () => {
    ctx.revert();
    added.forEach((n) => n.remove());
  };
}
