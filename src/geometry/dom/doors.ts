import * as THREE from 'three';
import { AXIS } from '../heroes/domRoof';
import type { Tint, V2 } from '../heroes/churchKit';
import { FLOOR, InKit } from './insideKit';
import type { Leaves } from '../../render/indoors';
import { DOOR_TOP } from './shell';

/** The two leaves of the Riesentor, oak with a glazed upper part. They stay shut until the church behind them can be entered. */

const OAK: Tint = 'wood:#35281f', RAIL: Tint = 'wood:#241a13', IRON: Tint = 'iron:#1f1d1b', BRASS: Tint = 'brass:#a8843c';
/** half the width of the opening, and where the leaves hang along the church */
const HALF = 1.05, AT = -30.42;
export const OPEN = 1.72;

/** one leaf, hinged at the origin, reaching along x to -s * width; +z outside */
function leaf(k: InKit, s: number) {
  const [y0, y1] = [FLOOR + 0.012, DOOR_TOP - 0.02], w = HALF - 0.008;
  const X = (v: number) => -s * v;
  const box = (t: Tint, a: number, b: number, c: number, d: number, z: number) => k.box(t, Math.min(X(a), X(b)), Math.max(X(a), X(b)), c, d, -z, z);
  const [mid, foot, head] = [1.45, 0.3, 0.2];
  box(OAK, 0, 0.13, y0, y1, 0.035);
  box(OAK, w - 0.13, w, y0, y1, 0.035);
  box(OAK, 0.13, w - 0.13, y0, y0 + foot, 0.035);
  box(OAK, 0.13, w - 0.13, mid - 0.12, mid + 0.12, 0.035);
  box(OAK, 0.13, w - 0.13, y1 - head, y1, 0.035);
  box(RAIL, 0.13, w - 0.13, y0 + foot, mid - 0.12, 0.018);
  box('glass:#aab2b0', 0.13, w - 0.13, mid + 0.12, y1 - head, 0.004);
  for (let i = 1; i < 4; i++) box(RAIL, 0.13 + (i * (w - 0.26)) / 4 - 0.013, 0.13 + (i * (w - 0.26)) / 4 + 0.013, mid + 0.12, y1 - head, 0.022);
  for (let i = 1; i < 6; i++) box(RAIL, 0.13, w - 0.13, mid + 0.12 + (i * (y1 - head - mid - 0.12)) / 6 - 0.013, mid + 0.12 + (i * (y1 - head - mid - 0.12)) / 6 + 0.013, 0.022);
  for (const f of [0, Math.PI]) k.at(X(w / 2), 0, 0, f, () => {
    const h = w / 2 - 0.13, p: V2[] = [[-h + 0.07, y0 + foot + 0.07], [h - 0.07, y0 + foot + 0.07], [h - 0.07, mid - 0.19], [-h + 0.07, mid - 0.19], [-h + 0.07, y0 + foot + 0.07]];
    k.bars(OAK, [{ p, w: 0.05, d: 0.02 }], 0, 0, 0.018);
    k.box(BRASS, -w / 2, w / 2, y0, y0 + 0.16, 0.035, 0.038);
  });
  for (const z of [-1, 1]) {
    k.limb(BRASS, [X(w - 0.07), 1.0, z * 0.035], [X(w - 0.07), 1.0, z * 0.1], 0.012, 0.012, 7);
    k.limb(BRASS, [X(w - 0.07), 1.34, z * 0.035], [X(w - 0.07), 1.34, z * 0.1], 0.012, 0.012, 7);
    k.limb(BRASS, [X(w - 0.07), 0.95, z * 0.1], [X(w - 0.07), 1.39, z * 0.1], 0.016, 0.016, 9);
  }
  for (const y of [0.7, 2.4, y1 - 0.5]) k.box(IRON, -0.02, 0.02, y, y + 0.16, -0.05, 0.05);
}
/** both leaves, turned inward by `a` */
export function leaves(k: InKit, a: number): void {
  k.at(AT, 0, AXIS, -Math.PI / 2, () => {
    for (const s of [-1, 1]) k.at(s * HALF, 0, 0, -s * a, () => leaf(k, s));
  });
}

/** The same for the map and for who stands outside, lit like the city. */
export class Doors implements Leaves {
  readonly group = new THREE.Group();
  private readonly wings: THREE.Object3D[] = [];
  private readonly dark: THREE.Mesh;
  private readonly stone = new THREE.MeshStandardMaterial({ color: '#6d655b', roughness: 0.95, emissive: '#a08a68', emissiveIntensity: 0 });
  private readonly mats: THREE.MeshStandardMaterial[];

  constructor(place: THREE.Matrix4) {
    this.group.applyMatrix4(place);
    const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
    const [wood, metal, glass] = (this.mats = [mat({ roughness: 0.62 }), mat({ roughness: 0.4, metalness: 0.7 }), mat({ roughness: 0.12, transparent: true, opacity: 0.35 })]);
    const front = new THREE.Group();
    front.position.set(AT, 0, AXIS);
    front.rotation.y = -Math.PI / 2;
    this.group.add(front);
    for (const s of [-1, 1]) {
      const k = new InKit();
      leaf(k, s);
      const wing = new THREE.Group();
      wing.position.x = s * HALF;
      for (const { level, parts } of k.layers()) if (level === 'all' || level === 'near') for (const p of parts) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3));
        g.setAttribute('color', new THREE.BufferAttribute(p.col, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(p.nor, 3));
        const m = new THREE.Mesh(g, p.finish === 'glass' ? glass : p.finish === 'wood' ? wood : metal);
        m.receiveShadow = true;
        wing.add(m);
      }
      this.wings.push(wing);
      front.add(wing);
    }
    // the wall over them, between the lintel outside and the arch inside
    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.36, 0.9), this.stone);
    wall.position.set(0, DOOR_TOP + 0.16, 0.2);
    front.add(wall);
    // nothing to see behind them while they are shut
    this.dark = new THREE.Mesh(new THREE.PlaneGeometry(2.2, DOOR_TOP), new THREE.MeshBasicMaterial({ color: '#0b0907' }));
    this.dark.position.set(0, DOOR_TOP / 2, -0.12);
    front.add(this.dark);
    this.group.traverse((o) => (o.userData.moves = 0));
  }
  /** 0 shut .. 1 open */
  set(open: number): void {
    const e = open * open * (3 - 2 * open);
    this.wings.forEach((w, i) => (w.rotation.y = (i ? -1 : 1) * OPEN * e));
    this.dark.visible = open === 0;
  }
  /** the floodlights on the front reach the lintel, too: 0 off .. 1 */
  lit(night: number): void {
    this.stone.emissiveIntensity = 0.5 * night;
  }
  dispose(): void {
    this.stone.dispose();
    this.group.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const m of this.mats) m.dispose();
  }
}
