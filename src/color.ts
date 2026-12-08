export type RGBA = [r: number, g: number, b: number, a: number];
export type BarStyle = 'light-content' | 'dark-content';

const NAMED: Record<string, RGBA> = {
  transparent: [0, 0, 0, 0],
  black: [0, 0, 0, 1],
  white: [255, 255, 255, 1],
};

/** Parses hex (#rgb, #rgba, #rrggbb, #rrggbbaa), rgb()/rgba() and a few names. Returns null if unknown. */
export function parseColor(input: string): RGBA | null {
  const c = input.trim().toLowerCase();
  if (NAMED[c]) return NAMED[c];

  if (c.startsWith('#')) {
    let h = c.slice(1);
    if (h.length === 3 || h.length === 4) h = h.split('').map((x) => x + x).join('');
    if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/.test(h)) return null;
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }

  const m = c.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) {
    let a = 1;
    if (m[4] != null) a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return [Number(m[1]), Number(m[2]), Number(m[3]), a];
  }
  return null;
}

/** Decodes the number returned by React Native's processColor() (0xAARRGGBB, signed on Android). */
export function decodeProcessedColor(value: unknown): RGBA | null {
  if (typeof value !== 'number') return null;
  const n = value >>> 0;
  return [(n >>> 16) & 255, (n >>> 8) & 255, n & 255, ((n >>> 24) & 255) / 255];
}

function channel(v: number) {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** WCAG relative luminance (0 = black, 1 = white). */
export function luminance([r, g, b]: RGBA): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Picks the status bar icon style with the higher contrast against the background.
 * Returns null for (mostly) transparent colors, where the background is unknown.
 */
export function barStyleFor(rgba: RGBA | null): BarStyle | null {
  if (!rgba || rgba[3] < 0.5) return null;
  // 0.179 is the luminance where contrast with black equals contrast with white.
  return luminance(rgba) > 0.179 ? 'dark-content' : 'light-content';
}
