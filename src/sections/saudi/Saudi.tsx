import { useRef } from 'react';
import { content } from '../../data/portfolio';
import { useGsap } from '../../lib/useGsap';
import { gsap, prefersReducedMotion } from '../../lib/motion';
import './Saudi.css';

const base = import.meta.env.BASE_URL;

/**
 * Saudi Arabia band: the national emblem (shown with permission) in a
 * breathing green light, with the ministries' logos gliding underneath.
 */
export function Saudi() {
  const root = useRef<HTMLElement>(null);
  const { saudi, collaborations } = content;
  const logos = collaborations.items.filter((it) => it.logo);
  const emblem = saudi.emblem ? `${base}${saudi.emblem}` : '';

  useGsap(root, (_ctx, el) => {
    const reduced = prefersReducedMotion();
    const st = { trigger: el, start: 'top 70%', once: true };
    if (reduced) {
      gsap.from(el.querySelectorAll('[data-sa]'), { opacity: 0, duration: 1.2, stagger: 0.1, scrollTrigger: st });
      el.classList.add('is-live');
      return;
    }
    const tl = gsap.timeline({ scrollTrigger: st, onComplete: () => el.classList.add('is-live') });
    tl.from('.sa__ring', { scale: 0.3, opacity: 0, duration: 1.6, ease: 'expo.out', stagger: 0.12 })
      .from('.sa__emblem', { scale: 0.6, opacity: 0, filter: 'blur(18px)', duration: 1.6, ease: 'expo.out' }, 0.2)
      .from('.sa__beam', { scaleY: 0, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.05 }, 0.3)
      .from('.sa__count', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0.5)
      .from('[data-sa]', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.7);
    tl.add(() => el.classList.add('is-live'), 1.2);

    // Count the number up with the entrance.
    const countEl = el.querySelector<HTMLElement>('.sa__count b');
    const target = Number(saudi.count);
    if (countEl && Number.isFinite(target)) {
      const o = { v: 0 };
      countEl.textContent = '0';
      tl.to(o, { v: target, duration: 1.6, ease: 'power3.out', onUpdate: () => (countEl.textContent = String(Math.round(o.v))) }, 0.5);
    }

    gsap.to('.sa__stage', {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  });

  return (
    <section className="section sa" id="saudi" ref={root} aria-labelledby="sa-title">
      <div className="sa__glow" aria-hidden="true" />
      <div className="sa__stage" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <i className="sa__beam" key={i} style={{ ['--bi' as string]: i }} />
        ))}
        <span className="sa__ring sa__ring--1" />
        <span className="sa__ring sa__ring--2" />
        <span className="sa__ring sa__ring--3" />
        <span className="sa__ring sa__ring--dash" />
        <div className="sa__emblem">
          {emblem ? (
            <>
              <img src={emblem} alt="" />
              <span className="sa__shine" style={{ ['--m' as string]: `url("${emblem}")` }} />
            </>
          ) : (
            <span className="sa__mono mono">KSA</span>
          )}
        </div>
        {Array.from({ length: 18 }, (_, i) => (
          <i className="sa__spark" key={`s${i}`} style={{ ['--si' as string]: i }} />
        ))}
      </div>

      <div className="sa__copy">
        <p className="eyebrow mono" data-sa>
          Kingdom of Saudi Arabia
        </p>
        <h2 id="sa-title" className="sa__title">
          <span className="sa__count">
            <b data-value={saudi.count} aria-label={saudi.count}>
              {saudi.count}
            </b>
          </span>
          <span className="sa__label">{saudi.title}</span>
        </h2>
        <p className="sa__lead" data-sa>
          {saudi.lead}
        </p>
      </div>

      {logos.length > 0 && (
        <div className="sa__marquee" data-sa aria-label="Organizations">
          <div className="sa__track">
            {[0, 1].map((copy) => (
              <ul className="sa__logos" key={copy} aria-hidden={copy === 1}>
                {logos.map((it) => (
                  <li className="sa__logo" key={it.name}>
                    <img src={`${base}${it.logo}`} alt={copy === 0 ? it.name : ''} loading="lazy" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
