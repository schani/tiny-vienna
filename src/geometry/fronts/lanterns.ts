import type { Part } from '../heroes/iconicKit';
import type { GridLamp } from '../../render/lightGrid';

/** A glowing body on a front; `y` above the foot of the house. */
export interface Lantern { x: number; y: number; z: number; hue: string; size: number }

/** metres between the triangles of one body at most */
const GAP = 0.12;

/**
 * The lanterns on a front, as sources for the light grid. Letters and light boxes glow as well, but light up little of the street:
 * a lantern is about as deep as it is wide, and no larger than what one could carry.
 */
export function lanterns(part: Part): Lantern[] {
  const { pos } = part;
  interface Body { hue: string; box: number[]; at: number[] }
  const bodies: Body[] = [];
  part.tint.forEach((m, i) => {
    if (!m.startsWith('glow#')) return;
    const at = Array.from(pos.subarray(i * 9, i * 9 + 9));
    const own = [0, 1, 2].flatMap((a) => [Math.min(at[a], at[a + 3], at[a + 6]), Math.max(at[a], at[a + 3], at[a + 6])]);
    const near = (b: Body) => [0, 2, 4].every((a) => own[a] - GAP < b.box[a + 1] && own[a + 1] + GAP > b.box[a]);
    // triangles of a body come one after the other, bodies of a row do so as well
    const body = bodies.slice(-3).reverse().find((b) => b.hue === m && near(b));
    if (!body) return void bodies.push({ hue: m, box: own, at });
    body.at.push(...at);
    for (const a of [0, 2, 4]) [body.box[a], body.box[a + 1]] = [Math.min(own[a], body.box[a]), Math.max(own[a + 1], body.box[a + 1])];
  });
  const found: Lantern[] = [];
  for (const { hue, box, at } of bodies) {
    const high = box[3] - box[2];
    if (high < 0.12 || high > 1.4 || box[2] > 9) continue;
    const n = at.length / 3, x = (box[0] + box[1]) / 2, z = (box[4] + box[5]) / 2;
    let xx = 0, zz = 0, xz = 0;
    for (let k = 0; k < at.length; k += 3) {
      const [dx, dz] = [at[k] - x, at[k + 2] - z];
      xx += dx * dx / n;
      zz += dz * dz / n;
      xz += dx * dz / n;
    }
    // how far it spreads across its narrowest and widest side
    const mid = (xx + zz) / 2, off = Math.hypot((xx - zz) / 2, xz), thin = Math.sqrt(Math.max(0, mid - off)), wide = Math.sqrt(mid + off);
    if (thin < 0.04 || wide > 0.36 || thin < wide * 0.45) continue;
    // several globes on one arm shine as one
    const beside = found.find((l) => Math.hypot(l.x - x, l.z - z) < 0.8 && Math.abs(l.y - (box[2] + box[3]) / 2) < 0.8);
    if (!beside) found.push({ x, y: (box[2] + box[3]) / 2, z, hue: hue.slice(4), size: wide });
  }
  return found;
}

const WARM = '#ffc27c';
/** What comes through coloured glass; clear glass is drawn pale, and the bulb behind it gives the warm light. */
function light(hue: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hue.slice(i, i + 2), 16)), most = Math.max(r, g, b);
  if (r === most && b < g && g > 0.6 * r) return WARM;
  if (most - Math.min(r, g, b) < 0.25 * most) return WARM;
  return `#${[r, g, b].map((v) => Math.round((255 * v) / most).toString(16).padStart(2, '0')).join('')}`;
}

/** `foot`: how high the house stands */
export function lanternLight({ x, y, z, hue, size }: Lantern, foot: number): GridLamp {
  const color = light(hue), large = Math.min(1, size / 0.25);
  // not as bright as those of the city, and coloured glass keeps half of it
  return { x, y: y + foot - 0.2, z, color, power: (2 + 2.5 * large) * (color === WARM ? 1 : 0.5), reach: 11 + 4 * large };
}
