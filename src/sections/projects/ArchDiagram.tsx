import { useMemo, useState } from 'react';
import type { ArchitectureLayer } from '../../data/types';

interface Props {
  layers: ArchitectureLayer[];
  accent: string;
  title: string;
}

const W = 820;
const ROW = 112;
const LABEL_W = 130;
const NODE_H = 40;

interface NodeBox {
  id: string;
  layer: number;
  label: string;
  x: number;
  y: number;
  w: number;
}

/**
 * Interactive layered architecture diagram.
 * Hover or focus a component to trace how it connects to the layers next to it.
 */
export function ArchDiagram({ layers, accent, title }: Props) {
  const [hot, setHot] = useState<string | null>(null);

  const { nodes, links, height } = useMemo(() => {
    const nodes: NodeBox[] = [];
    layers.forEach((layer, li) => {
      const widths = layer.items.map((t) => Math.min(250, 30 + t.length * 8.2));
      const gap = 18;
      const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
      let x = LABEL_W + (W - LABEL_W - total) / 2;
      layer.items.forEach((label, ii) => {
        nodes.push({ id: `${li}-${ii}`, layer: li, label, x, y: 24 + li * ROW, w: widths[ii] });
        x += widths[ii] + gap;
      });
    });
    const links: { from: NodeBox; to: NodeBox; id: string }[] = [];
    for (let li = 0; li < layers.length - 1; li++) {
      const a = nodes.filter((n) => n.layer === li);
      const b = nodes.filter((n) => n.layer === li + 1);
      a.forEach((n) => b.forEach((m) => links.push({ from: n, to: m, id: `${n.id}>${m.id}` })));
    }
    return { nodes, links, height: 24 + (layers.length - 1) * ROW + NODE_H + 24 };
  }, [layers]);

  if (!layers.length) return null;

  const isLinked = (l: { from: NodeBox; to: NodeBox }) => hot !== null && (l.from.id === hot || l.to.id === hot);
  const linkedNodes = new Set<string>();
  if (hot) {
    linkedNodes.add(hot);
    links.forEach((l) => {
      if (l.from.id === hot) linkedNodes.add(l.to.id);
      if (l.to.id === hot) linkedNodes.add(l.from.id);
    });
  }

  return (
    <figure className="arch" style={{ ['--a' as string]: accent }}>
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`Architecture of ${title}`} className={hot ? 'has-hot' : ''}>
        <defs>
          <linearGradient id="arch-fade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.5" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        {layers.map((layer, li) => (
          <g key={layer.label}>
            <line x1={0} x2={W} y1={24 + li * ROW + NODE_H / 2} y2={24 + li * ROW + NODE_H / 2} className="arch__guide" />
            <text x={0} y={24 + li * ROW + NODE_H / 2 + 4} className="arch__layer">
              {String(li + 1).padStart(2, '0')} {layer.label.toUpperCase()}
            </text>
          </g>
        ))}
        {links.map((l) => {
          const x1 = l.from.x + l.from.w / 2;
          const y1 = l.from.y + NODE_H;
          const x2 = l.to.x + l.to.w / 2;
          const y2 = l.to.y;
          const my = (y1 + y2) / 2;
          return (
            <path
              key={l.id}
              d={`M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`}
              className={`arch__link ${isLinked(l) ? 'is-hot' : ''}`}
            />
          );
        })}
        {nodes.map((n) => (
          <g
            key={n.id}
            className={`arch__node ${linkedNodes.has(n.id) ? 'is-hot' : ''}`}
            transform={`translate(${n.x},${n.y})`}
            tabIndex={0}
            role="button"
            aria-label={`${layers[n.layer].label}: ${n.label}`}
            onPointerEnter={() => setHot(n.id)}
            onPointerLeave={() => setHot(null)}
            onFocus={() => setHot(n.id)}
            onBlur={() => setHot(null)}
          >
            <rect width={n.w} height={NODE_H} />
            <text x={n.w / 2} y={NODE_H / 2 + 5} textAnchor="middle">
              {n.label}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mono">Hover or focus a component to trace its connections</figcaption>
    </figure>
  );
}
