// Entry point: node src/build.ts [--offline]
import { mkdirSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { hero, now, row } from './cards.ts';
import { identity, work, type Lang } from './content.ts';
import { loadLive } from './live.ts';
import { readme } from './readme.ts';
import type { Mode } from './theme.ts';

const root = new URL('../', import.meta.url);
const out = (p: string) => new URL(p, root);

const offline = process.argv.includes('--offline');
const live = await loadLive(offline);

const fmtInt = (n: number, lang: Lang) => n.toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR').replace(/[  ]/g, ' ');

function figureFor(w: (typeof work)[number], lang: Lang): string {
  if (w.figure.live === 'npm-month') return live.npmMonth == null ? '—' : fmtInt(live.npmMonth, lang);
  return lang === 'fr' ? w.figure.value.replace(/,/g, ' ') : w.figure.value;
}

// Start from a clean assets folder so a renamed project leaves no orphan.
rmSync(out('assets/'), { recursive: true, force: true });
mkdirSync(out('assets/work/'), { recursive: true });

const modes: Mode[] = ['dark', 'light'];
const langs: Lang[] = ['en', 'fr'];
let count = 0;
for (const lang of langs) {
  const s = lang === 'fr' ? '-fr' : '';
  for (const mode of modes) {
    writeFileSync(out(`assets/hero-${mode}${s}.svg`), await hero(mode, lang));
    writeFileSync(out(`assets/now-${mode}${s}.svg`), await now(mode, lang, live.pushed));
    count += 2;
    for (const [i, w] of work.entries()) {
      writeFileSync(out(`assets/work/${w.slug}-${mode}${s}.svg`), await row(w, mode, lang, figureFor(w, lang), i));
      count++;
    }
  }
  const heroAlt = `${identity.first} ${identity.last}. ${identity.line[lang]}`;
  const nowAlt = (lang === 'en' ? 'Latest public pushes: ' : 'Derniers dépôts publics : ') + live.pushed.slice(0, 4).map((p) => p.name).join(', ');
  writeFileSync(out(lang === 'en' ? 'README.md' : 'README.fr.md'), readme(lang, heroAlt, nowAlt));
}

const files = readdirSync(out('assets/work/')).length;
console.log(`built ${count} SVGs (${files} project rows), README.md, README.fr.md · npm/month=${live.npmMonth} · pushed=${live.pushed.map((p) => p.name).join(',')}`);
