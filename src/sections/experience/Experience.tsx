import { useRef } from 'react';
import { content } from '../../data/portfolio';
import { useGsap } from '../../lib/useGsap';
import { gsap, prefersReducedMotion, revealChildren } from '../../lib/motion';
import './Experience.css';

export function Experience() {
  const root = useRef<HTMLElement>(null);
  const { experience, education, languages } = content;

  useGsap(root, (_ctx, el) => {
    revealChildren(el);
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      '.xp__spine i',
      { scaleY: 0 },
      { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.xp__list', start: 'top 60%', end: 'bottom 60%', scrub: true } },
    );
    gsap.utils.toArray<HTMLElement>('.xp__item', el).forEach((item) => {
      gsap.from(item.querySelector('.xp__company'), {
        yPercent: 100,
        duration: 1.3,
        ease: 'expo.out',
        scrollTrigger: { trigger: item, start: 'top 80%', once: true },
      });
      gsap.from(item.querySelectorAll('.xp__body > *'), {
        opacity: 0,
        y: 24,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.06,
        delay: 0.2,
        scrollTrigger: { trigger: item, start: 'top 80%', once: true },
      });
    });
  });

  return (
    <section className="section xp" id="experience" ref={root} aria-labelledby="xp-title">
      <div className="xp__head">
        <p className="eyebrow mono" data-reveal>
          <b>06</b> Experience &amp; impact
        </p>
        <h2 id="xp-title" className="xp__title" data-reveal>
          Track
          <br />
          record<span className="serif">.</span>
        </h2>
      </div>

      <ol className="xp__list">
        <span className="xp__spine" aria-hidden="true">
          <i />
        </span>
        {experience.map((x) => (
          <li className="xp__item" key={x.company + x.period}>
            <div className="xp__when mono">
              <span className="xp__dot" aria-hidden="true" />
              {x.period}
              {x.location && <span className="xp__where">{x.location}</span>}
            </div>
            <div className="xp__main">
              <h3 className="xp__company-wrap">
                <span className="xp__company">{x.company}</span>
              </h3>
              <div className="xp__body">
                <p className="xp__role">{x.title}</p>
                <p className="xp__summary">{x.summary}</p>
                <ul className="xp__highlights">
                  {x.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="xp__foot">
        <div data-reveal>
          <h3 className="mono">Education</h3>
          <ul>
            {education.map((e) => (
              <li key={e.school}>
                <span className="xp__edu-year mono">{e.year}</span>
                <span>
                  <strong>{e.school}</strong>
                  <em>{e.detail}</em>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div data-reveal data-reveal-delay="0.1">
          <h3 className="mono">Languages</h3>
          <ul>
            {languages.map((l) => (
              <li key={l}>
                <strong>{l}</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
