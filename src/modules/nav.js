import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reduced } from './env.js';
import { lockScroll } from './scroll.js';
import { scramble } from './reveal.js';
import { t, onLang } from '../i18n/index.js';

export function initNav() {
  const nav = $('#nav'), label = $('#nav-section');
  gsap.to('.nav__progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });
  ScrollTrigger.create({ onUpdate: (s) => nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 200) });

  // Current section name.
  let current = null;
  const show = () => scramble(label, current?.dataset.sectionKey ? t(current.dataset.sectionKey) : '');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.target !== current) { current = e.target; show(); } }), { rootMargin: '-45% 0px -50%' });
  $$('[data-section]').forEach((s) => io.observe(s));
  onLang(show);

  // Fullscreen menu. <dialog> gives us focus trapping and Escape for free.
  const menu = $('#menu');
  $('#menu-open').addEventListener('click', () => {
    menu.showModal(); lockScroll(true);
    if (!reduced) {
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.inOut' });
      gsap.from($$('a', menu), { y: 90, opacity: 0, duration: 0.8, stagger: 0.06, delay: 0.3, ease: 'expo.out', clearProps: 'all' });
    }
  });
  $('.menu__close').addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => lockScroll(false));
}

export function initTheme() {
  const root = document.documentElement, meta = $('meta[name=theme-color]');
  const apply = (theme) => { root.dataset.theme = theme; meta.content = theme === 'dark' ? '#0d0c0b' : '#f3efe9'; dispatchEvent(new CustomEvent('themechange')); };
  apply(root.dataset.theme);
  $('#theme').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('theme', next); } catch { /* storage blocked */ }
  });
}
