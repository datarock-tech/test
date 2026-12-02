export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const headerOffset = () => (document.getElementById('hdr')?.offsetHeight ?? 76) + 16;

export function scrollToY(y: number, immediate = false) {
  const lenis = window.__lenis;
  if (lenis) lenis.scrollTo(y, { immediate, duration: 1.4 });
  else window.scrollTo({ top: y, behavior: immediate || prefersReduced() ? 'auto' : 'smooth' });
}

export function scrollToHash(hash: string, immediate = false) {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  const el = id ? document.getElementById(id) : null;
  if (!el) return;
  scrollToY(el.getBoundingClientRect().top + window.scrollY - headerOffset(), immediate);
}
