// Saves the contribution calendar to public/github.json. The calendar is only
// available through the authenticated API, so this runs at build time.
//   GITHUB_TOKEN=$(gh auth token) pnpm github-data
import fs from 'node:fs';
import { config } from '../src/config.js';

const login = process.env.GITHUB_LOGIN || 'enisgjinii';
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('Set GITHUB_TOKEN');

const query = `query($login:String!){user(login:$login){
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}
  repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,orderBy:{field:PUSHED_AT,direction:DESC}){nodes{name url description pushedAt primaryLanguage{name}}}
}}`;
const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables: { login } }) });
const { data, errors } = await res.json();
if (!data?.user) throw new Error(JSON.stringify(errors ?? res.status));

const cal = data.user.contributionsCollection.contributionCalendar;
fs.writeFileSync(new URL('../public/github.json', import.meta.url), JSON.stringify({
  updated: new Date().toISOString(),
  total: cal.totalContributions,
  weeks: cal.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount, d.weekday])),
  repos: data.user.repositories.nodes.filter((r) => !config.hiddenRepos.includes(r.name)).map((r) => ({ name: r.name, url: r.url, description: r.description, language: r.primaryLanguage?.name ?? null, pushed: r.pushedAt })),
}));
console.log(`Saved ${cal.totalContributions} contributions`);
