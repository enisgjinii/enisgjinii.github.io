import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects, art } from '../data/projects.js';
import { onLang, pick, t } from '../i18n/index.js';
import { $, $$, drawing, finePointer, reduced } from './env.js';
import { lockScroll, keepPlace } from './scroll.js';
import { draw } from './reveal.js';
import { tilt } from './cursor.js';

const video = (name, extra = '') => `<video muted loop playsinline preload="none" ${extra}><source src="/media/${name}.webm" type="video/webm"><source src="/media/${name}.mp4" type="video/mp4"></video>`;
const poster = (name) => `<img src="/media/${name}.webp" alt="" width="960" height="600" loading="lazy" decoding="async">`;
const media = (p) => (p.media ? poster(p.media) + video(p.media) : p.still ? poster(p.still) : drawing(art[p.art], '0 0 320 200', 'art'));

function play(box, on) {
  const v = $('video', box);
  if (!v) { if (on) draw(box, 1.8); return; }
  if (on && !reduced) v.play().then(() => box.classList.add('is-playing')).catch(() => {});
  else { v.pause(); box.classList.remove('is-playing'); }
}

function openCase(p) {
  const d = $('#case'), c = pick(p);
  const links = [p.url && `<a class="btn btn--accent" href="${p.url}" target="_blank" rel="noopener"><span>${t('case.visit')}</span></a>`, p.code && `<a class="btn" href="${p.code}" target="_blank" rel="noopener"><span>${t('case.code')}</span></a>`].filter(Boolean).join('');
  d.innerHTML = `<button class="chip chip--solid case__close" type="button">${t('close')}</button>
    <div class="case__media">${p.media ? video(p.media, `poster="/media/${p.media}.webp" ${reduced ? 'controls' : 'autoplay'}`) : media(p)}</div>
    <div class="case__body"><h2 id="case-title">${c.title ?? p.title}</h2><p>${c.about}</p>
    <dl><div><dt>${t('case.role')}</dt><dd>${c.role}</dd></div><div><dt>${t('case.result')}</dt><dd>${c.result}</dd></div><div><dt>${t('case.stack')}</dt><dd>${p.tags.join(', ')}</dd></div></dl>
    <div class="case__links">${links}</div></div>`;
  d.showModal(); d.scrollTop = 0; lockScroll(true);
  $('.case__close', d).addEventListener('click', () => d.close());
  if (!p.media) draw($('.case__media', d), 1.8);
  if (!reduced) gsap.from(d, { y: 80, opacity: 0, duration: 0.6, ease: 'expo.out', clearProps: 'transform,opacity' });
}

export function initProjects() {
  const section = $('#projects'), view = $('#projects-view'), track = $('#projects-track'), modal = $('#case');
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', () => { lockScroll(false); $('video', modal)?.pause(); });

  track.innerHTML = projects.map((p) => `<li class="project"><button type="button" aria-haspopup="dialog"><span class="project__media">${media(p)}</span><span class="project__row"><strong class="h3" data-title></strong><span data-type></span></span><span class="project__line" data-line></span></button></li>`).join('');
  const cards = $$('.project', track);
  onLang(() => cards.forEach((c, i) => { $('[data-title]', c).textContent = pick(projects[i]).title ?? projects[i].title; $('[data-type]', c).textContent = pick(projects[i]).type; $('[data-line]', c).textContent = pick(projects[i]).line; }));

  cards.forEach((card, i) => {
    const btn = $('button', card), box = $('.project__media', card);
    btn.addEventListener('click', () => openCase(projects[i]));
    btn.addEventListener('focus', () => play(box, true)); btn.addEventListener('blur', () => play(box, false));
    if (finePointer) { btn.addEventListener('pointerenter', () => play(box, true)); btn.addEventListener('pointerleave', () => play(box, false)); }
    tilt(btn);
  });
  // Touch: play whichever card is fully on screen instead of on hover.
  if (!finePointer) {
    const io = new IntersectionObserver((es) => es.forEach((e) => play(e.target, e.isIntersecting)), { threshold: 0.9 });
    $$('.project__media', track).forEach((m) => io.observe(m));
  }

  if (reduced) return;
  const wide = '(min-width: 1000px) and (min-height: 620px)';
  keepPlace(wide);
  gsap.matchMedia().add(wide, () => {
    section.classList.add('is-pinned');
    view.scrollLeft = 0; view.removeAttribute('tabindex');
    const run = () => track.scrollWidth - innerWidth;
    const move = gsap.to(track, { x: () => -run(), ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${run()}`, pin: true, scrub: 0.4, invalidateOnRefresh: true, anticipatePin: 1 } });
    // Image masks open as cards arrive.
    $$('.project__media', track).slice(2).forEach((m) => gsap.fromTo(m, { clipPath: 'inset(0% 45% 0% 0% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: m, containerAnimation: move, start: 'left 100%', end: 'left 62%', scrub: true } }));
    // Keyboard: move the page so the focused card is in view.
    const onFocus = (e) => {
      if (!e.target.matches(':focus-visible')) return;
      const card = e.target.closest('.project'), st = move.scrollTrigger;
      view.scrollLeft = 0; section.scrollLeft = 0;
      scrollTo(0, st.start + Math.max(0, Math.min(card.offsetLeft - innerWidth * 0.2, run())));
    };
    track.addEventListener('focusin', onFocus);
    return () => { track.removeEventListener('focusin', onFocus); section.classList.remove('is-pinned'); view.tabIndex = 0; };
  });
  ScrollTrigger.refresh();
}
