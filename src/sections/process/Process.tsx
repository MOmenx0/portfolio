import { useRef, useState } from 'react';
import { content } from '../../data/portfolio';
import { useGsap } from '../../lib/useGsap';
import { gsap, ScrollTrigger, revealChildren } from '../../lib/motion';
import './Process.css';

const pad = (n: number) => String(n).padStart(2, '0');

export function Process() {
  const root = useRef<HTMLElement>(null);
  const steps = content.process;
  const [active, setActive] = useState(0);

  useGsap(root, (_ctx, el) => {
    revealChildren(el);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const fill = el.querySelector<HTMLElement>('.pipe__fill');
      ScrollTriggerPin(el, steps.length, (p) => {
        if (fill) fill.style.transform = `scaleX(${p})`;
        setActive(Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999)));
      });
    });
    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.pstep', el).forEach((s) => {
        gsap.from(s, { opacity: 0, x: -30, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 85%', once: true } });
      });
      gsap.fromTo('.psteps__line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.psteps', start: 'top 70%', end: 'bottom 70%', scrub: true } });
    });
    return () => mm.revert();
  });

  const step = steps[active];

  return (
    <section className="process" id="process" ref={root} aria-labelledby="process-title">
      {/* Desktop: pinned, scroll-driven pipeline */}
      <div className="process__pin">
        <div className="process__top">
          <p className="eyebrow mono">
            <b>05</b> Engineering process
          </p>
          <h2 id="process-title" className="process__title">
            From a question <span className="serif">to a running system.</span>
          </h2>
        </div>

        <div className="process__stage" aria-hidden="true">
          <span className="process__num" key={`n-${active}`}>
            {pad(active + 1)}
          </span>
          <div className="process__copy" key={`c-${active}`}>
            <p className="process__verb mono">{step.verb}</p>
            <p className="process__name">{step.title}</p>
            <p className="process__detail">{step.detail}</p>
            <ul className="process__outputs mono">
              {step.outputs.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pipe" aria-hidden="true">
          <div className="pipe__track">
            <i className="pipe__fill" />
          </div>
          <ol className="pipe__stations">
            {steps.map((s, i) => (
              <li key={s.title} className={i < active ? 'is-done' : i === active ? 'is-on' : ''}>
                <span className="pipe__dot" />
                <span className="pipe__label mono">{s.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Tablet / mobile / reduced motion: vertical journey (also the accessible version) */}
      <ol className="psteps">
        <span className="psteps__line" aria-hidden="true">
          <i />
        </span>
        {steps.map((s, i) => (
          <li className="pstep" key={s.title}>
            <span className="pstep__num mono">{pad(i + 1)}</span>
            <div>
              <p className="pstep__verb mono">{s.verb}</p>
              <h3 className="pstep__name">{s.title}</h3>
              <p className="pstep__detail">{s.detail}</p>
              <p className="pstep__out mono">{s.outputs.join(' · ')}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ScrollTriggerPin(el: HTMLElement, count: number, onProgress: (p: number) => void) {
  ScrollTrigger.create({
    trigger: el.querySelector('.process__pin'),
    start: 'top top',
    end: () => `+=${window.innerHeight * (count * 0.55)}`,
    pin: true,
    scrub: true,
    onUpdate: (self) => onProgress(self.progress),
  });
}
