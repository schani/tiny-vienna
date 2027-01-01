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
export function printed(mat: THREE.MeshStandardMaterial) {
  mat.userData.press = true;
  mat.defines = { ...mat.defines, G_CLEAN: '' };
  mat.customProgramCacheKey = () => 'press';
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uType, uPoster });
    s.fragmentShader = POSTER_GLSL + s.fragmentShader;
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
          vec4 paper = textureGrad(proof${i}, uv, dx, dy);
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
const failed = new Set<Print>();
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
    if (d < 8 && score < (scores.get(name) ?? Infinity) && !failed.has(name)) scores.set(name, score);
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
      .catch(() => failed.add(name));
    break;
  }
}

export function scaleOf(name: Print) {
  // With the type separate, cap paper at the source resolution rounded
  // up to a whole multiple. Jubilee is solid ink and two horizontal rules.
  if (name === 'holbein') return 4; // 1038 x 1528
  if (name === 'museum') return 6; // 1550 x 1557
  if (name === 'jubilee') return 2;
  const [w, h] = SHEET[name];
  return name in BIN ? 6 : Math.min(14, Math.floor(3072 / Math.max(w, h)));
}

async function impression(name: Print) {
  const [w, h, draw] = SHEET[name];
  const picture = name === 'holbein' || name === 'museum';
  const photo = picture
    ? await fetch('./data/prints/' + name + '.webp')
        .then((r) => r.blob())
        .then((b) => createImageBitmap(b))
    : undefined;
  const c = document.createElement('canvas');
  const scale = scaleOf(name);
  c.width = (name in BIN ? BIN_W : w) * scale;
  c.height = (name in BIN ? BIN_H : h) * scale;
  const x = c.getContext('2d')!;
  x.scale(scale, scale);
  let poster = posterId(name);
  if (poster >= 0) {
    try {
      await posterType();
      separateInk.set(x, () => {});
    } catch (error) {
      console.warn('Using printed text', error);
      poster = -1;
    }
  }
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
