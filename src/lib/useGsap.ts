import { useLayoutEffect, type RefObject } from 'react';
import { gsap } from './motion';

/**
 * Runs GSAP code scoped to a container and reverts every tween and
 * ScrollTrigger it created when the component unmounts.
 */
export function useGsap(
  scope: RefObject<HTMLElement | null>,
  setup: (ctx: gsap.Context, root: HTMLElement) => void | (() => void),
  deps: unknown[] = [],
): void {
  useLayoutEffect(() => {
    const root = scope.current;
    if (!root) return;
    let cleanup: void | (() => void);
    const ctx = gsap.context((self) => {
      cleanup = setup(self, root);
    }, root);
    return () => {
      if (typeof cleanup === 'function') cleanup();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
