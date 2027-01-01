import * as THREE from 'three';
import { need } from '../need';
import { mark } from '../render/shading';
import { statueMaterial } from './statueMesh';

// The rectified prints use the same local frames as the workshop mesh.
// Looking at the back of the monument reverses the horizontal axis.
const mozart = [
  { file: 'mozart-front', area: 3116 * 784, center: 0, width: 3.115, height: 0.783, top: 1.792, sign: 1 },
  { file: 'mozart-back', area: 1560 * 1942, center: 0, width: 1.56, height: 1.942, top: 4.59, sign: -1 },
  { file: 'mozart-masks', area: 230 * 195, center: 0.02205, width: 0.5635, height: 0.4719, top: 3.09664, sign: 1 },
];

const slabs = new Map([
  ['prinz-eugen', { area: 232 * 320, width: 0.44, height: 0.6, top: 3.67 }],
  ['joseph-ii', { area: 744 * 396, width: 2.92, height: 1.56, top: 3.25 }],
  ['schiller', { area: 4 * 266 * 266, width: 0.601, height: 0.601, top: 2.7205 }],
  ['erzherzog-karl', { area: 510 * 546, width: 1.60, height: 1.70, top: 3.55 }],
  ['karl-grosse', { area: 620 * 536, width: 4.68, height: 5.055, top: 5.73 }],
  ['leopoldsbrunnen', { area: 464 * 676, width: 0.656, height: 0.956, top: 3.038 }],
  ['elisabeth-stele', { area: 300 * 300, width: 0.51, height: 0.51, top: 1.295 }],
]);

/** A small print on each inset slab. Each draw has just one map and skips
 * the procedural stone finish. The baked marble remains if a print fails. */
export function statueReliefs(id: string, mesh: THREE.Mesh, redraw: () => void): number {
  const slab = slabs.get(id);
  const drum = id === 'jus-dm-reliefs';
  const wing = id === 'grillparzer-reliefs-links' ? -1 : id === 'grillparzer-reliefs-rechts' ? 1 : 0;
  const door = id.startsWith('handelskammer-tuer-');
  const lead = door || id.startsWith('handelskammer-relief-');
  const panels = id === 'mozart' ? mozart : slab ? [{ file: id, center: 0, sign: 1, ...slab }] : lead ? [{
    file: id, center: 0, area: door ? 332 * 1176 : 924 * 422, width: door ? 0.72 : 1.75,
    height: door ? 2.55 : 0.8, top: door ? 2.55 : 0.8, sign: 1,
  }] : wing ? [{
    file: id, center: 0, area: 864 * 848 * 3, width: 1.74, height: 1.71, top: 3.46, sign: 1,
  }] : drum ? [{
    file: id, center: 0, area: 1104 * 1096, width: 2.55, height: 1.245, top: 2.84, sign: 1,
  }] : undefined;
  if (!panels) return 0;
  const g = mesh.geometry, p = g.getAttribute('position'), cover = g.getAttribute('aCover');
  const index = g.getIndex()!, uv = new Uint16Array(2 * p.count);
  const group = new Uint8Array(p.count);
  const unit = (x: number) => Math.round(65535 * THREE.MathUtils.clamp(x, 0, 1));
  for (let i = 0; i < p.count; i++) {
    if (!lead && cover.getX(i) >= 0) continue;
    const y = mesh.position.y + p.getY(i) * mesh.scale.y;
    const side = panels === mozart ? (mesh.position.z + p.getZ(i) * mesh.scale.z < 0 ? 1 : y > 2 ? 2 : 0) : 0;
    const { center, width, height, top, sign } = panels[side];
    group[i] = side + 1;
    const x = mesh.position.x + p.getX(i) * mesh.scale.x;
    if (drum) {
      // Zenta on the front, Kolin on the back. The drum widens below.
      const z = mesh.position.z + p.getZ(i) * mesh.scale.z;
      const v = THREE.MathUtils.clamp((top - y) / height, 0, 1);
      const arc = Math.atan2(Math.sign(z) * x, Math.abs(z) - 0.848);
      uv[2 * i] = unit(0.5 + 0.5 * arc / (1.09 + 0.064 * v));
      uv[2 * i + 1] = unit((Number(z < 0) + v) / 2);
      continue;
    }
    if (id === 'joseph-ii') {
      uv[2 * i] = unit(0.5 + (mesh.position.z + p.getZ(i) * mesh.scale.z) / width);
    } else if (id === 'prinz-eugen') {
      uv[2 * i] = unit(0.5 - x / width);
    } else if (id === 'schiller') {
      // Each quarter turn brings another medallion to the front.
      const z = mesh.position.z + p.getZ(i) * mesh.scale.z;
      const alongX = Math.abs(x) > Math.abs(z);
      const face = alongX ? (x > 0 ? 1 : 3) : (z > 0 ? 0 : 2);
      const across = alongX ? -Math.sign(x) * z : Math.sign(z) * x;
      uv[2 * i] = unit((face + THREE.MathUtils.clamp(0.5 + across / width, 0, 1)) / 4);
    } else if (id === 'erzherzog-karl') {
      const z = mesh.position.z + p.getZ(i) * mesh.scale.z;
      uv[2 * i] = unit(0.5 + Math.sign(z) * x / width);
    } else if (wing) {
      // The curved wings share a 4.1 m radius. Recover arc length from the
      // panel centre, independent of the depth of the carving.
      const angle = Math.atan2(x - wing * 2.3, 4.1 - mesh.position.z - p.getZ(i) * mesh.scale.z);
      const degrees = Math.abs(THREE.MathUtils.radToDeg(angle));
      const panel = degrees < 30 ? 0 : degrees < 60 ? 1 : 2;
      const offset = angle - wing * THREE.MathUtils.degToRad(panel === 0 ? 16.75 : panel === 1 ? 44.65 : 72.7);
      const u = THREE.MathUtils.clamp(0.5 + 4.1 * offset / width, 0, 1);
      uv[2 * i] = unit(((wing < 0 ? 2 - panel : panel) + u) / 3);
    } else {
      uv[2 * i] = unit(0.5 + sign * (x - center) / width);
    }
    uv[2 * i + 1] = unit((top - y) / height);
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
  // Meshopt keeps connected surfaces together but may change their order.
  for (let start = 0, end; start < index.count; start = end) {
    const part = group[index.getX(start)];
    end = start + 3;
    while (end < index.count && group[index.getX(end)] === part) end += 3;
    g.addGroup(start, end - start, part);
  }
  let gone = false;
  const metal = lead || drum || id === 'leopoldsbrunnen' || id === 'schiller' || id === 'erzherzog-karl' || id === 'prinz-eugen' || id === 'joseph-ii';
  const prints = panels.map(({ file }) => {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: metal ? 0.65 : 0.76, metalness: metal ? 0.12 : 0 });
    mark(mat, 'G_CLEAN');
    mat.onBeforeCompile = statueMaterial.onBeforeCompile;
    void need(`./data/statues/${file}.webp`, async r => createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }))
      .then(bitmap => {
        if (gone) return bitmap.close();
        const t = new THREE.Texture(bitmap);
        t.onUpdate = () => bitmap.close();
        t.flipY = false;
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.needsUpdate = true;
        mat.vertexColors = false;
        mat.map = t;
        mat.needsUpdate = true;
        redraw();
      }).catch(console.warn);
    return mat;
  });
  mesh.material = [statueMaterial, ...prints];
  g.addEventListener('dispose', () => {
    gone = true;
    for (const mat of prints) {
      mat.map?.image.close();
      mat.map?.dispose();
      mat.dispose();
    }
  });
  // UV buffer plus the RGBA maps with their mip chains, for LOD eviction.
  return uv.byteLength + Math.ceil(panels.reduce((sum, p) => sum + p.area, 0) * 4 * 4 / 3);
}
