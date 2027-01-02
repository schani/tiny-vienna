import { stairInk } from './stairInk';
import { need } from '../need';
import * as THREE from 'three';
import { separateInk, BIN, BIN_W, BIN_H, impressionCell, printSheet, SHEET, type Print } from './prints';
import { posterId, posterType, POSTER_GLSL, uType, uPoster } from './posterType';
import { note } from '../render/recipes';

// The small sheet is permanent. Only the two closest designs get their own
// mip chains. The same impression serves all instances of that design.
export type Panel = [number, number, number, number, Print];
let paper: THREE.MeshStandardMaterial | undefined;
export const printMat = () => (paper ??= printed(new THREE.MeshStandardMaterial({ map: printSheet(), roughness: 0.6 })));

/** Collect centres and outward normals before the furniture is cut into tiles. */
export function panels(group: THREE.Group) {
  const result: Panel[] = [],
    matrix = new THREE.Matrix4(),
    p = new THREE.Vector3(),
    n = new THREE.Vector3();
  group.traverse((o) => {
    const mesh = o as THREE.InstancedMesh;
    if (!mesh.isMesh || !(mesh.material as THREE.Material).userData?.press) return;
    for (const design of mesh.geometry.userData.designs) {
      for (let k = 0; k < (mesh.isInstancedMesh ? mesh.count : 1); k++) {
        if (mesh.isInstancedMesh) {
          mesh.getMatrixAt(k, matrix);
          matrix.premultiply(mesh.matrixWorld);
        } else matrix.copy(mesh.matrixWorld);
        p.copy(design.p).applyMatrix4(matrix);
        n.copy(design.n).transformDirection(matrix);
        result.push([+p.x.toFixed(2), +p.z.toFixed(2), +n.x.toFixed(2), +n.z.toFixed(2), design.name in BIN ? 'binPhone' : design.name]);
      }
    }
  });
  return result;
}

const slot = () => ({
  map: { value: null as THREE.Texture | null },
  rect: { value: new THREE.Vector4(-2, -2, 1, 1) },
  poster: { value: -1 },
  fade: { value: 0 },
  name: null as Print | null,
  generation: 0,
});
const slots = [slot(), slot()];
export function printed(mat: THREE.MeshStandardMaterial, station=false) {
  if (station) return stairInk(mat);
  mat.userData.press = true;
  mat.defines = { ...mat.defines, G_CLEAN: '' };
  mat.customProgramCacheKey = () => 'press';
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uType, uPoster });
    s.fragmentShader = POSTER_GLSL + '\n' + s.fragmentShader;
    let code = 'vec3 ink = texture2D(map, vMapUv).rgb;';
    for (const [i, { map, rect, fade, poster }] of slots.entries()) {
      Object.assign(s.uniforms, { ['proof' + i]: map, ['cell' + i]: rect, ['fade' + i]: fade, ['poster' + i]: poster });
      s.fragmentShader =
        `uniform int poster${i}; uniform sampler2D proof${i}; uniform vec4 cell${i}; uniform float fade${i};\n` + s.fragmentShader;
      code += `{
        vec2 uv = (vMapUv - cell${i}.xy) * cell${i}.zw;
        vec2 dx = dFdx(uv), dy = dFdy(uv);
        float useInk = fade${i} * (1.0 - smoothstep(4.0, 8.0, length(vViewPosition)));
        if (useInk > 0.0 && max(abs(uv.x - 0.5), abs(uv.y - 0.5)) <= 0.5001) {
          // The near Klimt is the photograph alone. Its lower caption
          // field has no image content and needs no storage in that map.
          bool portrait = poster${i} == ${posterId('museum')};
          vec2 zoom = vec2(1., portrait ? 420./301. : 1.);
          vec2 at = (uv-1.)*zoom+1.;
          vec2 sampleAt = portrait ? vec2(at.x,1.-at.y) : at;
          if(portrait)zoom.y=-zoom.y;
          vec4 paper = textureGrad(proof${i}, sampleAt, dx*zoom, dy*zoom);
          if (at.y<0. && portrait) paper.rgb=vec3(${new THREE.Color('#123b4a').toArray().join(',')});
          if(poster${i}>=0) paper.rgb=setPoster(poster${i},paper.rgb,uv,dx,dy);
          ink = mix(ink, paper.rgb, useInk);
        }
      }`;
    }
    s.fragmentShader = s.fragmentShader
      .replace('#include <map_fragment>', code + 'diffuseColor.rgb *= ink;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= ink;');
  };
  note(mat, 'press');
  return mat;
}

let nearby: Panel[] = [];
export function streetPanels(list: Panel[]) {
  nearby = list;
}
let last = -Infinity;
const retryAfter = new Map<Print, number>();
export function readPanels(camera: THREE.Camera, dt: number) {
  for (const s of slots) if (s.map.value) s.fade.value = Math.min(1, s.fade.value + dt * 5);
  const now = performance.now();
  if (!nearby.length || now - last < 120) return;
  last = now;
  const { x, z } = camera.position,
    e = camera.matrixWorld.elements;
  const scores = new Map<Print, number>();
  for (let i = 0; i < nearby.length; i++) {
    const [px, pz, nx, nz, name] = nearby[i];
    const dx = x - px,
      dz = z - pz;
    if (Math.abs(dx) > 8 || Math.abs(dz) > 8 || dx * nx + dz * nz < -0.5) continue;
    const d = Math.hypot(dx, dz);
    const score = d - 0.45 * (dx * e[8] + dz * e[10]) - (slots.some((s) => s.name === name) ? 0.25 : 0);
    if (d < 8 && score < (scores.get(name) ?? Infinity) && now >= (retryAfter.get(name) ?? 0)) scores.set(name, score);
  }
  const want = [...scores.keys()].sort((a, b) => scores.get(a)! - scores.get(b)!).slice(0, 2);
  for (const s of slots) {
    if (!s.name || want.includes(s.name)) continue;
    s.generation++;
    s.map.value?.dispose();
    s.map.value = null;
    s.name = null;
    s.fade.value = 0;
  }
  for (const name of want) {
    if (slots.some((s) => s.name === name)) continue;
    const s = slots.find((s) => !s.name)!;
    s.name = name;
    const request = ++s.generation;
    void impression(name)
      .then(({ texture, poster }) => {
        if (s.generation !== request) return texture.dispose();
        const [a, b, c, d] = impressionCell(name);
        s.rect.value.set(a, b, 1 / (c - a), 1 / (d - b));
        s.poster.value = poster;
        s.map.value = texture;
      })
      .catch(() => {
        if (s.generation === request) s.name = null;
        retryAfter.set(name, performance.now() + 15000);
      });
    break;
  }
}

export function scaleOf(name: Print) {
  // With the type separate, cap paper at the source resolution rounded
  // up to a whole multiple. Jubilee is solid ink and two horizontal rules.
  if (name === 'holbein') return 4; // 1038 x 1528
  if (name === 'museum') return 3072 / 300; // 3072 x 3086, top 301 units
  if (name === 'jubilee') return 2;
  const [w, h] = SHEET[name];
  return name in BIN ? 6 : Math.min(14, Math.floor(3072 / Math.max(w, h)));
}

async function impression(name: Print) {
  const [w, h, draw] = SHEET[name];
  const picture = name === 'holbein' || name === 'museum';
  let poster = posterId(name);
  if (poster >= 0) {
    try {
      await posterType();
    } catch (error) {
      console.warn('Using printed text', error);
      poster = -1;
    }
  }
  const photo = picture
    ? await need('./data/prints/' + name + '.webp', async (r) => createImageBitmap(await r.blob()))
    : undefined;
  // Keep the original pixels and release them when the slot is evicted.
  if (photo && name === 'museum' && poster >= 0) {
    const texture = new THREE.Texture(photo);
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    texture.onUpdate = () => photo.close();
    texture.addEventListener('dispose', () => photo.close());
    return { texture, poster };
  }
  const c = document.createElement('canvas');
  const scale = name === 'museum' && poster < 0 ? 7 : scaleOf(name);
  c.width = (name in BIN ? BIN_W : w) * scale;
  c.height = (name in BIN ? BIN_H : h) * scale;
  const x = c.getContext('2d')!;
  x.scale(scale, scale);
  if (poster >= 0) separateInk.set(x, () => {});
  if (name in BIN) {
    for (const [k, [left, top]] of Object.entries(BIN)) {
      const [width, height, paint] = SHEET[k as keyof typeof BIN];
      x.save();
      x.translate(left, top);
      paint(x, width, height);
      x.restore();
    }
  } else draw(x, w, h, photo);
  photo?.close();
  if (picture || name === 'jubilee' || name === 'concert') {
    // Thin ridges of paste and the shadow under the overlap.
    for (let i = 0; i < 48; i++) {
      const u = (i * 137) % w,
        v = (i * 79) % h;
      x.lineWidth = 0.14;
      for (const edge of [0, 0.24]) {
        x.beginPath();
        x.strokeStyle = edge ? '#fffbf323' : '#12090021';
        x.moveTo(u, v + edge);
        x.quadraticCurveTo(u + 4, v + 2 + edge, u + 8 + (i % 11), v + edge + Math.sin(i) * 3);
        x.stroke();
      }
    }
    x.fillStyle = '#0f0c0928';
    x.fillRect(0, h * 0.51, w, 0.34);
    x.fillStyle = '#fffefc22';
    x.fillRect(0, h * 0.51 + 0.34, w, 0.24);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.addEventListener('dispose', () => {
    c.width = c.height = 0;
  });
  return { texture: tex, poster };
}
