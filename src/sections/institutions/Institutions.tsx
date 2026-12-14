import { useRef, useState } from 'react';
import { content, visibleProjects } from '../../data/portfolio';
import { useGsap } from '../../lib/useGsap';
import { gsap, prefersReducedMotion, revealChildren } from '../../lib/motion';
import './Institutions.css';

/**
 * Public-sector collaborations, shown as an orbit around the work itself.
 * Text only by default: logos appear only when a path is set in the data file.
 */
export function Institutions() {
  const root = useRef<HTMLElement>(null);
  const { collaborations } = content;
  const items = collaborations.items;
  const [focus, setFocus] = useState(0);

  useGsap(root, (_ctx, el) => {
    revealChildren(el);
    if (prefersReducedMotion()) {
      // Slow drift only, no zooming.
      gsap.to('.orbit__spin', { rotate: 360, duration: 240, ease: 'none', repeat: -1 });
      gsap.to('.orbit__node-inner', { rotate: -360, duration: 240, ease: 'none', repeat: -1 });
      return;
    }
    gsap.from('.orbit__ring', {
      scale: 0.6,
      opacity: 0,
      duration: 1.8,
      ease: 'expo.out',
      stagger: 0.12,
      scrollTrigger: { trigger: '.orbit', start: 'top 75%', once: true },
    });
    gsap.from('.orbit__node', {
      opacity: 0,
      scale: 0.4,
      duration: 1.2,
      ease: 'back.out(1.6)',
      stagger: 0.1,
      delay: 0.4,
      scrollTrigger: { trigger: '.orbit', start: 'top 75%', once: true },
    });
    gsap.to('.orbit__spin', { rotate: 360, duration: 90, ease: 'none', repeat: -1 });
    gsap.to('.orbit__node-inner', { rotate: -360, duration: 90, ease: 'none', repeat: -1 });
  });

  const projectName = (id: string) => visibleProjects.find((p) => p.id === id)?.name;
  const active = items[focus];

  return (
    <section className="section inst" id="institutions" ref={root} aria-labelledby="inst-title">
      <div className="inst__grid">
        <div className="inst__copy">
          <p className="eyebrow mono" data-reveal>
            <b>03</b> Government &amp; enterprise
          </p>
          <h2 id="inst-title" className="inst__title">
            Built for
            <br />
            <span className="serif">public institutions.</span>
          </h2>
          <p className="inst__intro" data-reveal>
            {collaborations.intro}
          </p>

          <ul className="inst__list" data-reveal>
            {items.map((it, i) => (
              <li key={it.name}>
                <button
                  className={`inst__item ${i === focus ? 'is-on' : ''}`}
                  onPointerEnter={() => setFocus(i)}
                  onFocus={() => setFocus(i)}
                  onClick={() => setFocus(i)}
                  aria-pressed={i === focus}
                >
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                  <span className="inst__name">{it.name}</span>
                  <span className="inst__sector mono">{it.sector}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="inst__detail" aria-live="polite">
            <p className="mono">Relationship</p>
            <p>{active.relationship}</p>
            {active.projectIds.map((id) => projectName(id)).filter(Boolean).length > 0 && (
              <p className="inst__proj mono">
                Project: {active.projectIds.map((id) => projectName(id)).filter(Boolean).join(', ')}
              </p>
            )}
          </div>
        </div>

        <div className="orbit" aria-hidden="true">
          <div className="orbit__ring orbit__ring--1" />
          <div className="orbit__ring orbit__ring--2" />
          <div className="orbit__ring orbit__ring--3" />
          <div className="orbit__core">
            <span className="mono">{collaborations.hub.label}</span>
            <strong>{collaborations.hub.name}</strong>
          </div>
          <div className="orbit__spin">
            {items.map((it, i) => {
              const angle = (i / items.length) * 360 - 90;
              return (
                <div className="orbit__slot" key={it.name} style={{ transform: `rotate(${angle}deg) translateX(var(--r)) rotate(${-angle}deg)` }}>
                  <div className={`orbit__node ${i === focus ? 'is-on' : ''}`}>
                    <div className="orbit__node-inner">
                      {it.logo ? (
                        <img src={`${import.meta.env.BASE_URL}${it.logo}`} alt="" loading="lazy" />
                      ) : (
                        <span>{it.name}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="inst__disclaimer" data-reveal>
        {collaborations.disclaimer}
      </p>
    </section>
  );
}
