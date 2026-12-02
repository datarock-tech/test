'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { prefersReduced } from '@/lib/scroll';
import { onReveal } from './transition';

type WithTrigger = HTMLElement & { _st?: ScrollTrigger | null };
const QUERIES = { desk: '(min-width: 1024px)', mob: '(max-width: 1023.98px)' };

/** Yield to the browser between setup batches so start-up never blocks input for long. */
function later(fn: () => void) {
  const sch = (window as unknown as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (sch?.yield) sch.yield().then(fn); else setTimeout(fn, 0);
}

/** Builds the entrance and scroll animations for whichever page is on screen. */
export default function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const view = document.getElementById('main');
    if (!view) return;
    const all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = view) => Array.from(root.querySelectorAll<T>(sel));
    const one = <T extends Element = HTMLElement>(sel: string, root: ParentNode = view) => root.querySelector<T>(sel);

    // Decorative CSS animations pause while their section is off-screen.
    const offIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '150px 0px' });
    [...all('section'), ...Array.from(document.querySelectorAll('footer.ftr'))].forEach(s => offIO.observe(s));

    if (prefersReduced()) {
      all('.proc-step').forEach(s => s.classList.add('on'));
      all('.proc-fill').forEach(f => { f.style.transform = 'none'; });
      all('.hs-panel').forEach(p => p.classList.add('is-active'));
      return () => offIO.disconnect();
    }

    // Hero entrance, played when the curtain lifts (or immediately when there is no curtain).
    const intro = gsap.timeline({ paused: true });
    const hero = one('.hero, .phero');
    if (hero) {
      const small = window.matchMedia('(max-width: 767.98px)').matches;
      const chars = all('h1 .ch', hero);
      if (chars.length) intro.fromTo(chars,
        { yPercent: small ? 55 : 118, rotationX: small ? -35 : -75, opacity: small ? 0.3 : 0, transformPerspective: 700, transformOrigin: '50% 100%' },
        { yPercent: 0, rotationX: 0, opacity: 1, duration: small ? 0.9 : 1.15, ease: 'expo.out', stagger: small ? 0.01 : 0.016 });
      const hl = one<SVGPathElement>('.hl-line path', hero);
      if (hl) intro.fromTo(hl, { strokeDasharray: 320, strokeDashoffset: 320 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power3.inOut' }, '-=.55');
      const items = all('[data-hero]', hero);
      if (items.length) intro.fromTo(items, { y: 30, opacity: 0.3 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: 0.08 }, '-=.95');
      const art = one('.stage, .phero-art', hero);
      if (art) intro.fromTo(art, { opacity: 0, scale: 0.88, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 1.8, ease: 'expo.out' }, 0.05);
      const tags = all('.ftag-in', hero);
      if (tags.length) intro.fromTo(tags, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.8)', stagger: 0.12, clearProps: 'scale' }, 0.9);
      const cue = one('.scroll-cue', hero);
      if (cue) intro.fromTo(cue, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 1.4);
    }

    // Each section's animations are built only when the visitor approaches it (one screen ahead).
    // Nothing is built up front for sections far down the page, which keeps start-up light.
    const setup = (scope: HTMLElement, desk: boolean): (() => void) | void => {
      const pick = <T extends Element = HTMLElement>(sel: string) =>
        [...(scope.matches(sel) ? [scope as unknown as T] : []), ...Array.from(scope.querySelectorAll<T>(sel))];
      const cleanups: (() => void)[] = [];

      // Services showcase: scrolls sideways inside a sticky viewport (desktop). Sticky, not pinned: no layout shift.
      pick<WithTrigger>('.hs').forEach(hs => {
        const panels = all('.hs-panel', hs), dots = all('.hs-dot', hs);
        const setPanel = (k: number) => { panels.forEach((p, i) => p.classList.toggle('is-active', i === k)); dots.forEach((d, i) => d.classList.toggle('on', i === k)); };
        if (!desk) { panels.forEach(p => p.classList.add('is-active')); hs._st = null; return; }
        const track = one('.hs-track', hs), bar = one('.hs-bar i', hs);
        if (!track) return;
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
        hs.classList.add('hs-sticky');
        const tween = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: {
            trigger: hs, start: 'top top', end: () => `+=${dist()}`, scrub: 1, invalidateOnRefresh: true,
            onRefreshInit: () => { hs.style.height = `${window.innerHeight + dist()}px`; },
            onUpdate: s => { if (bar) bar.style.transform = `scaleX(${s.progress})`; setPanel(Math.min(panels.length - 1, Math.round(s.progress * (panels.length - 1)))); }
          }
        });
        hs._st = tween.scrollTrigger ?? null;
        panels.forEach(p => {
          const deco = one('.hs-deco', p);
          if (deco) gsap.fromTo(deco, { xPercent: 18, yPercent: 6 }, { xPercent: -18, yPercent: -6, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
        });
        setPanel(0);
        cleanups.push(() => { hs.classList.remove('hs-sticky'); hs.style.height = ''; hs._st = null; });
      });

      // Hero drifts away as you scroll past it.
      if (hero && scope === hero) {
        const inner = one('.hero-in, .phero-in', hero);
        if (inner) gsap.to(inner, { yPercent: -12, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      }

      // Headings rise word by word; content fades, staggers and lifts into place.
      pick('[data-split]').forEach(h => gsap.fromTo(all('.sw > span', h), { yPercent: 120 }, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.045, scrollTrigger: { trigger: h, start: 'top 87%', once: true } }));
      pick('[data-fade]').forEach(el => gsap.fromTo(el, { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
      pick('[data-stagger]').forEach(g => gsap.fromTo(g.children, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1.05, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: g, start: 'top 86%', once: true } }));
      pick('[data-cards]').forEach(g => gsap.fromTo(g.children, { y: 90, opacity: 0, rotationX: -14, transformPerspective: 1000 }, { y: 0, opacity: 1, rotationX: 0, duration: 1.3, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: g, start: 'top 85%', once: true } }));

      // Icons draw themselves, numbers count up, product media move at their own depth.
      pick<SVGSVGElement>('svg[data-draw]').forEach(svg => {
        const parts = all<SVGGeometryElement>('path, circle, rect, line', svg);
        parts.forEach(p => { const len = p.getTotalLength ? p.getTotalLength() : 60; gsap.set(p, { strokeDasharray: len, strokeDashoffset: len }); });
        gsap.to(parts, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.12, scrollTrigger: { trigger: svg, start: 'top 92%', once: true } });
      });
      pick('[data-count]').forEach(n => {
        const end = Number(n.dataset.count), o = { v: 0 };
        n.textContent = '0';
        gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true }, onUpdate: () => { n.textContent = String(Math.round(o.v)); } });
        cleanups.push(() => { n.textContent = String(end); });
      });
      pick('[data-speed]').forEach(el => {
        const sp = Number(el.dataset.speed);
        gsap.fromTo(el, { y: sp * 50 }, { y: -sp * 50, ease: 'none', scrollTrigger: { trigger: el.closest('.prod-media') ?? el, start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      // Brand-bar section markers, letter-by-letter reveals, stat accents.
      pick('.kicker').forEach(k => {
        gsap.timeline({ scrollTrigger: { trigger: k, start: 'top 90%', once: true } })
          .fromTo(k, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' }, 0)
          .fromTo(all('.kb .lb', k), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 0.7, ease: 'back.out(2.2)', stagger: 0.08 }, 0.05);
      });
      pick('[data-chars]').forEach(h => gsap.fromTo(all('.ch', h),
        { yPercent: 115, rotationX: -70, opacity: 0, transformPerspective: 700, transformOrigin: '50% 100%' },
        { yPercent: 0, rotationX: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.022, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));
      pick('.stats').forEach(st => gsap.fromTo(all('.stat', st), { '--al': 0 }, { '--al': 1, duration: 1, stagger: 0.12, scrollTrigger: { trigger: st, start: 'top 85%', once: true } }));

      // Statement: words light up (contrast-safe colour change) while the brand bars rise.
      pick('.statement').forEach(story => {
        const text = one('.st-text', story);
        const unlit = getComputedStyle(story).getPropertyValue('--unlit').trim() || '#6E6E78';
        const lit = text ? getComputedStyle(text).color : '#26262B';
        const trig = desk
          ? { trigger: one('.st-pin', story), start: 'top top', end: 'bottom bottom', scrub: 0.8 }
          : { trigger: story, start: 'top 75%', end: 'bottom 55%', scrub: 0.8 };
        gsap.timeline({ scrollTrigger: trig })
          .fromTo(all('.ww', story), { color: unlit }, { color: lit, ease: 'none', stagger: 0.05, duration: 0.4 }, 0)
          .fromTo(all('.st-logo .lb', story), { scaleY: 0.04 }, { scaleY: 1, transformOrigin: '50% 100%', ease: 'power2.out', stagger: 0.12, duration: 0.9 }, 0.1)
          .fromTo(one('.st-glow', story), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.4);
      });

      // Dark sections open like a card expanding; closing bars rise; page-hero artwork drifts.
      pick('.hs, .sec.dark, .cta').forEach(sec => gsap.fromTo(sec,
        { clipPath: desk ? 'inset(0% 3% 0% 3% round 36px)' : 'inset(0% 2.5% 0% 2.5% round 22px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 40%', scrub: true } }));
      pick('.cta').forEach(c => gsap.fromTo(all('.cta-bars .lb', c), { scaleY: 0.1 }, { scaleY: 1, transformOrigin: '50% 100%', ease: 'power2.out', stagger: 0.1, scrollTrigger: { trigger: c, start: 'top 85%', end: 'center 55%', scrub: 0.8 } }));
      pick('.phero-art').forEach(a => gsap.to(a, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: a.closest('.phero'), start: 'top top', end: 'bottom top', scrub: true } }));

      // Process timeline draws itself, lights each step and updates the stage readout.
      pick('.proc').forEach(pr => {
        const fill = one('.proc-fill', pr), list = one('.proc-list', pr), steps = all('.proc-step', pr);
        const nowN = one('.pn-n', pr), nowT = one('.pn-t', pr);
        if (!fill || !list) return;
        let shown = 0;
        gsap.fromTo(fill, { scaleY: 0 }, {
          scaleY: 1, ease: 'none',
          scrollTrigger: {
            trigger: list, start: 'top 62%', end: 'bottom 62%', scrub: 0.6,
            onUpdate: s => {
              let cur = 0;
              steps.forEach((st, i) => { const on = s.progress >= i / (steps.length - 1) - 0.04 || (i === 0 && s.progress > 0); st.classList.toggle('on', on); if (on) cur = i; });
              steps.forEach((st, i) => st.classList.toggle('cur', i === cur && s.progress > 0));
              if (nowN && nowT && cur !== shown) {
                shown = cur;
                nowN.textContent = String(cur + 1).padStart(2, '0');
                nowT.textContent = one('h3', steps[cur])?.textContent ?? '';
                gsap.fromTo([nowN, nowT], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.05 });
              }
            }
          }
        });
      });

      return () => cleanups.forEach(c => c());
    };

    const mms: gsap.MatchMedia[] = [];
    let cancelled = false;
    const build = (scope: HTMLElement) => {
      if (cancelled || scope.dataset.motion) return;
      scope.dataset.motion = 'on';
      const mm = gsap.matchMedia();
      mms.push(mm);
      mm.add(QUERIES, ctx => {
        try { return setup(scope, Boolean(ctx.conditions?.desk)); }
        catch (err) { console.warn('Animations skipped for a section', err); }
      });
    };
    const sections = Array.from(view.children).filter((el): el is HTMLElement => el.tagName === 'SECTION');
    if (hero && sections.includes(hero as HTMLElement)) build(hero as HTMLElement);
    // The showcase changes the page height when built, so it is never deferred (avoids shifting content later).
    sections.filter(sec => sec.matches('.hs')).forEach(sec => later(() => build(sec)));
    const lazy = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      lazy.unobserve(e.target);
      later(() => build(e.target as HTMLElement));
    }), { rootMargin: '100% 0px 100% 0px' });
    sections.forEach(sec => { if (!sec.dataset.motion) lazy.observe(sec); });

    const off = onReveal(() => intro.play());
    return () => {
      cancelled = true; off(); offIO.disconnect(); lazy.disconnect();
      mms.forEach(m => m.revert());
      sections.forEach(sec => { delete sec.dataset.motion; });
      intro.kill();
    };
  }, [pathname]);

  return null;
}
