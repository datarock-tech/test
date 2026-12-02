'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { finePointer, prefersReduced } from '@/lib/scroll';
import { services } from '@/lib/content';
import { useNav, TLink } from './transition';
import { Icon } from './Icon';

type Pt = [number, number];
type Particle = { x: number; z: number; v: number; s: number; size: number };
type Ripple = { i: number; x: number; z: number; t: number };
type Api = { setActive: (i: number) => void; pointer: (x: number, y: number) => void; leave: () => void; hit: (x: number, y: number) => number; destroy: () => void };

const COLS = [
  ['#E12A56', '#C21F49', '#A0193C', '#FF6B8E'],
  ['#FCB041', '#E0952B', '#C07B1C', '#FFCB78'],
  ['#1DAC92', '#16907A', '#107563', '#4FD6BB'],
  ['#4A4A52', '#3A3A41', '#2C2C32', '#6E6E78']
];

/** Live isometric stack: data particles rise through the four service layers and ripple across them. */
function createStack(cv: HTMLCanvasElement, reduce: boolean): Api {
  const ctx = cv.getContext('2d')!;
  let W = 0, H = 0, S = 0, cx = 0, cy = 0, GAP = 0, T = 0, run = false, raf = 0, last = performance.now();
  let rot = 0, pit = 1, mx = 0, my = 0, hasMouse = false, active = -1;
  const off = [0, 0, 0, 0];
  const polys: Pt[][] = [[], [], [], []];
  const parts: Particle[] = [];
  let rips: Ripple[] = [];

  const sp = document.createElement('canvas');
  sp.width = sp.height = 64;
  {
    const g = sp.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.22, 'rgba(255,232,196,.95)');
    r.addColorStop(0.5, 'rgba(252,176,65,.38)'); r.addColorStop(1, 'rgba(225,42,86,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  }
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const reset = (p: Particle) => { p.x = rnd(-0.8, 0.8); p.z = rnd(-0.8, 0.8); p.v = 0; p.s = rnd(0.00007, 0.00016); p.size = rnd(8, 15); return p; };
  const target = (i: number) => (active < 0 ? 0 : i < active ? -S * 0.16 : i === active ? (active === 0 ? -S * 0.14 : -S * 0.05) : S * 0.08);

  function proj(x: number, z: number, ly: number): Pt {
    const c = Math.cos(rot), s = Math.sin(rot), xr = x * c - z * s, zr = x * s + z * c;
    return [cx + (xr - zr) * S * 0.5, ly + (xr + zr) * S * 0.29 * pit];
  }
  function poly(P: Pt[]) { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let k = 1; k < P.length; k++) ctx.lineTo(P[k][0], P[k][1]); ctx.closePath(); }
  function line(a: Pt, b: Pt) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }

  function slab(i: number, ly: number, t: number) {
    const col = COLS[i], hl = i === active, dim = active >= 0 && !hl;
    const P = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Pt[]).map(([x, z]) => proj(x, z, ly));
    polys[i] = P;
    let f = 0; for (let k = 1; k < 4; k++) if (P[k][1] > P[f][1]) f = k;
    const a = P[(f + 3) % 4], b = P[(f + 1) % 4], F = P[f], back = P[(f + 2) % 4];
    const L = a[0] < b[0] ? a : b, R = L === a ? b : a;
    ctx.globalAlpha = dim ? 0.4 : 1;
    poly([L, F, [F[0], F[1] + T], [L[0], L[1] + T]]); ctx.fillStyle = col[2]; ctx.fill();
    poly([F, R, [R[0], R[1] + T], [F[0], F[1] + T]]); ctx.fillStyle = col[1]; ctx.fill();
    const gr = ctx.createLinearGradient(back[0], back[1], F[0], F[1]);
    gr.addColorStop(0, hl ? col[3] : col[0]); gr.addColorStop(1, col[1]);
    poly(P); ctx.fillStyle = gr; ctx.fill();
    ctx.save(); poly(P); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.lineWidth = 1;
    for (const k of [-0.5, 0, 0.5]) { line(proj(k, -1, ly), proj(k, 1, ly)); line(proj(-1, k, ly), proj(1, k, ly)); }
    for (const r of rips) {
      if (r.i !== i) continue;
      const age = (t - r.t) / 1200; if (age < 0 || age > 1) continue;
      const rad = 0.06 + age * 0.5;
      ctx.beginPath();
      for (let k = 0; k <= 28; k++) {
        const an = (k / 28) * Math.PI * 2, q = proj(r.x + Math.cos(an) * rad, r.z + Math.sin(an) * rad, ly);
        if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]);
      }
      ctx.strokeStyle = `rgba(255,244,230,${(1 - age) * 0.8})`; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();
    poly(P); ctx.strokeStyle = hl ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.2)'; ctx.lineWidth = hl ? 1.6 : 1; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(F[0], F[1]); ctx.lineTo(R[0], R[1]);
    ctx.strokeStyle = hl ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.3)'; ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function particle(p: Particle, ly: number) {
    const q = proj(p.x, p.z, ly), a = Math.sin(p.v * Math.PI), s = p.size * (0.7 + a * 0.5);
    ctx.globalAlpha = a * 0.95;
    ctx.strokeStyle = 'rgba(252,200,140,.45)'; ctx.lineWidth = 1.2;
    line(q, [q[0], q[1] + S * 0.2]);
    ctx.drawImage(sp, q[0] - s / 2, q[1] - s / 2, s, s);
    ctx.globalAlpha = 1;
  }

  function draw(t: number) {
    const dt = Math.min(50, t - last); last = t;
    const rotT = Math.sin(t * 0.00022) * 0.16 + (hasMouse ? mx * 0.5 : 0), pitT = 1 + (hasMouse ? my * 0.25 : 0);
    rot += (rotT - rot) * 0.05; pit += (pitT - pit) * 0.05;
    if (run) for (let i = 0; i < 4; i++) off[i] += (target(i) - off[i]) * 0.08;
    ctx.clearRect(0, 0, W, H);
    const ys = [0, 1, 2, 3].map(i => cy + (i - 1.5) * GAP + off[i] + (run ? Math.sin(t * 0.0011 + i * 1.1) * S * 0.022 : 0));
    const gy = ys[3] + S * 0.75;
    ctx.save(); ctx.translate(cx, gy); ctx.scale(1, 0.42);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, S * 1.4);
    rg.addColorStop(0, 'rgba(29,172,146,.32)'); rg.addColorStop(1, 'rgba(29,172,146,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, S * 1.4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const bottom = ys[3] + GAP * 0.9, top = ys[0] - GAP * 1.3;
    const list: [Particle, number][] = parts.map(p => {
      const prev = bottom + (top - bottom) * p.v;
      if (run) { p.v += p.s * dt; if (p.v >= 1) reset(p); }
      const ly = bottom + (top - bottom) * p.v;
      if (run) for (let i = 0; i < 4; i++) if (prev > ys[i] && ly <= ys[i] && Math.random() < 0.7) rips.push({ i, x: p.x, z: p.z, t });
      return [p, ly];
    });
    rips = rips.filter(r => t - r.t <= 1300);
    list.forEach(([p, ly]) => { if (ly > ys[3]) particle(p, ly); });
    for (let i = 3; i >= 0; i--) {
      slab(i, ys[i], t);
      const upper = i > 0 ? ys[i - 1] : -Infinity;
      list.forEach(([p, ly]) => { if (ly <= ys[i] && ly > upper) particle(p, ly); });
    }
  }

  function resize() {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(r.width < 600 ? 1.5 : 2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = Math.min(W * 0.4, H * 0.29); GAP = S * 0.56; T = S * 0.13; cx = W / 2; cy = H / 2 + S * 0.04;
    const n = W < 520 ? 26 : 52;
    while (parts.length < n) { const p = reset({ x: 0, z: 0, v: 0, s: 0, size: 0 }); p.v = Math.random(); parts.push(p); }
    parts.length = n;
    if (!run) { for (let i = 0; i < 4; i++) off[i] = target(i); draw(performance.now()); }
  }

  const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
  const start = () => { if (run || reduce) return; run = true; last = performance.now(); raf = requestAnimationFrame(loop); };
  const stop = () => { run = false; cancelAnimationFrame(raf); };
  const ro = new ResizeObserver(resize); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())); io.observe(cv);
  const onVis = () => { if (document.hidden) stop(); else { const r = cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < window.innerHeight) start(); } };
  document.addEventListener('visibilitychange', onVis);
  resize();

  const inPoly = (x: number, y: number, P: Pt[]) => {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
    }
    return c;
  };

  return {
    setActive(i) { active = i; if (!run) { for (let k = 0; k < 4; k++) off[k] = target(k); draw(performance.now()); } },
    pointer(x, y) { mx = x; my = y; hasMouse = true; },
    leave() { hasMouse = false; },
    hit(x, y) { for (let i = 0; i < 4; i++) if (polys[i].length && inPoly(x, y, polys[i])) return i; return -1; },
    destroy() { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis); }
  };
}

const CHIP = ['#E12A56', '#FCB041', '#1DAC92', '#6E6E78'];
const CHIP_LABEL = ['Mobile', 'Web', 'Enterprise', 'Cloud'];
const TAGS = [
  { label: 'iOS and Android', c: '#E12A56', depth: 1.5 },
  { label: 'Dashboards', c: '#FCB041', depth: 1.1 },
  { label: 'Integrations', c: '#1DAC92', depth: 0.8 },
  { label: 'Hosting that scales', c: '#8A8A94', depth: 1.3 }
];

export default function HeroStack() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const desc = useRef<HTMLParagraphElement>(null);
  const api = useRef<Api | null>(null);
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const took = useRef(false);
  const [active, setActive] = useState(-1);
  const activeRef = useRef(-1);
  activeRef.current = active;
  const { navigate } = useNav();

  useEffect(() => {
    // The canvas starts once the browser is idle, so the first paint and interactivity come first.
    let cleanup: (() => void) | undefined;
    const init = (): (() => void) | undefined => {
      const cv = canvas.current, st = stage.current; if (!cv || !st) return;
      const reduce = prefersReduced();
      const stack = createStack(cv, reduce);
      api.current = stack;
      if (activeRef.current >= 0) stack.setActive(activeRef.current);
      const hero = st.closest<HTMLElement>('.hero');
      const local = (e: PointerEvent): [number, number] => { const r = st.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      const onMove = (e: PointerEvent) => {
        if (!finePointer()) return;
        const i = stack.hit(...local(e));
        st.style.cursor = i >= 0 ? 'pointer' : '';
        if (i >= 0) { took.current = true; setActive(i); }
      };
      const onClick = (e: PointerEvent) => {
        const i = stack.hit(...local(e));
        if (i >= 0) { took.current = true; setActive(i); navigate(`/services/#${services[i].anchor}`); }
      };
      const movers = tags.current.map((t, k) => t ? { d: TAGS[k].depth, x: gsap.quickTo(t, 'x', { duration: 1.1, ease: 'power3' }), y: gsap.quickTo(t, 'y', { duration: 1.1, ease: 'power3' }) } : null);
      const onHeroMove = (e: PointerEvent) => {
        if (!hero) return;
        const r = hero.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5;
        stack.pointer(mx, my);
        movers.forEach(m => { if (m) { m.x(-mx * 34 * m.d); m.y(-my * 24 * m.d); } });
      };
      const onHeroLeave = () => { stack.leave(); movers.forEach(m => { if (m) { m.x(0); m.y(0); } }); };
      st.addEventListener('pointermove', onMove);
      st.addEventListener('click', onClick as EventListener);
      const parallax = !reduce && finePointer() && hero;
      if (parallax) { hero.addEventListener('pointermove', onHeroMove); hero.addEventListener('pointerleave', onHeroLeave); }

      return () => {
        st.removeEventListener('pointermove', onMove);
        st.removeEventListener('click', onClick as EventListener);
        if (parallax) { hero.removeEventListener('pointermove', onHeroMove); hero.removeEventListener('pointerleave', onHeroLeave); }
        stack.destroy();
      };
    };
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(() => { cleanup = init(); }, { timeout: 900 });
    return () => { cic(id); cleanup?.(); };
  }, [navigate]);

  // The layer cycle runs on its own clock, independent of when the canvas starts.
  useEffect(() => {
    if (prefersReduced()) { setActive(0); return; }
    let cycle = 0;
    const timer = window.setTimeout(() => {
      if (!took.current) setActive(0);
      cycle = window.setInterval(() => { if (!took.current && !document.hidden) setActive(a => (a + 1) % 4); }, 3400);
    }, 2800);
    return () => { window.clearTimeout(timer); window.clearInterval(cycle); };
  }, []);

  useEffect(() => {
    if (active < 0) return;
    api.current?.setActive(active);
    if (desc.current && !prefersReduced()) gsap.fromTo(desc.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
  }, [active]);

  const s = active >= 0 ? services[active] : null;
  return (
    <div>
      <div className="stage" ref={stage}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="ftags" aria-hidden="true">
          {TAGS.map((t, k) => (
            <span key={t.label} ref={el => { tags.current[k] = el; }} className={`ftag t${k}${active === k ? ' on' : ''}`} style={{ ['--c' as string]: t.c }}>
              <span className="ftag-in"><i />{t.label}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="chips" data-hero="">
        <div className="chip-row" role="group" aria-label="Explore our service layers">
          {CHIP_LABEL.map((label, i) => (
            <button key={label} className="chip" type="button" aria-pressed={active === i} style={{ ['--c' as string]: CHIP[i] }}
              onClick={() => { took.current = true; setActive(i); }}>
              <i />{label}
            </button>
          ))}
        </div>
        <p className="chip-desc" ref={desc} aria-live="polite">
          {s ? (
            <><strong>{s.name}.</strong> {s.description} <TLink className="link-arrow" href={`/services/#${s.anchor}`}>Explore<Icon name="arrow" /></TLink></>
          ) : 'Four layers of the same stack, built by one team. Pick a layer to explore it.'}
        </p>
      </div>
    </div>
  );
}
