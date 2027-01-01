import * as THREE from 'three';
import { edgeDepth } from '../../outline';
import { breath, due } from '../../render/breath';
import type { Pt2 } from '../../types';
import { Driver, STEP } from './drive';
import { lifeView, unseen, rng } from './kit';
import { bend, Path, smoothAt, type Halt, type PathStyle } from './path';
import { FLEXITY, ULF, WLB500, doorLayout, type TrainSpec } from './rail';
import { DESTS } from './rideAtlas';
import { registerCars } from './riders';
import { RideMesh } from './ride';
import { cover, road } from './road';
import type { Mover, TrafficData } from './types';

const TRAM_Y = 0.27;
const HALF = 1.2;
/** straight track added beyond both ends of a line */
const RUN = 40;

interface Car {
  mesh: RideMesh;
  slot: number;
  /** from the front end of the train to its origin and its joints */
  at: number;
  front: number;
  rear: number;
  onRails: boolean;
}

interface Tram {
  number: number;
  straps: { x: number; z: number; vx: number; vz: number };
  ref: string;
  d: Driver;
  path: Path;
  cars: Car[];
  bellows: Array<{ slot: number; at: number }>;
  mesh: RideMesh | null;
  x: number;
  z: number;
  fx: number;
  fz: number;
}

export interface Trams {
  group: THREE.Group;
  update: (dt: number) => void;
  setNight: (n: boolean) => void;
  follow: () => Mover | null;
  movers: (out: Mover[]) => void;
  counts: () => Record<string, number>;
  /** for tests */
  trains: () => ReadonlyArray<Tram>;
}

const DEST: Record<string, string[]> = {
  '1': ['1 Prater Hauptallee', '1 Stefan-Fadinger-Pl.'], '2': ['2 Dornbach', '2 Friedr.-Engels-Pl.'], D: ['D Nussdorf', 'D Absberggasse'], '71': ['71 Kaiserebersdorf', '71 Schottenring'], WLB: ['Baden Josefsplatz', 'Wien Oper'],
};

export async function buildTrams(T: TrafficData): Promise<Trams> {
  const group = new THREE.Group();
  group.name = 'trams';
  const R = rng(7171);
  const MOST = 8;
  const models = new Map<TrainSpec, { modules: RideMesh[]; bellows: RideMesh | null }>();
  const modelOf = (t: TrainSpec) => {
    let m = models.get(t);
    if (!m) {
      const same = new Map<unknown, RideMesh>();
      m = {
        modules: t.modules.map((o, k) => {
          const mesh = same.get(o) ?? new RideMesh(o.shapes(), MOST * t.modules.filter((p) => p === o).length, `${t.name}-${k}`);
          same.set(o, mesh);
          return mesh;
        }),
        bellows: t.bellows && new RideMesh(t.bellows(), MOST * (t.modules.length - 1), `${t.name}-bellows`),
      };
      models.set(t, m);
      registerCars([...models.values()].flatMap(model => model.modules.map(body => body.mesh)));
      for (const x of new Set([...m.modules, ...(m.bellows ? [m.bellows] : [])])) group.add(x.mesh);
    }
    return m;
  };

  const style: PathStyle = { round: 1.6, side: 0.75, brake: 0.7, turn: 0.6, half: HALF, tail: 0 };
  const atEdge = (p: number[]) => edgeDepth(p[0], p[1]) < 50;
  // the Badner Bahn runs through its Oper terminus: join arrival and departure into one loop
  const wlbIn = T.tramRoutes.find((r) => r.ref === 'WLB' && r.name.endsWith('Wien Oper'));
  const wlbOut = T.tramRoutes.find((r) => r.ref === 'WLB' && r.name.startsWith('WLB: Wien Oper'));
  const wlb = wlbIn && wlbOut ? [{ ref: 'WLB', name: 'WLB', pts: [...wlbIn.pts, ...wlbOut.pts.slice(1)], stops: wlbIn.stops.slice(0, 1) }] : [];
  /** x0, x1, z0, z1 of each street */
  const extents = Float64Array.from(road.streets.flatMap(({ a, b }) => [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])]));
  const lineOf = (r: { ref: string; name: string; pts: Pt2[]; stops: number[] }) => {
    const n = r.pts.length;
    const out = (a: Pt2, b: Pt2): Pt2 => {
      const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      return [a[0] + ((a[0] - b[0]) / l) * RUN, a[1] + ((a[1] - b[1]) / l) * RUN];
    };
    const pts = bend([out(r.pts[0], r.pts[1]), ...r.pts, out(r.pts[n - 1], r.pts[n - 2])]) as Pt2[];
    const crossings: Array<[number, number]> = [], meets: Array<[number, number]> = [];
    let d = 0;
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, az] = pts[k], dx = pts[k + 1][0] - ax, dz = pts[k + 1][1] - az, l = Math.hypot(dx, dz) || 1;
      const [x0, x1, z0, z1] = [Math.min(ax, ax + dx), Math.max(ax, ax + dx), Math.min(az, az + dz), Math.max(az, az + dz)];
      for (let s = 0; s < road.streets.length; s++) {
        if (extents[s * 4 + 1] < x0 || extents[s * 4] > x1 || extents[s * 4 + 3] < z0 || extents[s * 4 + 2] > z1) continue;
        const { a, b, lights } = road.streets[s];
        const ux = b[0] - a[0], uz = b[1] - a[1], det = dx * uz - dz * ux;
        const t = ((a[0] - ax) * uz - (a[1] - az) * ux) / det, u = ((a[0] - ax) * dz - (a[1] - az) * dx) / det;
        if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        const slant = Math.abs(det) / (l * Math.hypot(ux, uz) || 1);
        if (slant < 0.15) continue;
        meets.push([d + t * l, 2 + 3 / slant]);
        if (lights && slant > 0.5) crossings.push([d + t * l, Math.atan2(dx, dz)]);
      }
      d += l;
    }
    const lights: Array<[number, number]> = [];
    let last = -99;
    for (const c of crossings.sort((a, b) => a[0] - b[0])) {
      if (c[0] - last > 35) lights.push(c);
      last = c[0];
    }
    const way = r.name.split('=>').pop()!.trim().slice(0, 5).replace('ß', 'ss');
    const dest = Math.max(0, DESTS.indexOf(DEST[r.ref]?.find((s) => s.includes(way)) ?? DEST[r.ref]?.[0] ?? ''));
    return { ref: r.ref, pts, len: d, stops: r.stops.map((s) => s + RUN), lights, meets, dest, timer: R() * 60, headway: r.ref === 'WLB' ? 450 : r.ref === 'D' ? 150 : 170 };
  };
  const lines: Array<ReturnType<typeof lineOf>> = [];
  for (const r of [...T.tramRoutes.filter((r) => r.ref !== 'WLB' && atEdge(r.pts[0]) && atEdge(r.pts[r.pts.length - 1])), ...wlb]) {
    if (due()) await breath();
    lines.push(lineOf(r));
  }
  if (due()) await breath();
  const trams: Tram[] = [];
  const counts: Record<string, number> = {};

  const send = (l: (typeof lines)[number], at = 0): boolean => {
    const spec = l.ref === 'WLB' ? WLB500 : R() < 0.45 ? FLEXITY : ULF;
    const model = modelOf(spec);
    if (trams.filter((t) => t.cars[0].mesh === model.modules[0]).length >= MOST) return false;
    const path = new Path(style);
    path.add(l.pts, () => ({ lat: 0 }), 9.5);
    const halts: Halt[] = l.stops.map((s) => ({ at: Math.round(s), kind: 'stop', dwell: l.ref === 'WLB' ? 70 + R() * 30 : 16 + R() * 6 }));
    for (const [d, heading] of l.lights) {
      const at = Math.round(d - 6);
      // the signal stands at the end of the platform
      if (halts.some((h) => h.kind === 'stop' && Math.abs(h.at - at) < 1)) continue;
      halts.push({ at, kind: 'signal', group: road.groupOf(heading) });
    }
    for (const halt of halts.sort((a, b) => a.at - b.at)) path.mark({ halt });
    for (const [d, w] of l.meets) path.mark({ box: [Math.round(d - w), Math.round(d + w)] });
    path.closed = true;
    path.settle();
    // Keep the cab behind the zebra at a signal or platform.
    for (const h of path.halts) {
      const at = h.at;
      while (h.at > 1 && at - h.at < 9 && road.crossing(path.x[h.at], path.z[h.at])) h.at--;
    }
    const need = (i: number, margin = 0.3) => {
      const cells: number[] = [];
      const a = Math.max(0, i - 4), b = Math.min(path.n - 1, i + 4);
      // the ends swing out in bends
      const bend = Math.abs(path.fx[a] * path.fz[b] - path.fz[a] * path.fx[b]) / Math.max(1, path.cum[b] - path.cum[a]);
      cover(cells, path.x[i], path.z[i], path.fx[i], path.fz[i], 0.9, 0.9, HALF + margin + Math.min(0.7, bend * 8));
      return cells;
    };
    const d = new Driver(road, path, { top: 9.5, accel: 0.9, brake: 1, jerk: 0.8, time: 1.6, gap: 3 }, { half: HALF, front: 0, tail: spec.len }, need, true, spec.len + 1);
    if (!d.place(Math.max(10, Math.round(at)), 7)) return false;
    // Vehicle sets from the series pictured in reference/streets/tram.
    // Pick once per consist. A car keeps its number on the return trip.
    const roster = spec === ULF ? [738, 701, 707, 710, 711, 713, 715, 718] :
      spec === WLB500 ? [501, 503, 505, 507, 508, 510, 511, 513] : [315];
    const occupied = new Set(trams.map(t => t.number));
    const number = roster.find(n => !occupied.has(n)) ?? roster[0];
    let off = 0;
    const cars = spec.modules.map((m, k) => {
      const slot = model.modules[k].take();
      model.modules[k].dress(slot, [], 0, l.dest);
      model.modules[k].fleet(slot, number, doorLayout(spec, k));
      const front = off, rear = (off += m.len);
      const at = !m.onRails || spec !== ULF ? (front + rear) / 2 : k === 0 ? rear : front;
      return { mesh: model.modules[k], slot, at, front, rear, onRails: m.onRails };
    });
    const bellows = model.bellows ? cars.slice(1).map((c) => ({ slot: model.bellows!.take(), at: c.front })) : [];
    trams.push({ number, straps: { x: 0, z: 0, vx: 0, vz: 0 }, ref: l.ref, d, path, cars, bellows, mesh: model.bellows, x: 0, z: 0, fx: 0, fz: 1 });
    counts[`tram ${l.ref} ${spec.name}`] = (counts[`tram ${l.ref} ${spec.name}`] ?? 0) + 1;
    return true;
  };
  const retire = (t: Tram) => {
    t.d.remove();
    for (const c of t.cars) c.mesh.drop(c.slot);
    for (const b of t.bellows) t.mesh!.drop(b.slot);
    trams.splice(trams.indexOf(t), 1);
  };

  for (const l of lines) {
    if (due()) await breath();
    if (l.len > 300) send(l, l.len * (0.25 + R() * 0.4));
  }

  const asMover = (t: Tram): Mover => ({ kind: 'tram', x: t.x, z: t.z, fx: t.fx, fz: t.fz, speed: t.d.v, id: t.d.id });

  const step = () => {
    for (const l of lines) {
      l.timer -= STEP;
      if (l.timer <= 0) l.timer = send(l) ? l.headway * (0.8 + R() * 0.4) : 4;
    }
    for (let k = trams.length - 1; k >= 0; k--) {
      const t = trams[k];
      const { d, straps } = t;
      const fx = d.fx, fz = d.fz;
      d.step();
      // A damped pendulum with 22 cm to the grip. Use the actual
      // longitudinal and lateral acceleration on the fixed physics tick.
      const side = d.v * (d.fx * fz - d.fz * fx) / STEP;
      const along = d.v > 0.02 ? d.a : 0;
      const swing = (angle: number, speed: number, force: number) =>
        speed + STEP * (-(9.81 * angle + Math.max(-1.5, Math.min(1.5, force))) / 0.22 - 4 * speed);
      straps.vx = swing(straps.x, straps.vx, side);
      straps.vz = swing(straps.z, straps.vz, along);
      straps.x += STEP * straps.vx;
      straps.z += STEP * straps.vz;
      if (t.d.s > t.path.cum[t.path.n - 1] - 1 || unseen(t.d.x, t.d.z, t.d.frame.tail + 10, t.d.wait)) retire(t);
    }
  };

  const spot = { x: 0, z: 0 };
  const point = (t: Tram, s: number, o = spot) => {
    const { path } = t, { cum } = path;
    const i = path.find(s, Math.max(0, Math.min(path.n - 2, Math.round(s))));
    const f = Math.max(0, Math.min(1, (s - cum[i]) / (cum[i + 1] - cum[i] || 1)));
    o.x = smoothAt(path.x, i, f);
    o.z = smoothAt(path.z, i, f);
    return o;
  };
  const a = { x: 0, z: 0 }, b = { x: 0, z: 0 };
  const render = (part: number) => {
    for (const t of trams) {
      const { d, path, cars } = t;
      if (!lifeView.inside(d.x, d.z, d.frame.tail + 10)) {
        for (const c of cars) c.mesh.hide(c.slot);
        for (const w of t.bellows) t.mesh!.hide(w.slot);
        Object.assign(t, { x: d.x, z: d.z, fx: d.fx, fz: d.fz });
        continue;
      }
      const s = d.was + (d.s - d.was) * part, end = path.cum[path.n - 1];
      const places = cars.map((c) => {
        if (!c.onRails) return null;
        const p = s - c.at;
        point(t, p + 0.9, a);
        point(t, p - 0.9, b);
        const yaw = Math.atan2(a.x - b.x, a.z - b.z);
        return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, yaw };
      });
      /** joint of a car on rails, `on` metres before its origin */
      const joint = (k: number, on: number, o: { x: number; z: number }) => {
        const p = places[k]!;
        o.x = p.x + Math.sin(p.yaw) * on;
        o.z = p.z + Math.cos(p.yaw) * on;
      };
      const yaws: number[] = [];
      cars.forEach((c, k) => {
        let p = places[k];
        if (!p) {
          joint(k - 1, cars[k - 1].at - cars[k - 1].rear, a);
          joint(k + 1, cars[k + 1].at - cars[k + 1].front, b);
          p = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, yaw: Math.atan2(a.x - b.x, a.z - b.z) };
        }
        yaws.push(p.yaw);
        const at = s - c.at, hidden = Math.max(0, Math.min(1, Math.max((RUN + 6 - at) / 8, (at - end + RUN + 6) / 8)));
        if (hidden >= 1) c.mesh.hide(c.slot);
        else {
          c.mesh.pose(c.slot, p.x, TRAM_Y, p.z, p.yaw);
          c.mesh.move(c.slot, at, 0, d.doors * 0.99, d.a < -0.35 || d.v < 0.1 ? 1 : 0, hidden);
          c.mesh.sway(c.slot, t.straps.z, t.straps.x);
        }
        if (k === 0) Object.assign(t, { x: p.x, z: p.z, fx: Math.sin(p.yaw), fz: Math.cos(p.yaw) });
      });
      t.bellows.forEach((w, k) => {
        const on = places[k] ? k : k + 1;
        joint(on, on === k ? cars[k].at - cars[k].rear : cars[k + 1].at - cars[k + 1].front, a);
        const at = s - w.at, hidden = Math.max(0, Math.min(1, Math.max((RUN + 6 - at) / 8, (at - end + RUN + 6) / 8)));
        if (hidden >= 1) return t.mesh!.hide(w.slot);
        const turn = Math.atan2(Math.sin(yaws[k + 1] - yaws[k]), Math.cos(yaws[k + 1] - yaws[k]));
        t.mesh!.pose(w.slot, a.x, TRAM_Y, a.z, yaws[k] + turn / 2);
        t.mesh!.move(w.slot, at, 0, 0, 0, hidden);
      });
    }
    for (const m of models.values()) for (const x of new Set([...m.modules, ...(m.bellows ? [m.bellows] : [])])) x.commit();
  };
  render(0);

  let since = 0, stepped = true;
  return {
    group,
    update: (dt) => {
      since += dt;
      while (since >= STEP) {
        since -= STEP;
        step();
        stepped = true;
      }
      // from afar a step is less than a pixel
      if (lifeView.far && !stepped) return;
      stepped = false;
      render(since / STEP);
    },
    setNight: () => {},
    follow: () => {
      const t = trams.find((x) => x.d.s > x.d.frame.tail + RUN && x.d.s < x.path.cum[x.path.n - 1] - RUN);
      return t ? asMover(t) : null;
    },
    movers: (out) => {
      for (const t of trams) out.push(asMover(t));
    },
    counts: () => ({ ...counts, active: trams.length }),
    trains: () => trams,
  };
}
