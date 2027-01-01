import { rock } from '../../wallStone';
import * as THREE from 'three';
import { blank, churchFinishes, outline, type Tint, type V2, type V3 } from '../../heroes/churchKit';
import { DARK, DEEP, DomKit, type Glazed, GLOOM, TRIM, WALL } from '../../heroes/domKit';
import { type Bar, type Head, lightFoot, Tracery, windowTracery } from '../../heroes/domTracery';

/** The cathedral's Gothic members for smaller churches: one version of everything, with the churches' own surfaces. */

let shared: ReturnType<typeof churchFinishes> | undefined;
/** surfaces of the small churches, one set for all of them; pictures named `kit-` are kept once on the page */
export function surfaces(): ReturnType<typeof churchFinishes> {
  if (shared) return shared;
  shared = churchFinishes();
  // CREAM below uses sandstone ashlar. The plain render keeps its finish.
  shared.block.defines = { ...shared.block.defines, G_MINERAL: rock.sandstone };
  for (const [name, m] of Object.entries(shared)) if (m.map) m.map.name = `kit-small-church-${name}`;
  return shared;
}

export const PANE: Tint = 'glass:#4a525a';

type Tail = Parameters<DomKit['tri']> extends [Tint, V3, V3, V3, ...infer R] ? R : never;
/** what the cathedral's greys become: [wall, dressed stone, shade, dark, leaves, great leaves] */
export type Stone = [Tint, Tint, Tint, Tint, Tint, Tint];
/** clean cream sandstone, "Wien - Kirche Maria am Gestade" on Commons, 2012 */
export const CREAM: Stone = ['block:#e8dcc3', '#e2d7c0', '#b9ad94', '#857b67', '#b7aa90', '#cdc1a9'];

export class StoneKit extends DomKit {
  private readonly slight = blank();
  private readonly tones: Map<Tint, Tint>;
  constructor(stone: Stone = CREAM) {
    super();
    this.tones = new Map([WALL, TRIM, DEEP, DARK, '#877d6f', '#827d75'].map((t, i) => [t, stone[i]]));
    // everything is drawn once, in its full form
    this.level = 'near';
  }
  private shift?: (y: number) => number;
  /** what `draw` puts at height y is moved up by `by(y)` */
  moved(by: (y: number) => number, draw: () => void) {
    this.shift = by;
    draw();
    this.shift = undefined;
  }
  tri(t: Tint, a: V3, b: V3, c: V3, ...rest: Tail) {
    const by = this.shift;
    if (by) {
      const e = this.frame();
      [a, b, c] = [a, b, c].map(([x, y, z]): V3 => [x, y + by(y * e[5] + e[13]) / e[5], z]);
    }
    super.tri(this.tones.get(t) ?? t, a, b, c, ...rest);
  }
  /** frame along a front from a to b (plan x, z), left to right seen from outside, x from 0, +z out */
  front(a: V2, b: V2, draw: (len: number) => void) {
    this.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => draw(Math.hypot(b[0] - a[0], b[1] - a[1])));
  }
  /** round rod standing half out of the wall */
  rod(x: number, y0: number, y1: number, z: number, r = 0.06, t: Tint = TRIM) {
    this.lathe(t, [[r, y0], [r, y1]], x, z, 7);
  }
  /** upright panels side by side: rods at xs, cusped heads between them, their tops at y1 */
  panels(xs: number[], y0: number, y1: number, z: number, r = 0.055, t: Tint = TRIM) {
    for (const x of xs) this.rod(x, y0, y1, z, r, t);
    for (let i = 0; i + 1 < xs.length; i++) {
      const hw = (xs[i + 1] - xs[i]) / 2;
      this.bars(t, new Tracery(Math.min(0.1, r * 1.7)).light(0, hw, y1 - hw * 1.75, 0.9).bars, (xs[i] + xs[i + 1]) / 2, 0, z);
    }
  }
  /** pointed arch with a crocketed ogee over it that ends in a finial; y: spring, hw: half width */
  ogee(x: number, y: number, z: number, hw: number, rise: number, flower: number, t: Tint = TRIM, w = 0.09) {
    this.bars(t, new Tracery(w).light(0, hw, 0, 1).bars, x, y, z);
    const p: V2[] = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; p.push([hw * 1.08 * (1 - u) ** 1.15 * (1 + 0.55 * Math.sin(u * Math.PI) * (1 - u)), rise * (0.62 * Math.sin((u * Math.PI) / 2) + 0.38 * u ** 3)]); }
    for (const s of [-1, 1]) this.bars(t, [{ p: p.map(([a, b]): V2 => [s * a, b]), w: w * 1.1, d: w * 1.2 }], x, y, z);
    for (const s of [-1, 1]) for (const i of [3, 5, 7]) this.at(x + s * (p[i][0] + w * 0.5), y + p[i][1], z + w * 0.6, (s * Math.PI) / 2, () => this.bud(t, 0, 0, 0, hw * 0.34));
    this.finial(t, x, y + rise - 0.03, z + w * 0.6, flower);
  }
  /** water spout: a beast stretching out along +z, l long */
  gargoyle(x: number, y: number, z: number, ry: number, l = 0.9, t: Tint = TRIM) {
    this.at(x, y, z, ry, () => {
      this.limb(t, [0, -0.04, -0.1], [0, 0.03, l * 0.3], l * 0.2, l * 0.19, 8);
      this.limb(t, [0, 0.03, l * 0.3], [0, l * 0.14, l * 0.66], l * 0.19, l * 0.13, 8);
      this.ball(t, [0, l * 0.2, l * 0.74], [l * 0.14, l * 0.14, l * 0.17], 8);
      this.limb(t, [0, l * 0.17, l * 0.82], [0, l * 0.13, l], l * 0.095, l * 0.06, 6);
      this.fine(() => this.both(() => {
        this.limb(t, [l * 0.07, l * 0.29, l * 0.68], [l * 0.13, l * 0.4, l * 0.62], l * 0.045, l * 0.01, 5);
        this.limb(t, [l * 0.14, 0, l * 0.24], [l * 0.17, -l * 0.17, l * 0.4], l * 0.07, l * 0.045, 5);
      }));
    });
  }
  either(near: () => void) {
    near();
  }
  /** small things that go once they are thinner than a pixel */
  fine(draw: () => void) {
    const whole = this.buf;
    this.buf = this.slight;
    draw();
    this.buf = whole;
  }
  sunk(draw: () => void) {
    draw();
  }
  bud(t: Tint, x: number, y: number, z: number, s: number) {
    this.fine(() => super.bud(t, x, y, z, s));
  }
  meshes(mats: Parameters<DomKit['meshes']>[0]): THREE.Mesh[] {
    const list = super.meshes(mats);
    const whole = this.buf;
    this.buf = this.slight;
    for (const m of super.meshes(mats)) {
      m.userData.fine = 0.17;
      list.push(m);
    }
    this.buf = whole;
    return list;
  }
  /** leaded glass, tracery and the iron bars that carry the glass */
  pane(whole: Glazed, z: number) {
    const { apron = 0 } = whole;
    const o = { ...whole, y: whole.y + apron, h: whole.h - apron };
    if (apron) {
      this.blind(o.x - o.w / 2, o.x + o.w / 2, whole.y, o.y - 0.1, z + 0.12, o.lights);
      this.box(o.jamb ?? TRIM, o.x - o.w / 2, o.x + o.w / 2, o.y - 0.12, o.y, z, z + 0.3);
    }
    this.sheet(o.tint ?? PANE, outline(o), [], z);
    if (o.top !== 'gothic') return;
    const n = o.lights ?? 2;
    const head: Head = o.head ?? 'four';
    this.bars(o.jamb ?? TRIM, windowTracery(o.w, o.h, n, head), o.x, o.y + o.h - (o.w / 2) * Math.sqrt(3), z);
    const top = o.h - (o.w / 2) * (Math.sqrt(3) - lightFoot(head, n));
    this.fine(() => { if (o.w > 1) for (let y = 0.95; y < top; y += 0.95) this.box('#2c2c2e', o.x - o.w / 2, o.x + o.w / 2, o.y + y - 0.015, o.y + y + 0.015, z, z + 0.03); });
  }
  /** a line of stone with a round section, through points in space */
  rib(t: Tint, p: V3[], r: number, seg = 5) {
    for (let i = 0; i + 1 < p.length; i++) this.limb(t, p[i], p[i + 1], r, r, seg);
  }
}
export { DARK, DEEP, GLOOM, TRIM, WALL };
export type { Bar, Glazed, Tint, V2, V3 };
