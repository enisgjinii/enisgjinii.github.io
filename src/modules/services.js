import { services } from '../data/services.js';
import { onLang, pick } from '../i18n/index.js';
import { $, $$, drawing, finePointer } from './env.js';
import { draw } from './reveal.js';

export function initServices() {
  const row = $('#services-row');
  let open = 0;
  const select = (i) => {
    if (i === open) return;
    open = i;
    $$('.service', row).forEach((el, n) => el.setAttribute('aria-expanded', n === i));
    draw(row.children[i]);
  };
  onLang(() => {
    row.innerHTML = services.map((s, i) => `<button type="button" class="service" aria-expanded="${i === open}">${drawing(s.icon, '0 0 100 100')}<span><strong class="h3">${pick(s)[0]}</strong><span class="service__text">${pick(s)[1]}</span></span></button>`).join('');
    [...row.children].forEach((el, i) => {
      el.addEventListener('click', () => select(i));
      el.addEventListener('focus', () => select(i));
      if (finePointer) el.addEventListener('pointerenter', () => select(i));
    });
  });
}
