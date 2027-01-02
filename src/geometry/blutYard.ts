import type { Block } from './landmarks/schottentor/faces';
import type { Pt2 } from '../types';
import type { Part } from './heroes/iconicKit';

// Blutgasse 3. OSM 345867064 turns onto 345867052, a narrowing
// between two arms of the same courtyard. The return wall is only
// 0.52 m from the turn, inside the margin of a 50 cm walking cell.
export const BLUT_HOUSE = 'r2253272';
const corner: Pt2 = [350.06, -168.75],
  end: Pt2 = [342.7, -174.18];
const length = Math.hypot(end[0] - corner[0], end[1] - corner[1]);
const c = (end[0] - corner[0]) / length,
  s = (end[1] - corner[1]) / length;
// Heights in the rigid house frame. The terrain and paving at the
// bottom and the far end are at -1.45 and -0.34 respectively.
const top = -0.29,
  rise = 0.128,
  count = 9;
const foot = -5.1,
  turn = -0.67,
  run = (turn - foot) / count;
const left = -0.5,
  right = 0.48;
const height = (i: number) => top - (count - i - 1) * rise;
const back = (x: number) => 0.75 + 0.057 * x;
const front = (x: number) => turn - 0.064 * Math.max(0, x - right);

const rail = left + 0.035;
export const blutPoint = (u: number, v: number): Pt2 => [corner[0] + c * u - s * v, corner[1] + s * u + c * v];
export const blutRail: Block = [...blutPoint(rail, foot + 0.5 * run), ...blutPoint(rail, turn - 0.5 * run), height(0), top + 0.94];

export function blutFloor(x: number, z: number) {
  const dx = x - corner[0],
    dz = z - corner[1];
  const u = dx * c + dz * s,
    v = dz * c - dx * s;
  if (u < left || u > 9.04 || v > back(u)) return;
  if (v >= front(u)) return top;
  if (u <= right && v >= foot) return height(Math.floor((v - foot) / run));
}

export function drawBlutYard(p: Part) {
  p.on(corner, end, (q) => {
    const stone = 'slab#99948c';
    q.volume(
      [
        [left, turn],
        [right, turn],
        [9.04, front(9.04)],
        [9.04, back(9.04)],
        [left, back(left)],
      ],
      -1.47,
      top,
      stone,
      '#827c72',
    );
    for (let i = 0; i < count; i++) {
      const z = foot + i * run,
        y = height(i);
      q.box(i % 3 ? '#ada79d' : '#a7a198', left, right, -1.52, y, z, z + run, true);
    }
    // The free edge overlooks the yard. Leave the turning space clear.
    const iron = 'metal#423f3b',
      x = rail;
    for (let i = 0; i < count; i += 2)
      q.limb(iron, [x, height(i), foot + (i + 0.5) * run], [x, height(i) + 0.94, foot + (i + 0.5) * run], 0.018, 0.018, 6);
    for (const h of [0.48, 0.94]) q.limb(iron, [x, height(0) + h, foot + 0.5 * run], [x, top + h, turn - 0.5 * run], 0.024, 0.024, 7);
  });
}
