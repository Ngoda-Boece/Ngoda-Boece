import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { oklch, oklchToHex } from '../src/color.ts';
import { measure } from '../src/fonts.ts';
import { esc, OverflowError, Svg } from '../src/svg.ts';
import { themes } from '../src/theme.ts';
import { work } from '../src/content.ts';

const root = new URL('../', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), 'utf8');

test('oklch converts to the expected sRGB', () => {
  assert.equal(oklchToHex(1, 0, 0), '#ffffff');
  assert.equal(oklchToHex(0, 0, 0), '#000000');
  assert.equal(oklch('oklch(62.8% .2577 29.23)'), '#ff0000');
  assert.throws(() => oklch('#fff'));
});

test('escaping keeps SVG well-formed', () => {
  assert.equal(esc('R&D <AI> "x"'), 'R&amp;D &lt;AI&gt; &quot;x&quot;');
});

test('HarfBuzz measures: longer text is wider, tracking adds width', async () => {
  const s = { family: 'sans', size: 16 } as const;
  const a = await measure('agents', s);
  const b = await measure('agents and data', s);
  assert.ok(a > 20 && b > a);
  assert.ok((await measure('agents', { ...s, tracking: 0.16 })) > a);
});

test('text that does not fit fails the build', async () => {
  const svg = new Svg(200, 50, themes.dark, 't');
  await assert.rejects(
    svg.text(0, 20, 'far too long for a forty pixel box', { family: 'sans', size: 16 }, { maxWidth: 40 }),
    OverflowError,
  );
});

test('every picture the READMEs use exists, in both languages and modes', () => {
  for (const [file, s] of [['README.md', ''], ['README.fr.md', '-fr']] as const) {
    const md = read(file);
    for (const src of md.matchAll(/(?:srcset|src)="\.\/(assets\/[^"]+)"/g)) {
      assert.ok(existsSync(new URL(src[1], root)), `${file} -> missing ${src[1]}`);
    }
    for (const w of work) {
      assert.ok(md.includes(`assets/work/${w.slug}-dark${s}.svg`), `${file} lacks ${w.slug}`);
      assert.ok(md.includes(`https://github.com/${w.repo}`));
    }
  }
});

test('SVGs follow the design rules: nothing loops, nothing loads from outside, motion can be turned off', () => {
  const files = [
    ...readdirSync(new URL('assets/', root)).filter((f) => f.endsWith('.svg')).map((f) => `assets/${f}`),
    ...readdirSync(new URL('assets/work/', root)).map((f) => `assets/work/${f}`),
  ];
  assert.ok(files.length >= 40);
  for (const f of files) {
    const svg = read(f);
    assert.ok(!/infinite/.test(svg), `${f} loops`);
    assert.ok(!/url\((?!data:|#)/.test(svg), `${f} loads an external resource`);
    assert.ok(svg.includes('prefers-reduced-motion'), `${f} ignores reduced motion`);
    assert.ok(/<title>[^<]+<\/title>/.test(svg), `${f} has no accessible title`);
    assert.ok(svg.length < 120_000, `${f} is ${svg.length} bytes`);
  }
});
