import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import './Loader.css';

/** Short opening sequence: a counter and a curtain that lifts into the hero. */
export function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!;
    if (prefersReducedMotion()) {
      el.style.display = 'none';
      onDone();
      return;
    }
    const counter = { v: 0 };
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts?.ready ?? Promise.resolve();
    const tl = gsap.timeline({ paused: true });
    tl.to(counter, {
      v: 100,
      duration: 1.3,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (num.current) num.current.textContent = String(Math.round(counter.v)).padStart(3, '0');
      },
    })
      .to('.loader__bar i', { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, 0)
      .to('.loader__inner', { yPercent: -40, opacity: 0, duration: 0.6, ease: 'power3.in' })
      .call(onDone)
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '<')
      .set(el, { display: 'none' });

    let started = false;
    const start = () => {
      if (!started) {
        started = true;
        tl.play();
      }
    };
    fonts.then(start);
    const fallback = window.setTimeout(start, 1500);
    return () => {
      window.clearTimeout(fallback);
      tl.kill();
    };
  }, [onDone]);

  return (
    <div className="loader" ref={root} aria-hidden="true">
      <div className="loader__inner">
        <div className="loader__row mono">
          <span>Initializing systems</span>
          <span ref={num}>000</span>
        </div>
        <div className="loader__bar">
          <i />
        </div>
        <div className="loader__row mono loader__row--dim">
          <span>Ahmed Momen</span>
          <span>Full-Stack Engineering</span>
        </div>
      </div>
    </div>
  );
}
