import { Part, textWidth, type Mat, type V3 } from '../heroes/iconicKit';

/** Cloth that hangs over the street: awnings, flags on slanting poles and banners. x along the wall, y up, z out of it. */

/** lettering on cloth: it follows the folds */
interface Lettered { s?: string; ink?: Mat }

export interface Awning extends Lettered {
  m: Mat;
  /** metres: how far it reaches out, how far it falls on the way (0.4 of `d`) */
  d: number;
  drop?: number;
  /** every other strip of cloth has this colour; how wide a strip is */
  stripe?: Mat;
  strip?: number;
  /** height of the piece that hangs down in front (0.28) and how it is cut */
  valance?: number;
  cut?: 'straight' | 'scallops' | 'points';
  /** cloth at the two ends too */
  cheeks?: boolean;
  /** `basket`: a round hood over hoops, `drop` high; `shut`: rolled up, only case and valance */
  shape?: 'slope' | 'basket' | 'shut';
  /** where the lettering stands (valance); `oval` draws a line round lettering on the slope */
  on?: 'valance' | 'slope';
  oval?: boolean;
}

export interface Flag extends Lettered {
  /** colours from the wall outwards, in even bands along the pole; `across`: from the top down */
  m: Mat[];
  across?: boolean;
  /** metres: length of the pole and how steeply it rises, degrees above level (45) */
  pole: number;
  rise?: number;
  /** cloth along the pole from the tip, how deep it hangs there and next to the wall (0.45 of it) */
  w: number;
  h: number;
  inner?: number;
  /** lettering climbs beside the outer edge (`up`) or stands level near the foot */
  way?: 'up' | 'level';
  /** height of the letters */
  size?: number;
}

export interface Banner extends Lettered {
  m: Mat;
  w: number;
  h: number;
  /** metres between wall and cloth (0.25) */
  gap?: number;
  /** hangs flat before the wall instead of standing out from it */
  flat?: boolean;
  /** a second rod at the foot holds it straight */
  held?: boolean;
  /** lettering reads from the foot to the top (`up`), from the top to the foot (`down`) or stands level */
  way?: 'up' | 'down' | 'level';
  size?: number;
}

const IRON = 'iron#22252a', CASE = '#d6d2c8';
type Skin = (u: number, v: number) => V3;

// The two coordinates give deflections in metres. Leave the top seam
// stationary. On a tensioned banner the bottom rail stays put as well.
const folds = new WeakMap<Skin, Skin>();
function suspend(f: Skin, slack: number, phase: number, held = false) {
  folds.set(f, (u, v) => {
    const weight = slack * (held ? Math.sin(Math.PI * v) : 1 - v);
    return [weight, weight * Math.sin(u * 6.6 + v * 1.3 + phase), 0];
  });
}
function clothFace(p: Part, i: number, offset: V3[]) {
  p.tint[i] = 'fabric' + p.tint[i].slice(p.tint[i].indexOf('#'));
  p.rooms[i] = offset.flatMap(([x, y]) => [x, y]);
}

/** A stiff board and its two links pivot together beneath a fixed arm. */
export function hangingBoard(p: Part, pivot: number, build: () => void) {
  const first = p.tint.length;
  build();
  for (let i = first; i < p.tint.length; i++) {
    clothFace(p, i, [1, 4, 7].map((k) => {
      const bend = 0.017 * Math.max(0, pivot - p.pos[i * 9 + k]);
      return [bend, 0.3 * bend, 0];
    }));
  }
}

/** normal of a skin, to the side from which u runs right and v up */
function up(f: Skin, u: number, v: number): V3 {
  const e = 0.004, [a, b, c, d] = [f(u - e, v), f(u + e, v), f(u, v - e), f(u, v + e)];
  const [p, q] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]]];
  const n: V3 = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) || 1;
  return [n[0] / l, n[1] / l, n[2] / l];
}

/** the skin as `nu` by `nv` flat squares show it, so that lettering lies on them */
const flatly = (f: Skin, nu: number, nv: number): Skin => (u, v) => {
  const i = Math.max(0, Math.min(nu - 1, Math.floor(u * nu))), j = Math.max(0, Math.min(nv - 1, Math.floor(v * nv))), [s, t] = [u * nu - i, v * nv - j];
  // the two triangles of a square as Part.quad cuts it
  const a = f(i / nu, j / nv), c = f((i + 1) / nu, (j + 1) / nv), b = s > t ? f((i + 1) / nu, j / nv) : f(i / nu, (j + 1) / nv);
  const [p, q, r] = s > t ? [1 - s, s - t, t] : [1 - t, t - s, s];
  return [a[0] * p + b[0] * q + c[0] * r, a[1] * p + b[1] * q + c[1] * r, a[2] * p + b[2] * q + c[2] * r];
};

/** cloth seen from both sides; `tint` by the middle of each square */
function sheet(p: Part, f: Skin, nu: number, nv: number, tint: (u: number, v: number) => Mat, back = 0.8): void {
  const bend = folds.get(f);
  for (const side of [1, -1]) p.curve(() => {
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      // Keep the 0–2 diagonal on both sides. Reversing all four corners
      // splits the back along 1–3 and opens a gap on sagging canvas.
      if (side < 0) [corners[1], corners[3]] = [corners[3], corners[1]];
      const c = corners.map(([a, b]) => f(a / nu, b / nv)), m = tint((i + 0.5) / nu, (j + 0.5) / nv);
      p.quad(p.canvas(m), c[0], c[1], c[2], c[3], side > 0 ? 1 : back);
      if (bend) {
        const [a, b, c, d] = corners.map(([x, y]) => bend(x / nu, y / nv));
        clothFace(p, p.tint.length - 2, [a, b, c]);
        clothFace(p, p.tint.length - 1, [a, c, d]);
      }
    }
  });
}

/** what `t` holds, drawn flat in metres, laid on a skin `w` by `h` metres large; `side` -1: on its back, to be read from there */
function lay(p: Part, t: Part, f: Skin, w: number, h: number, side: 1 | -1, nu: number, nv: number, off = 0.014): void {
  const g = flatly(f, nu, nv), at = (k: number): V3 => {
    const u = side > 0 ? t.pos[k] / w : 1 - t.pos[k] / w, v = t.pos[k + 1] / h, c = g(u, v), n = up(f, u, v), d = off * side;
    return [c[0] + n[0] * d, c[1] + n[1] * d, c[2] + n[2] * d];
  };
  const bend = folds.get(f), offset = bend && flatly(bend, nu, nv);
  t.tint.forEach((m, i) => {
    p.tri(m, at(i * 9), at(i * 9 + 3), at(i * 9 + 6));
    p.like(t, i);
    if (offset) clothFace(p, p.tint.length - 1, [i * 9, i * 9 + 3, i * 9 + 6].map((k) =>
      offset(side > 0 ? t.pos[k] / w : 1 - t.pos[k] / w, t.pos[k + 1] / h)));
  });
}

/** bold letters around (x, y), `climb`: from bottom to top, `sink`: from top to bottom */
function letters(ink: Mat, s: string, x: number, y: number, size: number, room: number, climb = false, sink = false): Part {
  const c = Math.min(size, (size * room) / textWidth(s, size)), t = new Part();
  for (const by of [-0.04, 0.04]) t.text(ink, s, by * c, -c / 2, c, 0, 0);
  for (let k = 0; k < t.pos.length; k += 3) {
    const [a, b] = [t.pos[k], t.pos[k + 1]];
    [t.pos[k], t.pos[k + 1]] = sink ? [x + b, y - a] : climb ? [x - b, y + a] : [x + a, y + b];
  }
  return t;
}

/** awning between x0 and x1, its upper edge at y on a wall at z */
export function awning(p: Part, o: Awning, x0: number, x1: number, y: number, z: number): void {
  const w = x1 - x0, drop = o.drop ?? o.d * 0.4, val = o.valance ?? 0.28, strips = Math.max(1, Math.round(w / (o.strip ?? 0.24)));
  const tint = (u: number): Mat => (o.stripe && Math.floor(u * strips) % 2 ? o.stripe : o.m);
  if (o.shape === 'basket') {
    // a quarter of a flattened ball; its hoops show as faint edges
    const nu = o.stripe ? Math.max(12, strips * 2) : 16, high = o.drop ?? w / 2;
    const f: Skin = (u, v) => {
      const a = Math.PI * (1 - u), b = v * Math.PI * 0.5, c = Math.sin(a) ** 0.8, s = 1 + 0.012 * Math.cos(v * Math.PI * 8);
      return [(x0 + x1) / 2 + Math.cos(a) * (w / 2), y - high + c * high * Math.sin(b) * s, z + 0.03 + c * o.d * Math.cos(b) * s];
    };
    sheet(p, f, nu, 8, tint);
    // The hoops fan out from two common wall hinges. Their centres
    // follow the actual cloth vertices, including the small creases.
    for (const v of [0, 0.25, 0.5, 0.75, 1]) {
      const hoop = (i: number): V3 => {
        const [a, b, c] = f(i / nu, v);
        return [a, b - 0.009 * Math.sin(v * Math.PI / 2), c - 0.009 * Math.cos(v * Math.PI / 2)];
      };
      for (let i = 0; i < nu; i++) p.limb(CASE, hoop(i), hoop(i + 1), 0.011, 0.011, 4);
    }
    for (const x of [x0, x1]) p.box(CASE, x - 0.023, x + 0.023, y - high - 0.05, y - high + 0.05, z, z + 0.055, true);
    const g: Skin = (u, v) => { const c = f(u, 0); return [c[0], c[1] - val * (1 - v), c[2]]; };
    if (val) suspend(g, Math.min(0.024, val * 0.081), x0 + y);
    if (val) sheet(p, g, nu, 1, tint);
    if (o.s && val) lay(p, letters(o.ink ?? CASE, o.s, w * 0.5, val / 2, val * 0.6, w * 0.5), g, w, val, 1, nu, 1);
    return;
  }
  const shut = o.shape === 'shut', d = shut ? 0.2 : o.d, fall = shut ? 0.04 : drop, z0 = z + 0.09, slope = Math.hypot(d, fall);
  p.box(CASE, x0 - 0.02, x1 + 0.02, y - 0.05, y + 0.09, z, z + 0.16, true);
  // tight along the roller and the front rail, a little hollow between, with soft creases that run out to its corners
  const f: Skin = (u, v) => {
    const q = 1 - v, sag = shut ? 0 : Math.sin(Math.PI * v) * slope * (0.022 + 0.006 * Math.sin(u * w * 5.1 + x0) + 0.004 * Math.sin(u * w * 11.7));
    return [x0 + u * w, y - fall * q - sag, z0 + d * q];
  };
  const n = o.stripe ? strips : Math.max(4, Math.round(w * 3));
  sheet(p, f, n, shut ? 1 : 5, tint);
  const front = z0 + d, rail = y - fall;
  p.limb(CASE, [x0, rail, front - 0.02], [x1, rail, front - 0.02], 0.025, 0.025, 6);
  if (!shut) for (const x of [x0 + 0.14, x1 - 0.14]) {
    // a folding arm: shoulder below the roller, elbow turned inwards
    const s = x < (x0 + x1) / 2 ? 1 : -1, elbow: V3 = [x + s * Math.min(0.5, w * 0.2), y - fall * 0.55 - 0.16, z0 + d * 0.5];
    p.box(CASE, x - 0.038, x + 0.038, y - 0.19, y - 0.03, z, z + 0.065, true);
    p.lathe(CASE, [[0, elbow[1] - 0.03], [0.032, elbow[1] - 0.03], [0.032, elbow[1] + 0.03], [0, elbow[1] + 0.03]], elbow[0], elbow[2], 8);
    p.limb(CASE, [x, y - 0.14, z + 0.02], elbow, 0.024, 0.022, 6);
    p.limb(CASE, elbow, [x, rail - 0.03, front - 0.04], 0.022, 0.018, 6);
  }
  if (o.cheeks && !shut) for (const x of [x0 + 0.01, x1 - 0.01]) for (const s of [1, -1]) {
    const [a, b, c]: V3[] = [[x, y, z0], [x, rail, front], [x, rail, z0]];
    if (s > 0) p.tri(p.canvas(o.m), a, b, c); else p.tri(p.canvas(o.m), c, b, a);
  }
  const teeth = Math.max(1, Math.round(w / 0.3)), k = o.cut === 'scallops' ? 6 : 2;
  const edge = (u: number): number => {
    const t = (u * teeth) % 1;
    if (o.cut === 'scallops') return 0.68 + 0.32 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
    return o.cut === 'points' ? 0.62 + 0.38 * (1 - Math.abs(2 * t - 1)) : 1;
  };
  const g: Skin = (u, v) => [x0 + u * w, rail - 0.01 - val * (1 - v) * edge(u), front + 0.012 + (1 - v) * 0.02 * Math.sin(u * w * 7.3 + x0 * 3)];
  const m = o.cut && o.cut !== 'straight' ? teeth * k : Math.max(n, Math.round(w * 4));
  if (val) suspend(g, Math.min(0.024, val * 0.081), x0 + y);
  if (val) sheet(p, g, m, 1, tint);
  if (!o.s) return;
  const ink = o.ink ?? CASE;
  if (o.on === 'slope' && !shut) {
    const t = letters(ink, o.s, w / 2, slope * 0.5, Math.min(0.34, slope * 0.2), w * 0.56);
    if (o.oval) {
      const e = (r: number, a: number): V3 => [w / 2 + Math.cos(a) * r * w * 0.36, slope * 0.5 + Math.sin(a) * r * slope * 0.33, 0];
      for (let i = 0; i < 28; i++) { const [a, b] = [(i * Math.PI) / 14, ((i + 1) * Math.PI) / 14]; t.quad(ink, e(0.965, a), e(1, a), e(1, b), e(0.965, b)); }
    }
    lay(p, t, f, w, slope, 1, n, 5);
  } else if (val) lay(p, letters(ink, o.s, w / 2, val * 0.56, val * 0.52, w * 0.86), g, w, val, 1, m, 1);
}

/** flag whose pole starts on the wall at (x, y, z) */
export function flag(p: Part, o: Flag, x: number, y: number, z: number): void {
  const a = ((o.rise ?? 45) * Math.PI) / 180, [c, s] = [Math.cos(a), Math.sin(a)], tip = o.pole;
  p.limb(IRON, [x, y, z - 0.05], [x, y + tip * s, z + tip * c], 0.032, 0.022, 7);
  p.ball('metal#c9a24a', [x, y + (tip + 0.05) * s, z + (tip + 0.05) * c], 0.055, 8);
  p.box(IRON, x - 0.07, x + 0.07, y - 0.14, y + 0.14, z, z + 0.05, true);
  const inner = o.inner ?? o.h * 0.45, turn = x * 1.7 + y;
  // it hangs from the pole and gathers into folds that open downwards and lie closer next to the wall; u runs outwards
  const f: Skin = (u, v) => {
    const q = 1 - v, at = tip - 0.08 - o.w * (1 - u), long = inner + (o.h - inner) * u ** 0.8;
    const fold = q ** 0.7 * (0.05 + 0.09 * (1 - u) ** 0.7) * Math.sin(u * 13 + turn + q * 0.9) + q * 0.05 * Math.sin(u * 4.1 + turn);
    const drawn = q * o.w * c * 0.1 * Math.sin(Math.PI * Math.min(1, 1.3 * (1 - u)));
    return [x + fold, y + at * s - 0.03 - long * q, z + at * c + drawn];
  };
  suspend(f, Math.min(0.28, o.h * 0.14), turn);
  const n = o.m.length, nu = Math.max(18, n * 6);
  sheet(p, f, nu, 8, (u, v) => o.m[Math.min(n - 1, Math.floor((o.across ? 1 - v : u) * n))]);
  if (!o.s) return;
  const wide = o.w * c, size = o.size ?? Math.min(0.32, wide * 0.24), climb = o.way !== 'level';
  for (const side of [1, -1] as const) {
    const outer = side > 0 ? wide - size * 0.95 : size * 0.95;
    const t = climb ? letters(o.ink ?? CASE, o.s, outer, o.h * 0.5, size, o.h * 0.86, true) : letters(o.ink ?? CASE, o.s, side > 0 ? wide * 0.66 : wide * 0.34, size * 1.3, size, wide * 0.55);
    lay(p, t, f, wide, o.h, side, nu, 8, 0.03);
  }
}

/** banner whose upper edge is at y on a wall at z */
export function banner(p: Part, o: Banner, x: number, y: number, z: number): void {
  const gap = o.gap ?? 0.25, far = o.flat ? gap : gap + o.w;
  const rod = (h: number) => {
    if (!o.flat) { p.limb(IRON, [x, h, z - 0.04], [x, h, z + far + 0.08], 0.022, 0.018, 6); p.ball(IRON, [x, h, z + far + 0.09], 0.032, 6); return; }
    p.limb(IRON, [x - o.w / 2 - 0.08, h, z + gap], [x + o.w / 2 + 0.08, h, z + gap], 0.02, 0.02, 6);
    for (const s of [-1, 1]) p.limb(IRON, [x + (s * o.w) / 2, h, z - 0.04], [x + (s * o.w) / 2, h, z + gap], 0.016, 0.016, 5);
  };
  rod(y);
  if (o.held) rod(y - o.h);
  const wave = (u: number, v: number) => { const q = o.held ? Math.sin(Math.PI * v) * 0.5 : 1 - v; return q * (0.045 * Math.sin(u * 5.3 + x + v * 2) + 0.018 * Math.sin(u * 14 + y + v * 5)); };
  const f: Skin = o.flat ? (u, v) => [x + (u - 0.5) * o.w, y - o.h * (1 - v), z + gap + 0.02 + Math.abs(wave(u, v))] : (u, v) => [x + wave(u, v), y - o.h * (1 - v), z + gap + u * o.w];
  suspend(f, Math.min(o.flat ? gap * 0.38 : 0.21, o.h * (o.held ? 0.016 : 0.065)), x + y, o.held);
  sheet(p, f, 10, 10, () => o.m);
  if (!o.s) return;
  const climb = o.way !== 'level', size = o.size ?? o.w * (climb ? 0.42 : 0.24);
  for (const side of o.flat ? [1] as const : [1, -1] as const) lay(p, letters(o.ink ?? CASE, o.s, o.w / 2, o.h / 2, size, climb ? o.h * 0.84 : o.w * 0.84, climb, o.way === 'down'), f, o.w, o.h, side, 10, 10);
}
