// "Salon de nuit": the palette of ngoda-boece.pages.dev (see DESIGN.md of the site, §3).
import { oklch } from './color.ts';

export type Mode = 'dark' | 'light';

export interface Theme {
  bg: string;      // night / ivory page
  band: string;    // velvet band
  text: string;    // ivory / ink
  muted: string;
  gold: string;    // champagne: figures, italics, hairlines
  action: string;  // violet: one action only
  rule: string;
}

export const themes: Record<Mode, Theme> = {
  dark: {
    bg: oklch('oklch(16% .018 310)'),
    band: oklch('oklch(26% .062 316)'),
    text: oklch('oklch(95% .018 85)'),
    muted: oklch('oklch(74% .03 310)'),
    gold: oklch('oklch(81% .075 80)'),
    action: oklch('oklch(70% .13 295)'),
    rule: oklch('oklch(34% .04 310)'),
  },
  light: {
    bg: oklch('oklch(96.5% .012 85)'),
    band: oklch('oklch(91% .03 316)'),
    text: oklch('oklch(22% .03 310)'),
    muted: oklch('oklch(45% .03 310)'),
    gold: oklch('oklch(50% .08 70)'),
    action: oklch('oklch(45% .15 295)'),
    rule: oklch('oklch(84% .02 310)'),
  },
};

/** Two durations, one curve (DESIGN.md §5). Nothing loops. */
export const motion = {
  quick: 280,
  enter: 700,
  ease: 'cubic-bezier(.2,0,0,1)',
};
