import { gsap, ScrollTrigger, motionMode, type MotionMode } from './motion';

/**
 * Scroll-linked 3D scene changes between sections.
 *
 * Every boundary has its own choreography. While the next section rises into
 * view, the one it replaces recedes into depth (with its own layers pulling
 * apart) and the new one settles out of depth (its layers converging). Both
 * sides are driven by the same scroll progress, so scrolling backwards plays
 * the change backwards.
 *
 * - full (desktop with a mouse): every layer, full depth and angles.
 * - lite (phones and tablets): the same scenes with fewer layers, shallower
 *   angles, no blur, and a shorter scroll window.
 * - reduced (prefers-reduced-motion): no movement, only a gentle dim.
 */

/** A transform state. x and y are percents of the element's own size, z in px, angles in degrees. */
interface T {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  s?: number;
  o?: number;
}

interface Layer {
  sel: string;
  /** For the outgoing side: the state reached at the end. For the incoming side: the state it starts from. */
  t: T;
  /** 0–0.8: how far the elements in this layer are staggered across the scroll window. */
  spread?: number;
  /** Extra random depth per element (0–1), so a group breaks into separate planes. */
  scatter?: number;
  /** Keep this layer on phones and tablets. */
  lite?: boolean;
  /** Only the first n matching elements. */
  max?: number;
}

interface Scene {
  /** The incoming section. The outgoing one is the section right before it. */
  to: string;
  out: { whole: T; lag?: number; origin?: string; layers?: Layer[] };
  in: { whole: T; origin?: string; layers?: Layer[] };
  onProgress?: (p: number) => void;
}

const SCENES: Scene[] = [
  // Hero → Identity: the hero falls back into the particle field and the
  // statement surfaces word by word out of the depth.
  {
    to: '#identity',
    out: {
      whole: { z: -260, rx: 10, s: 0.96 },
      lag: 0.35,
      layers: [
        { sel: '.hero__content', t: { z: -520, rx: 16 }, lite: true },
        { sel: '.hero__chip-pos', t: { z: 380 }, scatter: 1, spread: 0.3 },
      ],
    },
    in: {
      whole: { rx: 12, z: -180 },
      origin: '50% 0%',
      layers: [
        { sel: '.identity__head', t: { z: -700, x: -6 }, lite: true },
        { sel: '.identity__statement .w', t: { z: -1100, rx: -35 }, scatter: 1, spread: 0.55, lite: true, max: 40 },
      ],
    },
  },
  // Identity → Work: the capability modules pull in towards one point like
  // nodes of an architecture, and the showcase opens out of that point.
  {
    to: '#work',
    out: {
      whole: { z: -200, s: 0.95 },
      lag: 0.3,
      layers: [
        { sel: '.domain', t: { z: -600, s: 0.35, rz: 8 }, scatter: 1, spread: 0.35, lite: true },
        { sel: '.identity__facts', t: { z: -400, rx: 30 } },
      ],
    },
    in: {
      whole: { z: -320, s: 0.9 },
      origin: '50% 0%',
      layers: [
        { sel: '.work__title', t: { z: -900, rx: 25 }, lite: true },
        { sel: '.work__lead', t: { z: -500, y: 40 }, lite: true },
        { sel: '.panel:first-of-type .panel__stage', t: { z: -1200, rx: 50 }, lite: true },
      ],
    },
  },
  // Work → Saudi: the last project splits into its layers and the emblem
  // stage rises flat from below like a disc turning to face the viewer.
  {
    to: '#saudi',
    out: {
      whole: { z: -240, ry: -8 },
      lag: 0.3,
      layers: [
        { sel: '.work__outro, .panel:last-of-type .panel__info', t: { z: -300, x: -10 }, lite: true },
        { sel: '.mock__layer', t: { z: 420 }, scatter: 1, spread: 0.3, max: 12 },
      ],
    },
    in: {
      whole: { rx: 8 },
      origin: '50% 0%',
      layers: [
        { sel: '.sa__stage', t: { rx: 72, z: -900, s: 0.7 }, lite: true },
        { sel: '.sa__copy', t: { z: -400, y: 30 }, lite: true },
      ],
    },
  },
  // Saudi → Institutions: the emblem spins away on its axis and the
  // organization tiles fall into place out of the depth, one after another.
  {
    to: '#institutions',
    out: {
      whole: { z: -200, s: 0.95 },
      lag: 0.3,
      layers: [
        { sel: '.sa__stage', t: { ry: 80, z: -500 }, lite: true },
        { sel: '.sa__copy', t: { z: -300, y: -20 } },
      ],
    },
    in: {
      whole: { ry: 10, z: -200 },
      origin: '0% 0%',
      layers: [
        { sel: '.inst__title', t: { z: -800, ry: 30 }, lite: true },
        { sel: '.inst__tile', t: { z: -900, rx: 40, ry: -20 }, scatter: 0.6, spread: 0.45, lite: true },
        { sel: '.inst__intro', t: { z: -500, x: 12 } },
      ],
    },
  },
  // Institutions → Stack: the organization tiles drift apart in depth and
  // the technology map tilts up from a flat plane.
  {
    to: '#stack',
    out: {
      whole: { z: -220, rx: 8 },
      lag: 0.3,
      layers: [
        { sel: '.inst__tile', t: { z: -700, rx: -30 }, scatter: 1, spread: 0.3, lite: true },
        { sel: '.inst__foot', t: { z: -300, y: -30 } },
      ],
    },
    in: {
      whole: { z: -150 },
      origin: '50% 0%',
      layers: [
        { sel: '.stack__head', t: { z: -600, ry: -25 }, lite: true },
        { sel: '.eco', t: { rx: 70, z: -800, s: 0.8 }, lite: true },
        { sel: '.stack__panel', t: { z: -500, ry: 20 } },
      ],
    },
  },
  // Stack → Process: the map lies down to become the floor, and the
  // pipeline swings in from the side like a door opening.
  {
    to: '#process',
    out: {
      whole: { z: -160 },
      lag: 0.3,
      layers: [
        { sel: '.eco', t: { rx: 75, z: -300, y: 30 }, lite: true },
        { sel: '.stack__head', t: { z: -500, x: -15 } },
      ],
    },
    in: {
      whole: { ry: -14, z: -200 },
      origin: '100% 0%',
      layers: [
        { sel: '.process__title', t: { z: -700, x: 20 }, lite: true },
        { sel: '.pipe, .psteps', t: { ry: -55, z: -400 }, lite: true },
      ],
    },
  },
  // Process → Experience: the pipeline swings away and the career entries
  // stack up out of the depth one after another into a timeline.
  {
    to: '#experience',
    out: {
      whole: { ry: 12, z: -260 },
      lag: 0.3,
      origin: '0% 100%',
      layers: [{ sel: '.process__stage, .psteps', t: { ry: 40, z: -300 }, lite: true }],
    },
    in: {
      whole: { rx: 10 },
      origin: '50% 0%',
      layers: [
        { sel: '.xp__title', t: { z: -800, rx: 20 }, lite: true },
        { sel: '.xp__item', t: { z: -1000, rx: -25, y: 20 }, spread: 0.6, lite: true },
      ],
    },
  },
  // Experience → Contact: everything recedes into the dark and the closing
  // line arrives from far away, larger than life.
  {
    to: '#contact',
    out: {
      whole: { z: -420, s: 0.88 },
      lag: 0.4,
      layers: [{ sel: '.xp__item', t: { z: -400 }, scatter: 1, spread: 0.3, lite: true }],
    },
    in: {
      whole: { z: -100 },
      origin: '50% 0%',
      layers: [
        { sel: '.contact__title', t: { z: -1600, s: 1.3 }, lite: true },
        { sel: '.contact__floor', t: { y: 40 } },
      ],
    },
  },
];

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t;
// Deterministic per-element randomness so the planes are the same on every visit.
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function scaled(t: T, k: number): T {
  const m = (v?: number) => (v === undefined ? undefined : v * k);
  return {
    x: m(t.x),
    y: m(t.y),
    z: m(t.z),
    rx: m(t.rx),
    ry: m(t.ry),
    rz: m(t.rz),
    s: t.s === undefined ? undefined : 1 + (t.s - 1) * k,
    o: t.o,
  };
}

/** Sets a section's own transform. Clears it entirely at rest, so pinned children keep working. */
function setWhole(el: HTMLElement, t: T, amount: number, lagPx: number, persp: number): void {
  if (amount <= 0.004) {
    el.style.transform = '';
    el.style.willChange = '';
    return;
  }
  const a = amount;
  const s = 1 + ((t.s ?? 1) - 1) * a;
  el.style.willChange = 'transform';
  el.style.transform =
    `translate3d(0, ${(lagPx * a).toFixed(1)}px, 0) perspective(${persp}px) ` +
    `translateZ(${((t.z ?? 0) * a).toFixed(1)}px) rotateX(${((t.rx ?? 0) * a).toFixed(2)}deg) ` +
    `rotateY(${((t.ry ?? 0) * a).toFixed(2)}deg) rotateZ(${((t.rz ?? 0) * a).toFixed(2)}deg) scale(${s.toFixed(4)})`;
}

interface Bound {
  els: HTMLElement[];
  layer: Layer;
  t: T;
}

function bindLayers(root: HTMLElement, layers: Layer[] | undefined, mode: MotionMode, k: number): Bound[] {
  if (!layers) return [];
  return layers
    .filter((l) => mode === 'full' || l.lite)
    .map((layer) => {
      let els = Array.from(root.querySelectorAll<HTMLElement>(layer.sel));
      if (layer.max) els = els.slice(0, layer.max);
      if (mode === 'lite') els = els.slice(0, Math.min(els.length, layer.max ? Math.ceil(layer.max / 2) : 12));
      return { els, layer, t: scaled(layer.t, k) };
    })
    .filter((b) => b.els.length > 0);
}

/** Maps a state to GSAP properties at a given amount (0 = rest), touching only the keys the state uses. */
function props(t: T, a: number, zr: number): gsap.TweenVars {
  const v: gsap.TweenVars = {};
  if (t.x !== undefined) v.xPercent = t.x * a;
  if (t.y !== undefined) v.yPercent = t.y * a;
  if (t.z !== undefined) v.z = t.z * a * zr;
  if (t.rx !== undefined) v.rotationX = t.rx * a;
  if (t.ry !== undefined) v.rotationY = t.ry * a;
  if (t.rz !== undefined) v.rotationZ = t.rz * a * zr;
  if (t.s !== undefined) v.scale = 1 + (t.s - 1) * a;
  if (t.o !== undefined) v.opacity = 1 + (t.o - 1) * a;
  return v;
}

/** out: amount rises 0→1 with p. in: amount falls 1→0 with p. */
function setLayers(bound: Bound[], p: number, direction: 'out' | 'in'): void {
  bound.forEach(({ els, layer, t }) => {
    const n = els.length;
    const spread = Math.min(layer.spread ?? 0, 0.8);
    els.forEach((el, i) => {
      const d = n > 1 ? (spread * i) / (n - 1) : 0;
      const local = clamp((p - d) / (1 - spread));
      const a = direction === 'out' ? easeIn(local) : 1 - easeOut(local);
      const zr = layer.scatter ? 1 + (rand(i + 1) - 0.5) * 2 * layer.scatter : 1;
      gsap.set(el, { transformPerspective: 900, ...props(t, a, zr) });
    });
  });
}

function resetLayers(bound: Bound[]): void {
  bound.forEach(({ els, t }) => gsap.set(els, props(t, 0, 1)));
}

/** Starts every scene change. Returns a cleanup. */
export function initScenes(): () => void {
  const mode = motionMode();
  // Phones get nearly the full depth; reduced motion keeps a soft, scroll-led
  // version of the same move (no layers, no spin), so the depth still reads.
  const k = mode === 'full' ? 1 : mode === 'lite' ? 0.9 : 0.3;
  const persp = mode === 'full' ? 1400 : 1100;
  const triggers: ScrollTrigger[] = [];
  const touched: HTMLElement[] = [];
  const shades: HTMLElement[] = [];
  const bounds: Bound[] = [];

  // Every section sits on its own opaque plane, later ones above earlier ones,
  // so the incoming section always covers the one receding behind it.
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section'));
  sections.forEach((sec, i) => {
    sec.classList.add('scene');
    sec.style.zIndex = String(i + 1);
    const shade = document.createElement('span');
    shade.className = 'scene-shade';
    shade.setAttribute('aria-hidden', 'true');
    sec.append(shade);
    shades.push(shade);
  });

  SCENES.forEach((scene) => {
    const to = document.querySelector<HTMLElement>(scene.to);
    const from = to?.previousElementSibling as HTMLElement | null;
    if (!to || !from || from.tagName !== 'SECTION') return;
    const shade = from.querySelector<HTMLElement>(':scope > .scene-shade');

    const outLayers = mode === 'reduced' ? [] : bindLayers(from, scene.out.layers, mode, k);
    const inLayers = mode === 'reduced' ? [] : bindLayers(to, scene.in.layers, mode, k);
    bounds.push(...outLayers, ...inLayers);
    touched.push(from, to);
    from.style.transformOrigin = scene.out.origin ?? '50% 100%';
    to.style.transformOrigin = scene.in.origin ?? '50% 0%';
    const calm = (t: T): T => (mode === 'reduced' ? { z: t.z ?? -300, s: t.s ?? 0.94 } : t);
    // On phones a section is taller than the screen, so most of a move happens
    // out of sight. Push the planes harder there so the turn reads in the part
    // that is on screen: the old section folds back and shrinks, the new one
    // rises out of the depth tilted toward the viewer.
    const phone = (t: T, dir: 'out' | 'in'): T =>
      mode !== 'lite'
        ? t
        : dir === 'out'
          ? { ...t, z: Math.min(t.z ?? 0, -380), rx: t.rx ?? 18, s: Math.min(t.s ?? 1, 0.84) }
          : { ...t, z: Math.min(t.z ?? 0, -420), rx: t.rx ?? -22, s: Math.min(t.s ?? 1, 0.9) };
    const outWhole = scaled(phone(calm(scene.out.whole), 'out'), k);
    const inWhole = scaled(phone(calm(scene.in.whole), 'in'), k);

    const apply = (p: number) => {
      const po = easeIn(p);
      const pi = 1 - easeOut(p);
      setWhole(from, outWhole, po, (scene.out.lag ?? 0) * window.innerHeight * 0.6, persp);
      setWhole(to, inWhole, pi, 0, persp);
      setLayers(outLayers, p, 'out');
      setLayers(inLayers, p, 'in');
      if (shade) shade.style.opacity = (po * 0.85).toFixed(3);
      scene.onProgress?.(p);
    };

    triggers.push(
      ScrollTrigger.create({
        trigger: to,
        start: 'top bottom',
        end: 'top top',
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      }),
    );
  });

  return () => {
    triggers.forEach((t) => t.kill());
    resetLayers(bounds);
    touched.forEach((el) => {
      el.style.transform = '';
      el.style.willChange = '';
      el.style.transformOrigin = '';
    });
    sections.forEach((sec) => {
      sec.classList.remove('scene');
      sec.style.zIndex = '';
    });
    shades.forEach((s) => s.remove());
  };
}
