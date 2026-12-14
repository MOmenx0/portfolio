import { useRef } from 'react';
import { content } from '../../data/portfolio';
import { useGsap } from '../../lib/useGsap';
import { gsap, prefersReducedMotion, revealChildren } from '../../lib/motion';
import './Identity.css';

const STATEMENT =
  'I don’t just write code. I engineer complete software products — from the domain model and the API contract to the last pixel of an accessible interface — for platforms that real institutions depend on.';

/** Only CV-verified figures. */
const FACTS = [
  { value: '4+', label: 'Years building production platforms' },
  { value: '4', label: 'Saudi public-sector platforms' },
  { value: '.NET 10', label: 'Back ends up to the latest .NET' },
  { value: '50', label: 'Trainees taught .NET full stack' },
];

export function Identity() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, (_ctx, el) => {
    revealChildren(el);
    const words = el.querySelectorAll('.identity__statement .w');
    if (prefersReducedMotion()) {
      gsap.set(words, { opacity: 1 });
      return;
    }
    gsap.fromTo(
      words,
      { opacity: 0.12 },
      {
        opacity: 1,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: { trigger: '.identity__statement', start: 'top 80%', end: 'bottom 45%', scrub: true },
      },
    );
    gsap.from('.domain', {
      opacity: 0,
      y: 40,
      duration: 1,
      ease: 'expo.out',
      stagger: { each: 0.06, grid: 'auto', from: 'start' },
      scrollTrigger: { trigger: '.identity__domains', start: 'top 80%', once: true },
    });
    gsap.from('.identity__rule', {
      scaleX: 0,
      transformOrigin: 'left',
      duration: 1.6,
      ease: 'expo.inOut',
      scrollTrigger: { trigger: '.identity__rule', start: 'top 90%', once: true },
    });
  });

  return (
    <section className="section identity" id="identity" ref={root} aria-labelledby="identity-title">
      <div className="identity__head">
        <p className="eyebrow mono" data-reveal>
          <b>01</b> Engineering identity
        </p>
        <h2 id="identity-title" className="sr-only">
          Engineering identity
        </h2>
      </div>

      <p className="identity__statement">
        {STATEMENT.split(' ').map((w, i) => (
          <span className="w" key={i}>
            {w}{' '}
          </span>
        ))}
      </p>

      <div className="identity__split">
        <p className="identity__summary" data-reveal>
          <span className="serif">Software architect & product-minded engineer.</span> {content.profile.summary}
        </p>
        <dl className="identity__facts">
          {FACTS.map((f, i) => (
            <div className="fact" key={f.label} data-reveal data-reveal-delay={i * 0.08}>
              <dt className="mono">{f.label}</dt>
              <dd className="metal">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="identity__rule" aria-hidden="true" />

      <h3 className="identity__subtitle mono" data-reveal>
        System capabilities · {String(content.domains.length).padStart(2, '0')} modules
      </h3>
      <ul className="identity__domains">
        {content.domains.map((d, i) => (
          <li className="domain" key={d.title}>
            <span className="domain__id mono">M/{String(i + 1).padStart(2, '0')}</span>
            <span className="domain__title">{d.title}</span>
            <span className="domain__detail">{d.detail}</span>
            <span className="domain__scan" aria-hidden="true" />
          </li>
        ))}
      </ul>
    </section>
  );
}
