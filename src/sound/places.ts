import { LANDMARKS } from '../landmarks';
import type { Pt2 } from '../types';

/** x, z, weight triples; the loudest spot of a field measures 1 at street level */
export interface Field {
  data: Float32Array;
  /** distance in metres within which a source is at full level */
  ref: number;
  norm: number;
}

export interface Church {
  name: string;
  x: number;
  z: number;
  /** top of the tower */
  h: number;
  /** strike note of the hour bell in Hz */
  hz: number;
}

export const GROUND = { ASPHALT: 0, SETTS: 1, SOFT: 2 } as const;

export interface SoundPlaces {
  churches: Church[];
  crowd: Field;
  gardens: Field;
  traffic: Field;
  green: Field;
  water: Field;
  /** x, z of rail points where the track bends tighter than 60 m, and 1/radius */
  curves: Float32Array;
  /** kind of ground per cell, row by row from (-half, -half) */
  ground: { cells: Uint8Array; n: number; size: number; half: number };
  opera: Pt2;
  busker: Pt2;
}

export interface SoundSourcesData {
  city: {
    buildings: Array<{ id: string; name: string; h: number; outer: Pt2[] }>;
    roads: Array<{ pts: Pt2[]; kind: string; name: string }>;
    parks: Array<{ outer: Pt2[]; kind?: string }>;
    water: Array<{ outer: Pt2[] }>;
    tramLines: Pt2[][];
    trees: Array<{ x: number; z: number; r: number }>;
    landmarks: Array<{ id: string; x: number; z: number }>;
  };
  traffic?: { kinds: string[]; edges: Array<[number, number, number, number, number, number, number, Pt2[]]>; walkEdges: Array<[number, number, number, number, number, Pt2[]]> } | null;
  streetscape?: { schanigarten: Array<{ x: number; z: number; w: number; d: number }> } | null;
  statues?: Array<{ id: string; name: string; x: number; z: number }> | null;
  roads?: { surfaces: Array<[string, string, number, number, ...number[][]]>; context?: Array<Array<number | string>> } | null;
  /** context-meta.json: name and address of each roads.context house */
  contextMeta?: Array<[string, string]> | null;
}

const HALF = 681;
const CELL = 3;
const BIN = 24;
/** the accordion player on Kärntner Straße, see `buskers` in geometry/life/people.ts */
const BUSKER: Pt2 = [70, -60];

export function soundPlaces(d: SoundSourcesData): SoundPlaces {
  const { city, traffic } = d;

  const walk: Triple[] = [];
  if (traffic) for (const [, , , , density, pts] of traffic.walkEdges) along(pts, (x, z, l) => walk.push([x, z, l * Math.min(density, 12)]));
  else for (const r of city.roads) if (r.kind === 'pedestrian') along(r.pts, (x, z, l) => walk.push([x, z, l]));

  const cars: Triple[] = [];
  const KIND: Record<string, number> = { primary: 9, secondary: 8, secondary_link: 6, tertiary: 4, residential: 0.6, living_street: 0.25, service: 0.15 };
  for (const [, , flags, lanes, , kind, , pts] of traffic?.edges ?? []) {
    if (flags & 3) along(pts, (x, z, l) => cars.push([x, z, l * lanes * (KIND[traffic!.kinds[kind]] ?? 0)]));
  }

  const fountains: Triple[] = city.water.map(({ outer }) => [...middle(outer), Math.min(area(outer), 80)]);
  // most wall fountains and small basins are only in the list of statues
  for (const s of d.statues ?? []) {
    if (/brunnen|fountain/i.test(`${s.id} ${s.name}`) && !fountains.some(([x, z]) => Math.hypot(x - s.x, z - s.z) < 12)) fountains.push([s.x, s.z, 12]);
  }

  const opera = city.landmarks.find((l) => l.id === 'staatsoper');
  return {
    churches: churches(d),
    crowd: field(walk, 14),
    gardens: field((d.streetscape?.schanigarten ?? []).map((g) => [g.x, g.z, g.w * g.d]), 9),
    traffic: field(cars, 22),
    green: field(city.trees.map((t) => [t.x, t.z, t.r]), 25),
    water: field(fountains, 7, 4),
    curves: bends(city.tramLines),
    ground: groundGrid(d.roads?.surfaces ?? []),
    opera: opera ? [opera.x, opera.z] : [-66.7, 320.2],
    busker: BUSKER,
  };
}

type Triple = [number, number, number];

function along(pts: Pt2[], put: (x: number, z: number, len: number) => void) {
  for (let i = 1; i < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i - 1], pts[i]];
    const len = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(len / 10));
    for (let k = 0; k < n; k++) put(ax + ((bx - ax) * (k + 0.5)) / n, az + ((bz - az) * (k + 0.5)) / n, len / n);
  }
}

function field(points: Triple[], ref: number, bin = BIN): Field {
  const bins = new Map<string, Triple>();
  for (const [x, z, w] of points) {
    if (!(w > 0)) continue;
    const key = `${Math.floor(x / bin)},${Math.floor(z / bin)}`;
    const b = bins.get(key) ?? [0, 0, 0];
    bins.set(key, [b[0] + x * w, b[1] + z * w, b[2] + w]);
  }
  const data = new Float32Array([...bins.values()].flatMap(([x, z, w]) => [x / w, z / w, w]));
  const f: Field = { data, ref, norm: 1 };
  let max = 0;
  for (let i = 0; i < data.length; i += 3) max = Math.max(max, energyAt(f, data[i], data[i + 1], 6));
  f.norm = max > 0 ? 1 / max : 0;
  return f;
}

/** share of the sound lost behind houses starts at this distance for a listener in the street */
const SHIELD = 45;

/** loudness squared and pan (-1..1 along rx, rz) of a field heard from h metres above (x, z) */
export function listen(f: Field, x: number, z: number, h: number, rx: number, rz: number, out: { energy: number; pan: number }): void {
  const { data, ref } = f;
  const r2 = ref * ref;
  const base = r2 + h * h;
  const shield = 1 / (SHIELD * SHIELD + 4 * h * h);
  let sum = 0;
  let side = 0;
  for (let i = 0; i < data.length; i += 3) {
    const dx = data[i] - x;
    const dz = data[i + 1] - z;
    const d2 = dx * dx + dz * dz;
    const e = (data[i + 2] * r2) / ((base + d2) * (1 + d2 * shield));
    sum += e;
    side += (e * (dx * rx + dz * rz)) / Math.sqrt(base + d2);
  }
  out.energy = sum * f.norm;
  out.pan = sum > 0 ? side / sum : 0;
}

const heard = { energy: 0, pan: 0 };
const energyAt = (f: Field, x: number, z: number, h: number) => (listen(f, x, z, h, 1, 0, heard), heard.energy);

function area(ring: Pt2[]): number {
  return Math.abs(ring.reduce((s, a, i) => s + a[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * a[1], 0)) / 2;
}

function middle(ring: Pt2[]): Pt2 {
  return [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
}

// Invented pitches: a pentatonic row from the tallest tower down, so that bells striking together agree.
const NOTES = [174.6, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];

function churches(d: SoundSourcesData): Church[] {
  const houses: Array<{ id: string; name: string; h: number; ring: Pt2[] }> = d.city.buildings.map((b) => ({ id: b.id, name: b.name, h: b.h, ring: b.outer }));
  d.contextMeta?.forEach(([name], i) => {
    const rec = d.roads?.context?.[i];
    if (!name || !rec) return;
    const flat = rec.slice(2) as number[];
    houses.push({ id: `context-${i}`, name, h: rec[0] as number, ring: flat.flatMap((x, k) => (k % 2 ? [] : [[x, flat[k + 1]] as Pt2])) });
  });
  const found: Church[] = [];
  for (const l of LANDMARKS) {
    if (!/^(Church|Cathedral)/.test(l.kicker)) continue;
    const { ids } = l;
    const parts = houses.filter((b) => (typeof ids === 'string' ? b.name.startsWith(ids) : ids.includes(b.id)));
    if (!parts.length) continue;
    const top = parts.reduce((a, b) => (b.h > a.h ? b : a));
    const [x, z] = middle(top.ring);
    found.push({ name: l.name, x, z, h: top.h, hz: 0 });
  }
  found.sort((a, b) => b.h - a.h);
  found.forEach((c, i) => (c.hz = NOTES[Math.min(i, NOTES.length - 1 - (i % 2))]));
  return found;
}

function bends(lines: Pt2[][]): Float32Array {
  const out: number[] = [];
  for (const raw of lines) {
    const pts: Pt2[] = [];
    along(raw, (x, z) => {
      const p = pts[pts.length - 1];
      if (!p || Math.hypot(p[0] - x, p[1] - z) > 5) pts.push([x, z]);
    });
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
      const [l1, l2, l3] = [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(c[0] - a[0], c[1] - a[1])];
      const k = (2 * Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]))) / (l1 * l2 * l3);
      if (k > 1 / 60) out.push(b[0], b[1], Math.min(k, 1 / 18));
    }
  }
  return new Float32Array(out);
}

const LOOSE = new Set(['WI', 'BL', 'ST', 'KB', 'KS']);
const PAVED = new Set(['GM', 'GO', 'KL', 'GP', 'SB', 'HS', 'ZP']);

function groundGrid(surfaces: Array<[string, string, number, number, ...number[][]]>): SoundPlaces['ground'] {
  const n = Math.ceil((HALF * 2) / CELL);
  const cells = new Uint8Array(n * n);
  const list = surfaces.map(([, m, , , ...rings]) => {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < rings[0].length; i += 2) {
      x0 = Math.min(x0, rings[0][i]);
      x1 = Math.max(x1, rings[0][i]);
      z0 = Math.min(z0, rings[0][i + 1]);
      z1 = Math.max(z1, rings[0][i + 1]);
    }
    return { code: PAVED.has(m) ? GROUND.SETTS : LOOSE.has(m) ? GROUND.SOFT : GROUND.ASPHALT, rings, z0, z1, size: (x1 - x0) * (z1 - z0) };
  });
  // small surfaces lie inside large ones
  list.sort((a, b) => b.size - a.size);
  const xs: number[] = [];
  for (const { code, rings, z0, z1 } of list) {
    for (let r = Math.max(0, Math.ceil((z0 + HALF) / CELL - 0.5)); r < n && (r + 0.5) * CELL - HALF <= z1; r++) {
      const z = (r + 0.5) * CELL - HALF;
      xs.length = 0;
      for (const f of rings) {
        for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) {
          if (f[i + 1] > z !== f[j + 1] > z) xs.push(f[i] + ((z - f[i + 1]) / (f[j + 1] - f[i + 1])) * (f[j] - f[i]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(0, Math.ceil((xs[k] + HALF) / CELL - 0.5));
        const to = Math.min(n - 1, Math.floor((xs[k + 1] + HALF) / CELL - 0.5));
        if (to >= from) cells.fill(code, r * n + from, r * n + to + 1);
      }
    }
  }
  return { cells, n, size: CELL, half: HALF };
}

export function groundAt(g: SoundPlaces['ground'], x: number, z: number): number {
  const c = Math.floor((x + g.half) / g.size);
  const r = Math.floor((z + g.half) / g.size);
  return c < 0 || r < 0 || c >= g.n || r >= g.n ? GROUND.ASPHALT : g.cells[r * g.n + c];
}
