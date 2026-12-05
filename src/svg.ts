// A tiny SVG builder: every text call is measured, every glyph is recorded so
// the embedded fonts carry exactly what the picture needs.
import { cssFamily, fontFaces, measure, type Family, type TextStyle } from './fonts.ts';
import { motion, type Theme } from './theme.ts';

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export class OverflowError extends Error {}

interface TextOpts {
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  maxWidth?: number;
  upper?: boolean;
  /** CSS animation delay in ms; the element rises once on load. */
  delay?: number;
  extra?: string;
}

export class Svg {
  private parts: string[] = [];
  private used: Partial<Record<Family, string>> = {};

  readonly width: number;
  readonly height: number;
  readonly theme: Theme;
  readonly title: string;

  constructor(width: number, height: number, theme: Theme, title: string) {
    this.width = width;
    this.height = height;
    this.theme = theme;
    this.title = title;
  }

  private record(f: Family, s: string) {
    this.used[f] = (this.used[f] ?? '') + s;
  }

  raw(s: string) {
    this.parts.push(s);
    return this;
  }

  /** Measured text. Throws if it would not fit in `maxWidth`. */
  async text(x: number, y: number, str: string, style: TextStyle, o: TextOpts = {}) {
    const s = o.upper ? str.toUpperCase() : str;
    const w = await measure(s, style);
    if (o.maxWidth !== undefined && w > o.maxWidth) {
      throw new OverflowError(`"${s}" is ${w.toFixed(0)}px wide, box is ${o.maxWidth}px (${this.title})`);
    }
    this.record(style.family, s);
    const css = [
      `font-family:'${cssFamily[style.family]}'`,
      `font-size:${style.size}px`,
      style.weight ? `font-weight:${style.weight}` : '',
      style.family === 'display-italic' ? 'font-style:italic' : '',
      style.width ? `font-stretch:${style.width}%` : '',
      style.opsz ? `font-variation-settings:'opsz' ${style.opsz}` : '',
      style.tracking ? `letter-spacing:${style.tracking}em` : '',
      o.delay !== undefined ? `animation-delay:${o.delay}ms` : '',
    ]
      .filter(Boolean)
      .join(';');
    const cls = o.delay !== undefined ? ' class="rise"' : '';
    this.parts.push(
      `<text x="${x.toFixed(1)}" y="${y}"${cls} fill="${o.fill ?? this.theme.text}" text-anchor="${o.anchor ?? 'start'}" style="${css}"${o.extra ?? ''}>${esc(s)}</text>`,
    );
    return w;
  }

  /** Greedy word wrap, measured. Throws past `maxLines`. Returns the number of lines. */
  async para(x: number, y: number, str: string, style: TextStyle, maxWidth: number, lineHeight: number, maxLines: number, o: TextOpts = {}) {
    const words = str.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (cur && (await measure(next, style)) > maxWidth) {
        lines.push(cur);
        cur = w;
      } else cur = next;
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) throw new OverflowError(`"${str}" needs ${lines.length} lines, max ${maxLines} (${this.title})`);
    for (let i = 0; i < lines.length; i++) {
      await this.text(x, y + i * lineHeight, lines[i], style, { ...o, maxWidth, delay: o.delay === undefined ? undefined : o.delay + i * 60 });
    }
    return lines.length;
  }

  /** One <text> per letter so each can rise on its own (the name, the signature). */
  async letters(x: number, y: number, str: string, style: TextStyle, fill: string, start: number, step: number) {
    const chars = [...str];
    for (let i = 0; i < chars.length; i++) {
      const offset = i === 0 ? 0 : await measure(chars.slice(0, i).join(''), style);
      await this.text(x + offset, y, chars[i], style, { fill, delay: start + i * step });
    }
    return measure(str, style);
  }

  /** A hairline that draws itself once. */
  line(x1: number, y1: number, x2: number, y2: number, stroke: string, delay = 0) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    this.parts.push(
      `<line class="draw" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1" ` +
        `style="stroke-dasharray:${len};stroke-dashoffset:${len};animation-delay:${delay}ms"/>`,
    );
  }

  async render(): Promise<string> {
    const faces = await fontFaces(this.used);
    const { enter, ease } = motion;
    const style =
      faces +
      `.rise{animation:rise ${enter}ms ${ease} both;transform-box:fill-box}` +
      `.draw{animation:draw 1400ms ${ease} forwards}` +
      `@keyframes rise{from{opacity:0;transform:translateY(.35em)}to{opacity:1;transform:none}}` +
      `@keyframes draw{to{stroke-dashoffset:0}}` +
      `@media (prefers-reduced-motion:reduce){.rise,.draw{animation:none!important}.draw{stroke-dashoffset:0!important}}`;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" role="img" aria-label="${esc(this.title)}">` +
      `<title>${esc(this.title)}</title><style>${style}</style>` +
      this.parts.join('') +
      `</svg>`
    );
  }
}

/** Film grain at 7 %, as on the site. */
export function grain(w: number, h: number, id = 'g') {
  return (
    `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>` +
    `<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .07 0"/></filter>` +
    `<rect width="${w}" height="${h}" filter="url(#${id})"/>`
  );
}
