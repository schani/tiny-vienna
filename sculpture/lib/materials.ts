/** Stone, metal and water tones. `cav` tints crevices, `top` tints sky-facing surfaces (patina, lichen, sun-bleach). */
export interface Tone {
  base: string;
  cav: string;
  top: string;
}
export const TONES: Record<string, Tone> = {
  marble: { base: '#f3ecdd', cav: '#a89a86', top: '#fffaf0' },
  laas: { base: '#d7d2c6', cav: '#887e70', top: '#e7e3d9' },
  marbleWarm: { base: '#e6d8bf', cav: '#8f7d64', top: '#f4ead6' },
  marbleGrey: { base: '#cfcac0', cav: '#7f7a72', top: '#e2ded4' },
  sandstone: { base: '#cdb792', cav: '#7d6748', top: '#dfcda9' },
  sandstoneDark: { base: '#8e7f69', cav: '#4c4133', top: '#a89a80' },
  limestone: { base: '#dcd0b8', cav: '#8c7c63', top: '#ebe2cd' },
  conglomerate: { base: '#b5aa97', cav: '#756a58', top: '#c9bfac' },
  graniteGrey: { base: '#9a9791', cav: '#5c5954', top: '#b2afa8' },
  graniteLight: { base: '#c2bdb4', cav: '#7f7a72', top: '#d4d0c7' },
  graniteDark: { base: '#57534e', cav: '#2f2c29', top: '#706b64' },
  graniteRed: { base: '#7a3530', cav: '#3c1715', top: '#8e443c' },
  graniteBlack: { base: '#33322f', cav: '#1c1b1a', top: '#4b4945' },
  bronze: { base: '#545f57', cav: '#20241f', top: '#849a8e' },
  bronzeDark: { base: '#45443c', cav: '#1c1b17', top: '#6b7367' },
  bronzeGreen: { base: '#7a9087', cav: '#343f39', top: '#a8bdb3' },
  bronzeBrown: { base: '#6f5638', cav: '#31261a', top: '#957a53' },
  lead: { base: '#737a7c', cav: '#3a3f41', top: '#989fa0' },
  leafGold: { base: '#c89834', cav: '#633811', top: '#efbf53' },
  gold: { base: '#e3b23a', cav: '#8f6216', top: '#ffe07a' },
  iron: { base: '#2f3532', cav: '#191c1a', top: '#49524d' },
  steel: { base: '#b9c0c4', cav: '#6d7478', top: '#dfe5e8' },
  wood: { base: '#6d4a2d', cav: '#37240f', top: '#8a633f' },
  water: { base: '#5fb0c6', cav: '#3f8aa3', top: '#8fd3e2' },
  hedge: { base: '#4f7f42', cav: '#2b4a24', top: '#6ea05a' },
  flowerRed: { base: '#d23a34', cav: '#8a1f1c', top: '#ee6a5c' },
  flowerPink: { base: '#e58bab', cav: '#a5527a', top: '#f6b6cb' },
  flowerYellow: { base: '#f0c63f', cav: '#a87d1a', top: '#ffe27e' },
  glass: { base: '#4a6470', cav: '#2c3d45', top: '#7d9aa6' },
  lapis: { base: '#3b5fa3', cav: '#1f3361', top: '#6f93cf' },
};

const hex = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
/** The app's grading deepens weak greens: dark patina given as '#rrggbb' is greyed to come out as in the photos. */
const patina = ([r, g, b]: [number, number, number]): [number, number, number] => {
  const lo = Math.min(r, g, b);
  if (g < r || g < b || g > 150 || (g - lo) / g > 0.4) return [r, g, b];
  const l = 0.3 * r + 0.59 * g + 0.11 * b;
  return [r + (l - r) * 0.4, g + (l - g) * 0.4, b + (l - b) * 0.4];
};
const cache = new Map<string, { base: number[]; cav: number[]; top: number[] }>();
/** Resolve a tone name or a raw '#rrggbb'. */
export function tone(name: string) {
  let t = cache.get(name);
  if (!t) {
    if (name[0] === '#') {
      const b = patina(hex(name));
      t = { base: b, cav: b.map((v) => v * 0.45), top: b.map((v) => v + (255 - v) * 0.25) };
    } else {
      const d = TONES[name];
      if (!d) throw new Error(`Unknown tone "${name}". Known: ${Object.keys(TONES).join(', ')} or '#rrggbb'`);
      t = { base: hex(d.base), cav: hex(d.cav), top: hex(d.top) };
    }
    cache.set(name, t);
  }
  return t;
}
/** ao: 0 occluded..1 open, up: normal.y */
export function shade(name: string, ao: number, up: number): [number, number, number] {
  const t = tone(name);
  const c = 1 - ao;
  const u = Math.max(0, 0.3 + 0.7 * up) ** 1.5 * 0.85 * ao;
  return [0, 1, 2].map((i) => {
    const b = t.base[i] + (t.top[i] - t.base[i]) * u;
    return Math.max(0, Math.min(255, Math.round(b + (t.cav[i] - b) * c)));
  }) as [number, number, number];
}
