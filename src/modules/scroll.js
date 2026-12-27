import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, $, $$ } from './env.js';

gsap.registerPlugin(ScrollTrigger);
let lenis = null;

export function initScroll() {
  if (reduced) return;
  lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
export const lockScroll = (on) => (on ? lenis?.stop() : lenis?.start());

/**
 * Crossing the pin breakpoint adds or removes thousands of pixels, so remember
 * which section the reader is in and put them back there.
 */
export function keepPlace(query) {
  let spot = null, crossed = false, timer = 0;
  const box = (el) => el.closest('.pin-spacer') ?? el;
  const save = () => {
    if (timer) return;
    const el = $$('[data-section]').filter((s) => box(s).getBoundingClientRect().top <= 1).pop();
    spot = el && { el, offset: -box(el).getBoundingClientRect().top };
  };
  const restore = () => {
    if (crossed && spot) {
      ScrollTrigger.refresh();
      lenis?.resize();
      const y = box(spot.el).getBoundingClientRect().top + scrollY + Math.min(spot.offset, box(spot.el).offsetHeight - 1);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
    }
    crossed = false; timer = 0; save();
  };
  const settle = () => { clearTimeout(timer); timer = setTimeout(restore, 400); };
  addEventListener('scroll', save, { passive: true });
  addEventListener('resize', settle);
  matchMedia(query).addEventListener('change', () => { crossed = true; settle(); });
}

export function scrollToTarget(target, immediate = false) {
  // Pinned sections move, so aim at the spacer GSAP leaves in their place.
  const el = $(target), goal = el?.closest('.pin-spacer') ?? el;
  if (lenis) lenis.scrollTo(target === '#top' ? 0 : goal, { immediate, force: true });
  else goal?.scrollIntoView();
}

/** Keyboard and screen reader focus follows the view. */
function focusTarget(target) {
  const el = $(target);
  if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); el.style.outline = 'none'; }
}

/** Section change under a curtain: covers the page, jumps, then reveals. */
export function curtainTo(target) {
  if (reduced) { scrollToTarget(target); return focusTarget(target); }
  return gsap.timeline()
    .set('.curtain', { visibility: 'visible', clipPath: 'inset(100% 0 0% 0)' })
    .to('.curtain', { clipPath: 'inset(0% 0 0% 0)', duration: 0.45, ease: 'power3.in' })
    .add(() => { scrollToTarget(target, true); focusTarget(target); })
    .to('.curtain', { clipPath: 'inset(0% 0 100% 0)', duration: 0.6, ease: 'power3.out', delay: 0.08 })
    .set('.curtain', { visibility: 'hidden' });
}

export function initAnchors() {
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    e.preventDefault();
    if (a.closest('.menu')) { $('#menu').close(); curtainTo(id); } else scrollToTarget(id);
    history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id);
    focusTarget(id);
  }));
}
