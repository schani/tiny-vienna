import * as THREE from 'three';
import { setShapes } from '../../../render/detail';
import { CLOSE } from '../../kit';
import { buildingBase, groundHeight } from '../../terrain';
import { bush, curtain, plantMat } from '../../trees';

type Kind = 'wall' | 'bush';
const UP = new THREE.Vector3(0, 1, 0), ACROSS = new THREE.Vector3(1, 0, 0), OUT = new THREE.Vector3(0, 0, 1);

/** Leaves of photographs in pieces of half a metre, on the walls and in the beds round the church; a draw for each kind. */
export class Ivy {
  private readonly spots: Record<Kind, Array<{ m: THREE.Matrix4; tone: THREE.Color }>> = { wall: [], bush: [] };

  private put(kind: Kind, m: THREE.Matrix4, k: number, dark = false): void {
    // young leaves are lighter and yellower; a few beds have a shrub with purple ones
    const l = 0.72 + 0.4 * k, tone = dark ? new THREE.Color(1.05 * l, 0.5 * l, 0.72 * l) : new THREE.Color(l * (0.86 + 0.26 * k), l, l * 0.86);
    this.spots[kind].push({ m, tone });
  }
  /** On a wall whose frame is `frame`, x along it and z out of it; `k` 0..1 is chance. */
  wall(frame: THREE.Matrix4, x: number, y: number, z: number, size: number, k: number): void {
    const q = new THREE.Quaternion().setFromAxisAngle(OUT, (k - 0.5) * 0.9), s = size * (k > 0.5 ? 1 : -1);
    this.put('wall', new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, size, size * 0.8)).premultiply(frame), (k * 7.3) % 1);
  }
  /** Ground cover: the same laid down. */
  ground(x: number, y: number, z: number, size: number, k: number): void {
    const q = new THREE.Quaternion().setFromAxisAngle(UP, k * 6.283).multiply(new THREE.Quaternion().setFromAxisAngle(ACROSS, -Math.PI / 2));
    this.put('wall', new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(size, size, size)), (k * 5.7) % 1);
  }
  /** A shrub with its middle at (x, y, z), `r` wide and `h` high to either side. */
  shrub(x: number, y: number, z: number, r: number, h: number, k: number, dark: boolean): void {
    this.put('bush', new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, k * 6.283), new THREE.Vector3(r, h, r)), (k * 3.9) % 1, dark);
  }

  /** `building`: the church, on whose level everything here stands */
  meshes(building: number): THREE.InstancedMesh[] {
    const hang = (sprigs: number, size: number) => curtain('lobed', '#71874a', 23, sprigs, size), grown = (sprigs: number, size: number) => bush('small', '#6d8248', 29, sprigs, size);
    const shapes = { wall: [hang(16, 0.2), hang(6, 0.36), hang(2, 0.6)], bush: [grown(110, 0.34), grown(34, 0.5), grown(12, 0.8)] };
    const by = buildingBase(building);
    return (['wall', 'bush'] as const).filter((kind) => this.spots[kind].length).map((kind) => {
      const list = this.spots[kind], [near, mid, far] = shapes[kind], mesh = new THREE.InstancedMesh(near, plantMat(), list.length), raised = new THREE.Matrix4();
      list.forEach(({ m, tone }, i) => {
        // it will be raised by the ground under it, but stands as level as the church
        const [x, z] = [m.elements[12], m.elements[14]];
        mesh.setMatrixAt(i, raised.makeTranslation(0, by - groundHeight(x, z), 0).multiply(m));
        mesh.setColorAt(i, tone);
      });
      near.setAttribute('aBld', new THREE.InstancedBufferAttribute(new Float32Array(list.length), 1));
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = `ruprechtskirche-${kind}`;
      setShapes(mesh, near, far, CLOSE, mid);
      return mesh;
    });
  }
}
