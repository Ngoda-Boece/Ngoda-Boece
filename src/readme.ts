// README.md (English) and README.fr.md, generated from content.ts.
import { work, type Lang } from './content.ts';

const SITE = 'https://ngoda-boece.pages.dev';
const LINKEDIN = 'https://www.linkedin.com/in/ngoda-boece/';

const pic = (base: string, alt: string, lang: Lang) => {
  const s = lang === 'fr' ? '-fr' : '';
  return (
    `<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/${base}-dark${s}.svg">` +
    `<img src="./assets/${base}-light${s}.svg" alt="${alt.replace(/"/g, '&quot;')}" width="100%"></picture>`
  );
};

const txt = {
  en: {
    other: '<a href="./README.fr.md">Lire en français</a>',
    selected: 'Selected work',
    selectedNote: `Eight of the projects I have shipped. The figure on the right of each line comes from the repo itself (a README table, an experiment report or a live API). The rest, including a 16-phase agent platform, an AI gateway and short films driven by an agent, is on <a href="${SITE}/en/projets/">my website</a>.`,
    how: 'How I work',
    principles: [
      ['The protocol comes before the code.', 'BLACKBOX’s success criteria were committed before the engine existed, so the result could not bend them.'],
      ['Models choose, code computes.', 'In AQRS the LLMs pick between testable options and write the commentary. Every number comes from tested code, and the lab runs with AI switched off.'],
      ['Repair the means, never the goal.', 'PHANTOM fixes broken selectors after a redesign, but never edits an expected result. A real regression gets reported. It does not get “healed”.'],
      ['Simulated is labelled simulated.', 'MIRROR and AQRS tag every synthetic figure on screen and in their reports. No invented gains.'],
      ['Privacy is enforced, not promised.', 'Cloakly runs its models inside the tab. Wize locks each of its tables with row-level security.'],
    ],
    stack: 'Tools I reach for:',
    stackLine: 'Python · TypeScript · LangGraph · Playwright · FastAPI · Next.js · Cloudflare Workers · Supabase/Postgres · Ollama and local LLMs · Claude API · pytest/Vitest',
    now: 'Right now',
    contact: 'Let’s talk',
    contactLine: `AI & Data for Business student at aivancity, Paris. Looking for an **internship from May 2027** (4 to 6 months) and a **work-study contract from September 2027**, in agentic AI, data or software.`,
    links: `<a href="${SITE}/en/">Website</a> · <a href="${SITE}/cv-en.pdf">CV (PDF)</a> · <a href="${LINKEDIN}">LinkedIn</a>`,
    built: 'This profile is a small program: <code>src/</code> lays out every picture with HarfBuzz, embeds subset fonts and a GitHub Action rebuilds it daily from live data.',
    alt: (w: (typeof work)[number]) => `${w.name}, ${w.kind.en}: ${w.pitch.en}`,
  },
  fr: {
    other: '<a href="./README.md">Read in English</a>',
    selected: 'Projets choisis',
    selectedNote: `Huit des projets que j’ai menés au bout. Le chiffre à droite de chaque ligne vient du dépôt lui-même (tableau du README, rapport d’expérience ou API en direct). Le reste, dont une plateforme d’agents en 16 phases, une passerelle IA et des courts-métrages pilotés par un agent, est sur <a href="${SITE}/projets/">mon site</a>.`,
    how: 'Ma façon de travailler',
    principles: [
      ['Le protocole avant le code.', 'Les critères de réussite de BLACKBOX ont été commités avant que le moteur existe : le résultat ne pouvait pas les tordre.'],
      ['Les modèles choisissent, le code calcule.', 'Dans AQRS, les LLM choisissent entre des options testables et rédigent les commentaires. Chaque chiffre vient de code testé, et le labo tourne IA coupée.'],
      ['Réparer le moyen, jamais le but.', 'PHANTOM répare les sélecteurs cassés par une refonte, mais ne modifie jamais un résultat attendu. Une vraie régression est signalée, pas « guérie ».'],
      ['Le simulé est étiqueté simulé.', 'MIRROR et AQRS marquent chaque chiffre synthétique à l’écran et dans leurs rapports. Aucun gain inventé.'],
      ['La vie privée est imposée, pas promise.', 'Cloakly fait tourner ses modèles dans l’onglet. Wize verrouille chacune de ses tables par row-level security.'],
    ],
    stack: 'Mes outils :',
    stackLine: 'Python · TypeScript · LangGraph · Playwright · FastAPI · Next.js · Cloudflare Workers · Supabase/Postgres · Ollama et LLM locaux · API Claude · pytest/Vitest',
    now: 'En ce moment',
    contact: 'Parlons-en',
    contactLine: `Étudiant en AI & Data for Business à aivancity, Paris. Je cherche un **stage à partir de mai 2027** (4 à 6 mois) et une **alternance à partir de septembre 2027**, en IA agentique, data ou développement.`,
    links: `<a href="${SITE}/">Site</a> · <a href="${SITE}/cv.pdf">CV (PDF)</a> · <a href="${LINKEDIN}">LinkedIn</a>`,
    built: 'Ce profil est un petit programme : <code>src/</code> met en page chaque image avec HarfBuzz, embarque des polices réduites, et une GitHub Action le reconstruit chaque jour à partir de données en direct.',
    alt: (w: (typeof work)[number]) => `${w.name}, ${w.kind.fr} : ${w.pitch.fr}`,
  },
};

export function readme(lang: Lang, heroAlt: string, nowAlt: string): string {
  const t = txt[lang];
  const rows = work
    .map((w) => `<a href="https://github.com/${w.repo}">${pic(`work/${w.slug}`, t.alt(w), lang)}</a>`)
    .join('\n');
  return [
    `<!-- Generated by src/build.ts from src/content.ts. Edit those, not this file. -->`,
    `<p align="right"><sub>${t.other}</sub></p>`,
    '',
    `<a href="${lang === 'en' ? SITE + '/en/' : SITE + '/'}">${pic('hero', heroAlt, lang)}</a>`,
    '',
    `## ${t.selected}`,
    '',
    rows,
    '',
    `<sub>${t.selectedNote}</sub>`,
    '',
    `## ${t.how}`,
    '',
    ...t.principles.map(([h, b]) => `**${h}** ${b}\n`),
    `## ${t.now}`,
    '',
    pic('now', nowAlt, lang),
    '',
    `**${t.stack}** ${t.stackLine}`,
    '',
    `## ${t.contact}`,
    '',
    t.contactLine,
    '',
    t.links,
    '',
    `<sub>${t.built}</sub>`,
    '',
  ].join('\n');
}
