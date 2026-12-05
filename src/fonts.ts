// Fonts: subset to the glyphs each SVG uses, embed as base64 WOFF2, and measure
// text with HarfBuzz so the build fails instead of letting a line overflow.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import subsetFont from 'subset-font';
import * as hb from 'harfbuzzjs';

const require = createRequire(import.meta.url);
const fontverter = require('fontverter') as { convert(buf: Buffer, to: string): Promise<Buffer> };

export type Family = 'display' | 'display-italic' | 'sans';

const files: Record<Family, string> = {
  display: 'bodoni-moda-normal-latin.woff2',
  'display-italic': 'bodoni-moda-italic-latin.woff2',
  sans: 'mona-sans-latin.woff2',
};

export const cssFamily: Record<Family, string> = {
  display: 'NB Display',
  'display-italic': 'NB Display',
  sans: 'NB Sans',
};

const raw = new Map<Family, Buffer>();
const shapers = new Map<Family, { face: hb.Face; blob: hb.Blob }>();

function source(f: Family): Buffer {
  if (!raw.has(f)) raw.set(f, readFileSync(new URL(`../fonts/${files[f]}`, import.meta.url)));
  return raw.get(f)!;
}

async function shaper(f: Family) {
  if (!shapers.has(f)) {
    const sfnt = await fontverter.convert(source(f), 'sfnt');
    const blob = new hb.Blob(new Uint8Array(sfnt));
    shapers.set(f, { blob, face: new hb.Face(blob, 0) });
  }
  return shapers.get(f)!;
}

export interface TextStyle {
  family: Family;
  size: number;
  weight?: number;
  width?: number;     // wdth axis, Mona Sans only
  opsz?: number;      // optical size, Bodoni only
  tracking?: number;  // letter-spacing in em
}

/** Advance width in px of `text` once rendered with `style`. */
export async function measure(text: string, s: TextStyle): Promise<number> {
  const { face } = await shaper(s.family);
  const font = new hb.Font(face);
  const vars: hb.Variation[] = [];
  if (s.weight) vars.push(new hb.Variation('wght', s.weight));
  if (s.width) vars.push(new hb.Variation('wdth', s.width));
  if (s.opsz) vars.push(new hb.Variation('opsz', s.opsz));
  if (vars.length) font.setVariations(vars);
  const buf = new hb.Buffer();
  buf.addText(text);
  buf.guessSegmentProperties();
  hb.shape(font, buf);
  const units = buf.getGlyphPositions().reduce((sum, p) => sum + p.xAdvance, 0);
  const chars = [...text].length;
  return (units / face.upem) * s.size + (s.tracking ?? 0) * s.size * chars;
}

/** @font-face rules with only the glyphs present in `used`. */
export async function fontFaces(used: Partial<Record<Family, string>>): Promise<string> {
  const rules: string[] = [];
  for (const [fam, text] of Object.entries(used) as [Family, string][]) {
    if (!text) continue;
    const glyphs = Array.from(new Set(text + ' ')).join('');
    const woff2 = await subsetFont(source(fam), glyphs, { targetFormat: 'woff2' });
    const style = fam === 'display-italic' ? 'italic' : 'normal';
    const extra = fam === 'sans' ? 'font-stretch:75% 125%;' : '';
    rules.push(
      `@font-face{font-family:'${cssFamily[fam]}';font-style:${style};font-weight:400 900;${extra}` +
        `src:url(data:font/woff2;base64,${woff2.toString('base64')}) format('woff2')}`,
    );
  }
  return rules.join('');
}
