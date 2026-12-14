import { useEffect, useRef } from 'react';
import { content } from '../../data/portfolio';
import { SplitText } from '../../components/SplitText';
import { Magnetic } from '../../components/Magnetic';
import { gsap, ScrollTrigger, prefersReducedMotion, hasFinePointer, scrollToId } from '../../lib/motion';
import type { HeroScene } from './HeroScene';
import './Hero.css';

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
    const lowPower = window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4;
    let io: IntersectionObserver | undefined;
    let st: ScrollTrigger | undefined;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      sceneRef.current?.setPointer(nx, ny);
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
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

    if (hasFinePointer()) {
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
    }
    window.addEventListener('resize', onResize);
    return () => {
      disposed = true;
      io?.disconnect();
      st?.kill();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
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
      if (prefersReducedMotion()) {
        gsap.set('.hero [data-in]', { opacity: 1, y: 0 });
        gsap.set('.hero__title .split-char', { yPercent: 0 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.fromTo('.hero__canvas', { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 2.4 }, 0)
        .fromTo(
          '.hero__title .split-char',
          { yPercent: 120, rotate: 6 },
          { yPercent: 0, rotate: 0, duration: 1.4, stagger: { each: 0.022 } },
          0.15,
        )
        .fromTo('.hero [data-in]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.7)
        .fromTo('.hero__frame i', { scale: 0 }, { scale: 1, duration: 1, stagger: 0.05 }, 0.5);

      // Scroll-out: headline drifts and fades as the system moves forward
      gsap.to('.hero__content', {
        yPercent: -18,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section className="hero" id="top" ref={root} aria-labelledby="hero-title">
      <div className="hero__canvas-wrap" aria-hidden="true">
        <canvas className="hero__canvas" ref={canvas} />
        <div className="hero__fallback" />
        <div className="hero__spot" />
        <div className="hero__vignette" />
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
