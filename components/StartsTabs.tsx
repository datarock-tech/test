'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { gsap } from '@/lib/gsap';
import { prefersReduced } from '@/lib/scroll';
import { starts } from '@/lib/content';
import { Icon } from './Icon';
import { TLink } from './transition';

const v = (vars: Record<string, string | number>) => vars as CSSProperties;
const AUTO_SECONDS = 7;

function Viz({ kind }: { kind: number }) {
  if (kind === 0) return (
    <div className="vz vz-launch">
      <span className="fr fr-sketch"><b /><b /><b /></span><span className="arr" />
      <span className="fr fr-screen"><em /><b /><b /></span><span className="arr" />
      <span className="fr fr-phone"><em /><b /><b /></span>
    </div>
  );
  if (kind === 1) {
    const tint = ['#E12A56', '#FCB041', '#1DAC92', '#E4E4E9'];
    return (
      <div className="vz">
        <div className="vz-grid">
          {Array.from({ length: 24 }, (_, k) => <i key={k} style={v({ '--i': k, '--k': k % 3 ? tint[(k * 7) % 4] : 'var(--surface)' })} />)}
        </div>
        <span className="vz-arrow" />
        <div className="vz-dash">
          <div className="bars">{[45, 70, 55, 90, 75].map((h, k) => <i key={k} style={v({ '--i': k, height: `${h}%` })} />)}</div>
          <b />
        </div>
      </div>
    );
  }
  return (
    <div className="vz vz-scale">
      {[40, 58, 74, 96, 120, 140].map((h, k) => <span key={k} className="col" style={v({ '--i': k, height: `${h}px` })} />)}
      <svg viewBox="0 0 260 120" preserveAspectRatio="none"><path d="M0 110 C 60 100, 120 70, 260 6" /></svg>
      {[[-8, 62], [30, 40], [66, 18], [104, -6]].map(([x, y], k) => <span key={k} className="vz-node" style={v({ '--i': k, left: `${x}%`, top: `${y}%` })} />)}
    </div>
  );
}

/** "Wherever you're starting from": accessible tabs that auto-advance while visible. */
export default function StartsTabs() {
  const [idx, setIdx] = useState(0);
  const auto = useRef(true);
  const visible = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const prog = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (prefersReduced()) auto.current = false;
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      if (prog.current) { if (e.isIntersecting) prog.current.resume(); else prog.current.pause(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); prog.current?.kill(); };
  }, []);

  // Each time a tab becomes active: replay its illustration, reveal its copy, restart the progress bar.
  useEffect(() => {
    const p = panels.current[idx]; if (!p) return;
    p.classList.remove('play'); void p.offsetWidth; p.classList.add('play');
    if (!prefersReduced()) gsap.fromTo(p.querySelectorAll('.tp-copy > *'), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.06 });
    const list = btns.current[idx]?.parentElement;
    const btn = btns.current[idx];
    if (list && btn && list.scrollWidth > list.clientWidth) list.scrollTo({ left: btn.offsetLeft - 20, behavior: prefersReduced() ? 'auto' : 'smooth' });
    prog.current?.kill();
    btns.current.forEach(b => { const bar = b?.querySelector<HTMLElement>('.tab-prog'); if (bar) bar.style.transform = 'scaleX(0)'; });
    const bar = btn?.querySelector<HTMLElement>('.tab-prog');
    if (!bar) return;
    if (auto.current) {
      prog.current = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: AUTO_SECONDS, ease: 'none', paused: !visible.current, onComplete: () => setIdx(i => (i + 1) % starts.length) });
    } else bar.style.transform = 'scaleX(1)';
  }, [idx]);

  const choose = (n: number, focus = false) => {
    auto.current = false;
    if (n === idx) { prog.current?.kill(); const bar = btns.current[n]?.querySelector<HTMLElement>('.tab-prog'); if (bar) bar.style.transform = 'scaleX(1)'; }
    setIdx(n);
    if (focus) btns.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent, k: number) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (e.key in step) { e.preventDefault(); choose((k + step[e.key] + starts.length) % starts.length, true); }
    else if (e.key === 'Home') { e.preventDefault(); choose(0, true); }
    else if (e.key === 'End') { e.preventDefault(); choose(starts.length - 1, true); }
  };

  return (
    <div className="tabs" ref={box} data-fade="">
      <div className="tab-list" role="tablist" aria-label="Starting points">
        {starts.map((s, k) => (
          <button key={s.title} ref={el => { btns.current[k] = el; }} className="tab-btn" role="tab" id={`st-tab-${k}`} aria-controls={`st-panel-${k}`}
            aria-selected={k === idx} tabIndex={k === idx ? 0 : -1} style={v({ '--c': s.color })}
            onClick={() => choose(k)} onKeyDown={e => onKey(e, k)}>
            <span className="gicon"><Icon name={s.icon} /></span>
            <strong>{s.title}</strong>
            <small>{s.short}</small>
            <span className="tab-prog" aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="tab-stage">
        {starts.map((s, k) => (
          <div key={s.title} ref={el => { panels.current[k] = el; }} className="tab-panel" role="tabpanel" id={`st-panel-${k}`} aria-labelledby={`st-tab-${k}`}
            hidden={k !== idx} style={v({ '--c': s.color })}>
            <div className="tp-viz" aria-hidden="true"><Viz kind={k} /></div>
            <div className="tp-copy">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul className="ticks">{s.points.map(pt => <li key={pt}><Icon name="check" />{pt}</li>)}</ul>
              <TLink className="link-arrow" href="/contact/">{s.link}<Icon name="arrow" /></TLink>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
