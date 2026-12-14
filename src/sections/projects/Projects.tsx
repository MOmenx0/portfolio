import { useCallback, useRef, useState } from 'react';
import { visibleProjects } from '../../data/portfolio';
import { useGsap } from '../../lib/useGsap';
import { gsap, hasFinePointer, prefersReducedMotion } from '../../lib/motion';
import { ProjectMockup } from './ProjectMockup';
import { CaseStudy } from './CaseStudy';
import './Projects.css';

const pad = (n: number) => String(n).padStart(2, '0');

export function Projects() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const projects = visibleProjects;

  useGsap(root, (_ctx, el) => {
    const mm = gsap.matchMedia();
    const panels = gsap.utils.toArray<HTMLElement>('.panel', el);

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const track = el.querySelector<HTMLElement>('.work__track')!;
      const distance = () => track.scrollWidth - window.innerWidth;
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: '.work__pin',
          pin: true,
          scrub: 0.8,
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const bar = el.querySelector<HTMLElement>('.work__progress i');
            if (bar) bar.style.transform = `scaleX(${self.progress})`;
            const i = Math.min(projects.length - 1, Math.max(0, Math.round(self.progress * projects.length - 0.35)));
            setActive(i);
          },
        },
      });

      panels.forEach((panel) => {
        const st = { trigger: panel, containerAnimation: tween, start: 'left right', end: 'left 30%', scrub: true };
        gsap.fromTo(panel.querySelector('.mock'), { rotateY: -28, xPercent: 18, scale: 0.86 }, { rotateY: 0, xPercent: 0, scale: 1, ease: 'none', scrollTrigger: st });
        gsap.fromTo(panel.querySelector('.panel__name'), { xPercent: 30, opacity: 0.1 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: st });
        gsap.fromTo(panel.querySelectorAll('.mock__layer--front'), { y: 120 }, { y: 0, ease: 'none', scrollTrigger: st });
        gsap.fromTo(panel.querySelector('.panel__index'), { xPercent: -40 }, { xPercent: 40, ease: 'none', scrollTrigger: { ...st, end: 'right left' } });
        // The stack list builds up as each panel slides in.
        gsap.from(panel.querySelectorAll('.panel__stack li'), {
          opacity: 0,
          y: 16,
          duration: 0.7,
          ease: 'back.out(2)',
          stagger: 0.06,
          scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left 65%', once: true },
        });
      });
    });

    // Phones and tablets: every project gets its own staged entrance.
    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      panels.forEach((panel) => {
        const mock = panel.querySelector('.mock');
        // The interface opens like a shutter while it rises into place.
        gsap.fromTo(
          mock,
          { clipPath: 'inset(18% 14% 30% 14%)', y: 70, rotateX: 18, scale: 0.92 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            rotateX: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: panel, start: 'top 95%', end: 'top 25%', scrub: 0.5 },
          },
        );
        gsap.fromTo(
          panel.querySelectorAll('.mock__layer--front'),
          { y: 90, x: 30 },
          { y: 0, x: 0, ease: 'none', scrollTrigger: { trigger: panel, start: 'top 90%', end: 'top 20%', scrub: 0.5 } },
        );
        gsap.fromTo(
          panel.querySelector('.panel__index'),
          { yPercent: 30 },
          { yPercent: -40, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
        const tl = gsap.timeline({ scrollTrigger: { trigger: panel.querySelector('.panel__info'), start: 'top 85%', once: true } });
        // Skip steps whose elements a project doesn't have (no impact list, say).
        const step = (sel: string, vars: gsap.TweenVars, at: number) => {
          const t = panel.querySelectorAll(sel);
          if (t.length) tl.from(t, vars, at);
        };
        step('.panel__cat', { opacity: 0, x: -24, duration: 0.8, ease: 'expo.out' }, 0);
        step('.panel__name', { yPercent: 60, opacity: 0, clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'expo.out' }, 0.08);
        step('.panel__context, .panel__summary', { opacity: 0, y: 24, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.2);
        step('.panel__impact li', { opacity: 0, x: -20, duration: 0.8, ease: 'expo.out', stagger: 0.07 }, 0.35);
        step('.panel__stack li', { opacity: 0, y: 14, scale: 0.9, duration: 0.6, ease: 'back.out(2)', stagger: 0.05 }, 0.45);
        step('.panel__open', { opacity: 0, y: 16, duration: 0.8, ease: 'expo.out' }, 0.6);
      });
    });

    // Reduced motion: no travel, but each project still fades in.
    mm.add('(prefers-reduced-motion: reduce)', () => {
      panels.forEach((panel) => {
        gsap.fromTo(
          panel.querySelectorAll('.panel__info, .panel__stage'),
          { opacity: 0 },
          { opacity: 1, duration: 1.2, ease: 'power1.out', stagger: 0.15, scrollTrigger: { trigger: panel, start: 'top 85%', once: true } },
        );
      });
    });

    // Ambient life inside the mockups, only while a panel is on screen.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting)),
      { threshold: 0.15 },
    );
    panels.forEach((p) => io.observe(p));

    // Pointer tilt on the mockups (desktop only)
    const cleanups: (() => void)[] = [];
    if (hasFinePointer() && !prefersReducedMotion()) {
      panels.forEach((panel) => {
        const stage = panel.querySelector<HTMLElement>('.panel__stage');
        if (!stage) return;
        const layers = stage.querySelectorAll<HTMLElement>('.mock__layer');
        const move = (e: PointerEvent) => {
          const r = stage.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          layers.forEach((l) => {
            const d = Number(l.dataset.depth ?? 1);
            gsap.to(l, { x: x * 26 * d, y: y * 18 * d, rotateY: x * 8, rotateX: -y * 8, duration: 0.8, ease: 'power3.out' });
          });
          stage.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
          stage.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
        };
        const leave = () => gsap.to(layers, { x: 0, y: 0, rotateX: 0, rotateY: 0, duration: 1, ease: 'expo.out' });
        stage.addEventListener('pointermove', move);
        stage.addEventListener('pointerleave', leave);
        cleanups.push(() => {
          stage.removeEventListener('pointermove', move);
          stage.removeEventListener('pointerleave', leave);
        });
      });
    }

    return () => {
      io.disconnect();
      cleanups.forEach((c) => c());
      mm.revert();
    };
  });

  const navigate = useCallback(
    (dir: 1 | -1) => setOpen((o) => (o === null ? o : (o + dir + projects.length) % projects.length)),
    [projects.length],
  );

  const current = projects[active];

  return (
    <section className="work" id="work" ref={root} aria-labelledby="work-title" style={{ ['--a' as string]: current?.accent }}>
      <div className="work__pin">
        <div className="work__track">
          <div className="work__intro">
            <p className="eyebrow mono">
              <b>02</b> Selected work · Highlights
            </p>
            <h2 id="work-title" className="work__title">
              Systems
              <br />
              <span className="serif">in production.</span>
            </h2>
            <p className="work__lead">
              Highlights, not the full list: {pad(projects.length)} of my strongest platforms across government, AI, FinTech,
              healthcare and SaaS. Open any project for its architecture, my contribution and the challenges behind it.
            </p>
            <p className="work__hint mono" aria-hidden="true">
              Scroll to travel <span>→</span>
            </p>
          </div>

          {projects.map((p, i) => (
            <article className="panel" key={p.id} style={{ ['--a' as string]: p.accent }} aria-labelledby={`p-${p.id}`}>
              <span className="panel__index" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <div className="panel__info">
                <p className="panel__cat mono">
                  <span>P/{pad(i + 1)}</span> {p.category}
                </p>
                <h3 className="panel__name" id={`p-${p.id}`}>
                  {p.name}
                </h3>
                <p className="panel__context">{p.context}</p>
                <p className="panel__summary">{p.summary}</p>
                {p.impact.length > 0 && (
                  <ul className="panel__impact">
                    {p.impact.slice(0, 3).map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                )}
                <ul className="panel__stack mono" aria-label="Technologies">
                  {p.stack.slice(0, 6).map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <button className="btn panel__open" onClick={() => setOpen(i)} data-cursor="Open">
                  Open case study <span className="arrow" aria-hidden="true" />
                </button>
              </div>
              <div className="panel__stage" onClick={() => setOpen(i)} data-cursor="Open">
                <ProjectMockup project={p} index={i} />
              </div>
            </article>
          ))}

          <div className="work__outro" aria-hidden="true">
            <span className="serif">More systems</span>
            <span className="mono">in progress</span>
          </div>
        </div>

        <div className="work__hud mono" aria-hidden="true">
          <span>
            {pad(active + 1)} / {pad(projects.length)}
          </span>
          <span className="work__progress">
            <i />
          </span>
          <span className="work__current">{current?.name}</span>
        </div>
      </div>

      <CaseStudy
        project={open === null ? null : projects[open]}
        index={open ?? 0}
        total={projects.length}
        onClose={() => setOpen(null)}
        onNavigate={navigate}
      />
    </section>
  );
}
