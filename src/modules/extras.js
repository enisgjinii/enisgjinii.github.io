// Work archive, offers, manifesto, section rail, command palette and card spotlight.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { archive } from '../data/archive.js';
import { gigs, fiverr } from '../data/fiverr.js';
import { projects } from '../data/projects.js';
import { onLang, pick, t } from '../i18n/index.js';
import { $, $$, esc, finePointer, reduced } from './env.js';
import { curtainTo, lockScroll } from './scroll.js';

gsap.registerPlugin(Flip);
const FIRST = 9;

function initArchive() {
  const grid = $('#archive-grid'), filters = $$('#archive-filters button'), more = $('#archive-more');
  let kind = 'all', all = false;
  grid.innerHTML = archive.map((p) => `<li class="work" data-kind="${p.kind}" data-flip-id="${p.id}">
    <a href="${p.url}" target="_blank" rel="noopener" class="glass">
      <span class="work__shot"><img src="/media/work/${p.id}.webp" alt="" width="640" height="400" loading="lazy" decoding="async"></span>
      <span class="work__row"><strong>${p.title}</strong><i aria-hidden="true">↗</i></span><span class="work__line"></span>
    </a></li>`).join('');
  const items = $$('.work', grid);

  const apply = (animate) => {
    const state = animate && !reduced ? Flip.getState(items) : null;
    let shown = 0;
    items.forEach((el) => {
      const match = kind === 'all' || el.dataset.kind === kind;
      el.hidden = !match || (!all && shown >= FIRST);
      if (match) shown += 1;
    });
    more.hidden = all || shown <= FIRST;
    if (state) Flip.from(state, { duration: 0.6, ease: 'expo.out', stagger: 0.02, onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5 }), onComplete: () => ScrollTrigger.refresh() });
    else ScrollTrigger.refresh();
  };
  filters.forEach((b) => b.addEventListener('click', () => {
    kind = b.dataset.kind; all = false;
    filters.forEach((x) => x.setAttribute('aria-pressed', x === b));
    apply(true);
  }));
  more.addEventListener('click', () => {
    const hiddenBefore = items.filter((el) => el.hidden);
    all = true; apply(true);
    // The button disappears, so move focus to the first card it revealed.
    hiddenBefore.find((el) => !el.hidden)?.querySelector('a').focus({ preventScroll: true });
  });
  onLang(() => items.forEach((el, i) => { $('.work__line', el).textContent = pick(archive[i]); }));
  apply(false);
}

function initOffers() {
  const list = $('#offers-list');
  onLang(() => {
    list.innerHTML = gigs.map((g) => `<li><a class="glass offer" href="${g.url}" target="_blank" rel="noopener">
      <strong class="h3">${esc(pick(g)[0])}</strong><span>${esc(pick(g)[1])}</span><em>${t('offers.from', { n: g.price })}<i aria-hidden="true">↗</i></em></a></li>`).join('');
    $('#rating').textContent = t('rating', { r: fiverr.rating, n: fiverr.count });
  });
}

/** A sentence that lights up word by word as it is scrolled past. */
function initManifesto() {
  const el = $('#manifesto');
  let tween;
  onLang(() => {
    tween?.scrollTrigger?.kill(); tween?.kill();
    el.innerHTML = t('manifesto').split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ');
    if (!reduced) tween = gsap.fromTo(el.children, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true } });
  });
}

function initRail() {
  const rail = $('#rail'), sections = $$('main [data-section]');
  rail.innerHTML = sections.map((s) => `<button type="button" data-to="#${s.id}"><span></span></button>`).join('');
  const dots = $$('button', rail);
  onLang(() => dots.forEach((d, i) => {
    const s = sections[i], name = s.dataset.sectionKey ? t(s.dataset.sectionKey) : s.dataset.section;
    d.firstElementChild.textContent = name; d.setAttribute('aria-label', name);
  }));
  dots.forEach((d) => d.addEventListener('click', () => curtainTo(d.dataset.to)));
  // Mark the current section in the rail and the header.
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const id = `#${e.target.id}`;
    dots.forEach((d) => d.classList.toggle('is-on', d.dataset.to === id));
    $$('.nav__links a').forEach((a) => (a.getAttribute('href') === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }), { rootMargin: '-45% 0px -50%' });
  sections.forEach((s) => io.observe(s));
}

/** ⌘K / Ctrl+K: jump anywhere by typing. */
function initPalette() {
  const d = $('#palette'), input = $('input', d), list = $('ul', d);
  let entries = [], active = 0;
  const build = () => [
    ...$$('main [data-section-key]').map((s) => ({ label: t(s.dataset.sectionKey), hint: t('palette.section'), run: () => curtainTo(`#${s.id}`) })),
    { label: t('palette.theme'), hint: t('palette.action'), run: () => $('#theme').click() },
    { label: t('palette.lang'), hint: t('palette.action'), run: () => $('#lang').click() },
    { label: 'Fiverr', hint: t('palette.link'), run: () => open(fiverr.url, '_blank', 'noopener') },
    ...projects.map((p, i) => ({ label: pick(p).title ?? p.title, hint: pick(p).type, run: () => { curtainTo('#projects'); setTimeout(() => $$('#projects-track button')[i].click(), reduced ? 0 : 1100); } })),
    ...archive.map((p) => ({ label: p.title, hint: pick(p), run: () => open(p.url, '_blank', 'noopener') })),
  ];
  const render = () => {
    const q = input.value.trim().toLowerCase();
    const found = entries.filter((e) => `${e.label} ${e.hint}`.toLowerCase().includes(q)).slice(0, 8);
    active = Math.min(active, Math.max(0, found.length - 1));
    list.innerHTML = found.map((e, i) => `<li role="option" id="opt-${i}" aria-selected="${i === active}"><b>${esc(e.label)}</b><span>${esc(e.hint)}</span></li>`).join('') || `<li class="is-empty">${t('palette.none')}</li>`;
    input.setAttribute('aria-activedescendant', found.length ? `opt-${active}` : '');
    $('[aria-selected=true]', list)?.scrollIntoView({ block: 'nearest' });
    $$('[role=option]', list).forEach((li, i) => li.addEventListener('click', () => choose(found[i])));
    return found;
  };
  // Run after the dialog has closed and handed focus back.
  const choose = (e) => { d.close(); setTimeout(() => e?.run()); };
  const show = () => {
    if (d.open || $('dialog[open]')) return;
    entries = build(); input.value = ''; active = 0; input.placeholder = t('palette.hint');
    d.showModal(); lockScroll(true); render();
  };
  addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (d.open) d.close(); else show(); } });
  $('#palette-open').addEventListener('click', show);
  input.addEventListener('input', () => { active = 0; render(); });
  input.addEventListener('keydown', (e) => {
    const found = render();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % (found.length || 1); render(); }
    if (e.key === 'Enter') { e.preventDefault(); choose(found[active]); }
  });
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => lockScroll(false));
}

/** Content that changes the page height: run before any scroll triggers. */
export function initContent() { initArchive(); initOffers(); }

export function initExtras() {
  initManifesto();
  initRail();
  initPalette();
  if (reduced) return;
  // Cards rise into place; process cards shrink slightly as the next one covers them.
  ['#offers-list > li', '.footer__cols > *'].forEach((sel) => ScrollTrigger.batch(sel, { start: 'top 92%', once: true, onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out', clearProps: 'all' }) }));
  const steps = $$('.step');
  // Only the contents fade, so a covered card never shows through the one on top.
  steps.slice(0, -1).forEach((s, i) => {
    const when = () => ({ trigger: steps[i + 1], start: 'top 80%', end: 'top 25%', scrub: true });
    gsap.to(s.firstElementChild, { scale: 0.92, ease: 'none', scrollTrigger: when() });
    gsap.to(s.firstElementChild.children, { opacity: 0.25, ease: 'none', scrollTrigger: when() });
  });
  gsap.to('.footer__cta-track', { xPercent: -50, duration: 18, ease: 'none', repeat: -1 });
  if (finePointer) addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.glass');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`); card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}
