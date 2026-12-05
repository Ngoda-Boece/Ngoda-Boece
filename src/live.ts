// Live data: latest public pushes (GitHub GraphQL) and npm downloads.
// Any failure falls back to the last good snapshot in data/live.json, so a
// flaky API never breaks the profile. No timestamp is stored, so the daily
// Action only commits when the data itself changed.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import type { Pushed } from './cards.ts';
import { hiddenRepos } from './content.ts';

export interface Live {
  pushed: Pushed[];
  npmMonth: number | null;
}

const LOGIN = 'Ngoda-Boece';
const CACHE = new URL('../data/live.json', import.meta.url);

async function github(token: string): Promise<Pushed[]> {
  const query = `query($login:String!){user(login:$login){repositories(first:12,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false,orderBy:{field:PUSHED_AT,direction:DESC}){nodes{name pushedAt primaryLanguage{name}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-builder' },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const json: any = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data.user.repositories.nodes
    .filter((n: any) => !hiddenRepos.has(n.name))
    .map((n: any) => ({ name: n.name, pushedAt: n.pushedAt, language: n.primaryLanguage?.name ?? null }));
}

async function npm(pkg: string): Promise<number> {
  const res = await fetch(`https://api.npmjs.org/downloads/point/last-month/${pkg}`);
  if (!res.ok) throw new Error(`npm ${res.status}`);
  const json: any = await res.json();
  if (typeof json.downloads !== 'number') throw new Error('npm: no downloads field');
  return json.downloads;
}

function cached(): Live {
  return JSON.parse(readFileSync(CACHE, 'utf8'));
}

export async function loadLive(offline = false): Promise<Live> {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  if (offline || !token) {
    console.warn(offline ? 'offline: using data/live.json' : 'no GITHUB_TOKEN: using data/live.json');
    return cached();
  }
  const prev = (() => {
    try { return cached(); } catch { return null; }
  })();
  const [pushed, npmMonth] = await Promise.allSettled([github(token), npm('claude-recapped')]);
  for (const r of [pushed, npmMonth]) if (r.status === 'rejected') console.warn('live data:', r.reason);
  const live: Live = {
    pushed: pushed.status === 'fulfilled' ? pushed.value : prev?.pushed ?? [],
    npmMonth: npmMonth.status === 'fulfilled' ? npmMonth.value : prev?.npmMonth ?? null,
  };
  mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
  writeFileSync(CACHE, JSON.stringify(live, null, 2) + '\n');
  return live;
}
