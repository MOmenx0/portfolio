import * as THREE from 'three';

/**
 * Hero WebGL scene: a living topology of a distributed system.
 *  - a ring of client nodes,
 *  - an API gateway core,
 *  - a mesh of services,
 *  - a database cluster,
 *  - data packets travelling along the connections,
 *  - a field of dust particles for depth.
 * The pointer tilts the system and lights up the nodes closest to it.
 */

const ION = new THREE.Color('#5cf2ff');
const VOLT = new THREE.Color('#c8ff4d');
const BONE = new THREE.Color('#ecebe6');
const AMBER = new THREE.Color('#ffb547');

const pointVertex = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aGlow;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uScatter;
  varying vec3 vColor;
  varying float vGlow;
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
  void main() {
    // On scroll the system breaks apart: every point flies outward along its
    // own direction, at its own speed, into a particle field.
    vec3 dir = normalize(position + vec3(0.001));
    float h = hash(position);
    vec3 drift = vec3(hash(position.yzx) - 0.5, hash(position.zxy) - 0.5, h - 0.5);
    vec3 p = position + (dir * (2.0 + h * 7.0) + drift * 6.0) * uScatter;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float pulse = 1.0 + 0.12 * sin(uTime * 1.6 + position.x * 3.0 + position.y * 2.0);
    gl_PointSize = aSize * pulse * (1.0 + aGlow * 1.4) * uPixelRatio * (9.0 / -mv.z);
    vColor = aColor;
    vGlow = aGlow;
  }
`;

const pointFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vGlow;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float core = smoothstep(0.18, 0.0, d);
    float halo = smoothstep(0.5, 0.0, d) * 0.45;
    vec3 col = mix(vColor, vec3(1.0), core * (0.5 + vGlow * 0.5));
    gl_FragColor = vec4(col, (core + halo) * (0.75 + vGlow * 0.6));
  }
`;

interface Edge {
  a: number;
  b: number;
}

export interface HeroSceneOptions {
  reducedMotion: boolean;
  lowPower: boolean;
}

export class HeroScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private system = new THREE.Group();
  private elapsed = 0;
  private last = 0;
  private frame = 0;
  private running = false;
  private disposed = false;

  private nodePositions: THREE.Vector3[] = [];
  private nodeGeom = new THREE.BufferGeometry();
  private glow!: Float32Array;
  private edges: Edge[] = [];
  private edgeMat!: THREE.LineBasicMaterial;
  private packets!: THREE.Points;
  private packetState: { edge: number; t: number; speed: number }[] = [];
  private core!: THREE.Group;
  private dust!: THREE.Points;
  private uniforms = { uPixelRatio: { value: 1 }, uTime: { value: 0 }, uScatter: { value: 0 } };

  private pointer = new THREE.Vector2(0, 0);
  private pointerTarget = new THREE.Vector2(0, 0);
  private pointerActive = false;
  private scrollProgress = 0;
  private tmp = new THREE.Vector3();
  private autoGlow = false;
  private speed = 1;
  private offsetX = 0;
  private offsetY = 0;

  constructor(private canvas: HTMLCanvasElement, private opts: HeroSceneOptions) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !opts.lowPower,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio, opts.lowPower ? 1.5 : 1.75);
    this.renderer.setPixelRatio(dpr);
    this.uniforms.uPixelRatio.value = dpr;

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    this.camera.position.set(0, 0, 11);
    this.scene.add(this.system);
    this.scene.fog = new THREE.Fog(0x060709, 9, 22);

    this.build();
    this.resize();
  }

  private build(): void {
    const rand = mulberry32(7);
    const nodes: { p: THREE.Vector3; size: number; color: THREE.Color }[] = [];

    // 0: gateway core
    nodes.push({ p: new THREE.Vector3(0, 0.2, 0), size: 7, color: ION });

    // clients: ring at the top
    const clientCount = 10;
    const clients: number[] = [];
    for (let i = 0; i < clientCount; i++) {
      const a = (i / clientCount) * Math.PI * 2;
      clients.push(nodes.length);
      nodes.push({ p: new THREE.Vector3(Math.cos(a) * 3.6, 2.6 + Math.sin(a * 2) * 0.15, Math.sin(a) * 1.6), size: 3.2, color: BONE });
    }

    // services: a mesh around the core
    const serviceCount = this.opts.lowPower ? 22 : 30;
    const services: number[] = [];
    for (let i = 0; i < serviceCount; i++) {
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const r = 1.6 + rand() * 1.9;
      const s = Math.sqrt(1 - u * u);
      services.push(nodes.length);
      nodes.push({
        p: new THREE.Vector3(s * Math.cos(th) * r * 1.35, u * 1.1, s * Math.sin(th) * r * 0.8),
        size: 3.6 + rand() * 2.2,
        color: rand() > 0.82 ? VOLT : ION,
      });
    }

    // databases: a cluster at the bottom
    const dbs: number[] = [];
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.25;
      dbs.push(nodes.length);
      nodes.push({ p: new THREE.Vector3(x, -2.7, Math.abs(x) * -0.35), size: 5, color: AMBER });
    }

    // Edges
    const add = (a: number, b: number) => this.edges.push({ a, b });
    clients.forEach((c) => add(c, 0));
    services.forEach((s) => add(0, s));
    services.forEach((s, i) => {
      // connect each service to its two nearest services
      const p = nodes[s].p;
      const near = services
        .filter((o) => o !== s)
        .map((o) => ({ o, d: p.distanceToSquared(nodes[o].p) }))
        .sort((x, y) => x.d - y.d)
        .slice(0, 2);
      near.forEach(({ o }) => o > s && add(s, o));
      if (i % 4 === 0) add(s, dbs[i % dbs.length]);
    });
    dbs.forEach((d, i) => i > 0 && add(dbs[i - 1], d));

    this.nodePositions = nodes.map((n) => n.p);

    // Node points
    const pos = new Float32Array(nodes.length * 3);
    const col = new Float32Array(nodes.length * 3);
    const size = new Float32Array(nodes.length);
    this.glow = new Float32Array(nodes.length);
    nodes.forEach((n, i) => {
      n.p.toArray(pos, i * 3);
      n.color.toArray(col, i * 3);
      size[i] = n.size;
    });
    this.nodeGeom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.nodeGeom.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    this.nodeGeom.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    this.nodeGeom.setAttribute('aGlow', new THREE.BufferAttribute(this.glow, 1));
    const pointMat = new THREE.ShaderMaterial({
      vertexShader: pointVertex,
      fragmentShader: pointFragment,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.system.add(new THREE.Points(this.nodeGeom, pointMat));

    // Edge lines
    const ePos = new Float32Array(this.edges.length * 6);
    this.edges.forEach((e, i) => {
      nodes[e.a].p.toArray(ePos, i * 6);
      nodes[e.b].p.toArray(ePos, i * 6 + 3);
    });
    const eGeom = new THREE.BufferGeometry();
    eGeom.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
    this.edgeMat = new THREE.LineBasicMaterial({
      color: 0x7fd8e6,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.system.add(new THREE.LineSegments(eGeom, this.edgeMat));

    // Core: nested wireframe solids
    this.core = new THREE.Group();
    const outer = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.85, 1)),
      new THREE.LineBasicMaterial({ color: ION, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending }),
    );
    const inner = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.42, 0)),
      new THREE.LineBasicMaterial({ color: VOLT, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending }),
    );
    this.core.add(outer, inner);
    this.core.position.copy(nodes[0].p);
    this.system.add(this.core);

    // Database cylinders (wireframe rings)
    dbs.forEach((d) => {
      const g = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const ring = new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(
            Array.from({ length: 40 }, (_, j) => {
              const a = (j / 40) * Math.PI * 2;
              return new THREE.Vector3(Math.cos(a) * 0.32, 0, Math.sin(a) * 0.12);
            }),
          ),
          new THREE.LineBasicMaterial({ color: AMBER, transparent: true, opacity: 0.35 }),
        );
        ring.position.y = k * 0.16 - 0.16;
        g.add(ring);
      }
      g.position.copy(nodes[d].p);
      this.system.add(g);
    });

    // Packets
    const packetCount = this.opts.lowPower ? 26 : 48;
    const pPos = new Float32Array(packetCount * 3);
    const pCol = new Float32Array(packetCount * 3);
    const pSize = new Float32Array(packetCount);
    const pGlow = new Float32Array(packetCount).fill(0.6);
    for (let i = 0; i < packetCount; i++) {
      this.packetState.push({ edge: Math.floor(rand() * this.edges.length), t: rand(), speed: 0.18 + rand() * 0.35 });
      (rand() > 0.5 ? VOLT : ION).toArray(pCol, i * 3);
      pSize[i] = 2.2;
    }
    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeom.setAttribute('aColor', new THREE.BufferAttribute(pCol, 3));
    pGeom.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));
    pGeom.setAttribute('aGlow', new THREE.BufferAttribute(pGlow, 1));
    this.packets = new THREE.Points(pGeom, pointMat);
    this.system.add(this.packets);
    this.updatePackets(0);

    // Dust
    const dustCount = this.opts.lowPower ? 500 : 1400;
    const dPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dPos[i * 3] = (rand() - 0.5) * 30;
      dPos[i * 3 + 1] = (rand() - 0.5) * 18;
      dPos[i * 3 + 2] = (rand() - 0.5) * 20 - 3;
    }
    const dGeom = new THREE.BufferGeometry();
    dGeom.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    this.dust = new THREE.Points(
      dGeom,
      new THREE.PointsMaterial({
        color: 0x9aa4ad,
        size: 0.025,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    );
    this.scene.add(this.dust);

    this.system.rotation.x = 0.12;
  }

  private updatePackets(dt: number): void {
    const attr = this.packets.geometry.getAttribute('position') as THREE.BufferAttribute;
    this.packetState.forEach((s, i) => {
      s.t += dt * s.speed;
      if (s.t >= 1) {
        s.t = 0;
        s.edge = Math.floor(Math.random() * this.edges.length);
      }
      const e = this.edges[s.edge];
      this.tmp.lerpVectors(this.nodePositions[e.a], this.nodePositions[e.b], s.t);
      attr.setXYZ(i, this.tmp.x, this.tmp.y, this.tmp.z);
    });
    attr.needsUpdate = true;
  }

  private updateGlow(): void {
    const attr = this.nodeGeom.getAttribute('aGlow') as THREE.BufferAttribute;
    const w = this.system.matrixWorld;
    for (let i = 0; i < this.nodePositions.length; i++) {
      let target = 0;
      // Without a pointer (phones, idle desktop) a slow scanning point lights
      // nodes as it passes, so the system never sits still.
      if (this.pointerActive || this.autoGlow) {
        this.tmp.copy(this.nodePositions[i]).applyMatrix4(w).project(this.camera);
        const dx = this.tmp.x - this.pointer.x;
        const dy = (this.tmp.y - this.pointer.y) * 0.7;
        const d = Math.sqrt(dx * dx + dy * dy);
        target = Math.max(0, 1 - d / 0.32);
      }
      this.glow[i] += (target - this.glow[i]) * 0.12;
    }
    attr.needsUpdate = true;
    // Edges brighten a little when the pointer is active.
    // and fade out as the system breaks into particles.
    const targetOpacity = (this.pointerActive ? 0.26 : 0.2) * (1 - Math.min(1, this.uniforms.uScatter.value * 3));
    this.edgeMat.opacity += (targetOpacity - this.edgeMat.opacity) * 0.05;
  }

  setPointer(nx: number, ny: number): void {
    this.pointerTarget.set(nx, ny);
    this.pointerActive = true;
  }

  clearPointer(): void {
    this.pointerActive = false;
    this.pointerTarget.set(0, 0);
  }

  /** 0 at the top of the hero, 1 once it has scrolled out. */
  setScroll(p: number): void {
    this.scrollProgress = p;
    if (!this.running) this.render(0);
  }

  resize(): void {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement ?? this.canvas;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Pull the camera back on narrow screens so the whole system fits.
    this.camera.position.z = w < h ? 13.2 : w < 1100 ? 12 : 11;
    // On wide screens, shift the system to the right so it frames the headline.
    // On phones, lift it into the open space above the headline.
    this.offsetX = w >= 1100 ? 2.6 : 0;
    this.offsetY = w < h ? 3.0 : 0.3;
    this.camera.updateProjectionMatrix();
    if (!this.running) this.render(0);
  }

  private render(dt: number): void {
    const t = this.elapsed;
    this.uniforms.uTime.value = t;
    // Idle wander: when nobody is steering, the target drifts on its own.
    if (!this.pointerActive) {
      this.pointerTarget.set(Math.sin(t * 0.37) * 0.55, Math.sin(t * 0.23 + 1.2) * 0.35);
    }
    this.autoGlow = !this.pointerActive;
    this.pointer.lerp(this.pointerTarget, this.pointerActive ? 0.06 : 0.02);

    this.system.rotation.y = t * 0.14 + this.pointer.x * 0.35;
    this.system.rotation.x = 0.12 - this.pointer.y * 0.18;
    this.core.rotation.x = t * 0.3;
    this.core.rotation.y = t * 0.45;
    this.core.children[1].rotation.z = -t * 0.8;

    const sp = this.scrollProgress;
    // Scatter starts once the hero is a fifth of the way out.
    const sc = Math.max(0, (sp - 0.2) / 0.8);
    this.uniforms.uScatter.value = sc * sc;
    this.core.scale.setScalar(Math.max(0.001, 1 - sc));
    this.camera.position.y = -sp * 1.5;
    this.system.position.set(this.offsetX, this.offsetY + sp * 0.5, sp * 4.5);
    this.system.scale.setScalar(1 + sp * 0.25);
    this.dust.rotation.y = t * 0.01;
    this.dust.position.y = sp * 2;

    this.system.updateMatrixWorld();
    if (dt > 0) this.updatePackets(dt);
    this.updateGlow();
    this.renderer.render(this.scene, this.camera);
  }

  private loop = (): void => {
    if (!this.running || this.disposed) return;
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    this.elapsed += dt * this.speed;
    this.render(dt * this.speed);
    this.frame = requestAnimationFrame(this.loop);
  };

  start(): void {
    if (this.running || this.disposed) return;
    // Reduced motion keeps the scene alive, only much slower.
    this.speed = this.opts.reducedMotion ? 0.35 : 1;
    this.running = true;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  dispose(): void {
    this.stop();
    this.disposed = true;
    this.scene.traverse((obj) => {
      const o = obj as THREE.Mesh;
      o.geometry?.dispose();
      const m = o.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(m)) m.forEach((x) => x.dispose());
      else m?.dispose();
    });
    this.renderer.dispose();
  }
}

/** Small seeded random generator so the layout is the same on every visit. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
