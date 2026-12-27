import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced, $, $$ } from './env.js';
import { scrollToTarget } from './scroll.js';

gsap.registerPlugin(SplitText);
const splits = [];
/** Put headings back to plain text, e.g. before a language change. */
export const revertSplits = () => splits.splice(0).forEach((s) => s.revert());

export function heroIntro() {
  if (reduced) return;
  const split = SplitText.create('.hero__title', { type: 'words,chars', mask: 'words' });
  splits.push(split);
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from(split.chars, { yPercent: 110, rotate: 6, duration: 1.2, stagger: 0.022, onComplete: () => split.revert() })
    .from('.hero__lead,.hero__cta,.hero__hint', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.35);
}

/** Holds the hero in place while the lamp comes apart. Must run before other pins. */
export function initHeroPin() {
  if (reduced) return;
  // Keyboard focus must not land on the faded-out hero links.
  $('.hero__text').addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && scrollY > 50) scrollToTarget('#top', true); });
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=90%', pin: true, scrub: true } })
    .to('.hero__text', { yPercent: -18, opacity: 0, duration: 0.45, ease: 'none' }, 0.1)
    .to('.hero__hint', { autoAlpha: 0, duration: 0.15 }, 0)
    .to('.mesh', { scale: 1.3, duration: 1, ease: 'none' }, 0);
}

export function initReveals() {
  if (reduced) return;

  // Headings, line by line.
  $$('[data-lines]').forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => {
      const s = SplitText.create(el, { type: 'lines', mask: 'lines' });
      splits.push(s);
      gsap.from(s.lines, { yPercent: 105, duration: 1.1, stagger: 0.1, ease: 'expo.out', onComplete: () => s.revert() });
    } });
  });

  // Stat counters.
  $$('[data-count]').forEach((el) => {
    const n = { v: 0 };
    gsap.to(n, { v: +el.dataset.count, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(n.v); }, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });

  // Timeline: the line draws itself and entries slide in.
  gsap.from('.timeline__line path', { attr: { d: 'M2 0V0' }, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  $$('.timeline li').forEach((li) => gsap.from(li.children, { x: 50, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 85%' } }));

  // Marquee that follows the scroll direction.
  const track = $('.marquee__track');
  track.innerHTML += track.innerHTML;
  const loop = gsap.to(track, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 }).totalTime(2600);
  ScrollTrigger.create({ onUpdate: (self) => {
    gsap.to(loop, { timeScale: self.direction * (1 + Math.min(Math.abs(self.getVelocity()) / 900, 4)), duration: 0.3, overwrite: true });
    gsap.to(loop, { timeScale: self.direction, duration: 1.2, delay: 0.3 });
  } });

  // Footer name rises letter by letter.
  const name = SplitText.create('.footer__name', { type: 'chars' });
  gsap.from(name.chars, { yPercent: 100, stagger: 0.04, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } });
}

/** Draws every path inside an element. */
export function draw(el, duration = 1.4) {
  const path = $('path', el);
  if (!path || reduced) return;
  gsap.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration, ease: 'power2.inOut', overwrite: true });
}

const glyphs = '/\\<>+=*#';
export function scramble(el, text) {
  if (reduced) { el.textContent = text; return; }
  const p = { v: 0 };
  gsap.killTweensOf(el._scramble); el._scramble = p;
  gsap.to(p, { v: 1, duration: 0.6, ease: 'none', onUpdate: () => {
    const done = Math.floor(p.v * text.length);
    el.textContent = text.slice(0, done) + [...text.slice(done)].map((c) => (c === ' ' ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
  } });
}
