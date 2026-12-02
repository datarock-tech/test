import type { CSSProperties } from 'react';
import { LOGO_PATHS } from '@/lib/logo';
import { LOGO_BARS } from '@/lib/logoBars';

/** Shared isometric stack symbol: crimson, amber and teal layers on a charcoal foundation. */
export function IsoDefs() {
  const layer = (n: number) => ({
    opacity: `var(--o${n},1)`,
    transform: `translateY(var(--y${n},0px))`,
    transition: 'transform .6s cubic-bezier(.16,1,.3,1),opacity .4s'
  });
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hlGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E12A56" />
          <stop offset=".55" stopColor="#FCB041" />
          <stop offset="1" stopColor="#1DAC92" />
        </linearGradient>
        {LOGO_BARS.map((b, i) => <path key={b.id} id={b.id} d={b.d} style={{ fill: `var(--lc${i + 1},${b.fill})` }} />)}
        <symbol id="logo" viewBox="0 0 760 168" dangerouslySetInnerHTML={{ __html: LOGO_PATHS }} />
        <linearGradient id="upGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1DAC92" stopOpacity=".5" />
          <stop offset="1" stopColor="#1DAC92" stopOpacity="0" />
        </linearGradient>
        <symbol id="iso" viewBox="0 0 480 430">
          <g style={layer(3)}>
            <polygon points="240,260 440,320 440,350 240,410" fill="#3A3A41" />
            <polygon points="40,320 240,380 240,410 40,350" fill="#2C2C32" />
            <polygon points="240,260 440,320 240,380 40,320" fill="#4A4A52" />
          </g>
          <g style={layer(2)}>
            <polygon points="240,180 440,240 440,270 240,330" fill="#16907A" />
            <polygon points="40,240 240,300 240,330 40,270" fill="#107563" />
            <polygon points="240,180 440,240 240,300 40,240" fill="#1DAC92" />
          </g>
          <g style={layer(1)}>
            <polygon points="240,100 440,160 440,190 240,250" fill="#E0952B" />
            <polygon points="40,160 240,220 240,250 40,190" fill="#C07B1C" />
            <polygon points="240,100 440,160 240,220 40,160" fill="#FCB041" />
          </g>
          <g style={layer(0)}>
            <polygon points="240,20 440,80 440,110 240,170" fill="#C21F49" />
            <polygon points="40,80 240,140 240,170 40,110" fill="#A0193C" />
            <polygon points="240,20 440,80 240,140 40,80" fill="#E12A56" />
            <polygon points="240,20 440,80 240,140 40,80" fill="none" stroke="rgba(255,255,255,.35)" />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}

export function highlightVars(i: number | null): CSSProperties {
  const v: Record<string, string | number> = {};
  for (let j = 0; j < 4; j++) {
    v[`--o${j}`] = i == null ? 1 : j === i ? 1 : 0.26;
    v[`--y${j}`] = i == null ? '0px' : j < i ? '-24px' : j === i ? (i === 0 ? '-16px' : '-4px') : '14px';
  }
  return v as CSSProperties;
}

export function IsoArt({ highlight = null, className = '' }: { highlight?: number | null; className?: string }) {
  return (
    <svg className={`iso-art ${className}`.trim()} viewBox="0 0 480 430" aria-hidden="true" focusable="false" style={highlightVars(highlight)}>
      <use href="#iso" />
    </svg>
  );
}
