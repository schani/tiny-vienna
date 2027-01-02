import type { Parcel } from './parcel';
import type { Result, Welded } from '../render/weld';

interface Layer {
  shape: Result;
  mesh: Welded;
  pane: boolean;
}
interface Panel {
  tint: number[];
  area: number;
  covered: number;
  red: number;
  green: number;
  blue: number;
}
interface Face {
  x: number;
  y: number;
  z: number;
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  nx: number;
  ny: number;
  nz: number;
  area: number;
  panel: Panel;
}

// Only compare geometry in the same coordinate frame, before the worker
// hands off the original arrays. No acceleration structure goes on the page.
export function coverDetails(parcel: Parcel, fine: (key: string, i: number) => Welded): void {
  const frames = new Map<string, { details: Layer[]; receivers: Layer[] }>();
  // A shared coarse array cannot carry a separate tint for each placement.
  const seen = new Set<Result>(),
    copies = new Set<Result>();
  for (const m of parcel.meshes) {
    const shape = m.userData.shape as Result | undefined;
    if (!shape) continue;
    if (seen.has(shape) || m.instances) copies.add(shape);
    seen.add(shape);
  }
  for (const m of parcel.meshes) {
    const { shape, piece, lod, fine: width } = m.userData as { shape?: Result; piece?: [string, number]; lod?: unknown; fine?: number };
    if (!piece || !shape?.coarse || lod || copies.has(shape) || Array.isArray(m.material)) continue;
    const source = fine(...piece);
    if (!source) continue;
    const frame = m.matrix.join(',');
    let group = frames.get(frame);
    if (!group) frames.set(frame, (group = { details: [], receivers: [] }));
    if (width && width * 9 < 1) group.details.push({ shape, mesh: source, pane: false });
    else if (!width) {
      const pane = parcel.materials[m.material].defines?.G_CASEMENT !== undefined;
      group.receivers.push({ shape, mesh: shape.coarse, pane });
    }
  }
  for (const { details, receivers } of frames.values()) {
    if (!details.length || !receivers.length) continue;
    transfer(details, receivers);
    // These triangles are never drawn in the coarse street view. Keep
    // the fine drawer and the error contribution, but omit the unused twin.
    for (const { shape } of details) {
      const g = shape.coarse!;
      shape.coarse = { arrays: g.arrays.map(a => a.slice(0, 0)), index: new Uint16Array(), chunks: [] };
    }
  }
}

// Spatial bins of backing triangles. A front can include a street full of
// buildings, so searching all panels for each bar is prohibitively expensive.
const bin = (x: number, y: number, z: number) => (x * 4096 + z) * 512 + y;
function transfer(details: Layer[], receivers: Layer[]) {
  const cells = new Map<number, Face[]>(),
    finish: (() => void)[] = [];
  for (const { shape, mesh, pane } of receivers) {
    const paint = shape.layout.find((l) => l.name === 'color'),
      uv = shape.layout.find((l) => l.name === 'uv');
    if (!paint || (pane && (!uv || uv.stride !== 2))) continue;
    const colors = mesh.arrays[paint.at],
      coords = uv && mesh.arrays[uv.at];
    if (!(colors instanceof Uint16Array)) continue;
    const {
      arrays: [p],
      index,
      chunks,
    } = mesh;
    // Connected triangles must carry the same coverage, including both
    // halves of a casement. A welded corner is local to its own chunk.
    const parent = new Int32Array(p.length / 3).fill(-1);
    function root(i: number) {
      while (parent[i] >= 0) i = parent[i];
      return i;
    }
    for (const { corner, from, count } of chunks)
      for (let j = from; j < from + count; j += 3) {
        let a = root(corner + index[j]);
        for (let k = 1; k < 3; k++) {
          let b = root(corner + index[j + k]);
          if (a === b) continue;
          if (parent[a] > parent[b]) [a, b] = [b, a];
          parent[a] += parent[b];
          parent[b] = a;
        }
      }
    const panels = new Map<number, Panel>();
    for (const { corner, from, count } of chunks)
      for (let j = from; j < from + count; j += 3) {
        const i = (corner + index[j]) * 3,
          b = (corner + index[j + 1]) * 3,
          c = (corner + index[j + 2]) * 3;
        const x = p[i],
          y = p[i + 1],
          z = p[i + 2];
        const ax = p[b] - x,
          ay = p[b + 1] - y,
          az = p[b + 2] - z,
          bx = p[c] - x,
          by = p[c + 1] - y,
          bz = p[c + 2] - z;
        const nx = ay * bz - az * by,
          ny = az * bx - ax * bz,
          nz = ax * by - ay * bx,
          area = Math.sqrt(nx * nx + ny * ny + nz * nz);
        if (pane && coords && coords[(i / 3) * 2] < -999999) continue;
        if (area < 0.06 || Math.abs(ny) > 0.85 * area) continue;
        const id = root(i / 3);
        let panel = panels.get(id);
        if (!panel) {
          const at = (i / 3) * paint.stride + paint.offset;
          const tint = pane ? [0, 1, 2].map((k) => Math.round(7 * colors[at + k] / 65535)) : [];
          panels.set(id, (panel = { tint, area: 0, covered: 0, red: 0, green: 0, blue: 0 }));
        }
        panel.area += area;
        // Don't spread local changes over a building or a whole roof.
        if (panel.area > 80 || area > 42 || Math.max(Math.abs(ax), Math.abs(ay), Math.abs(az), Math.abs(bx), Math.abs(by), Math.abs(bz)) > 10) continue;
        const face = { x, y, z, ax, ay, az, bx, by, bz, nx: nx / area, ny: ny / area, nz: nz / area, area, panel };
        const min = (v: number, a: number, b: number) => Math.floor((v + Math.min(0, a, b) - 0.35) / 2);
        const max = (v: number, a: number, b: number) => Math.floor((v + Math.max(0, a, b) + 0.35) / 2);
        for (let X = min(x, ax, bx); X <= max(x, ax, bx); X++)
          for (let Y = min(y, ay, by); Y <= max(y, ay, by); Y++)
            for (let Z = min(z, az, bz); Z <= max(z, az, bz); Z++) {
              const key = bin(X, Y, Z),
                list = cells.get(key);
              if (list) list.push(face);
              else cells.set(key, [face]);
            }
      }
    finish.push(() => {
      for (let i = 0; i < parent.length; i++) {
        const panel = panels.get(root(i));
        if (!panel || panel.area > 80 || panel.covered < panel.area / 32) continue;
        const ratio = Math.min(1, panel.covered / panel.area);
        const at = i * paint.stride + paint.offset;
        const mix = (k: number, sum: number) => {
          const rgb = sum / panel.covered;
          if (pane) {
            // packPaint stores sqrt(linear) in one byte. Reserve three
            // bits for the room tint and five for the frame. All corners
            // of one pane get the same code before interpolation.
            const code = panel.tint[k] * 32 + Math.round(Math.sqrt(Math.min(1, rgb)) * 31);
            colors[at + k] = Math.round(65535 * (code / 255) ** 2);
          } else colors[at + k] = Math.round(65535 * Math.min(1, rgb * ratio + (colors[at + k] / 65535) * (1 - ratio)));
        };
        mix(0, panel.red);
        mix(1, panel.green);
        mix(2, panel.blue);
        // Carry the covered fraction alongside the floor key. The low
        // part remains the original room address, decoded in G_CASEMENT.
        if (pane && coords) coords[2 * i + 1] += 16384 * Math.round(16 * ratio);
      }
    });
  }
  if (!cells.size) return;
  for (const { shape, mesh } of details) {
    const paint = shape.layout.find((l) => l.name === 'color');
    const color = paint && mesh.arrays[paint.at],
      unit = color instanceof Uint16Array ? 65535 : 1;
    const tint = shape.constants.find((l) => l.name === 'color')?.value;
    if (!color && !tint) continue;
    const {
      arrays: [p],
      index,
      chunks,
    } = mesh;
    for (const { corner, from, count } of chunks)
      for (let j = from; j < from + count; j += 3) {
        const i = (corner + index[j]) * 3,
          b = (corner + index[j + 1]) * 3,
          c = (corner + index[j + 2]) * 3;
        const x = p[i],
          y = p[i + 1],
          z = p[i + 2];
        const ax = p[b] - x,
          ay = p[b + 1] - y,
          az = p[b + 2] - z,
          bx = p[c] - x,
          by = p[c + 1] - y,
          bz = p[c + 2] - z;
        const nx = ay * bz - az * by,
          ny = az * bx - ax * bz,
          nz = ax * by - ay * bx,
          area = Math.sqrt(nx * nx + ny * ny + nz * nz);
        if (area < 0.001 || Math.abs(ny) > 0.95 * area) continue;
        // Three-point triangle quadrature. Use the nearest layer behind
        // each sample and the projected area of the front-facing member.
        for (let k = 0; k < 3; k++) {
          const u = k === 1 ? 2 / 3 : 1 / 6,
            v = k === 2 ? 2 / 3 : 1 / 6;
          const X = x + u * ax + v * bx,
            Y = y + u * ay + v * by,
            Z = z + u * az + v * bz;
          const faces = cells.get(bin(Math.floor(X / 2), Math.floor(Y / 2), Math.floor(Z / 2)));
          if (!faces) continue;
          let best: Panel | undefined,
            distance = 0.35,
            projected = 0;
          for (const f of faces) {
            const dot = nx * f.nx + ny * f.ny + nz * f.nz;
            if (dot < 0.7 * area) continue;
            const a = X - f.x,
              b = Y - f.y,
              c = Z - f.z,
              d = a * f.nx + b * f.ny + c * f.nz;
            if (d < 0 || d >= distance) continue;
            const s = (b * f.bz - c * f.by) * f.nx + (c * f.bx - a * f.bz) * f.ny + (a * f.by - b * f.bx) * f.nz;
            if (s < 0 || s > f.area) continue;
            const t = (f.ay * c - f.az * b) * f.nx + (f.az * a - f.ax * c) * f.ny + (f.ax * b - f.ay * a) * f.nz;
            if (t < 0 || s + t > f.area) continue;
            best = f.panel;
            distance = d;
            projected = dot / 3;
          }
          if (!best) continue;
          const sample = (k: number) => {
            if (!paint || !color) return tint![k];
            const at = paint.offset + k;
            const step = paint.stride;
            return ((1 - u - v) * color[(i / 3) * step + at] + u * color[(b / 3) * step + at] + v * color[(c / 3) * step + at]) / unit;
          };
          best.covered += projected;
          best.red += projected * sample(0);
          best.green += projected * sample(1);
          best.blue += projected * sample(2);
        }
      }
  }
  for (const apply of finish) apply();
}
