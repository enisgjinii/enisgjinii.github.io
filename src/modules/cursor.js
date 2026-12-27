import { gsap } from 'gsap';
import { finePointer, reduced, $, $$ } from './env.js';

export function initCursor() {
  if (!finePointer || reduced) return;
  const root = $('.cursor');
  const set = (el, d) => [gsap.quickTo(el, 'x', { duration: d, ease: 'power3' }), gsap.quickTo(el, 'y', { duration: d, ease: 'power3' })];
  const dot = set('.cursor__dot', 0.08), ring = set('.cursor__ring', 0.4);
  addEventListener('pointermove', (e) => {
    document.documentElement.classList.add('has-cursor');
    dot[0](e.clientX); dot[1](e.clientY); ring[0](e.clientX); ring[1](e.clientY);
    root.classList.toggle('is-link', Boolean(e.target.closest?.('a,button,label,input') && !e.target.closest('.play__panel')));
    root.classList.toggle('is-drag', Boolean(e.target.closest?.('.carousel,.play__stage')));
  }, { passive: true });
  // Native dialogs sit in the browser's top layer, so move the cursor in with them.
  $$('dialog').forEach((d) => new MutationObserver(() => (d.open ? d : document.body).append(root)).observe(d, { attributeFilter: ['open'] }));
}

/** Buttons lean towards the pointer. */
export function initMagnetic() {
  if (!finePointer || reduced) return;
  $$('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

/** 3D tilt for cards. */
export function tilt(el) {
  if (!finePointer || reduced) return;
  const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(((e.clientY - r.top) / r.height - 0.5) * -10);
  });
  el.addEventListener('pointerleave', () => { rx(0); ry(0); });
}
