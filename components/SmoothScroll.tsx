'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { finePointer, prefersReduced } from '@/lib/scroll';

/** Smooth scrolling plus site-wide micro-interactions, set up once via event delegation. */
export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReduced()) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const cleanups: (() => void)[] = [];
    const on = <K extends keyof DocumentEventMap>(type: K, fn: (e: DocumentEventMap[K]) => void) => {
      document.addEventListener(type, fn as EventListener, { passive: true });
      cleanups.push(() => document.removeEventListener(type, fn as EventListener));
    };

    // Button fill grows from where the pointer enters or leaves.
    const setOrigin = (e: PointerEvent) => {
      const b = (e.target as Element | null)?.closest?.<HTMLElement>('.btn');
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty('--x', `${e.clientX - r.left}px`);
      b.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    on('pointerover', setOrigin);
    on('pointerout', setOrigin);

    // Glow-card spotlight (all pointers) and 3D tilt (mouse only).
    const fine = finePointer();
    let tiltEl: HTMLElement | null = null;
    let magEl: HTMLElement | null = null;
    let xTo: ((v: number) => void) | null = null;
    let yTo: ((v: number) => void) | null = null;
    on('pointermove', e => {
      const t = e.target as Element | null;
      const tilt = t?.closest?.<HTMLElement>('[data-tilt]') ?? null;
      if (tilt !== tiltEl) {
        if (tiltEl && fine) gsap.to(tiltEl, { rotationX: 0, rotationY: 0, duration: 1.1, ease: 'elastic.out(1,.5)', overwrite: 'auto' });
        tiltEl = tilt;
      }
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        tilt.style.setProperty('--mx', `${px * 100}%`);
        tilt.style.setProperty('--my', `${py * 100}%`);
        if (fine) gsap.to(tilt, { rotationY: (px - 0.5) * 8, rotationX: (0.5 - py) * 8, transformPerspective: 1000, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
      }
      if (!fine) return;
      const mag = t?.closest?.<HTMLElement>('[data-magnetic]') ?? null;
      if (mag !== magEl) {
        if (magEl) gsap.to(magEl, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.4)', overwrite: 'auto' });
        magEl = mag;
        xTo = mag ? gsap.quickTo(mag, 'x', { duration: 0.6, ease: 'power3.out' }) : null;
        yTo = mag ? gsap.quickTo(mag, 'y', { duration: 0.6, ease: 'power3.out' }) : null;
      }
      if (mag && xTo && yTo) {
        const r = mag.getBoundingClientRect();
        const cx = r.left + r.width / 2 - (Number(gsap.getProperty(mag, 'x')) || 0);
        const cy = r.top + r.height / 2 - (Number(gsap.getProperty(mag, 'y')) || 0);
        xTo((e.clientX - cx) * 0.25);
        yTo((e.clientY - cy) * 0.35);
      }
    });

    // Press feedback: a soft ripple from the exact point of contact.
    const ripple = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.<HTMLElement>('.btn, .chip, .tab-btn, .hs-dot, .nav-btn');
      if (!t) return;
      const r = t.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.4;
      const rp = document.createElement('span');
      rp.className = 'rip';
      rp.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left}px;top:${e.clientY - r.top}px`;
      t.appendChild(rp);
      rp.addEventListener('animationend', () => rp.remove());
    };
    on('pointerdown', ripple);

    // Hero grids light up around the cursor; page-hero artwork leans toward it.
    if (fine) {
      let pend = false, lit: HTMLElement | null = null, lx = 0, ly = 0;
      on('pointermove', e => {
        const t = e.target as Element | null;
        lit = t?.closest?.<HTMLElement>('.hero, .phero') ?? null;
        if (!lit) return;
        const r = lit.getBoundingClientRect(); lx = e.clientX - r.left; ly = e.clientY - r.top;
        const art = lit.querySelector<HTMLElement>('.phero-art');
        if (art) { const mx = lx / r.width - 0.5; gsap.to(art, { x: mx * -40, rotation: mx * 4, duration: 1.2, ease: 'power3', overwrite: 'auto' }); }
        if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; if (lit) { lit.style.setProperty('--hx', `${lx}px`); lit.style.setProperty('--hy', `${ly}px`); } }); }
      });
    }

    // Footer wordmark rises letter by letter.
    const word = gsap.fromTo('.wordmark span', { yPercent: 105 }, {
      yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: '.wordmark', start: 'top 96%', toggleActions: 'play none none reverse' }
    });

    return () => {
      cleanups.forEach(c => c());
      word.scrollTrigger?.kill(); word.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);
  return null;
}
