import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True on devices with a precise pointer (mouse / trackpad). */
export const hasFinePointer = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export const isDesktop = (): boolean => typeof window !== 'undefined' && window.innerWidth >= 1024;

/**
 * How much motion to play.
 * - full: desktop with a mouse, every effect.
 * - lite: phones and tablets, lighter versions of the same effects (never none).
 * - reduced: the visitor asked for less motion, so only fades and slow ambient light remain.
 */
export type MotionMode = 'full' | 'lite' | 'reduced';
export function motionMode(): MotionMode {
  if (prefersReducedMotion()) return 'reduced';
  return hasFinePointer() && window.innerWidth >= 1024 ? 'full' : 'lite';
}

let lenis: Lenis | null = null;

/** Starts Lenis smooth scrolling and drives ScrollTrigger from it. */
export function startSmoothScroll(): Lenis | null {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function getLenis(): Lenis | null {
  return lenis;
}

/** Scrolls to a section id, with Lenis when it runs. */
export function scrollToId(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  // Move focus for keyboard and screen-reader users.
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/** Animates every [data-reveal] element inside `root` as it enters the viewport. */
export function revealChildren(root: HTMLElement): void {
  const items = root.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!items.length) return;
  if (prefersReducedMotion()) {
    // Fade only: no movement, but the section still visibly arrives.
    gsap.set(items, { y: 0 });
    items.forEach((el) =>
      gsap.to(el, { opacity: 1, duration: 0.9, ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }),
    );
    return;
  }
  items.forEach((el) => {
    const delay = Number(el.dataset.revealDelay ?? 0);
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 1.1,
      delay,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
}
