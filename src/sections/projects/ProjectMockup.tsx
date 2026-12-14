import type { Project } from '../../data/types';

/**
 * Layered interface mockup for a project.
 * Uses real screenshots from `project.images` when provided; otherwise draws an
 * abstract interface built from the project's own data (no fake metrics).
 */
export function ProjectMockup({ project, index }: { project: Project; index: number }) {
  const base = import.meta.env.BASE_URL;
  const [img1, img2] = project.images;
  const modules = project.architecture.flatMap((l) => l.items).slice(0, 6);

  return (
    <div className="mock" aria-hidden="true" style={{ ['--a' as string]: project.accent }}>
      <div className="mock__glow" />
      <div className="mock__grid" />

      {/* Back layer: architecture card */}
      <div className="mock__layer mock__layer--back" data-depth="0.4">
        <div className="mock__bar">
          <i /><i /><i />
          <span className="mono">architecture.map</span>
        </div>
        <div className="mock__stack">
          {project.architecture.slice(0, 4).map((l, ti) => (
            <div className="mock__tier" key={l.label} style={{ ['--ti' as string]: ti }}>
              <span className="mono">{l.label}</span>
              <div>
                {l.items.slice(0, 3).map((it) => (
                  <b key={it}>{it}</b>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main layer: application window */}
      <div className="mock__layer mock__layer--main" data-depth="1">
        {img1 ? (
          <img src={`${base}${img1}`} alt="" loading="lazy" decoding="async" />
        ) : (
          <>
            <div className="mock__bar">
              <i /><i /><i />
              <span className="mono">{project.id}.app</span>
            </div>
            <div className="mock__app">
              <aside className="mock__side">
                <span className="mock__logo">{project.name.slice(0, 2).toUpperCase()}</span>
                {modules.map((m, i) => (
                  <span key={m} className={`mock__nav ${i === 0 ? 'is-on' : ''}`} style={{ ['--ni' as string]: i }}>
                    <em />
                    {m}
                  </span>
                ))}
              </aside>
              <div className="mock__canvas">
                <div className="mock__title">
                  <span>{project.category}</span>
                  <strong>{project.name}</strong>
                </div>
                <div className="mock__cards">
                  <div className="mock__card mock__card--wide">
                    <svg viewBox="0 0 200 60" preserveAspectRatio="none">
                      <path
                        d={`M0,${40 - (index % 3) * 6} C30,${20 + index * 2} 50,48 80,30 S130,${12 + index * 3} 160,22 S190,8 200,14`}
                        fill="none"
                        stroke="var(--a)"
                        strokeWidth="1.6"
                        vectorEffect="non-scaling-stroke"
                        pathLength={1}
                        className="mock__line"
                      />
                    </svg>
                  </div>
                  <div className="mock__card"><i /><i /><i /></div>
                  <div className="mock__card"><i /><i /></div>
                </div>
                <div className="mock__rows">
                  {[0, 1, 2, 3].map((r) => (
                    <div className="mock__row" key={r} style={{ ['--ri' as string]: r }}>
                      <span /><span /><span />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Front layer: terminal / API window */}
      <div className="mock__layer mock__layer--front" data-depth="1.8">
        {img2 ? (
          <img src={`${base}${img2}`} alt="" loading="lazy" decoding="async" />
        ) : (
          <>
            <div className="mock__bar">
              <i /><i /><i />
              <span className="mono">stack</span>
            </div>
            <pre className="mock__code">
              {project.stack.slice(0, 6).map((s, i) => (
                <span key={s} style={{ ['--li' as string]: i }}>
                  <em>{String(i + 1).padStart(2, '0')}</em> {s}
                  {'\n'}
                </span>
              ))}
              <b className="mock__caret" />
            </pre>
          </>
        )}
      </div>
    </div>
  );
}
