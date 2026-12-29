import type { Pt2 } from '../../types';
import { Part, textWidth, type Mat } from '../heroes/iconicKit';

/** a board that stands out from a wall and reads the same from both sides */
export interface Sign {
  /** metres: how far it reaches out, how high it is */
  w: number;
  h: number;
  /** its lines from the top down, in capitals and the small letters the kit has */
  s: string[];
  m: Mat;
  ink: Mat;
  /** `arch`: half a disc on a strip, the first line bent along it; `neon`: a mountain in coloured tubes; `clock`: a cube with a dial on each side; `bolt`: three strips in a zigzag */
  shape?: 'board' | 'arch' | 'oval' | 'neon' | 'clock' | 'bolt';
  /** a thin line in the colour of the letters along its edge */
  rim?: boolean;
  /** an arrow below the lettering, towards the wall (-1) or away from it (1) */
  arrow?: -1 | 1;
  /** share of a line that its letters fill */
  fill?: number;
  /** metres between wall and board */
  gap?: number;
}

const IRON = 'iron#22252a';

/** flat letters as bold as sign writers make them; y is their foot */
function bold(t: Part, m: Mat, s: string, y: number, h: number, z: number): void {
  for (const by of [-0.04, 0.04]) t.text(m, s, by * h, y, h, z, 0);
}

/** the same, turned by `a` round the origin of its plane */
function turned(p: Part, a: number): Part {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  for (let k = 0; k < p.pos.length; k += 3) [p.pos[k], p.pos[k + 1]] = [p.pos[k] * c - p.pos[k + 1] * s, p.pos[k] * s + p.pos[k + 1] * c];
  return p;
}

/** letters of `s` around (0, 0) at radius r, standing on the circle, from angle a down to b */
function bent(t: Part, m: Mat, s: string, r: number, h: number, a: number, b: number, z: number): void {
  const widths = [...s].map((c) => textWidth(c, h) + h * 0.16), sum = widths.reduce((x, y) => x + y, 0);
  let at = 0;
  [...s].forEach((c, i) => {
    const turn = a + ((b - a) * (at + widths[i] / 2)) / sum - Math.PI / 2, one = new Part();
    bold(one, m, c, r, h, z);
    t.add(turned(one, turn), 0, 0, 0);
    at += widths[i];
  });
}

/** one face, looking along +z; `wall`: on which side the wall is */
function face(o: Sign, wall: -1 | 1): Part {
  const t = new Part(), { w, h } = o, d = 0.05, z = d + 0.022;
  const line = (s: string, y: number, high: number, wide: number) => {
    const c = Math.min(high, (high * wide) / textWidth(s, high));
    bold(t, o.ink, s, y - c / 2, c, z);
  };
  if (o.shape === 'clock') {
    t.box(o.m, -w / 2, w / 2, -h / 2, h / 2, 0, w / 2, true);
    const f = w / 2 + 0.01, r = Math.min(w, h) * 0.4;
    t.arc('#eceae2', 0, 0, 0, r, f, f, 0, Math.PI * 2, 20);
    for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; t.limb(o.ink, [Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, f + 0.01], [Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96, f + 0.01], 0.014, 0.014, 4); }
    t.limb(o.ink, [0, 0, f + 0.02], [r * 0.35, r * 0.42, f + 0.02], 0.022, 0.014, 4);
    t.limb(o.ink, [0, 0, f + 0.02], [-r * 0.5, r * 0.66, f + 0.02], 0.016, 0.01, 4);
    return t;
  }
  if (o.shape === 'arch') {
    // the disc stands on a strip that carries the second line
    const foot = h - w / 2, y0 = -h / 2, r = w / 2;
    const rim: Pt2[] = [[-r, y0], [r, y0], ...Array.from({ length: 21 }, (_, i): Pt2 => [Math.cos((i * Math.PI) / 20) * r, y0 + foot + Math.sin((i * Math.PI) / 20) * r])];
    t.prism(o.m, rim, 0, d);
    const letters = new Part(), high = r * 0.24;
    bent(letters, o.ink, o.s[0], r * 0.68, high, Math.PI * 0.97, Math.PI * 0.03, z);
    letters.arc(o.ink, 0, 0, r * 0.57, r * 0.585, z, z, 0, Math.PI, 20);
    t.add(letters, 0, y0 + foot, 0);
    line(o.s[1] ?? '', y0 + foot + r * 0.26, r * 0.27, w * 0.52);
    if (o.arrow) arrow(t, o.ink, y0 + foot * 0.55, w * 0.26, o.arrow * wall * -1, z);
    return t;
  }
  if (o.shape === 'oval') {
    t.prism(o.m, Array.from({ length: 24 }, (_, i): Pt2 => [(Math.cos((i * Math.PI) / 12) * w) / 2, (Math.sin((i * Math.PI) / 12) * h) / 2]), 0, d);
    o.s.forEach((s, i) => line(s, h * (0.17 * (o.s.length - 1) - 0.34 * i), h * (o.s.length > 1 ? 0.24 : 0.32), w * 0.72));
    return t;
  }
  if (o.shape === 'neon') {
    t.prism('#1c2742', [[-w * 0.42, -h * 0.4], [w * 0.42, -h * 0.4], [0, h * 0.5]], 0, d);
    for (const [c, x, y] of [['glow#59d6e8', -0.5, 0.05], ['glow#59d6e8', -0.38, -0.3], ['glow#7fe08a', 0.5, 0.05], ['glow#7fe08a', 0.38, -0.3]] as const) t.limb(c, [x * w, y * h, z + 0.02], [x * w * 0.15, (y + 0.42) * h, z + 0.02], 0.022, 0.022, 5);
    line(o.s[0], -h * 0.08, h * 0.42, w * 0.6);
    return t;
  }
  if (o.shape === 'bolt') {
    // the same outline from both sides: it starts at the wall, comes out and points back
    const high = h * 0.17, strip = (s: string, a: Pt2, b: Pt2, k: number) => {
      const [dx, dy] = [(b[0] - a[0]) * -wall, b[1] - a[1]], long = Math.hypot(dx, dy), q = new Part();
      const e = long / 2, u = high * k;
      q.prism(o.m, [[-e, -u / 2], [e, -u / 2], [e, u / 2], [-e, u / 2]], 0, d);
      for (const y of [-0.42, 0.42]) q.flat(o.ink, -e * 0.97, e * 0.97, y * u - 0.012, y * u + 0.012, z - 0.008);
      const c = Math.min(u * 0.52, (u * 0.52 * long * 0.84) / textWidth(s, u * 0.52));
      bold(q, o.ink, s, -c / 2, c, z);
      let a0 = Math.atan2(dy, dx);
      if (Math.cos(a0) < 0) a0 += Math.PI;
      t.add(turned(q, a0), (-wall * (a[0] + b[0])) / 2, (a[1] + b[1]) / 2, 0);
    };
    strip(o.s[0], [-w * 0.45, h * 0.42], [w * 0.42, h * 0.42], 0.9);
    strip(o.s[1], [-w * 0.42, h * 0.36], [w * 0.42, -h * 0.2], 1.15);
    strip(o.s[2], [w * 0.45, -h * 0.22], [-w * 0.2, -h * 0.42], 1);
    return t;
  }
  t.box(o.m, -w / 2, w / 2, -h / 2, h / 2, 0, d);
  if (o.rim) for (const [a, b, e, f] of [[-1, 1, -1, -0.94], [-1, 1, 0.94, 1], [-1, -1 + (0.06 * h) / w, -1, 1], [1 - (0.06 * h) / w, 1, -1, 1]]) t.flat(o.ink, (a * w * 0.97) / 2, (b * w * 0.97) / 2, (e * h * 0.94) / 2, (f * h * 0.94) / 2, z - 0.008);
  const n = o.s.length, low = o.arrow ? h * 0.26 : 0, step = (h - low) / n;
  o.s.forEach((s, i) => line(s, h / 2 - (i + 0.5) * step, step * (o.fill ?? (n > 1 ? 0.6 : 0.5)), w * 0.86));
  if (o.arrow) arrow(t, o.ink, -h / 2 + low * 0.7, w * 0.4, o.arrow * wall * -1, z);
  return t;
}

function arrow(t: Part, m: Mat, y: number, long: number, way: number, z: number): void {
  const a = 0.045, e = (way * long) / 2;
  t.flat(m, Math.min(-e, e * 0.7), Math.max(-e, e * 0.7), y - a / 2, y + a / 2, z);
  const tip: [number, number, number][] = [[e, y, z], [e * 0.6, y + a * 1.8, z], [e * 0.6, y - a * 1.8, z]];
  if (way > 0) t.tri(m, tip[0], tip[1], tip[2]); else t.tri(m, tip[0], tip[2], tip[1]);
}

/** hangs the sign on the wall at z: x along the wall, y its middle */
export function hang(p: Part, o: Sign, x: number, y: number, z: number): void {
  const gap = o.gap ?? 0.35, mid = z + gap + o.w / 2;
  p.add(face(o, 1), x, y, mid, Math.PI / 2);
  p.add(face(o, -1), x, y, mid, -Math.PI / 2);
  const top = o.shape === 'arch' || o.shape === 'neon' ? -o.h * 0.2 : o.h * 0.42;
  for (const q of [top, -o.h * 0.42]) p.limb(IRON, [x, y + q, z - 0.05], [x, y + q, z + gap + 0.08], 0.028, 0.028, 5);
  if (o.shape === 'clock') for (const s of [0, Math.PI]) p.add(dial(o), x, y, mid, s);
}
/** the cube's sides that look along the street's axis and back at the wall */
const dial = (o: Sign): Part => {
  const t = new Part(), f = o.w / 2 + 0.012, r = Math.min(o.w, o.h) * 0.4;
  t.arc('#eceae2', 0, 0, 0, r, f, f, 0, Math.PI * 2, 20);
  t.limb(o.ink, [0, 0, f + 0.02], [r * 0.35, r * 0.42, f + 0.02], 0.022, 0.014, 4);
  t.limb(o.ink, [0, 0, f + 0.02], [-r * 0.5, r * 0.66, f + 0.02], 0.016, 0.01, 4);
  return t;
};
