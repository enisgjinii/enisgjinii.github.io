import { $ } from './env.js';

/** Clock for Prizren. IANA has no Kosovo zone, Belgrade shares its time. */
export function initClock() {
  const el = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Belgrade', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 1000);
}

/** Konami code: ↑ ↑ ↓ ↓ ← → ← → B A switches the lamps to disco mode. */
export function initEasterEgg() {
  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let i = 0;
  addEventListener('keydown', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    i = k === code[i] ? i + 1 : k === code[0] ? 1 : 0;
    if (i === code.length) { i = 0; dispatchEvent(new CustomEvent('disco')); }
  });
}
