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
      });
    });

    mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
      if (prefersReducedMotion()) return;
      panels.forEach((panel) => {
        gsap.from(panel.querySelectorAll('.panel__info > *'), {
          opacity: 0,
          y: 30,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.06,
          scrollTrigger: { trigger: panel, start: 'top 80%', once: true },
        });
        gsap.fromTo(panel.querySelector('.mock'), { y: 60, rotateX: 14 }, { y: 0, rotateX: 0, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top 30%', scrub: true } });
      });
    });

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
              <b>02</b> Selected work
            </p>
            <h2 id="work-title" className="work__title">
              Systems
              <br />
              <span className="serif">in production.</span>
            </h2>
            <p className="work__lead">
              {pad(projects.length)} platforms across government, AI, FinTech, healthcare and SaaS — each one engineered end to end.
              Open any project for its architecture, my contribution and the challenges behind it.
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
