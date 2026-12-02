'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './Icon';
import { IsoArt } from './IsoArt';
import { TLink } from './transition';
import { Button } from './Button';
import { services } from '@/lib/content';
import { site } from '@/lib/site';

type MegaLink = { href: string; title: string; sub?: string; icon: IconName; color?: string; pv?: { t: string; p: string; hl: number | null } };
type Mega = { id: string; label: string; cols: { heading: string; links: MegaLink[] }[]; preview: { t: string; p: string; cta: string; href: string } };

const MEGAS: Mega[] = [
  {
    id: 'services', label: 'Services',
    cols: [
      { heading: 'What we build', links: services.map(s => ({ href: `/services/#${s.anchor}`, title: s.name, sub: s.short, icon: s.icon, color: s.color, pv: { t: s.name, p: s.description, hl: s.layer } })) },
      { heading: 'Where you’re starting', links: [
        { href: '/#starts', title: 'Launching something new', icon: 'launch', pv: { t: 'Launching something new', p: 'From first prototype to app-store release.', hl: null } },
        { href: '/#starts', title: 'Replacing an old system', icon: 'modern', pv: { t: 'Replacing an old system', p: 'Move off spreadsheets and ageing software without stopping the business.', hl: null } },
        { href: '/#starts', title: 'Scaling what already works', icon: 'scale', pv: { t: 'Scaling what already works', p: 'Add features, capacity and cloud infrastructure to a product people rely on.', hl: null } }
      ] }
    ],
    preview: { t: 'Four layers, one team', p: 'Mobile, web, enterprise and cloud, delivered together so nothing gets lost between them.', cta: 'Start a project', href: '/contact/' }
  },
  {
    id: 'products', label: 'Products',
    cols: [{ heading: 'Built and run by DataRock', links: [
      { href: '/products/#guru-kudumbam', title: 'Guru Kudumbam', sub: 'Community app', icon: 'team', color: 'var(--l1)', pv: { t: 'Guru Kudumbam', p: 'A community app designed, built and maintained by our team.', hl: 0 } },
      { href: '/products/#wheel-notes', title: 'Wheel Notes', sub: 'Mobile app for drivers', icon: 'route', color: 'var(--l3)', pv: { t: 'Wheel Notes', p: 'A mobile app for drivers, designed, built and maintained by our team.', hl: 2 } },
      { href: '/products/', title: 'See both products', sub: 'Why we build products of our own', icon: 'arrow' }
    ] }],
    preview: { t: 'See a product in action', p: 'Request a walkthrough of either app with our team.', cta: 'Request a demo', href: '/contact/' }
  },
  {
    id: 'company', label: 'Company',
    cols: [{ heading: 'About DataRock', links: [
      { href: '/about/', title: 'About us', sub: 'Who we are and how we work', icon: 'pin', pv: { t: 'About us', p: 'An engineering studio in Kochi, Kerala, building software that lasts.', hl: null } },
      { href: '/#process', title: 'How we work', sub: 'Our six-stage delivery process', icon: 'agile', pv: { t: 'How we work', p: 'Six stages, from discovery to long-term maintenance.', hl: null } },
      { href: '/careers/', title: 'Careers', sub: 'Join our team in Kochi', icon: 'brief', pv: { t: 'Careers', p: 'Join our engineering team in Kochi.', hl: null } },
      { href: '/contact/', title: 'Contact', sub: 'Office, phone and email', icon: 'mail', pv: { t: 'Contact', p: 'Office, phone and email, or send us an enquiry.', hl: null } }
    ] }],
    preview: { t: 'We’re hiring', p: 'Engineers who care about software that lasts.', cta: 'See careers', href: '/careers/' }
  }
];

const hoverNav = () => window.matchMedia('(hover: hover) and (min-width: 1024px)').matches;

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  const [pv, setPv] = useState<{ t: string; p: string; hl: number | null } | null>(null);
  const [state, setState] = useState({ scrolled: false, onDark: true, hidden: false });
  const hdr = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const closeT = useRef<number | undefined>(undefined);
  const openRef = useRef(open);
  openRef.current = open;

  const openMega = useCallback((id: string) => { window.clearTimeout(closeT.current); setOpen(id); setPv(null); }, []);
  const scheduleClose = useCallback(() => { window.clearTimeout(closeT.current); closeT.current = window.setTimeout(() => setOpen(null), 220); }, []);

  useEffect(() => { setOpen(null); setMenu(false); setAcc(null); }, [pathname]);

  // Mobile menu: lock scroll, make the page inert, focus the first link.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menu);
    const main = document.getElementById('main');
    const footer = document.querySelector<HTMLElement>('footer.ftr');
    if (main) main.inert = menu;
    if (footer) footer.inert = menu;
    const lenis = window.__lenis;
    if (lenis) { if (menu) lenis.stop(); else lenis.start(); } else document.body.style.overflow = menu ? 'hidden' : '';
    if (menu) { const t = window.setTimeout(() => document.querySelector<HTMLElement>('.mnav-link')?.focus(), 300); return () => window.clearTimeout(t); }
  }, [menu]);

  // Scroll-linked header: glass background, light/dark logo, hide on scroll down, progress bar.
  useEffect(() => {
    let last = window.scrollY, ticking = false;
    const update = () => {
      const el = hdr.current; if (!el) return;
      const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      const hero = document.querySelector<HTMLElement>('#main .hero, #main .phero');
      const busy = document.documentElement.classList.contains('menu-open') || openRef.current !== null;
      setState(s => {
        const next = {
          scrolled: y > 12,
          onDark: !!hero && y < hero.offsetHeight - el.offsetHeight,
          hidden: busy ? false : y > last + 4 && y > 480 ? true : y < last - 4 ? false : s.hidden
        };
        return next.scrolled === s.scrolled && next.onDark === s.onDark && next.hidden === s.hidden ? s : next;
      });
      last = y; ticking = false;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [pathname]);

  // Escape and outside clicks close menus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (openRef.current) { const id = openRef.current; setOpen(null); document.getElementById(`nb-${id}`)?.focus(); }
      else if (document.documentElement.classList.contains('menu-open')) { setMenu(false); burger.current?.focus(); }
    };
    const onClick = (e: MouseEvent) => { if (openRef.current && !(e.target as Element).closest('.nav-li, .mega')) setOpen(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }, []);

  const movePill = (btn: HTMLElement) => {
    const nav = navRef.current, p = pill.current; if (!nav || !p) return;
    const r = btn.getBoundingClientRect(), nr = nav.getBoundingClientRect();
    p.style.width = `${r.width}px`;
    p.style.transform = `translate(${r.left - nr.left}px,-50%)`;
    p.classList.add('show');
  };

  const cls = ['hdr', state.scrolled && 'scrolled', state.onDark && 'on-dark', state.hidden && !open && !menu && 'hide'].filter(Boolean).join(' ');

  return (
    <>
      <header className={cls} id="hdr" ref={hdr}>
        <div className="wrap hdr-in">
          <TLink className="logo" href="/" aria-label="DataRock Technologies home">
            <svg className="logo-svg" viewBox="0 0 760 168" width={181} height={40} aria-hidden="true" focusable="false"><use href="#logo" /></svg>
          </TLink>

          <nav className="nav" aria-label="Main" ref={navRef} onPointerLeave={() => pill.current?.classList.remove('show')}>
            <ul className="nav-ul">
              {MEGAS.map(m => (
                <li key={m.id} className="nav-li"
                  onPointerEnter={e => { movePill(e.currentTarget.querySelector('button')!); if (hoverNav()) openMega(m.id); }}
                  onPointerLeave={() => { if (hoverNav()) scheduleClose(); }}>
                  <button id={`nb-${m.id}`} className="nav-btn" aria-expanded={open === m.id} aria-controls={`m-${m.id}`}
                    onClick={e => { if (open === m.id && (e.detail === 0 || !hoverNav())) setOpen(null); else openMega(m.id); }}>
                    {m.label}<Icon name="chev" />
                  </button>
                </li>
              ))}
            </ul>
            <span className="nav-pill" ref={pill} aria-hidden="true" />
          </nav>

          <Button href="/contact/" size="sm" className="hdr-cta">Start a project</Button>
          <button ref={burger} className="burger" aria-expanded={menu} aria-controls="mnav" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(v => !v)}>
            <span /><span />
          </button>
        </div>

        {MEGAS.map(m => {
          const isOpen = open === m.id;
          const current = isOpen && pv ? pv : null;
          let i = 0;
          return (
            <div key={m.id} className={`mega${isOpen ? ' open' : ''}`} id={`m-${m.id}`}
              onPointerEnter={() => window.clearTimeout(closeT.current)}
              onPointerLeave={() => { if (hoverNav()) { scheduleClose(); setPv(null); } }}>
              <div className="wrap"><div className="mega-card">
                <div className={`mega-cols${m.cols.length === 1 ? ' one' : ''}`}>
                  {m.cols.map(col => (
                    <div key={col.heading}>
                      <p className="mega-h">{col.heading}</p>
                      <ul className="mega-list">
                        {col.links.map(l => (
                          <li key={l.title} style={{ ['--i' as string]: i++ }}>
                            <TLink href={l.href} tabIndex={isOpen ? 0 : -1} onMouseEnter={() => { if (l.pv) setPv(l.pv); }} onClick={() => setOpen(null)}>
                              <span className="mi" style={l.color ? { ['--c' as string]: l.color } : undefined}><Icon name={l.icon} /></span>
                              <span><strong>{l.title}</strong>{l.sub && <small>{l.sub}</small>}</span>
                            </TLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <aside className={`mega-pv${current ? ' swap' : ''}`} key={current ? current.t : 'default'}>
                  <IsoArt className="pv-art" highlight={current ? current.hl : null} />
                  <strong className="pv-title">{current ? current.t : m.preview.t}</strong>
                  <p className="pv-text">{current ? current.p : m.preview.p}</p>
                  <TLink className="link-arrow" href={m.preview.href} tabIndex={isOpen ? 0 : -1} onClick={() => setOpen(null)}>{m.preview.cta}<Icon name="arrow" /></TLink>
                </aside>
              </div></div>
            </div>
          );
        })}
        <span className="progress" ref={progress} aria-hidden="true" />
      </header>

      <nav className="mnav" id="mnav" aria-label="Mobile" data-lenis-prevent="">
        <ul className="mnav-list">
          <li style={{ ['--i' as string]: 0 }}><TLink className="mnav-link" href="/" onClick={() => setMenu(false)}>Home</TLink></li>
          <li style={{ ['--i' as string]: 1 }}>
            <button className="mnav-link mnav-acc" aria-expanded={acc === 'svc'} aria-controls="mn-svc" onClick={() => setAcc(a => (a === 'svc' ? null : 'svc'))}>Services<Icon name="chev" /></button>
            <div className="mnav-sub" id="mn-svc"><ul>
              <li><TLink href="/services/" onClick={() => setMenu(false)}>All services</TLink></li>
              {services.map(s => <li key={s.id}><TLink href={`/services/#${s.anchor}`} onClick={() => setMenu(false)}>{s.name}</TLink></li>)}
            </ul></div>
          </li>
          <li style={{ ['--i' as string]: 2 }}>
            <button className="mnav-link mnav-acc" aria-expanded={acc === 'prod'} aria-controls="mn-prod" onClick={() => setAcc(a => (a === 'prod' ? null : 'prod'))}>Products<Icon name="chev" /></button>
            <div className="mnav-sub" id="mn-prod"><ul>
              <li><TLink href="/products/#guru-kudumbam" onClick={() => setMenu(false)}>Guru Kudumbam</TLink></li>
              <li><TLink href="/products/#wheel-notes" onClick={() => setMenu(false)}>Wheel Notes</TLink></li>
            </ul></div>
          </li>
          <li style={{ ['--i' as string]: 3 }}><TLink className="mnav-link" href="/about/" onClick={() => setMenu(false)}>About</TLink></li>
          <li style={{ ['--i' as string]: 4 }}><TLink className="mnav-link" href="/careers/" onClick={() => setMenu(false)}>Careers</TLink></li>
          <li style={{ ['--i' as string]: 5 }}><TLink className="mnav-link" href="/contact/" onClick={() => setMenu(false)}>Contact</TLink></li>
        </ul>
        <div className="mnav-foot" style={{ ['--i' as string]: 6 }}>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={site.phoneHref}>{site.phone}</a>
          <Button href="/contact/" magnetic={false}>Start a project</Button>
        </div>
      </nav>
    </>
  );
}
