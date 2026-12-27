import { testimonials, promises } from '../data/testimonials.js';
import { onLang, pick, t } from '../i18n/index.js';
import { $, $$, esc, reduced } from './env.js';

/** Native scrolling (so touch and keyboard just work) plus mouse dragging. */
export function initCarousel() {
  const el = $('#carousel'), track = $('.carousel__track', el);
  onLang(() => {
    $('#voices-title').textContent = t(testimonials.length ? 'voices.quotes' : 'voices.promises');
    track.innerHTML = testimonials.length
      ? testimonials.map((q) => `<li class="glass"><blockquote>${esc(q.quote)}</blockquote><p>${esc(q.name)} · ${esc(q.role)} · Fiverr</p></li>`).join('')
      : promises.map((p) => `<li class="glass"><h3>${pick(p)[0]}</h3><p>${pick(p)[1]}</p></li>`).join('');
  });

  let startX = 0, startLeft = 0, last = 0, speed = 0, down = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    down = true; startX = last = e.clientX; startLeft = el.scrollLeft; speed = 0;
    el.setPointerCapture(e.pointerId); el.classList.add('is-dragging');
  });
  el.addEventListener('pointermove', (e) => { if (!down) return; speed = last - e.clientX; last = e.clientX; el.scrollLeft = startLeft + startX - e.clientX; });
  const end = () => {
    if (!down) return;
    down = false;
    // Settle on the card the throw was heading for, then hand back to scroll snap.
    const goal = el.scrollLeft + speed * 14, first = track.firstElementChild.offsetLeft;
    const card = $$('li', track).reduce((a, b) => (Math.abs(b.offsetLeft - first - goal) < Math.abs(a.offsetLeft - first - goal) ? b : a));
    el.scrollTo({ left: card.offsetLeft - first, behavior: reduced ? 'auto' : 'smooth' });
    setTimeout(() => el.classList.remove('is-dragging'), 450);
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  $$('.carousel__nav button').forEach((b) => b.addEventListener('click', () => el.scrollBy({ left: b.dataset.dir * (track.firstElementChild.offsetWidth + 20), behavior: reduced ? 'auto' : 'smooth' })));
}
