import * as THREE from 'three';

/** Each parcel is a flat group in scene order. The two levels of detail
 * change visibility independently, but the distances are the same for
 * both. Include both levels here and read visible only at draw selection. */
type Entry = { m: THREE.Mesh; cx: number; cz: number; y: number; r: number; d: number };
type View = { x: number; z: number; near: Entry[]; far: Entry[] };
type Tile = { root: THREE.Object3D; count: number; instances: THREE.InstancedMesh[]; here?: View; next?: View };
const ball = new THREE.Sphere();

export class StreetTiles {
  private readonly tiles = new Map<THREE.Object3D, Tile>();
  private readonly pending: Tile[] = [];
  private x = NaN;
  private z = NaN;
  private lastX = NaN;
  private lastZ = NaN;

  constructor(private readonly near: number) {}

  add(root: THREE.Object3D): void {
    // Nested groups and objects that move have their own traversal.
    if (root.children.some(o => !(o as THREE.Mesh).isMesh || o.children.length || o.matrixAutoUpdate)) return;
    this.tiles.set(root, { root, count: -1, instances: [] });
  }

  changed(root: THREE.Object3D | null): void {
    const tile = root && this.tiles.get(root);
    if (tile) {
      tile.here = tile.next = undefined;
      tile.count = -1;
    }
  }

  private measure(tile: Tile, x: number, z: number): View {
    const view: View = { x, z, near: [], far: [] };
    const refresh = tile.count !== tile.root.children.length;
    if (refresh) {
      tile.here = tile.next = undefined;
      tile.instances = [];
      tile.count = tile.root.children.length;
    }
    for (const o of tile.root.children) {
      const m = o as THREE.Mesh;
      if ((m as THREE.InstancedMesh).isInstancedMesh) {
        if (refresh) tile.instances.push(m as THREE.InstancedMesh);
        continue;
      }
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      ball.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld);
      const { x: cx, y, z: cz } = ball.center, r = ball.radius, d = Math.hypot(cx - x, cz - z);
      if (!(d - r < 14 || d - r < 40 + 105 * r)) continue;
      if (d - r < this.near + 6) view.near.push({ m, cx, cz, y, r, d });
      if (d - r < 480 || y + r > 95) view.far.push({ m, cx, cz, y, r, d });
    }
    return view;
  }

  at(root: THREE.Object3D, x: number, z: number): Tile & { here: View } | undefined {
    const tile = this.tiles.get(root);
    if (!tile) return;
    if (tile.count !== root.children.length) this.changed(root);
    if (tile.here?.x !== x || tile.here.z !== z) {
      const ready = tile.next;
      tile.next = tile.here;
      tile.here = ready?.x === x && ready.z === z ? ready : this.measure(tile, x, z);
    }
    return tile as Tile & { here: View };
  }

  /** Measure the next square a few parcels at a time. A turn or a jump
   * can make the prediction wrong. at() always uses the actual square. */
  ahead(x: number, z: number, step: number): void {
    const dx = x - this.lastX, dz = z - this.lastZ;
    this.lastX = x;
    this.lastZ = z;
    const distance = Math.max(Math.abs(dx), Math.abs(dz));
    if (!(distance > 0)) return;
    const scale = step / (2 * distance);
    const nx = Math.round((x + dx * scale) / step) * step, nz = Math.round((z + dz * scale) / step) * step;
    if (nx !== this.x || nz !== this.z) {
      this.x = nx;
      this.z = nz;
      this.pending.length = 0;
      for (const tile of this.tiles.values()) this.pending.push(tile);
    }
    const end = performance.now() + 1.5;
    while (this.pending.length) {
      const t = this.pending.pop()!;
      if ((t.here?.x === nx && t.here.z === nz) || (t.next?.x === nx && t.next.z === nz)) continue;
      t.next = this.measure(t, nx, nz);
      if (performance.now() >= end) break;
    }
  }

  drop(): void {
    this.pending.length = 0;
    this.x = this.lastX = NaN;
    for (const t of this.tiles.values()) t.here = t.next = undefined;
  }
}
