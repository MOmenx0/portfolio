import { useEffect, useRef } from 'react';
import { gsap, hasFinePointer, prefersReducedMotion } from '../lib/motion';
import './Cursor.css';

/**
 * Custom cursor for mouse users. Elements can set `data-cursor="Label"` to show
 * a label inside the ring, or `data-cursor=""` to simply grow it.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return;
    document.documentElement.classList.add('has-cursor');
    const d = dot.current!;
    const r = ring.current!;
    const dx = gsap.quickTo(d, 'x', { duration: 0.12, ease: 'power3.out' });
    const dy = gsap.quickTo(d, 'y', { duration: 0.12, ease: 'power3.out' });
    const rx = gsap.quickTo(r, 'x', { duration: 0.55, ease: 'power3.out' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.55, ease: 'power3.out' });

    const wrap = r.parentElement!;
    const move = (e: PointerEvent) => {
      wrap.classList.add('is-moved');
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const target = (e.target as Element | null)?.closest?.('a, button, [data-cursor]') as HTMLElement | null;
      const text = target?.dataset.cursor ?? '';
      r.classList.toggle('is-active', Boolean(target));
      r.classList.toggle('has-label', Boolean(text));
      if (label.current) label.current.textContent = text;
    };
    const leaveWindow = () => r.classList.add('is-hidden');
    const enterWindow = () => r.classList.remove('is-hidden');
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leaveWindow);
    document.addEventListener('pointerenter', enterWindow);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leaveWindow);
      document.removeEventListener('pointerenter', enterWindow);
    };
  }, []);

  return (
    <div className="cursor" aria-hidden="true">
      <div ref={ring} className="cursor__ring">
        <span ref={label} className="cursor__label" />
      </div>
      <div ref={dot} className="cursor__dot" />
    </div>
  );
}
