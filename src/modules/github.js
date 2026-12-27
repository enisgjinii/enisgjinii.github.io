import { gsap } from 'gsap';
import { config } from '../config.js';
import { onLang, t, getLang } from '../i18n/index.js';
import { $, esc, reduced } from './env.js';

const CACHE = 'gh-repos', HOUR = 36e5;

/** Live repositories from the API, cached for an hour to respect rate limits. */
async function liveRepos() {
  try {
    const hit = JSON.parse(sessionStorage.getItem(CACHE));
    if (hit && Date.now() - hit.at < HOUR) return hit.repos;
  } catch { /* ignore */ }
  const res = await fetch(`https://api.github.com/users/${config.github}/repos?per_page=100&sort=pushed`);
  if (!res.ok) throw new Error(res.status);
  const repos = (await res.json()).map((r) => ({ name: r.name, url: r.html_url, description: r.description, language: r.language, pushed: r.pushed_at }));
  try { sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), repos })); } catch { /* ignore */ }
  return repos;
}

function graph(weeks) {
  const max = Math.max(1, ...weeks.flat().map((d) => d[1]));
  const level = (n) => (n ? Math.min(4, Math.ceil((Math.log(n + 1) / Math.log(max + 1)) * 4)) : 0);
  const cells = weeks.map((w, x) => w.map(([date, n, day]) => `<rect class="l${level(n)}" x="${x * 14}" y="${day * 14}" width="11" height="11" rx="3"><title>${date}: ${n}</title></rect>`).join('')).join('');
  return `<svg viewBox="0 0 ${weeks.length * 14 - 3} 95" aria-hidden="true">${cells}</svg>`;
}

export async function initGithub() {
  // The contribution calendar needs a token, so a workflow saves it at build time.
  const [snap, live] = await Promise.allSettled([fetch('/github.json').then((r) => (r.ok ? r.json() : Promise.reject())), liveRepos()]);
  const data = snap.value;
  const repos = (live.value ?? data?.repos ?? []).filter((r) => !config.hiddenRepos.includes(r.name));

  if (data) $('#gh-graph').innerHTML = graph(data.weeks);
  const counts = {};
  repos.forEach((r) => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
  const langs = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);

  onLang(() => {
    const locale = getLang() === 'sq' ? 'de-DE' : 'en-GB'; // Albanian writes numbers and dates the same way as German
    $('#gh-total').textContent = data ? t('gh.total', { n: data.total.toLocaleString(locale) }) : t('gh.none');
    $('#gh-langs').innerHTML = langs.map(([l, n]) => `<li><span>${esc(l)}</span><span>${n}</span><i style="--w:${(n / langs[0][1]) * 100}%"></i></li>`).join('') || `<li>${t('gh.none')}</li>`;
    $('#gh-repos').innerHTML = repos.slice(0, 5).map((r) => `<li><a href="${esc(r.url)}"><b>${esc(r.name)}</b><span>${new Date(r.pushed).toLocaleDateString(locale, { day: 'numeric', month: getLang() === 'sq' ? 'numeric' : 'short' })}</span><span>${esc(r.description?.split(' — ')[0].slice(0, 110))}</span></a></li>`).join('') || `<li>${t('gh.none')}</li>`;
  });
  if (!reduced) {
    gsap.from('#gh-graph rect', { scale: 0, transformOrigin: '50% 50%', duration: 0.5, stagger: { amount: 1.1, from: 'start' }, ease: 'back.out(2)', scrollTrigger: { trigger: '#gh-graph', start: 'top 85%', once: true } });
    gsap.from('.langs i', { scaleX: 0, duration: 1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: '.langs', start: 'top 85%', once: true } });
  }
}
