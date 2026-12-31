import { CircleGeometry, BoxGeometry, Color, CylinderGeometry, Matrix4, PlaneGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Interior, Surface, Thing } from '../types.ts';

export type Finish = number | Surface;
export const finish = (hex: number, roughness = 0.42, metal = 0): Surface => ({
  color: new Color(hex).toArray() as [number, number, number],
  roughness,
  metal,
});
export const brass = finish(0xe2ac55, 0.22, 0.81);
export const glass = { ...finish(0xe6ffff, 0.06), clear: 0.94 };
export const bulb: Surface = { ...finish(0xffefcd), glow: [12, 9, 6] };

// Coordinates local to a piece of furniture. Reuse meshes even between differently oriented bays.
export function studio(
  slug: string,
  name: string,
  building: string,
  width: number,
  height: number,
  depth: number,
  opening: number,
  head: number,
  sill = 0.04,
) {
  const room: Interior = {
    slug,
    shop: { name, building },
    size: [width, height, depth],
    aperture: { x0: -opening / 2, x1: opening / 2, y0: sill, y1: head },
    things: [],
    lamps: [],
  };
  let seed = 52391,
    frame = new Matrix4();
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const jitter = (r: number) => (rand() * 2 - 1) * r;
  const pose = (x: number, y: number, z: number, yaw = 0, pitch = 0, roll = 0) =>
    frame
      .clone()
      .multiply(
        new Matrix4()
          .makeRotationY(yaw)
          .multiply(new Matrix4().makeRotationX(pitch))
          .multiply(new Matrix4().makeRotationZ(roll))
          .setPosition(x, y, z),
      );
  function at(x: number, y: number, z: number, yaw: number, draw: () => void, pitch = 0, roll = 0, scale = 1) {
    const parent = frame;
    frame = pose(x, y, z, yaw, pitch, roll);
    if (scale !== 1) frame.multiply(new Matrix4().makeScale(scale, scale, scale));
    draw();
    frame = parent;
  }
  const groups = new Map<string, Thing>();
  function put(key: string, make: () => BufferGeometry, f: Finish, m: Matrix4) {
    key += JSON.stringify(f);
    let t = groups.get(key);
    if (!t) {
      t = { geometry: make(), surface: typeof f === 'number' ? finish(f) : f, places: [] };
      room.things.push(t);
      groups.set(key, t);
    }
    t.places!.push(m);
  }
  function box(f: Finish, x: number, y: number, z: number, w: number, h: number, d: number, r = 0.004) {
    put('b' + [w, h, d, r] + ':', () => (r ? new RoundedBoxGeometry(w, h, d, 1, r) : new BoxGeometry(w, h, d)), f, pose(x, y, z));
  }
  function round(f: Finish, x: number, y: number, z: number, r: number, h: number, top = r, n = 32) {
    put('c' + [r, h, top, n] + ':', () => new CylinderGeometry(top, r, h, n), f, pose(x, y, z));
  }
  function oval(f: Finish, x: number, y: number, z: number, a: number, b = a, c = a, n = 12) {
    put('s' + [a, b, c, n] + ':', () => new SphereGeometry(a, n, n / 2).scale(1, b / a, c / a), f, pose(x, y, z));
  }
  function print(id: string, x: number, y: number, z: number, w: number, h: number, pitch = 0) {
    put(
      'p' + [w, h] + ':',
      () => new PlaneGeometry(w, h),
      { ...finish(0xffffff, 0.32), map: 'interiors/' + slug + '/' + id + '.png' },
      pose(x, y, z, 0, pitch),
    );
  }
  function disc(id: string, x: number, y: number, z: number, r: number) {
    put(
      'd' + r + ':',
      () => new CircleGeometry(r, 80),
      { ...finish(0xffffff, 0.32), map: 'interiors/' + slug + '/' + id + '.png' },
      pose(x, y, z),
    );
  }
  function strip(x: number, y: number, z: number, length: number, lm: number) {
    const m = pose(x, y, z).elements;
    room.lamps.push({
      kind: 'strip',
      at: [m[12], m[13], m[14]],
      r: 0.014,
      to: [(m[0] * length) / 2, 0, (m[2] * length) / 2],
      color: [1, 0.79, 0.57],
      lm,
    });
  }
  function shell(wall: Finish, floor: Finish, ceiling: Finish, lampX: number[], lampZ: number[], lm = 1100) {
    const w = width,
      h = height,
      d = depth;
    // BoxGeometry stores Float32 vertices. Match the front translation to the
    // stored half-depth so a rounding error cannot put a lip outside the glass.
    const halfDepth = Math.fround(d / 2);
    box(floor, 0, -0.05, -halfDepth, w, 0.1, d, 0);
    box(ceiling, 0, h + 0.05, -halfDepth, w, 0.1, d, 0);
    box(wall, 0, h / 2, -2 * halfDepth - 0.05, w, h, 0.1, 0);
    for (const s of [-1, 1]) box(wall, s * (w / 2 + 0.05), h / 2, -halfDepth, 0.1, h, d, 0);
    for (const x of lampX)
      for (const z of lampZ) {
        round(0x74706b, x, h - 0.014, z, 0.105, 0.028);
        round(bulb, x, h - 0.03, z, 0.081, 0.004);
        room.lamps.push({ kind: 'disc', at: [x, h - 0.042, z], to: [0, -1, 0], beam: 59, r: 0.078, lm, color: [1, 0.825, 0.65] });
      }
  }
  return { room, pose, put, box, round, oval, print, disc, at, rand, jitter, strip, shell };
}
export type Studio = ReturnType<typeof studio>;

export function till(s: Studio, x: number, y: number, z: number) {
  const { box, at } = s,
    black = finish(0x262529, 0.25);
  at(x, y, z, 0.17, () => {
    box(black, 0, 0.043, 0, 0.39, 0.086, 0.32);
    box(0x605b57, 0, 0.18, -0.04, 0.055, 0.2, 0.05);
    at(
      0,
      0.31,
      0,
      0,
      () => {
        box(black, 0, 0, 0, 0.362, 0.218, 0.036, 0.009);
        box({ ...finish(0x97d0d1), glow: [0.14, 0.3, 0.28] }, 0, 0, 0.019, 0.331, 0.187, 0.002);
        for (let i = 0; i < 6; i++) box(0x385e60, -0.06, 0.065 - i * 0.027, 0.0205, 0.1 + s.rand() * 0.074, 0.009, 0.001);
      },
      -0.16,
    );
    box(black, 0.272, 0.048, 0.082, 0.11, 0.096, 0.174);
    for (let i = 0; i < 12; i++)
      box(i === 11 ? 0x48a057 : 0x8c8785, 0.244 + (i % 3) * 0.028, 0.099, 0.05 + Math.floor(i / 3) * 0.024, 0.021, 0.006, 0.016);
  });
}
