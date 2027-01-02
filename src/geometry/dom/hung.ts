import * as THREE from 'three';
import type { Leaves } from '../../render/indoors';
import { InKit } from './insideKit';

/** A door of two leaves for the map and for who stands outside, lit like the city; the hall behind it draws its own. */
export interface Hanging {
  /** from its axes, x across and z outward, to those of the hall */
  at: THREE.Matrix4;
  /** half the width of the opening; how far the leaves turn */
  half: number;
  open: number;
  /** one leaf, hinged at the origin, reaching along x to -s * width */
  leaf(k: InKit, s: number): void;
  /** what of it never moves */
  fixed?(k: InKit): void;
  /** At a permanently open entrance only the interior behind it streams in. */
  heldOpen?: boolean;
  /** what is stone about it: width, height, depth, and its middle's height and place along z */
  lintel?: [number, number, number, number, number];
  /** width and height of what hides that nothing is behind it, and its place */
  dark: [number, number, number];
}

export class Hung implements Leaves {
  readonly group = new THREE.Group();
  private readonly wings: THREE.Object3D[] = [];
  private readonly shut: THREE.Mesh;
  private readonly stone = new THREE.MeshStandardMaterial({ color: '#6d655b', roughness: 0.95, emissive: '#a08a68', emissiveIntensity: 0 });
  private readonly mats: THREE.MeshStandardMaterial[];

  constructor(place: THREE.Matrix4, private readonly is: Hanging) {
    this.group.applyMatrix4(place);
    const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
    const [wood, metal, glass] = (this.mats = [mat({ roughness: 0.62 }), mat({ roughness: 0.4, metalness: 0.7 }), mat({ roughness: 0.12, transparent: true, opacity: 0.35 })]);
    const front = new THREE.Group();
    front.applyMatrix4(is.at);
    this.group.add(front);
    const fill = (to: THREE.Object3D, k: InKit) => {
      for (const { level, parts } of k.layers()) if (level === 'all' || level === 'near') for (const p of parts) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3));
        g.setAttribute('color', new THREE.BufferAttribute(p.col, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(p.nor, 3));
        const m = new THREE.Mesh(g, p.finish === 'glass' ? glass : p.finish === 'wood' ? wood : metal);
        m.receiveShadow = true;
        to.add(m);
      }
    };
    for (const s of [-1, 1]) {
      const k = new InKit(), wing = new THREE.Group();
      is.leaf(k, s);
      wing.position.x = s * is.half;
      fill(wing, k);
      this.wings.push(wing);
      front.add(wing);
    }
    if (is.fixed) { const k = new InKit(); is.fixed(k); fill(front, k); }
    if (is.lintel) {
      const [w, h, d, y, z] = is.lintel, wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.stone);
      wall.position.set(0, y, z);
      front.add(wall);
    }
    const [w, h, z] = is.dark;
    this.shut = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: is.heldOpen ? '#342e27' : '#0b0907' }));
    this.shut.position.set(0, h / 2, z);
    front.add(this.shut);
    this.group.traverse((o) => (o.userData.moves = 0));
  }
  get heldOpen() { return this.is.heldOpen; }
  /** 0 shut .. 1 open */
  set(open: number): void {
    const e = this.is.heldOpen ? 1 : open * open * (3 - 2 * open);
    this.wings.forEach((w, i) => (w.rotation.y = (i ? -1 : 1) * this.is.open * e));
    this.shut.visible = open === 0;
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
