import { Fragment, type ReactNode } from 'react';

/** Words wrapped in masks, rendered on the server so animations never rewrite React-owned DOM. */
export function Split({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="sw"><span>{w}</span></span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  );
}

/** Plain word spans for the scroll-scrubbed statement. */
export function Words({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="ww">{w}</span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  );
}

const word = (w: string, key: number | string) => (
  <span className="sw" key={key}><span>{[...w].map((c, i) => <span className="ch" key={i}>{c}</span>)}</span></span>
);

/**
 * Character-level markup for letter-by-letter reveals. The parent heading should carry
 * aria-label={text}; this markup is hidden from assistive technology.
 * `lines` sets deliberate desktop line breaks; `hl` underlines a phrase with the brand stroke.
 */
export function Chars({ text, lines, hl }: { text: string; lines?: string[]; hl?: string }) {
  const hlWords = hl ? hl.split(' ') : [];
  const rows = lines ?? [text];
  return (
    <span aria-hidden="true">
      {rows.map((line, li) => {
        const words = line.trim().split(/\s+/);
        const start = hlWords.length ? words.findIndex((_, i) => hlWords.every((h, k) => words[i + k] === h)) : -1;
        const parts: ReactNode[] = [];
        for (let i = 0; i < words.length; i++) {
          if (i === start) {
            parts.push(
              <span className="hl-wrap" key={`hl${i}`}>
                {hlWords.map((_, k) => <Fragment key={k}>{word(words[i + k], k)}{k < hlWords.length - 1 ? ' ' : null}</Fragment>)}
                <svg className="hl-line" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C 70 5, 150 4, 296 9" /></svg>
              </span>
            );
            i += hlWords.length - 1;
          } else parts.push(word(words[i], i));
          if (i < words.length - 1) parts.push(' ');
        }
        return <Fragment key={li}><span className="ln">{parts}</span>{li < rows.length - 1 ? ' ' : null}</Fragment>;
      })}
    </span>
  );
}

/** The three bars of the DataRock mark (exact shapes), used as the site's motif. */
export function LogoBars({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 164 165" aria-hidden="true" focusable="false">
      <use className="lb" href="#lp1" /><use className="lb" href="#lp2" /><use className="lb" href="#lp3" />
    </svg>
  );
}

/** Section marker: the logo's three bars plus a short label. */
export function Kicker({ children }: { children: ReactNode }) {
  return <div className="kicker"><LogoBars className="kb" />{children}</div>;
}
