import type { CityData, Pt2 } from '../../types';
import { gardenPoint, isYew, sideAt } from '../elisabethPlan';
import { meshes, Part, type V3 } from '../heroes/iconicKit';
import { creepers, type Vine } from '../landmarks/water/creepers';
import { shrubs, type Shrub } from '../landmarks/water/shrubs';
import { rng } from '../life/kit';
import { groundHeight, levelOf } from '../terrain';
import { ELISABETH, pools } from './pools';

const angle = Math.PI / 6;

/** Photographs in Commons, Kaiserin-Elisabeth-Denkmal (Wien).
 * The front of the arch looks down the axis joining the two bowls. */
function trellis() {
  const p = new Part(), iron = 'metal#abae97';
  p.box('#28381f', -7.8, 7.8, -0.3, 4.36, -0.52, 0, true);
  p.box('#959581', -7.86, 7.86, 4.32, 4.45, -0.55, 0.04, true);
  const spring = 2.81, radius = 2.25;
  for (const r of [radius, radius + 0.125]) p.arc(iron, 0, spring, r, r + 0.047, 0.1, 0.17, 0, Math.PI, 42);
  for (const y of [5.27, 5.43]) p.box(iron, -7.8, 7.8, y, y + 0.042, 0.09, 0.14, true);
  for (let i = -42; i <= 42; i++) {
    const x = i * 0.184, major = i % 7 === 0, r = major ? 0.037 : 0.018;
    const base = Math.max(4.34, spring + Math.sqrt(Math.max(0, radius ** 2 - x * x)));
    const tip = major ? 5.78 : 5.57;
    p.limb(iron, [x, base, 0.135], [x, tip, 0.135], r, r);
    p.limb(iron, [x, tip, 0.135], [x, tip + 0.13, 0.135], r * 1.9, 0.003);
    if (major) p.ball('#bfa574', [x, tip, 0.135], 0.065);
  }
  return p;
}

function lilies(y: number) {
  const p = new Part(), random = rng(1598), centres: V3[] = [];
  for (const side of [-1, 1]) for (const edge of [-1, 1]) {
    for (let i = 0; i < 88; i++) {
      const u = side * (3.35 + 3.52 * random()), v = edge * (1.32 + 1.87 * random());
      const r = 0.076 + 0.129 * random();
      if (centres.some(([x, z, d]) => Math.hypot(x - u, z - v) < (d + r) * 0.9)) continue;
      centres.push([u, v, r]);
      const h = y + 0.009 + random() * 0.008, start = random() * 6.28;
      const colour = ['#778542', '#52682d', '#627d39', '#867f40'][Math.floor(random() * 4)];
      const at = (j: number): V3 => {
        const a = start + j * 0.49;
        return [u + r * Math.sin(a), h + 0.006 * Math.cos(a * 3), v + r * Math.cos(a)];
      };
      for (let j = 0; j < 12; j++) p.tri(colour, [u, h - 0.005, v], at(j), at(j + 1), 0.91 + random() * 0.14);
      if (random() > 0.073) continue;
      for (let j = 0; j < 16; j++) {
        const a = j * 2.4, d = 0.074 - j * 0.0027, s = Math.sin(a), c = Math.cos(a);
        const tip: V3 = [u + s * d, h + 0.034 + 0.002 * j, v + c * d];
        const foot: V3 = [u, h, v];
        for (const sign of [-1, 1]) {
          const mid: V3 = [u + s * d * 0.6 + sign * c * 0.018, h + 0.014, v + c * d * 0.6 - sign * s * 0.018];
          p.tri(j < 7 ? '#dfb5bc' : '#fff1dd', foot, sign < 0 ? mid : tip, sign < 0 ? tip : mid);
        }
      }
      p.ball('#e3ac49', [u, h + 0.038, v], 0.017);
    }
  }
  return p;
}

export function elisabethGarden(data: CityData) {
  const pool = pools.find((p) => p.id === ELISABETH)!;
  const base = levelOf(pool.ring);
  const stone = new Part(), vines: Vine[] = [], plants: Shrub[] = [];
  const random = rng(1907);
  const y = (u: number, v: number) => groundHeight(...gardenPoint(u, v));
  const put = (p: Part, u: number, v: number, a = 0) => {
    const [x, z] = gardenPoint(u, v);
    stone.add(p, x, y(u, v), z, angle + a);
    p.free();
  };
  const bush = (u: number, v: number, r: number, h: number, foot = 0.31, bloom = false) => {
    const [x, z] = gardenPoint(u, v);
    plants.push({ x, z, r, h, bloom, y: y(u, v) + foot });
  };
  const box = (u: number, v: number, r: number, foot: number) => {
    const [x, z] = gardenPoint(u, v);
    plants.push({ x, z, r, h: 2 * r, y: y(u, v) + foot, clipped: true });
  };
  const ivy = (u: number, v: number, a: number, length: number, top: number) => {
    const at = (d: number): V3 => {
      const [x, z] = gardenPoint(u + Math.cos(a) * d, v - Math.sin(a) * d);
      return [x, y(u, v) + top, z];
    };
    vines.push({ a: at(-length / 2), b: at(length / 2), drop: top - 0.26, out: [Math.sin(a + angle), Math.cos(a + angle)], top: true });
  };
  // The lower coping stands just clear of the path. Two shallow courses
  // and a darker wet band descend towards the water inside it.
  const section: Pt2[] = [[0.91, 0], [0.91, 0.281], [0.899, 0.294], [0.48, 0.294], [0.48, 0.365],
    [0.461, 0.38], [0.036, 0.38], [0.01, 0.355], [0.01, 0.23], [-0.008, 0.216], [-0.008, 0.02]];
  stone.run(pool.ring, section.map(([d, h]) => [d, h + base]), ['#a59d89', '#e4dac4', '#c7bda9', '#aca18c',
    '#e2d7c5', '#dbd0bb', '#ede1c8', '#b7aa91', '#95896d', '#68684a'], true);
  for (const side of [-1, 1]) {
    // The sculptures start at the street datum, four centimetres
    // above the water. Continue their square feet down to the pool bed.
    const foot = new Part();
    foot.box('#857f6c', -0.47, 0.47, 0.028, 0.202, -0.47, 0.47, true);
    put(foot, side * 4.55, 0);
    const a = -side * Math.PI / 2;
    put(trellis(), side * 14.53, 0, a);
    ivy(side * 14.53, 0, a, 15.6, 4.43);
    for (const edge of [-1, 1]) {
      const soil = new Part();
      soil.box('#513e2b', -0.45, 0.45, 0.15, 0.35, -2.68, 2.68, true);
      put(soil, side * 13.98, edge * 5.03);
      const tub = new Part();
      tub.lathe('#c8c2a7', [[0.43, 0.26], [0.47, 0.35], [0.42, 0.4], [0.52, 0.92], [0.56, 0.97], [0.56, 1.04], [0.48, 1.06], [0.46, 0.94], [0, 0.94]], 0, 0, 20);
      put(tub, side * 12.36, edge * 5.42);
      box(side * 12.36, edge * 5.42, 0.4, 0.93);
    }
    // Continue the flower plinths through the change of level at the lawn.
    for (const v of [11.6, 13, 14.4]) {
      const step = new Part();
      step.box('#bcb5a3', -.389, .389, -.14, .418, -.389, .389, true);
      put(step, side * 4.9, v);
    }
    for (let i = 0; i <= 7; i++) {
      const v = 16.13 + 3.5 * i;
      box(sideAt(side, v) - side * 0.37, v, 0.298 + random() * 0.014, 0.334);
    }
    for (let i = 0; i < 44; i++) bush(side * 9.1 + 1.45 + 0.011 * i, 15.85 + i * 0.69, 0.53, 0.95 + random() * 0.1);
  }
  for (const { x, z } of data.trees.filter(isYew)) {
    const h = 5.3 + random() * 0.68;
    for (let j = 0; j < 3; j++) plants.push({ x, z, y: groundHeight(x, z) + 0.23 + j * h * 0.28, h: h * 0.45, r: 0.88 - j * 0.08 });
  }
  // Planted screen behind the existing marble exedra.
  for (let i = -12; i <= 12; i++) {
    const a = i * 0.115, u = 7.38 * Math.sin(a), v = -9.65 - 7.38 * Math.cos(a);
    const h = 6.18 + random() * 0.38;
    for (let j = 0; j < 3; j++) bush(u, v, 0.95, h * 0.44, 0.23 + j * h * 0.28);
    ivy(u, v, -a, 0.89, 5.84);
  }
  const pads = new Part();
  pads.add(lilies(pool.y), -597.1, base, -355.71, angle);
  const lift = (x: number, _y: number, z: number) => groundHeight(x, z);
  const ivySeason = { setAutumn: (_autumn: boolean) => {} };
  const fixed = [...meshes(stone, data), ...shrubs(plants, lift), ...creepers(vines, lift, ivySeason)];
  return { fixed, pads: meshes(pads, data), setAutumn: ivySeason.setAutumn };
}
