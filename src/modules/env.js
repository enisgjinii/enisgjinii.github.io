// Shared environment checks and helpers.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Hardware WebGL only: software rendering is too slow to be worth showing. */
export function hasWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch { return false; }
}

/** Runs once when the element comes near the viewport. */
export function whenNear(el, fn, rootMargin = '600px') {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin });
  io.observe(el);
}

/** SVG drawing whose strokes can be animated with stroke-dashoffset. */
export const drawing = (d, viewBox, cls = '') => `<svg class="${cls}" viewBox="${viewBox}" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`;
