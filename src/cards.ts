// The three kinds of picture on the profile: the hero, one index row per
// project, and the "right now" band built from live data.
import { identity, type Lang, type Work } from './content.ts';
import { measure, type TextStyle } from './fonts.ts';
import { grain, Svg } from './svg.ts';
import { themes, type Mode } from './theme.ts';

export const W = 1000;

const label = (size = 12.5): TextStyle => ({ family: 'sans', size, weight: 560, width: 112, tracking: 0.16 });
const body = (size = 17): TextStyle => ({ family: 'sans', size, weight: 400 });
const display = (size: number, weight = 500): TextStyle => ({ family: 'display', size, weight, opsz: 96 });
const italic = (size: number, weight = 500): TextStyle => ({ family: 'display-italic', size, weight, opsz: 96 });

export async function hero(mode: Mode, lang: Lang): Promise<string> {
  const t = themes[mode];
  const H = 430;
  const svg = new Svg(W, H, t, `${identity.first} ${identity.last}: ${identity.line[lang]}`);
  svg.raw(`<rect width="${W}" height="${H}" rx="14" fill="${t.bg}"/>`);
  if (mode === 'dark') svg.raw(grain(W, H));

  await svg.text(64, 74, identity.kicker[lang], label(), { fill: t.muted, upper: true, delay: 0 });
  svg.line(64, 96, 936, 96, t.rule, 100);

  // The signature: the name in Didone, letters rising one by one (55 ms apart).
  await svg.letters(56, 236, identity.first, display(156, 520), t.text, 150, 55);
  await svg.letters(250, 370, identity.last, italic(156, 480), t.gold, 150 + 5 * 55, 55);

  // Right column: the line and the dates.
  const colX = 660;
  await svg.para(colX, 168, identity.line[lang], body(21), 280, 30, 3, { delay: 700 });
  let y = 300;
  for (const a of identity.availability) {
    await svg.text(colX, y, a.label[lang], label(12), { fill: t.gold, upper: true, delay: 900 });
    await svg.text(colX, y + 26, a.when[lang], display(24, 500), { maxWidth: 280, delay: 960 });
    y += 66;
  }
  return svg.render();
}

export async function row(w: Work, mode: Mode, lang: Lang, figure: string, index: number): Promise<string> {
  const t = themes[mode];
  const H = 128;
  const svg = new Svg(W, H, t, `${w.name}: ${w.pitch[lang]} ${figure} ${w.figure.caption[lang]}`);
  svg.raw(`<rect width="${W}" height="${H}" fill="${t.bg}"/>`);
  svg.line(40, 0.5, W - 40, 0.5, t.rule, 0);

  const d = 120; // each row is its own image, so no stagger between rows
  // Long names step down in size until they fit the column (never below 30 px).
  let size = 40;
  while (size > 30 && (await measure(w.name, display(size, 540))) > 290) size -= 2;
  await svg.text(40, 62, w.name, display(size, 540), { maxWidth: 290, delay: d });
  await svg.text(40, 94, w.kind[lang], label(11), { fill: t.muted, upper: true, maxWidth: 290, delay: d + 40 });
  await svg.para(350, 48, w.pitch[lang], body(16), 335, 24, 3, { fill: t.text, delay: d + 80 });
  await svg.text(W - 40, 66, figure, display(48, 500), { fill: t.gold, anchor: 'end', maxWidth: 265, delay: d + 120 });
  await svg.text(W - 40, 94, w.figure.caption[lang], label(10.5), { fill: t.muted, anchor: 'end', upper: true, maxWidth: 265, delay: d + 160 });
  return svg.render();
}

export interface Pushed {
  name: string;
  pushedAt: string;
  language: string | null;
}

const fmtDate = (iso: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Paris' })
    .format(new Date(iso))
    .replace(/ /g, ' ');

export async function now(mode: Mode, lang: Lang, pushed: Pushed[]): Promise<string> {
  const t = themes[mode];
  const H = 230;
  const title = lang === 'en' ? 'Latest public work' : 'Derniers travaux publics';
  const svg = new Svg(W, H, t, `${title}: ${pushed.map((p) => p.name).join(', ')}`);
  svg.raw(`<rect width="${W}" height="${H}" rx="14" fill="${t.band}"/>`);
  if (mode === 'dark') svg.raw(grain(W, H, 'g2'));

  await svg.text(64, 62, title, label(), { fill: t.gold, upper: true, delay: 0 });
  const colW = (W - 128) / 4;
  for (const [i, p] of pushed.slice(0, 4).entries()) {
    const x = 64 + i * colW;
    // Repository names come from live data: step the size down until the name fits.
    let size = 30;
    while (size > 20 && (await measure(p.name, italic(size, 500))) > colW - 24) size -= 2;
    await svg.text(x, 124, p.name, italic(size, 500), { maxWidth: colW - 24, delay: 120 + i * 70 });
    await svg.text(x, 156, fmtDate(p.pushedAt, lang), body(14.5), { fill: t.muted, delay: 160 + i * 70 });
  }
  const note =
    lang === 'en'
      ? 'Rebuilt every day by a GitHub Action from live data'
      : 'Reconstruit chaque jour par une GitHub Action, à partir de données en direct';
  await svg.text(64, 202, note, label(10.5), { fill: t.muted, upper: true, maxWidth: W - 128, delay: 500 });
  return svg.render();
}
