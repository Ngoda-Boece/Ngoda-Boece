// OKLCH -> sRGB hex. The design system is written in OKLCH; SVGs rendered
// through GitHub's image proxy get plain hex so every browser agrees.

const clamp = (x: number) => Math.min(1, Math.max(0, x));

function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/** l in 0..1 (or "16%" style via oklch()), c chroma, h hue in degrees. */
export function oklchToHex(l: number, c: number, h: number): string {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const L = l_ ** 3;
  const M = m_ ** 3;
  const S = s_ ** 3;

  const r = 4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S;
  const g = -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S;
  const bl = -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S;

  return (
    '#' +
    [r, g, bl]
      .map((v) => Math.round(clamp(linearToSrgb(v)) * 255).toString(16).padStart(2, '0'))
      .join('')
  );
}

/** Parse "oklch(16% .018 310)". */
export function oklch(css: string): string {
  const m = css.match(/oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)/);
  if (!m) throw new Error(`Not an oklch() colour: ${css}`);
  return oklchToHex(Number(m[1]) / 100, Number(m[2]), Number(m[3]));
}
