'use client';

import { createContext, useCallback, useContext, useEffect, useRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from '@/lib/gsap';
import { prefersReduced, scrollToHash, scrollToY } from '@/lib/scroll';

/* "Covered" means the curtain is hiding the page. Page animations wait for the reveal. */
let covered = true;
const REVEAL = 'dr:reveal';
function reveal() {
  covered = false;
  window.dispatchEvent(new Event(REVEAL));
}
export function onReveal(cb: () => void) {
  if (!covered) { cb(); return () => {}; }
  const h = () => cb();
  window.addEventListener(REVEAL, h, { once: true });
  return () => window.removeEventListener(REVEAL, h);
}

type Nav = { navigate: (href: string) => void; prefetch: (href: string) => void };
const NavContext = createContext<Nav>({ navigate: () => {}, prefetch: () => {} });

function focusTitle() {
  const h = document.querySelector<HTMLElement>('#main h1');
  if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const pending = useRef<string | null>(null);

  const parts = () => {
    const el = curtain.current!;
    return { el, bands: el.querySelectorAll('i'), mark: el.querySelector('.cmark') };
  };

  // First load: the branded loader plays once per session, on screens 768px and wider.
  // Phones and return visits get content immediately (better LCP, no waiting).
  useEffect(() => {
    const { el, bands, mark } = parts();
    const firstVisit = !document.documentElement.classList.contains('seen');
    try { sessionStorage.setItem('dr-intro', '1'); } catch { /* storage unavailable */ }
    if (prefersReduced() || !firstVisit || !window.matchMedia('(min-width: 768px)').matches) {
      el.classList.remove('intro');
      requestAnimationFrame(reveal);
      return;
    }
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise(r => setTimeout(r, 450))]).then(() => {
      gsap.timeline({ delay: 0.05 })
        .to(mark, { opacity: 0, y: -10, duration: 0.3, ease: 'power2.in' })
        .set(bands, { transformOrigin: 'right center' })
        .to(bands, { scaleX: 0, duration: 0.75, stagger: 0.06, ease: 'power4.inOut' })
        .add(reveal, '-=.62')
        .add(() => { el.classList.remove('intro'); gsap.set(mark, { clearProps: 'all' }); });
    });
  }, []);

  const navigate = useCallback((href: string) => {
    const url = new URL(href, window.location.href);
    if (url.pathname === window.location.pathname) {
      if (url.hash) { history.replaceState(null, '', url.hash); scrollToHash(url.hash); } else scrollToY(0);
      return;
    }
    if (busy.current) return;
    pending.current = url.hash;
    if (prefersReduced()) { router.push(href, { scroll: false }); return; }
    busy.current = true;
    covered = true;
    const { el, bands, mark } = parts();
    el.classList.add('busy');
    gsap.timeline({ defaults: { ease: 'power4.inOut' } })
      .set(bands, { transformOrigin: 'left center' })
      .to(bands, { scaleX: 1, duration: 0.62, stagger: 0.07 })
      .to(mark, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, '-=.25')
      .fromTo(el.querySelectorAll('.cload i'), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power3.inOut' }, '<')
      .add(() => router.push(href, { scroll: false }));
  }, [router]);

  const prefetch = useCallback((href: string) => {
    if (href.startsWith('/')) router.prefetch(href.split('#')[0]);
  }, [router]);

  // New route rendered: reset scroll, then lift the curtain.
  useEffect(() => {
    if (pending.current === null) return;
    const hash = pending.current;
    pending.current = null;
    scrollToY(0, true);
    if (!busy.current) { if (hash) setTimeout(() => scrollToHash(hash, true), 60); focusTitle(); return; }
    const { el, bands, mark } = parts();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      gsap.timeline({ defaults: { ease: 'power4.inOut' } })
        .to(mark, { opacity: 0, y: -10, duration: 0.25, ease: 'power2.in' }, '+=.1')
        .set(bands, { transformOrigin: 'right center' })
        .to(bands, { scaleX: 0, duration: 0.7, stagger: 0.07 })
        .add(reveal, '-=.6')
        .add(() => { busy.current = false; el.classList.remove('busy'); focusTitle(); if (hash) scrollToHash(hash); });
    }));
  }, [pathname]);

  return (
    <NavContext.Provider value={{ navigate, prefetch }}>
      <div className="curtain intro" ref={curtain} aria-hidden="true">
        <i /><i /><i /><i />
        <div className="cmark">
          <svg className="cmark-logo" viewBox="0 0 760 168" width={290} height={64} aria-hidden="true" focusable="false"><use href="#logo" /></svg>
          <span className="cload"><i /></span>
        </div>
      </div>
      {children}
    </NavContext.Provider>
  );
}

export const useNav = () => useContext(NavContext);

type TLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** Internal link that plays the curtain transition. External, mailto and tel links behave normally. */
export function TLink({ href, onClick, onMouseEnter, children, ...rest }: TLinkProps) {
  const { navigate, prefetch } = useNav();
  const internal = href.startsWith('/');
  return (
    <a
      href={href}
      {...rest}
      onMouseEnter={e => { onMouseEnter?.(e); if (internal) prefetch(href); }}
      onClick={e => {
        onClick?.(e);
        if (!internal || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </a>
  );
}
