'use client';

import type { CSSProperties } from 'react';
import { services } from '@/lib/content';
import { scrollToY } from '@/lib/scroll';

type WithTrigger = HTMLElement & { _st?: { start: number; end: number } | null };
const LABELS = ['Mobile', 'Web', 'Enterprise', 'Cloud'];
const DOT = ['#E12A56', '#FCB041', '#1DAC92', '#8A8A94'];

/** Jump straight to a service layer in the sideways showcase. Active state is set by PageMotion. */
export default function ShowcaseNav() {
  const jump = (btn: HTMLElement, k: number) => {
    const hs = btn.closest<WithTrigger>('.hs'); if (!hs) return;
    const panels = hs.querySelectorAll<HTMLElement>('.hs-panel');
    const st = hs._st;
    if (st && st.end != null) scrollToY(st.start + (st.end - st.start) * (k / (panels.length - 1)) + 2);
    else panels[k]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return (
    <div className="hs-nav" role="group" aria-label="Jump to a service layer">
      {services.map((s, k) => (
        <button key={s.id} type="button" className={`hs-dot${k === 0 ? ' on' : ''}`} style={{ ['--c' as string]: DOT[k] } as CSSProperties}
          onClick={e => jump(e.currentTarget, k)}>
          <i />{LABELS[k]}
        </button>
      ))}
    </div>
  );
}
