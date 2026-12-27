import { onLang, getLang, t } from '../i18n/index.js';
import { $, finePointer, hasWebGL, whenNear } from './env.js';

const colours = [['#ff5a1f', 'Vermilion', 'Portokalli'], ['#f0e4cf', 'Cream', 'Krem'], ['#1f5c43', 'Forest', 'Jeshile'], ['#e8b923', 'Mustard', 'Mustardë'], ['#7a1f33', 'Burgundy', 'Bordo'], ['#26221f', 'Charcoal', 'Qymyr']];

/** Three.js is a separate download, fetched only once the page is ready for it. */
export function initHero() {
  const host = $('#hero-stage');
  const start = async () => {
    if (!hasWebGL()) return;
    const { initHeroScene } = await import('../three/hero.js');
    initHeroScene(host);
    requestAnimationFrame(() => document.documentElement.classList.add('has-3d'));
  };
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200));
  const go = () => idle(start, { timeout: 1500 });
  if (!finePointer) {
    // Phones show the rendered poster and switch to live 3D on first touch or scroll.
    const events = ['touchstart', 'scroll', 'keydown'];
    const wake = () => { events.forEach((e) => removeEventListener(e, wake)); go(); };
    events.forEach((e) => addEventListener(e, wake, { passive: true }));
  } else if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}

export function initPlay() {
  const host = $('#play-stage'), form = $('#play-form'), box = $('#play-colours'), status = $('.play__status', host);
  onLang(() => {
    const current = new FormData(form).get('color') ?? colours[0][0];
    box.innerHTML = colours.map(([hex, en, sq]) => `<label><input type="radio" name="color" value="${hex}" aria-label="${getLang() === 'sq' ? sq : en}" ${hex === current ? 'checked' : ''}><span style="--c:${hex}"></span></label>`).join('');
  });
  whenNear(host, async () => {
    if (!hasWebGL()) { delete status.dataset.i18n; onLang(() => { status.textContent = t('play.fail'); }); form.hidden = true; return; }
    const { initPlayground } = await import('../three/playground.js');
    const scene = initPlayground(host);
    status.remove();
    const read = () => { const f = new FormData(form); scene.set({ color: f.get('color') ?? colours[0][0], material: f.get('material'), light: f.get('light'), glow: f.get('glow') / 100, explode: f.get('explode') / 100 }); };
    form.addEventListener('input', read);
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('reset', () => { setTimeout(() => { box.querySelector('input').checked = true; read(); }); });
    read();
  });
}
