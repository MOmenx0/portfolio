import { useRef } from 'react';
import { content, visibleProjects } from '../../data/portfolio';
import { useGsap } from '../../lib/useGsap';
import { ScrollTrigger, revealChildren } from '../../lib/motion';
import type { Collaboration } from '../../data/types';
import './Institutions.css';

const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

/**
 * The public-sector organizations behind the work, one tile each.
 * A tile shows the official logo when a file is set in the data, otherwise the
 * official name set in type. It links out only when an official site is set,
 * and it names the project on this site that the organization relates to.
 */
export function Institutions() {
  const root = useRef<HTMLElement>(null);
  const { collaborations } = content;
  const items = collaborations.items;
  const hasLogos = items.some((it) => it.logo);

  useGsap(root, (_ctx, el) => {
    revealChildren(el);
    // Each tile draws its frame once it is on screen.
    ScrollTrigger.batch(el.querySelectorAll('.inst__tile'), {
      start: 'top 85%',
      once: true,
      onEnter: (batch) => batch.forEach((t, i) => window.setTimeout(() => t.classList.add('is-in'), i * 120)),
    });
  });

  const projectNames = (it: Collaboration) =>
    it.projectIds.map((id) => visibleProjects.find((p) => p.id === id)?.name).filter(Boolean) as string[];

  return (
    <section className="section inst" id="institutions" ref={root} aria-labelledby="inst-title">
      <header className="inst__head">
        <p className="eyebrow mono" data-reveal>
          <b>03</b> Government
        </p>
        <h2 id="inst-title" className="inst__title">
          Built for
          <br />
          <span className="serif">public institutions.</span>
        </h2>
        <p className="inst__intro" data-reveal>
          {collaborations.intro}
        </p>
      </header>

      <ul className="inst__wall">
        {items.map((it, i) => {
          const names = projectNames(it);
          const body = (
            <>
              {it.photo && <img className="inst__photo" src={asset(it.photo)} alt="" loading="lazy" />}
              <span className="inst__frame" aria-hidden="true">
                <i />
                <i />
              </span>
              <span className="inst__index mono">{String(i + 1).padStart(2, '0')}</span>
              <span className="inst__mark">
                {it.logo ? (
                  <img src={asset(it.logo)} alt={`${it.name} logo`} loading="lazy" />
                ) : (
                  <span className="inst__wordmark">
                    {it.nameAr && (
                      <span className="inst__ar" lang="ar" dir="rtl">
                        {it.nameAr}
                      </span>
                    )}
                    <span className="inst__en">{it.name}</span>
                  </span>
                )}
              </span>
              <span className="inst__meta">
                {it.logo && <span className="inst__name">{it.name}</span>}
                {names.length > 0 && <span className="inst__proj">{names.join(' · ')}</span>}
                <span className="inst__sector mono">
                  {it.sector}
                  {it.url && <span className="inst__out"> · Official site ↗</span>}
                </span>
              </span>
            </>
          );
          return (
            <li key={it.name}>
              {it.url ? (
                <a className="inst__tile is-link" href={it.url} target="_blank" rel="noopener noreferrer" data-cursor="Visit">
                  {body}
                </a>
              ) : (
                <div className="inst__tile">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <footer className="inst__foot" data-reveal>
        <p className="inst__hub mono">
          {collaborations.hub.label} <strong>{collaborations.hub.name}</strong>
        </p>
        <p className="inst__disclaimer">
          {collaborations.disclaimer} {hasLogos ? 'Logos are shown with permission.' : ''}
        </p>
      </footer>
    </section>
  );
}
