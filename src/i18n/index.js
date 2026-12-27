import { sq, dynamic } from './sq.js';

// English is read from the page itself, so index.html stays the single source.
const en = {};
let lang = 'en';
const listeners = new Set();
const nodes = () => document.querySelectorAll('[data-i18n],[data-i18n-aria]');

export const getLang = () => lang;
export const onLang = (fn) => { listeners.add(fn); fn(lang); };
export const pick = (entry) => entry[lang] ?? entry.en;
export function t(key, vars = {}) {
  const text = dynamic[key]?.[lang === 'sq' ? 1 : 0] ?? (lang === 'sq' ? sq[key] : en[key]) ?? key;
  return text.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
}

export function setLang(next, beforeSwap = () => {}) {
  if (next === lang) return;
  beforeSwap(); // lets split headings restore their plain text first
  lang = next;
  document.documentElement.lang = lang;
  const table = lang === 'sq' ? sq : en;
  nodes().forEach((el) => {
    const { i18n, i18nAria } = el.dataset;
    if (i18n && table[i18n]) el.textContent = table[i18n];
    if (i18nAria && table[i18nAria]) el.setAttribute('aria-label', table[i18nAria]);
  });
  const btn = document.getElementById('lang');
  btn.textContent = lang === 'sq' ? 'English' : 'Shqip';
  btn.lang = lang === 'sq' ? 'en' : 'sq';
  btn.setAttribute('aria-label', lang === 'sq' ? 'Show the page in English' : 'Shfaq faqen në shqip');
  listeners.forEach((fn) => fn(lang));
}

export function initLang(beforeSwap) {
  nodes().forEach((el) => {
    if (el.dataset.i18n) en[el.dataset.i18n] ??= el.textContent;
    if (el.dataset.i18nAria) en[el.dataset.i18nAria] ??= el.getAttribute('aria-label');
  });
  let saved = new URLSearchParams(location.search).get('lang');
  try { saved ??= localStorage.getItem('lang'); } catch { /* storage blocked */ }
  if (saved === 'sq') setLang('sq', beforeSwap);
  document.getElementById('lang').addEventListener('click', () => {
    setLang(lang === 'sq' ? 'en' : 'sq', beforeSwap);
    try { localStorage.setItem('lang', lang); } catch { /* storage blocked */ }
  });
}
