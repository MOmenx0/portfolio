import { useMemo, useRef, useState } from 'react';
import { content } from '../../data/portfolio';
import { useGsap } from '../../lib/useGsap';
import { gsap, prefersReducedMotion, revealChildren } from '../../lib/motion';
import './Stack.css';

const CX = 550;
const CY = 420;
const RX = 330;
const RY = 255;
const COL = 84;
const GAP = 31;
const HUB_R = 255;
const VIEWBOX = '-90 30 1280 790';

/** Skills that are used together in real projects, drawn as cross-links between groups. */
const CROSS_LINKS: [string, string][] = [
  ['Entity Framework Core', 'SQL Server'],
  ['Entity Framework Core', 'PostgreSQL'],
  ['ASP.NET Core Web API', 'Angular 16–20'],
  ['RabbitMQ', 'CQRS · MediatR'],
  ['Keycloak · OAuth2', 'Next.js'],
  ['AI Marking API', 'ASP.NET Core Web API'],
  ['Face Recognition', 'Angular 16–20'],
  ['Docker', 'Distributed Systems'],
];

interface SkillNode {
  id: string;
  label: string;
  group: string;
  x: number;
  y: number;
  lx: number;
  ly: number;
  anchor: 'start' | 'end' | 'middle';
}

export function Stack() {
  const root = useRef<HTMLElement>(null);
  const groups = content.skills;
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [hotSkill, setHotSkill] = useState<string | null>(null);
  const [selected, setSelected] = useState(groups[0]?.id ?? '');

  const layout = useMemo(() => {
    const hubs = groups.map((g, i) => {
      const a = (i / groups.length) * Math.PI * 2 - Math.PI / 2;
      return { ...g, a, x: CX + Math.cos(a) * RX, y: CY + Math.sin(a) * RY };
    });
    const skills: SkillNode[] = [];
    hubs.forEach((h) => {
      const cos = Math.cos(h.a);
      // Hubs at the top or bottom fan out to both sides; others list outward in a column.
      const sides: (1 | -1)[] = Math.abs(cos) < 0.3 ? [-1, 1] : [cos > 0 ? 1 : -1];
      const perSide = Math.ceil(h.skills.length / sides.length);
      h.skills.forEach((label, j) => {
        const side = sides[Math.floor(j / perSide)];
        const k = j % perSide;
        const count = Math.min(perSide, h.skills.length - Math.floor(j / perSide) * perSide);
        const x = h.x + side * COL;
        const y = h.y + (k - (count - 1) / 2) * GAP;
        const anchor = side > 0 ? 'start' : 'end';
        skills.push({ id: `${h.id}:${label}`, label, group: h.id, x, y, lx: x + side * 12, ly: y + 5, anchor });
      });
    });
    const byLabel = new Map(skills.map((s) => [s.label, s]));
    const cross = CROSS_LINKS.map(([a, b]) => [byLabel.get(a), byLabel.get(b)] as const).filter(
      (p): p is readonly [SkillNode, SkillNode] => Boolean(p[0] && p[1]),
    );
    return { hubs, skills, cross };
  }, [groups]);

  useGsap(root, (_ctx, el) => {
    revealChildren(el);
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.eco', start: 'top 70%', once: true } });
    tl.from('.eco__core', { scale: 0, transformOrigin: 'center', duration: 1, ease: 'back.out(1.7)' })
      .fromTo('.eco__spoke', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'expo.inOut', stagger: 0.08 }, 0.2)
      .from('.eco__hub', { scale: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: 0.8, ease: 'back.out(2)', stagger: 0.08 }, 0.6)
      .fromTo('.eco__branch', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'expo.out', stagger: 0.012 }, 0.9)
      .from('.eco__skill', { opacity: 0, duration: 0.6, stagger: 0.015 }, 1.1)
      .fromTo('.eco__cross', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'expo.inOut', stagger: 0.1 }, 1.4);
  });

  const focusGroup = activeGroup ?? (hotSkill ? hotSkill.split(':')[0] : null);
  const crossHot = (a: SkillNode, b: SkillNode) => hotSkill === a.id || hotSkill === b.id;
  const sel = groups.find((g) => g.id === selected) ?? groups[0];

  return (
    <section className="section stack" id="stack" ref={root} aria-labelledby="stack-title">
      <div className="stack__head">
        <p className="eyebrow mono" data-reveal>
          <b>04</b> Technical expertise
        </p>
        <h2 id="stack-title" className="stack__title" data-reveal>
          An engineering
          <br />
          <span className="serif">ecosystem,</span> not a list.
        </h2>
        <p className="stack__lead" data-reveal>
          Every node is a tool I have shipped to production. The lines between groups are pairings used together on real
          platforms.
        </p>
      </div>

      <div className="stack__body">
        <div className="eco" aria-hidden="true">
          <svg viewBox={VIEWBOX} className={focusGroup ? 'has-focus' : ''}>
            <defs>
              <radialGradient id="eco-core">
                <stop offset="0" stopColor="#5cf2ff" stopOpacity="0.5" />
                <stop offset="1" stopColor="#5cf2ff" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx={CX} cy={CY} rx={RX} ry={HUB_R} className="eco__orbit" />
            <ellipse cx={CX} cy={CY} rx={RX * 1.6} ry={HUB_R * 1.5} className="eco__orbit eco__orbit--outer" />

            {layout.cross.map(([a, b]) => (
              <path
                key={`${a.id}-${b.id}`}
                d={`M${a.x},${a.y} Q${CX},${CY} ${b.x},${b.y}`}
                pathLength={1}
                className={`eco__cross ${crossHot(a, b) ? 'is-hot' : ''}`}
              />
            ))}

            {layout.hubs.map((h) => (
              <g key={h.id} className={`eco__group ${focusGroup === h.id ? 'is-focus' : ''}`} style={{ ['--c' as string]: h.color }}>
                <line x1={CX} y1={CY} x2={h.x} y2={h.y} pathLength={1} className="eco__spoke" />
                {layout.skills
                  .filter((s) => s.group === h.id)
                  .map((s) => (
                    <g key={s.id}>
                      <line x1={h.x} y1={h.y} x2={s.x} y2={s.y} pathLength={1} className="eco__branch" />
                      <g
                        className={`eco__skill ${hotSkill === s.id ? 'is-hot' : ''}`}
                        onPointerEnter={() => setHotSkill(s.id)}
                        onPointerLeave={() => setHotSkill(null)}
                      >
                        <circle cx={s.x} cy={s.y} r={14} className="eco__hit" />
                        <circle cx={s.x} cy={s.y} r={4.5} className="eco__dot" />
                        <text x={s.lx} y={s.ly} textAnchor={s.anchor}>
                          {s.label}
                        </text>
                      </g>
                    </g>
                  ))}
                <g
                  className="eco__hub"
                  onPointerEnter={() => setActiveGroup(h.id)}
                  onPointerLeave={() => setActiveGroup(null)}
                  onClick={() => setSelected(h.id)}
                >
                  <circle cx={h.x} cy={h.y} r={26} />
                  <circle cx={h.x} cy={h.y} r={36} className="eco__hub-ring" />
                  <text x={h.x} y={h.y + 4} textAnchor="middle">
                    {h.skills.length}
                  </text>
                </g>
              </g>
            ))}

            <g className="eco__core">
              <circle cx={CX} cy={CY} r={90} fill="url(#eco-core)" />
              <circle cx={CX} cy={CY} r={46} className="eco__core-disc" />
              <text x={CX} y={CY - 4} textAnchor="middle" className="eco__core-t1">
                FULL STACK
              </text>
              <text x={CX} y={CY + 14} textAnchor="middle" className="eco__core-t2">
                .NET · ANGULAR
              </text>
            </g>
          </svg>
        </div>

        <div className="stack__panel">
          <div className="stack__tabs" role="tablist" aria-label="Skill groups">
            {groups.map((g) => (
              <button
                key={g.id}
                role="tab"
                id={`tab-${g.id}`}
                aria-selected={selected === g.id}
                aria-controls="stack-tabpanel"
                className={`stack__tab ${selected === g.id ? 'is-on' : ''}`}
                style={{ ['--c' as string]: g.color }}
                onClick={() => setSelected(g.id)}
                onPointerEnter={() => setActiveGroup(g.id)}
                onPointerLeave={() => setActiveGroup(null)}
                onFocus={() => setActiveGroup(g.id)}
                onBlur={() => setActiveGroup(null)}
              >
                <i aria-hidden="true" />
                {g.title}
                <span className="mono">{String(g.skills.length).padStart(2, '0')}</span>
              </button>
            ))}
          </div>
          <div
            className="stack__tabpanel"
            id="stack-tabpanel"
            role="tabpanel"
            aria-labelledby={`tab-${sel.id}`}
            style={{ ['--c' as string]: sel.color }}
            key={sel.id}
          >
            <ul>
              {sel.skills.map((s, i) => (
                <li key={s} style={{ animationDelay: `${i * 40}ms` }}>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Full list for small screens and screen readers */}
      <div className="stack__all">
        {groups.map((g) => (
          <div className="stack__group" key={g.id} style={{ ['--c' as string]: g.color }} data-reveal>
            <h3>
              <i aria-hidden="true" />
              {g.title}
            </h3>
            <ul>
              {g.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
