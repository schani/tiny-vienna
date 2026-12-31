import { PlaneGeometry, Matrix4 } from 'three';
import { finish, bulb, type Studio } from './east.ts';
import type { Surface } from '../types.ts';

export const glass: Surface = { ...finish(0xf6ffff, 0.014), clear: 0.992 };
export function pane(s: Studio, x: number, y: number, z: number, w: number, h: number, yaw = 0, pitch = 0) {
  s.room.things.push({
    surface: glass,
    geometry: new PlaneGeometry(w, h),
    places: [new Matrix4().makeRotationY(yaw).multiply(new Matrix4().makeRotationX(pitch)).setPosition(x, y, z)],
  });
}

// Suspended busbars, pivoting snoots, return-air slots and smoke detectors.
export function ceiling(s: Studio, tracks: number[], lm: number, color = 0x282323) {
  const { box, round, at, room } = s,
    [w, h, d] = room.size;
  const metal = finish(color, 0.23, 0.45),
    black = finish(0x161416, 0.4);
  for (const [j, z] of tracks.entries()) {
    box(metal, 0, h - 0.034, z, w - 0.3, 0.068, 0.067);
    box(black, 0, h - 0.069, z, w - 0.31, 0.004, 0.025, 0);
    const n = Math.ceil(w / 1.4);
    for (let i = 0; i < n; i++) {
      const x = ((i - (n - 1) / 2) * (w - 0.7)) / n,
        a = (i % 2 ? 1 : -1) * 0.29,
        b = j % 2 ? 0.28 : -0.23;
      box(metal, x, h - 0.095, z, 0.107, 0.055, 0.052);
      at(
        x,
        h - 0.125,
        z,
        0,
        () => {
          round(metal, 0, -0.093, 0, 0.071, 0.185);
          round(black, 0, -0.187, 0, 0.068, 0.005);
          round(bulb, 0, -0.19, 0, 0.052, 0.002);
        },
        b,
        a,
      );
      const to: [number, number, number] = [Math.sin(a), -Math.cos(a) * Math.cos(b), -Math.cos(a) * Math.sin(b)];
      room.lamps.push({
        kind: 'disc',
        at: [x + to[0] * 0.204, h - 0.125 + to[1] * 0.204, z + to[2] * 0.204],
        to,
        beam: 26,
        r: 0.052,
        lm,
        color: [1, 0.69, 0.4],
      });
    }
  }
  for (let j = 1; j < d; j++) if (!tracks.some((z) => Math.abs(z + j) < 0.07)) box(metal, 0, h - 0.002, -j, w, 0.004, 0.007, 0);
  for (const t of [-1, 1]) {
    const x = t * w * 0.315,
      z = -d * 0.51;
    box(metal, x, h - 0.013, z, 1.03, 0.026, 0.34);
    for (let i = -6; i <= 6; i++) box(black, x, h - 0.027, z + i * 0.022, 0.98, 0.005, 0.014, 0);
    round(0xd6cdb7, x - t * 0.66, h - 0.019, z, 0.092, 0.038);
    round(metal, x - t * 0.66, h - 0.045, z, 0.07, 0.014);
    round(0xd6cdb7, x - t * 0.66, h - 0.063, z, 0.064, 0.024, 0.073);
  }
}

// Keep repeatable material samples at physical scale even on long runs of joinery.
export function grain(s: Studio, name: string, sample: number) {
  for (const { geometry: g, surface } of s.room.things) {
    if (!surface.map?.endsWith('/' + name + '.png')) continue;
    const { uv, position: p } = g.attributes;
    if (!uv) continue;
    g.computeBoundingBox();
    const { max, min } = g.boundingBox!;
    const x = max.x - min.x,
      y = max.y - min.y,
      z = max.z - min.z;
    for (let j = 0; j < p.count; j++) {
      const n = g.attributes.normal;
      const u = Math.abs(n.getX(j)) > 0.7 ? z : x,
        v = Math.abs(n.getY(j)) > 0.7 ? z : y;
      uv.setXY(j, uv.getX(j) * Math.max(1, u / sample), uv.getY(j) * Math.max(1, v / sample));
    }
  }
}
