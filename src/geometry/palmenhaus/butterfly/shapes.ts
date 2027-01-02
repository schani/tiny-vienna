import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type V = [number, number, number];
export class Shapes {
  private seed = 78103;
  random = () => (this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0) / 4294967296;
  private batches = new Map<string, { geo: THREE.BufferGeometry; transforms: THREE.Matrix4[]; colours: THREE.Color[] }>();
  private m = new THREE.Object3D();
  constructor(readonly root: THREE.Group) {}
  private add(key: string, create: () => THREE.BufferGeometry, colour: number, light: number) {
    let batch = this.batches.get(key);
    if (!batch) this.batches.set(key, (batch = { geo: create(), transforms: [], colours: [] }));
    this.m.updateMatrix();
    batch.transforms.push(this.m.matrix.clone());
    batch.colours.push(new THREE.Color(colour).multiplyScalar(light));
  }
  box(pos: V, size: V, colour: number, yaw = 0, light = 1) {
    this.m.position.set(...pos);
    this.m.rotation.set(0, yaw, 0);
    this.m.scale.set(...size);
    this.add('edge', () => new RoundedBoxGeometry(1, 1, 1, 1, 0.026), colour, light);
  }
  log(a: V, b: V, r: number, colour: number, light = 1) {
    const axis = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    this.m.position.set(...a).addScaledVector(axis, 0.5);
    this.m.scale.set(r, axis.length(), r);
    this.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    this.add('wood', () => new THREE.CylinderGeometry(0.94, 1, 1, 9), colour, light);
  }
  boulder(pos: V, r: V, colour: number, light = 1) {
    const rand = this.random;
    this.m.position.set(...pos);
    this.m.scale.set(...r);
    this.m.rotation.set((rand() - 0.5) * 0.36, (rand() - 0.5) * 0.42, (rand() - 0.5) * 0.27);
    this.add(
      'stone' + Math.floor(rand() * 7),
      () => {
        const geo = new THREE.IcosahedronGeometry(1, 2),
          p = geo.attributes.position;
        const f = 3 + rand() * 3;
        for (let j = 0; j < p.count; j++) {
          const x = p.getX(j),
            y = p.getY(j),
            z = p.getZ(j);
          const q =
            (1 + 0.12 * Math.sin(x * f + y * 7) * Math.cos(y * 3 + z * f) + 0.06 * Math.sin(13 * z - 5 * x)) /
            (x ** 4 + y ** 4 + z ** 4) ** 0.25;
          p.setXYZ(j, q * x, q * y, q * z);
        }
        geo.computeVertexNormals();
        return geo;
      },
      colour,
      light,
    );
  }
  async finish(checkpoint: () => Promise<void>) {
    const material = new THREE.MeshStandardMaterial({ roughness: 0.86 });
    for (const [key, b] of this.batches) {
      const mesh = new THREE.InstancedMesh(b.geo, material, b.colours.length);
      mesh.name = 'Schmetterlinghaus ' + key;
      b.transforms.forEach((t, i) => {
        mesh.setMatrixAt(i, t);
        mesh.setColorAt(i, b.colours[i]);
      });
      mesh.castShadow = mesh.receiveShadow = true;
      this.root.add(mesh);
      await checkpoint();
    }
  }
}
