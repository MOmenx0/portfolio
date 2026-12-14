import { useRef, useState } from 'react';
import { content } from '../../data/portfolio';
import { SplitText } from '../../components/SplitText';
import { Magnetic } from '../../components/Magnetic';
import { useGsap } from '../../lib/useGsap';
import { gsap, prefersReducedMotion, scrollToId } from '../../lib/motion';
import './Contact.css';

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const { profile } = content;
  const [copied, setCopied] = useState(false);

  useGsap(root, (_ctx, el) => {
    if (prefersReducedMotion()) {
      gsap.from('.contact__title, .contact [data-c]', {
        opacity: 0,
        duration: 1.2,
        ease: 'power1.out',
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 70%', once: true },
      });
      return;
    }
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 60%', once: true } });
    tl.from('.contact__title .split-char', { yPercent: 120, duration: 1.3, ease: 'expo.out', stagger: 0.018 })
      .from('.contact [data-c]', { opacity: 0, y: 30, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.5);
    gsap.fromTo(
      '.contact__floor',
      { rotateX: 82, opacity: 0 },
      { rotateX: 68, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: true } },
    );
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const year = new Date().getFullYear();

  return (
    <section className="contact" id="contact" ref={root} aria-labelledby="contact-title">
      <div className="contact__floor" aria-hidden="true" />
      <div className="contact__horizon" aria-hidden="true" />

      <div className="contact__inner">
        <p className="eyebrow mono" data-c>
          <b>07</b> Contact
        </p>
        <SplitText as="h2" id="contact-title" className="contact__title" lines={['HAVE A COMPLEX IDEA?', 'LET’S ENGINEER IT.']} />

        <div className="contact__mail" data-c>
          <Magnetic strength={0.15}>
            <a className="contact__email" href={`mailto:${profile.email}`} data-cursor="Write">
              {profile.email}
            </a>
          </Magnetic>
          <button className="contact__copy mono" onClick={copy} aria-live="polite">
            {copied ? 'Copied ✓' : 'Copy email'}
          </button>
        </div>

        <div className="contact__row" data-c>
          <Magnetic>
            <a className="btn btn--solid" href={`mailto:${profile.email}?subject=${encodeURIComponent('Project inquiry')}`} data-cursor="">
              Start a conversation <span className="arrow" aria-hidden="true" />
            </a>
          </Magnetic>
          <ul className="contact__links">
            <li>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" data-cursor="">
                <span className="mono">01</span> LinkedIn <span aria-hidden="true">↗</span>
              </a>
            </li>
            {profile.github && (
              <li>
                <a href={profile.github} target="_blank" rel="noreferrer" data-cursor="">
                  <span className="mono">02</span> GitHub <span aria-hidden="true">↗</span>
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <footer className="footer mono">
        <span>
          © {year} {profile.name}
        </span>
        <span className="footer__mid">{profile.location} · Built with React, GSAP &amp; Three.js</span>
        <button onClick={() => scrollToId('top')}>Back to top ↑</button>
      </footer>
    </section>
  );
}
