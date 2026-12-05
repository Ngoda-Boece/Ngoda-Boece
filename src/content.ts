// Everything the profile says. Every figure points to where it comes from.
export type Lang = 'en' | 'fr';
export type T = Record<Lang, string>;

export const identity = {
  first: 'Ngoda',
  last: 'Boece',
  kicker: { en: 'AI & data · Paris', fr: 'IA & data · Paris' } as T,
  line: {
    en: 'I build AI agents, then I measure whether they work.',
    fr: 'Je construis des agents IA, puis je mesure s’ils marchent.',
  } as T,
  availability: [
    { label: { en: 'Internship', fr: 'Stage' } as T, when: { en: 'from May 2027', fr: 'dès mai 2027' } as T },
    { label: { en: 'Work-study', fr: 'Alternance' } as T, when: { en: 'from Sept. 2027', fr: 'dès sept. 2027' } as T },
  ],
};

export interface Work {
  slug: string;
  name: string;
  repo: string;
  kind: T;
  pitch: T;
  /** Key figure. `live` figures are filled in at build time. */
  figure: { value: string; caption: T; live?: 'npm-month' };
  source: string; // where the figure can be checked
}

export const work: Work[] = [
  {
    slug: 'aqrs',
    name: 'AQRS',
    repo: 'Ngoda-Boece/aqrs',
    kind: { en: 'Multi-agent research lab', fr: 'Labo de recherche multi-agents' },
    pitch: {
      en: 'A quant desk run by local agents. The LLMs never compute a number.',
      fr: 'Un desk quant tenu par des agents locaux. Les LLM ne calculent aucun chiffre.',
    },
    figure: { value: '10', caption: { en: 'agents · 13 steps', fr: 'agents · 13 étapes' } },
    source: 'README: orchestrator table',
  },
  {
    slug: 'blackbox',
    name: 'BLACKBOX',
    repo: 'Ngoda-Boece/blackbox',
    kind: { en: 'Automatic bug discovery', fr: 'Découverte automatique de bugs' },
    pitch: {
      en: 'Explores a web app blind, confirms each bug on 3 clean replays, writes the test.',
      fr: 'Explore une appli à l’aveugle, confirme chaque bug sur 3 rejeux, écrit le test.',
    },
    figure: { value: '10/10', caption: { en: 'injected defects found', fr: 'défauts injectés retrouvés' } },
    source: 'docs/experiments/EXP-002-evaluation.md',
  },
  {
    slug: 'phantom',
    name: 'PHANTOM',
    repo: 'Ngoda-Boece/phantom',
    kind: { en: 'Self-healing automation', fr: 'Automatisation auto-réparatrice' },
    pitch: {
      en: 'Plain-language task to tested Playwright run. Repairs selectors, never the expected result.',
      fr: 'Une tâche en français devient un test Playwright. Répare les sélecteurs, jamais l’attendu.',
    },
    figure: { value: '5', caption: { en: 'broken selectors repaired', fr: 'sélecteurs cassés réparés' } },
    source: 'README: demo scenario, site v2',
  },
  {
    slug: 'mirror',
    name: 'MIRROR',
    repo: 'Ngoda-Boece/mirror',
    kind: { en: 'Business digital twin', fr: 'Double numérique commercial' },
    pitch: {
      en: '11 restocking policies, 4 demand hypotheses, stress-tested. Simulated, and labelled so.',
      fr: '11 politiques de stock, 4 hypothèses de demande, stress tests. Simulé, et dit comme tel.',
    },
    figure: { value: '44,000', caption: { en: 'simulated runs per analysis', fr: 'simulations par analyse' } },
    source: 'README: 1,000 worlds × 4 hypotheses × 11 policies',
  },
  {
    slug: 'cloakly',
    name: 'Cloakly',
    repo: 'Ngoda-Boece/cloakly',
    kind: { en: 'Privacy · Chrome extension', fr: 'Vie privée · extension Chrome' },
    pitch: {
      en: 'Pseudonymises your data before it reaches ChatGPT, Claude, Gemini or Le Chat.',
      fr: 'Pseudonymise vos données avant ChatGPT, Claude, Gemini ou Le Chat.',
    },
    figure: { value: '2', caption: { en: 'AI models, 100% in the browser', fr: 'modèles d’IA dans l’onglet' } },
    source: 'README: NER + context model',
  },
  {
    slug: 'claude-recapped',
    name: 'claude-recapped',
    repo: 'Ngoda-Boece/claude-recapped',
    kind: { en: 'Open source · npm', fr: 'Open source · npm' },
    pitch: {
      en: 'Your year with Claude Code in 13 story cards. Zero dependencies, 100% local.',
      fr: 'Votre année avec Claude Code en 13 cartes. Zéro dépendance, 100 % local.',
    },
    figure: { value: '—', caption: { en: 'npm downloads, last 30 days', fr: 'téléchargements npm, 30 j' }, live: 'npm-month' },
    source: 'api.npmjs.org, refreshed daily',
  },
  {
    slug: 'aivancity-hub',
    name: 'Aivancity Hub',
    repo: 'Ngoda-Boece/aivancity-hub',
    kind: { en: 'Student portal · in production', fr: 'Portail étudiant · en production' },
    pitch: {
      en: 'Schedule, rooms, internships and 6 AI assistants for my school. Born at a hackathon.',
      fr: 'Planning, salles, stages et 6 assistants IA pour mon école. Né en hackathon.',
    },
    figure: { value: '6', caption: { en: 'AI assistants, streamed', fr: 'assistants IA en streaming' } },
    source: 'README: features table',
  },
  {
    slug: 'wize',
    name: 'Wize',
    repo: 'Ngoda-Boece/wize',
    kind: { en: 'Thinking partner · Claude', fr: 'Partenaire de réflexion · Claude' },
    pitch: {
      en: 'Next.js 16 + Supabase. Every table locked by row-level security.',
      fr: 'Next.js 16 + Supabase. Chaque table verrouillée par row-level security.',
    },
    figure: { value: 'RLS', caption: { en: 'on every table', fr: 'sur chaque table' } },
    source: 'README + supabase migrations',
  },
];

/** Public repos that are not projects and stay out of "Right now". */
export const hiddenRepos = new Set([
  'Ngoda-Boece',
  'skills-introduction-to-github',
  'skills-introduction-to-git',
]);
