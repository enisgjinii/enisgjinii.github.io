// Saves the contribution calendar to public/github.json. The calendar is only
// available through the authenticated API, so this runs at build time.
//   GITHUB_TOKEN=$(gh auth token) pnpm github-data
import fs from 'node:fs';
import { config } from '../src/config.js';

const login = process.env.GITHUB_LOGIN || 'enisgjinii';
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('Set GITHUB_TOKEN');

async function graphql(query) {
  const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables: { login } }) });
  const { data, errors } = await res.json();
  if (!data?.user) throw new Error(JSON.stringify(errors ?? res.status));
  return data.user;
}

const calendar = 'contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}';
const user = await graphql(`query($login:String!){user(login:$login){
  createdAt
  contributionsCollection{${calendar}}
  repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,orderBy:{field:PUSHED_AT,direction:DESC}){nodes{name url description pushedAt primaryLanguage{name}}}
}}`);

// Every calendar year since the account was opened, newest first.
const first = new Date(user.createdAt).getUTCFullYear();
const list = Array.from({ length: new Date().getUTCFullYear() - first + 1 }, (_, i) => new Date().getUTCFullYear() - i);
const byYear = await graphql(`query($login:String!){user(login:$login){
  ${list.map((y) => `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){${calendar}}`).join('\n')}
}}`);

const pack = (c) => ({ total: c.contributionCalendar.totalContributions, weeks: c.contributionCalendar.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount, d.weekday])) });
const last = pack(user.contributionsCollection);
fs.writeFileSync(new URL('../public/github.json', import.meta.url), JSON.stringify({
  updated: new Date().toISOString(),
  ...last,
  years: list.map((y) => ({ year: y, ...pack(byYear[`y${y}`]) })),
  repos: user.repositories.nodes.filter((r) => !config.hiddenRepos.includes(r.name)).map((r) => ({ name: r.name, url: r.url, description: r.description, language: r.primaryLanguage?.name ?? null, pushed: r.pushedAt })),
}));
console.log(`Saved ${last.total} contributions and ${list.length} years`);
