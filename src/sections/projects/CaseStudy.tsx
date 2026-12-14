import { useEffect, useRef } from 'react';
import type { Project } from '../../data/types';
import { ArchDiagram } from './ArchDiagram';
import { getLenis, gsap, prefersReducedMotion } from '../../lib/motion';

interface Props {
  project: Project | null;
  index: number;
  total: number;
  onClose: () => void;
  onNavigate: (dir: 1 | -1) => void;
}

/** Full-screen case study for one project, built on the native <dialog> element. */
export function CaseStudy({ project, index, total, onClose, onNavigate }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = dialog.current!;
    if (project && !d.open) {
      d.showModal();
      getLenis()?.stop();
      document.body.style.overflow = 'hidden';
    }
    if (!project && d.open) d.close();
  }, [project]);

  useEffect(() => {
    if (!project || !body.current) return;
    body.current.scrollTop = 0;
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      body.current.querySelectorAll('[data-cs]'),
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05 },
    );
  }, [project]);

  const handleClose = () => {
    getLenis()?.start();
    document.body.style.overflow = '';
    onClose();
  };

  return (
    <dialog
      ref={dialog}
      className="cs"
      aria-labelledby="cs-title"
      onClose={handleClose}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      data-lenis-prevent
      style={{ ['--a' as string]: project?.accent ?? 'var(--ion)' }}
    >
      {project && (
        <div className="cs__body" ref={body}>
          <header className="cs__top">
            <span className="mono">
              Case study {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <div className="cs__actions">
              <button className="cs__nav mono" onClick={() => onNavigate(-1)} aria-label="Previous project">
                ← Prev
              </button>
              <button className="cs__nav mono" onClick={() => onNavigate(1)} aria-label="Next project">
                Next →
              </button>
              <button className="cs__close mono" onClick={handleClose} autoFocus>
                Close ✕
              </button>
            </div>
          </header>

          <div className="cs__hero" data-cs>
            <p className="cs__cat mono">{project.category}</p>
            <h2 id="cs-title" className="cs__title">
              {project.name}
            </h2>
            <p className="cs__context">{project.context}</p>
          </div>

          <dl className="cs__meta" data-cs>
            <div>
              <dt className="mono">Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt className="mono">Stack</dt>
              <dd>{project.stack.join(' · ')}</dd>
            </div>
          </dl>

          <div className="cs__grid">
            <section className="cs__block" data-cs>
              <h3 className="mono">What it does</h3>
              <p>{project.summary}</p>
            </section>
            {project.problem && (
              <section className="cs__block" data-cs>
                <h3 className="mono">The problem</h3>
                <p>{project.problem}</p>
              </section>
            )}
          </div>

          {project.architecture.length > 0 && (
            <section className="cs__arch" data-cs>
              <h3 className="mono">Architecture</h3>
              <ArchDiagram layers={project.architecture} accent={project.accent} title={project.name} />
            </section>
          )}

          <div className="cs__grid">
            <section className="cs__block" data-cs>
              <h3 className="mono">My contribution</h3>
              <ol className="cs__list">
                {project.contribution.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ol>
            </section>
            {project.challenges.length > 0 && (
              <section className="cs__block" data-cs>
                <h3 className="mono">Engineering challenges</h3>
                <ol className="cs__list">
                  {project.challenges.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          {project.impact.length > 0 && (
            <section className="cs__impact" data-cs>
              <h3 className="mono">Verified outcomes</h3>
              <ul>
                {project.impact.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </section>
          )}

          {project.links.length > 0 && (
            <section className="cs__links" data-cs>
              {project.links.map((l) => (
                <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">
                  {l.label} <span className="arrow" aria-hidden="true" />
                </a>
              ))}
            </section>
          )}
        </div>
      )}
    </dialog>
  );
}
