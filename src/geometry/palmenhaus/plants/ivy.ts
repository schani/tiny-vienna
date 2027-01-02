import { screens } from './reeds';
import * as T from 'three';
import { Batch, V, offset, random } from './kit';
import { sprig } from './sprig';
import { shoot } from './understory';

// Local positions include the restaurant's -16.95 m offset. Shoots cover
// only the inward half of each garden pier and turn along the glazing.
export async function ivy(group: T.Group) {
  const b = new Batch(),
    R = random(66479),
    mat = await sprig(true);
  const piers = [-9.4, -5.65, 5.65, 9.4].map((x) => [x, 4.74, 0.95, 0.232, 4.15]);
  piers.push([-9.35, -0.65, 1.77, 0.15, 6.6], [9.35, -0.65, 1.77, 0.15, 6.6], [10.6, 4.91, 0.95, 0.065, 2.67]);
  for (const [dx, z, y, r, h] of piers) {
    const x = dx - 16.95,
      tree = z < 0;
    const strands = dx < 0 || dx > 10 ? 4 : 3;
    for (let j = 0; j < strands; j++) {
      const a = Math.PI + (j / (strands - 1) - 0.5) * (tree ? 4.2 : 1.97);
      let prev = offset(new V(x, y, z), a, r, 0);
      const n = Math.round(((0.8 + R() * 0.19) * h) / 0.24);
      for (let i = 1; i <= n; i++) {
        const u = a + 0.21 * Math.sin(j + i * 0.68);
        const v = offset(new V(x, y + i * 0.237, z), u, r * 0.96, 0);
        b.rod(prev, v, 0.0055, 0x56533d);
        const scale = 0.34 + R() * 0.22;
        const q = new T.Quaternion().setFromEuler(
          new T.Euler(0.77 + 0.37 * R(), tree ? u : Math.PI + (u - Math.PI) * 0.18, 0.49 * R() - 0.245, 'YXZ'),
        );
        b.put(
          'creeping fig',
          () => shoot('fig', 7),
          mat,
          v,
          new V(scale, scale, tree ? scale : scale * 0.53),
          q,
          i % 5 ? 0xcedab2 : 0xadbb8d,
        );
        prev = v;
      }
    }
  }
  await screens(b, mat);
  for (const mesh of b.meshes()) {
    if (mesh.name.startsWith('lance')) mesh.geometry = mesh.geometry.userData.far;
    mesh.castShadow = false;
    group.add(mesh);
  }
}
