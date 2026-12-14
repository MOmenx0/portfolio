import { useEffect, useRef, useState } from 'react';
import { SECTIONS } from './sections';
import { ScrollTrigger, gsap, scrollToId, getLenis, prefersReducedMotion } from '../lib/motion';
import { content } from '../data/portfolio';
import './Hud.css';

function cairoTime(): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Cairo',
  }).format(new Date());
}

/** Minimal heads-up display: monogram, live section index, local time and a full-screen menu. */
export function Hud() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState(cairoTime);
  const progress = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const t = window.setInterval(() => setTime(cairoTime()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  // Track the section in view and the overall scroll progress.
  useEffect(() => {
    const triggers = SECTIONS.map((s, i) =>
      ScrollTrigger.create({
        trigger: `#${s.id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setActive(i),
      }),
    );
    const bar = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (progress.current) progress.current.style.transform = `scaleX(${self.progress})`;
      },
    });
    return () => {
      triggers.forEach((t) => t.kill());
      bar.kill();
    };
  }, []);

  // Menu open / close
  useEffect(() => {
    const lenis = getLenis();
    const menu = menuRef.current;
    if (!menu) return;
    if (open) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
      const links = menu.querySelectorAll('.menu__link');
      if (!prefersReducedMotion()) {
        gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'expo.inOut' });
        gsap.fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.35 });
      }
      (links[0] as HTMLElement | undefined)?.focus();
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
    lenis?.start();
    document.body.style.overflow = '';
    return undefined;
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    window.setTimeout(() => scrollToId(id), open ? 250 : 0);
    toggleRef.current?.focus();
  };

  const current = SECTIONS[active];

  return (
    <>
      <header className={`hud ${open || current.id === 'institutions' ? 'hud--light' : ''} ${open ? 'hud--menu' : ''}`}>
        <div className="hud__progress" ref={progress} />
        <button className="hud__mark" onClick={() => go('top')} aria-label={`${content.profile.name}, back to top`} data-cursor="">
          <span className="hud__monogram">AM</span>
          <span className="hud__name">{content.profile.name}</span>
        </button>

        <div className="hud__section mono" aria-hidden="true">
          <span className="hud__index">{String(active).padStart(2, '0')}</span>
          <span className="hud__slash">/</span>
          <span className="hud__label" key={current.id}>{current.label}</span>
        </div>

        <div className="hud__right">
          <span className="hud__time mono" title="Local time in Cairo">
            CAI {time}
          </span>
          <button
            ref={toggleRef}
            className={`hud__menu mono ${open ? 'is-open' : ''}`}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="hud__menu-lines" aria-hidden="true">
              <i />
              <i />
            </span>
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>

      <div
        id="site-menu"
        className={`menu ${open ? 'is-open' : ''}`}
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site sections"
        hidden={!open}
      >
        <nav className="menu__nav">
          <ol>
            {SECTIONS.map((s, i) => (
              <li key={s.id} className="menu__item">
                <button className="menu__link" onClick={() => go(s.id)} data-cursor="Go">
                  <span className="menu__num mono">{String(i).padStart(2, '0')}</span>
                  <span className="menu__text">{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="menu__foot mono">
          <a href={`mailto:${content.profile.email}`}>{content.profile.email}</a>
          <a href={content.profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          {content.profile.github && (
            <a href={content.profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
          )}
        </div>
      </div>
    </>
  );
}
