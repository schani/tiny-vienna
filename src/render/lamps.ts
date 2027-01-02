import * as THREE from 'three';
import type { GridLamp } from './lightGrid';

const p = new THREE.Vector3();
const m = new THREE.Matrix4();

/** Every glowing lamp body and every lit shop window as a source for the light grid; call once everything stands in place. */
export function cityLamps(ground: THREE.Object3D, globes: THREE.Material[], shops: THREE.Object3D[], streetAt: (x: number, z: number) => number): GridLamp[] {
  const out: GridLamp[] = [];
  ground.updateMatrixWorld(true);
  ground.traverse((o) => {
    const mesh = o as THREE.InstancedMesh;
    if (!mesh.isInstancedMesh || !globes.some((m) => mesh.material === m)) return;
    mesh.geometry.computeBoundingSphere();
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      // There is one source inside each shade. On double-arm posts the
      // bounding sphere centre lies in the iron mast between the lamps.
      const shades = mesh.userData.shades as [number, number, number][] | undefined;
      if (shades) {
        for (const at of shades) {
          p.fromArray(at).applyMatrix4(m).applyMatrix4(mesh.matrixWorld);
          out.push({ x: p.x, y: p.y, z: p.z, color: '#ffe6c4', power: 9 / shades.length, reach: 25, down: true, shielded: true });
        }
        continue;
      }
      p.copy(mesh.geometry.boundingSphere!.center).applyMatrix4(m).applyMatrix4(mesh.matrixWorld);
      const up = p.y - streetAt(p.x, p.z);
      // tall and hung lamps throw their light down, lanterns all round
      const tall = up > 6.4;
      if (up < 1.2) out.push({ x: p.x, y: p.y, z: p.z, color: '#ffd9a0', power: 0.25, reach: 5 });
      else out.push({ x: p.x, y: p.y - 0.3, z: p.z, color: tall ? '#ffe6c4' : '#ffc27c', power: tall ? 9 : 5.5, reach: tall ? 25 : 18, down: tall });
    }
  });
  // The four marker corners describe the opening and its outward offset.
  for (const s of shops) {
    s.updateMatrixWorld(true);
    const markers: THREE.Object3D[] = [];
    s.traverse((o) => {
      if (o.name !== 'shop-glow') return;
      markers.push(o);
      const mesh = o as THREE.Mesh;
      const pos = mesh.geometry.getAttribute('position');
      const per = mesh.geometry.index ? 4 : 6;
      const box = new THREE.Box3();
      for (let i = 0; i + per <= pos.count; i += per) {
        box.makeEmpty();
        for (let k = 0; k < per; k++) box.expandByPoint(p.fromBufferAttribute(pos, i + k).applyMatrix4(mesh.matrixWorld));
        box.getCenter(p);
        out.push({ x: p.x, y: p.y + 1.7, z: p.z, color: '#ffe2b4', power: 1.5, reach: 7 });
      }
    });
    for (const marker of markers) marker.removeFromParent();
  }
  return out;
}

// Read the original panes before terrain strips aFoot and the shape
// builder transfers its position buffers. A building tag stores index + 1.
export function displayLights(root: THREE.Object3D, base: (i: number) => number, street: (x: number, z: number) => number): GridLamp[] {
  const out: GridLamp[] = [];
  root.updateMatrixWorld(true);
  root.traverse(o => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry.hasAttribute('aRoom')) paneLights(mesh, out, base, street);
  });
  return out;
}

// Hand-built fronts have real display panes but no shopfront generator
// markers. The generated panes carry aFoot and already have a source.
// As in rememberPanes, recover the centre from the first triangle's UV,
// including split and arched displays. A pane may span many triangles.
function paneLights(mesh: THREE.Mesh, out: GridLamp[], base: (i: number) => number, street: (x: number, z: number) => number): void {
  const g = mesh.geometry;
  const { aRoom: room, aShop: shop, aFoot, aBld, position, normal, uv } = g.attributes;
  if (!room || !shop || aFoot || !uv || !normal) return;
  const outward = new THREE.Vector3();
  const end = Math.min(g.drawRange.start + g.drawRange.count, g.index?.count ?? position.count);
  const previous = new THREE.Vector3(Infinity, Infinity, Infinity);
  for (let k = g.drawRange.start; k < end; k += 3) {
    const i = g.index ? g.index.getX(k) : k;
    const r = room.count === 1 ? 0 : i;
    const w = room.getX(r), h = room.getY(r);
    if (w <= 0 || h <= 0 || room.getZ(r) >= 8388608) continue; // empty glazing
    outward.fromBufferAttribute(normal, normal.count === 1 ? 0 : i).normalize();
    p.fromBufferAttribute(position, i);
    const along = (0.5 - uv.getX(i)) * w;
    p.x += along * outward.z;
    p.z -= along * outward.x;
    p.y += (0.5 - uv.getY(i)) * h;
    // The two-metre grid can still put a source one metre out inside
    // the wall. At Heiner an extra 65 cm cleared the wall and raised
    // pavement Y from .0021 to .0214 with all street lamps switched off.
    p.applyMatrix4(mesh.matrixWorld);
    outward.transformDirection(mesh.matrixWorld);
    p.addScaledVector(outward, 1.65);
    const b = aBld ? aBld.getX(aBld.count === 1 ? 0 : i) - 1 : -1;
    // The downlights are above the centre of the display. Divide the
    // flux across adjoining panes by area, capped for very large windows.
    p.y += 0.42 + (b >= 0 || mesh.userData.rigid ? base(b) : street(p.x, p.z));
    if (p.distanceToSquared(previous) < 0.0001) continue;
    previous.copy(p);
    out.push({ x: p.x, y: p.y, z: p.z, color: '#ffe2b4', power: Math.min(3, w * h * 0.9), reach: 7, down: true });
  }
}
