import { gsap } from 'gsap';
import { $ } from './env.js';

/** Counter and logo drawing, then a curtain wipe. Runs once per visit. */
export function runPreloader() {
  const root = document.documentElement;
  if (!root.classList.contains('is-loading')) return Promise.resolve();
  try { sessionStorage.setItem('seen', '1'); } catch { /* storage blocked */ }
  const count = $('.preloader__count');
  const n = { v: 0 };
  return new Promise((resolve) => {
    gsap.timeline()
      .to('.preloader__logo path', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' })
      .to(n, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(n.v); } }, 0)
      .to('.preloader', { y: -60, opacity: 0, duration: 0.3, ease: 'power2.in' })
      .add(resolve)
      .to('.curtain', { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'expo.inOut' }, '<')
      .add(() => { root.classList.remove('is-loading'); gsap.set('.preloader', { clearProps: 'all' }); });
  });
}
