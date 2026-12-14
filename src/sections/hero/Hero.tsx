import { useEffect, useRef } from 'react';
import { content } from '../../data/portfolio';
import { SplitText } from '../../components/SplitText';
import { Magnetic } from '../../components/Magnetic';
import { gsap, ScrollTrigger, prefersReducedMotion, hasFinePointer, scrollToId, motionMode } from '../../lib/motion';
import type { HeroScene } from './HeroScene';
import './Hero.css';

/**
 * Floating technical labels around the system. They name tools from the CV only.
 * x/y place them on desktop; mx/my on phones (omit mx to hide one on phones).
 */
const CHIPS: { t: string; x: string; y: string; mx?: string; my?: string; depth: number; tone: string }[] = [
  { t: 'GET /api/exams → 200', x: '36%', y: '19%', depth: 0.6, tone: 'volt' },
  { t: '.NET 10 · Web API', x: '58%', y: '13%', mx: '46%', my: '10.5%', depth: 1, tone: 'ion' },
  { t: 'Angular 20 · Signals', x: '77%', y: '23%', mx: '0%', my: '15.5%', depth: 1.4, tone: 'rose' },
  { t: 'RabbitMQ ▸ publish', x: '66%', y: '37%', mx: '40%', my: '20.5%', depth: 0.8, tone: 'amber' },
  { t: 'Keycloak · OAuth2', x: '86%', y: '41%', depth: 1.2, tone: 'ion' },
];

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HeroScene | null>(null);
  const { profile } = content;

  // WebGL scene (loaded lazily so the first paint stays light)
  useEffect(() => {
    let disposed = false;
    const el = root.current!;
    const reduced = prefersReducedMotion();
    const lowPower = motionMode() !== 'full' || (navigator.hardwareConcurrency ?? 8) <= 4;
    let io: IntersectionObserver | undefined;
    let st: ScrollTrigger | undefined;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      sceneRef.current?.setPointer(nx, ny);
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
      // Floating labels drift against the pointer (depth set per chip in CSS).
      el.style.setProperty('--px', nx.toFixed(3));
      el.style.setProperty('--py', ny.toFixed(3));
    };
    const onLeave = () => sceneRef.current?.clearPointer();
    const onResize = () => sceneRef.current?.resize();

    import('./HeroScene')
      .then(({ HeroScene }) => {
        if (disposed || !canvas.current) return;
        let scene: HeroScene;
        try {
          scene = new HeroScene(canvas.current, { reducedMotion: reduced, lowPower });
        } catch {
          el.classList.add('no-webgl');
          return;
        }
        sceneRef.current = scene;
        io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? scene.start() : scene.stop()), {
          threshold: 0,
        });
        io.observe(el);
        st = ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          onUpdate: (self) => scene.setScroll(self.progress),
        });
        el.classList.add('scene-ready');
      })
      .catch(() => el.classList.add('no-webgl'));

    // Mouse on desktop; on touch screens a finger drag steers the system too.
    if (hasFinePointer() || !reduced) {
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      el.addEventListener('pointerup', onLeave);
    }
    window.addEventListener('resize', onResize);
    return () => {
      disposed = true;
      io?.disconnect();
      st?.kill();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointerup', onLeave);
      window.removeEventListener('resize', onResize);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Entrance sequence and scroll-out
  useEffect(() => {
    if (!ready) return;
    const el = root.current!;
    const ctx = gsap.context(() => {
      const mode = motionMode();
      const live = () => el.classList.add('is-live');

      if (mode === 'reduced') {
        // Fades only: the page still arrives, without anything sliding.
        gsap.set('.hero__title .split-char', { yPercent: 0 });
        gsap
          .timeline({ defaults: { ease: 'power1.out' }, onComplete: live })
          .fromTo('.hero__canvas, .hero__aurora', { opacity: 0 }, { opacity: 1, duration: 1.6 }, 0)
          .fromTo('.hero__title', { opacity: 0 }, { opacity: 1, duration: 1.2 }, 0.1)
          .fromTo('.hero [data-in], .hero__chip', { opacity: 0, y: 0 }, { opacity: 1, duration: 1, stagger: 0.08 }, 0.4);
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: live });
      tl.fromTo('.hero__aurora', { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 2.6 }, 0)
        .fromTo('.hero__canvas', { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 2.4 }, 0)
        .fromTo(
          '.hero__title .split-char',
          { yPercent: 120, rotate: 6 },
          { yPercent: 0, rotate: 0, duration: 1.4, stagger: { each: 0.022 } },
          0.15,
        )
        .fromTo('.hero [data-in]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.7)
        .fromTo(
          '.hero__chip',
          { opacity: 0, scale: 0.6, y: 30 },
          { opacity: 1, scale: 1, y: 0, duration: 1.3, stagger: 0.12, ease: 'back.out(1.6)' },
          0.9,
        )
        .fromTo('.hero__frame i', { scale: 0 }, { scale: 1, duration: 1, stagger: 0.05 }, 0.5)
        // Start the light wave on the outline line while the rest settles.
        .call(live, [], 1.6);

      // Scroll-out: headline drifts and fades as the system moves forward,
      // and the floating labels rise at different speeds (depth on scroll).
      gsap.to('.hero__content', {
        yPercent: -18,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.utils.toArray<HTMLElement>('.hero__chip-pos', el).forEach((chip) => {
        const d = Number(chip.dataset.depth ?? 1);
        gsap.to(chip, {
          yPercent: -220 * d,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
        });
      });
      gsap.to('.hero__aurora', {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section className="hero" id="top" ref={root} aria-labelledby="hero-title">
      <div className="hero__canvas-wrap" aria-hidden="true">
        <div className="hero__aurora">
          <i data-ambient /><i data-ambient /><i data-ambient />
        </div>
        <canvas className="hero__canvas" ref={canvas} />
        <div className="hero__fallback" />
        <div className="hero__spot" />
        <div className="hero__vignette" />
      </div>

      <div className="hero__chips" aria-hidden="true">
        {CHIPS.map((c) => (
          <div
            key={c.t}
            className={`hero__chip-pos ${c.mx ? '' : 'hero__chip-pos--wide'}`}
            data-depth={c.depth}
            style={{
              ['--x' as string]: c.x,
              ['--y' as string]: c.y,
              ['--mx-pos' as string]: c.mx ?? c.x,
              ['--my-pos' as string]: c.my ?? c.y,
              ['--d' as string]: c.depth,
              // Chips near the right edge hang to the left of their point.
              ['--anchor' as string]: parseFloat(c.x) >= 70 ? 1 : 0,
            }}
          >
            <span className="hero__chip-par">
              <span className={`hero__chip mono hero__chip--${c.tone}`} data-ambient>
                <i />
                {c.t}
              </span>
            </span>
          </div>
        ))}
      </div>

      <div className="hero__frame" aria-hidden="true">
        <i /><i /><i /><i />
      </div>

      <div className="hero__meta hero__meta--left mono" aria-hidden="true" data-in>
        <span>30.04°N · 31.23°E</span>
        <span>{profile.location}</span>
      </div>
      <div className="hero__meta hero__meta--right mono" aria-hidden="true" data-in>
        <span>.NET 8–10 · Angular 16–20</span>
        <span>Clients → Gateway → Services → Data</span>
      </div>

      <div className="hero__content">
        {profile.availability && (
          <p className="hero__status mono" data-in>
            <span className="hero__pulse" aria-hidden="true" />
            {profile.availability}
          </p>
        )}

        <SplitText as="h1" id="hero-title" className="hero__title" lines={profile.headline} />

        <div className="hero__bottom">
          <p className="hero__support" data-in>
            <span className="hero__who">{profile.name} — </span>
            {profile.supporting}
          </p>
          <div className="hero__ctas" data-in>
            <Magnetic>
              <a className="btn btn--solid" href="#work" onClick={(e) => { e.preventDefault(); scrollToId('work'); }} data-cursor="View">
                Explore my work <span className="arrow" aria-hidden="true" />
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn" href="#contact" onClick={(e) => { e.preventDefault(); scrollToId('contact'); }} data-cursor="">
                Let’s build something
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <button className="hero__scroll mono" onClick={() => scrollToId('identity')} data-in aria-label="Scroll to the next section">
        <span>Scroll</span>
        <span className="hero__scroll-line" aria-hidden="true" />
      </button>
    </section>
  );
}
