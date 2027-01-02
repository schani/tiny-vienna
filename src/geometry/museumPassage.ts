import { exhibitionBook, exhibitionNotice } from './museumBooks';
import { zwettlCourt } from './museumCourt';
import { Part } from './heroes/iconicKit';
import interiors from './interiors.json';
import { ways } from './throughWays';

// Wien 01 Dommuseum a.jpg. The two pale, enamelled areas of glass
// surround clear arches. Only the right opening carries a door frame.
const steel = 'metal#3b4242', dark = 'sash#272e30';
export function museumFront(p: Part, a: number, b: number, top: number) {
  if (!ways.some((way) => way.finish === 'zwettl')) return false;
  const w = b - a, h = 4.86;
  const arches = [0.231, 0.76].map((t) => ({ x: a + w * t, w: w * 0.307, lo: 0.075, hi: 4.02, arch: true }));
  p.box(dark, a, b, 0, h, -0.02, 0.095, true);
  p.wall('sash#d0d5c7', a, b, 0, h, arches, 0.621, 0.059);
  p.flat('clear#bdc4b8', a, b, 0.08, h, 0.63);
  for (const [i, arch] of arches.entries()) {
    const r = arch.w / 2, x = arch.x, y = arch.hi - r;
    p.pane(arch, 0.36, dark, 1, 0, 0.056, i ? '#354343' : '#4b605e');
    p.arc(steel, x, y, r - 0.028, r, 0.35, 0.628, 0, Math.PI, 28, true);
    for (const s of [-1, 1]) {
      const u = x + s * (r - 0.025);
      p.box(steel, u - 0.026, u + 0.026, 0.075, y, 0.35, 0.625, true);
    }
    if (i) {
      const d = 0.675;
      for (const s of [-1, 1]) {
        const u = x + s * d;
        p.box(steel, u - 0.063, u + 0.063, 0.04, 3.18, 0.405, 0.772, true);
      }
      p.box(steel, x - d, x + d, 2.99, 3.18, 0.405, 0.772, true);
      p.flat('clear#687775', x - d, x + d, 0.07, 2.99, 0.69);
      p.limb('metal#aea893', [x - 0.42, 0.95, 0.76], [x - 0.42, 1.58, 0.76], 0.018, 0.018);
      for (const y of [0.96, 1.57]) p.limb(steel, [x - 0.42, y, 0.69], [x - 0.42, y, 0.76], 0.017, 0.017);
    }
  }
  for (const x of [a, b]) p.box(steel, x - 0.086, x + 0.086, 0, h, 0, 0.7, true);
  for (const x of [a + w * 0.316, a + w * 0.682]) p.box(steel, x - 0.021, x + 0.021, 0, h, 0.631, 0.659, true);
  for (const y of [0.046, 2.965, 3.051, h]) p.box(steel, a, b, y - 0.027, y + 0.027, 0.63, 0.698, true);
  p.box(steel, a, b, h, h + 0.17, 0, 0.765, true);
  p.text('metal#545351', 'Dom Museum Wien', a + w * 0.78, top + 0.077, 0.41, 0.52, 0.104, 6.9);
  return true;
}

const shelves = 1 + interiors.findIndex((entry) => entry.slug === 'dombuchhandlung');

// Narrow exhibition cases face the walk. The recessed glass has a
// foreground deck and uses an existing baked book display behind it.
export function museumCases(p: Part, r: number, length: number, right: boolean) {
  if (length < 4.8) return;
  const wall = right ? r : -r;
  const start = right ? 1.66 - length : -1.63, end = right ? -1.63 : 1.66 - length;
  p.on([-wall, end], [-wall, start], (q, w) => {
    exhibitionNotice(q, w * (right ? 0.37 : 0.64), right ? 0 : 1);
    q.box('limestone#b6ac97', 0, w, 0.254, 0.721, -0.01, 0.043, true);
    q.box('limestone#d4c9b6', 0, w, 0.721, 0.775, 0, 0.064, true);
  });
  p.on([wall, start], [wall, end], (q, w) => {
    const bays = Math.ceil(w / 2.76);
    for (let i = 0; i < bays; i++) {
      const a = w * i / bays, b = w * (i + 1) / bays;
      q.box('limestone#afa394', a, b, 0.23, 0.74, -0.01, 0.115, true);
      q.box(steel, a, b, 0.74, 0.81, 0, 0.146, true);
      q.box(steel, a, b, 2.33, 2.465, 0, 0.139, true);
      q.box('lamp#eeddb7', a + 0.052, b - 0.052, 2.296, 2.33, 0.032, 0.124, true);
      for (const x of [a, b]) q.box(steel, x - 0.022, x + 0.022, 0.81, 2.33, 0, 0.124, true);
      q.shop('books', a + 0.022, b - 0.022, 0.81, 2.31, 0.016,
        { model: shelves, unit: [0, w], frame: dark, seed: right ? 0.52 : 0.18 });
      if (i === 0 || i === bays - 1) exhibitionBook(q, a + (b - a) * (i ? 0.36 : 0.72), (i ? 1 : 0) ^ Number(right));
      q.flat('display#abc0b8', a + 0.022, b - 0.022, 0.81, 2.32, 0.129);
    }
  });
}

// Stephansplatz6innenhofunddurchgaenge.jpg, the two tall lights between
// the carriage entrances. Measure along the court wall, not the road.
export function museumCourt(p: Part) {
  zwettlCourt(p);
  p.on([317.78, -296.4], [311.06, -300.44], (q, width) => {
    const trim = 'limestone#cec8b8';
    for (const t of [1 / 3, 2 / 3]) {
      const x = width * t;
      q.pane({ x, w: 1.373, lo: 0.235, hi: 3.67, arch: true }, 0.08, dark, 2, 2, 0.059, '#384244');
      q.arc(trim, x, 2.984, 0.687, 0.847, 0, 0.167, 0, Math.PI, 24, true);
      for (const side of [-1, 1]) {
        const a = x + side * 0.767;
        q.box(trim, a - 0.08, a + 0.08, 0.225, 2.984, 0, 0.167, true);
      }
      q.box(steel, x - 0.69, x + 0.69, 0.23, 0.419, 0.08, 0.205, true);
    }
    q.box(trim, -1.42, width + 1.42, 4.191, 4.33, 0, 0.218, true);
    q.text(steel, 'Dom Museum Wien', width * 0.45, 4.344, 0.296, 0.111, 0.076, 6.7);
    for (const x of [0, width]) {
      q.arc(trim, x, 3.1, 1.169, 1.31, -0.028, 0.158, 0, Math.PI, 28, true);
      q.arc('glass#43443c', x, 3.1, 0, 1.169, 0.038, 0.06, 0, Math.PI, 28, true);
      for (const s of [-1, 1]) {
        const a = x + s * 1.24;
        q.box(trim, a - 0.07, a + 0.07, 0.21, 3.1, -0.035, 0.158, true);
      }
    }
  });
}

export function museumDoors(p: Part, r: number, length: number, reverse: boolean) {
  const q = new Part(), oak = 'sash#513225', raised = 'sash#704a34';
  for (const sign of [-1, 1]) {
    const x = sign * (r - 0.06), u = x - 0.046 * sign;
    q.box(oak, x - 0.036, x + 0.036, 0.242, 3.084, -1.24, -0.067, true);
    for (const y of [0.452, 1.582, 2.738]) q.box(raised, u - 0.024, u + 0.024, y, y + 0.12, -1.213, -0.094, true);
    for (const z of [-1.135, -0.187]) q.box(raised, u - 0.023, u + 0.023, 0.327, 2.959, z - 0.042, z + 0.042, true);
    for (const y of [1.073, 2.217]) for (const d of [-1, 1])
      q.limb(raised, [u, y - d * 0.475, -1.105], [u, y + d * 0.475, -0.217], 0.032, 0.032, 5);
  }
  p.add(q, 0, 0, reverse ? -length : 0, reverse ? Math.PI : 0);
}

// Slab tops and shallow joint bevels. Sample the installed ceiling lights
// once at build time. The light on the paving stays put as the eye moves.
export function museumSlabs(p: Part, r: number, length: number, lamps: number) {
  const rows = Math.max(3, Math.round(length / 0.644)), pitch = length / lamps;
  const w = r / 2, step = length / rows;
  for (let i = 0; i < rows; i++) for (let k = 0; k < 4; k++) {
    const t = step * (i + 0.5), x = w * (k - 1.5);
    const dz = t - (Math.floor(t / pitch) + 0.5) * pitch;
    const e = 1 / (1 + (x * x + dz * dz) * 0.71);
    const variation = 4 * Math.sin(i * 79 + k * 27 + length);
    const channel = (v: number) => Math.round(v + variation).toString(16);
    const m = 'limestone#' + channel(142 + e * 59) + channel(137 + e * 45) + channel(131 + e * 21);
    const a = x - w / 2 + 0.006, b = x + w / 2 - 0.006, u = -t - step / 2 + 0.006, v = -t + step / 2 - 0.006;
    p.box(m, a, b, 0.228, 0.237, u, v, true);
  }
}
