// Repo banners in the same "Salon de nuit" identity as the profile.
// node src/banner.ts <banner.json> <out-dir>
//   banner.json: { "name": "BLACKBOX", "kicker": "...", "line": "...",
//                  "figures": [{ "value": "10/10", "caption": "..." }, ...] }
// Writes banner-dark.svg, banner-light.svg (README, 1280×600) and
// social-preview.svg (1280×640, to export as PNG for Settings › Social preview).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { measure, type TextStyle } from './fonts.ts';
import { grain, Svg } from './svg.ts';
import { themes, type Mode } from './theme.ts';

export interface Banner {
  name: string;
  kicker: string;
  line: string;
  figures: { value: string; caption: string }[];
}

const label = (size: number): TextStyle => ({ family: 'sans', size, weight: 560, width: 112, tracking: 0.16 });
const body = (size: number): TextStyle => ({ family: 'sans', size, weight: 400 });
const display = (size: number, weight = 520): TextStyle => ({ family: 'display', size, weight, opsz: 96 });

export async function banner(b: Banner, mode: Mode, W: number, H: number, rounded = true): Promise<string> {
  const t = themes[mode];
  const svg = new Svg(W, H, t, `${b.name}: ${b.line}`);
  svg.raw(`<rect width="${W}" height="${H}" rx="${rounded ? 16 : 0}" fill="${t.bg}"/>`);
  if (mode === 'dark') svg.raw(grain(W, H));
  const pad = 80;
  const tall = H > 560;

  await svg.text(pad, pad + 8, b.kicker, label(15), { fill: t.muted, upper: true, maxWidth: W - 2 * pad, delay: 0 });
  svg.line(pad, pad + 32, W - pad, pad + 32, t.rule, 80);

  // Name: as large as the width allows, up to 150 px.
  let size = 130;
  while (size > 72 && (await measure(b.name, display(size))) > W - 2 * pad) size -= 4;
  const nameY = pad + 40 + size * 0.95;
  await svg.letters(pad - 4, nameY, b.name, display(size), t.text, 120, 45);

  const lineY = nameY + (tall ? 70 : 56);
  const lines = await svg.para(pad, lineY, b.line, body(tall ? 30 : 26), W - 2 * pad, tall ? 42 : 36, 2, { delay: 600 });

  const figY = H - pad + 6;
  const col = (W - 2 * pad) / b.figures.length;
  if (lineY + (lines - 1) * 40 + 40 > figY - 70) throw new Error(`${b.name}: line overlaps figures`);
  for (const [i, f] of b.figures.entries()) {
    const x = pad + i * col;
    await svg.text(x, figY - 34, f.value, display(tall ? 56 : 48, 500), { fill: t.gold, maxWidth: col - 24, delay: 800 + i * 80 });
    await svg.text(x, figY, f.caption, label(13), { fill: t.muted, upper: true, maxWidth: col - 24, delay: 840 + i * 80 });
  }
  return svg.render();
}

if (process.argv[1]?.endsWith('banner.ts')) {
  const [cfg, out] = process.argv.slice(2);
  if (!cfg || !out) throw new Error('usage: node src/banner.ts <banner.json> <out-dir>');
  const b: Banner = JSON.parse(readFileSync(cfg, 'utf8'));
  mkdirSync(out, { recursive: true });
  for (const mode of ['dark', 'light'] as Mode[]) writeFileSync(join(out, `banner-${mode}.svg`), await banner(b, mode, 1280, 600));
  writeFileSync(join(out, 'social-preview.svg'), await banner(b, 'dark', 1280, 640, false));
  console.log(`banner: ${b.name} -> ${out}`);
}
