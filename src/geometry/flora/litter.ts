import * as THREE from 'three';
import { need } from '../../need';
import { groundHeight } from '../terrain';
import { history, HISTORY } from '../../render/breeze';
import { mark } from '../../render/shading';

/** What lies under the trees in autumn: real leaves, a few on every piece of 0.6 m, thickest near the trunk, and a few still sailing down. */
export interface Under { x: number; z: number; r: number; top: number; base: number; leaf: string; color: THREE.Color }

/** as in scripts/trees/species.ts */
const KINDS = ['tilia', 'acer', 'platanus', 'ulmus', 'aesculus', 'sophora', 'quercus', 'catalpa', 'ginkgo', 'betula', 'vitis', 'fraxinus'];
const LIKE: Record<string, string> = { celtis: 'ulmus', prunus: 'ulmus', fagus: 'ulmus', robinia: 'sophora', taxus: 'sophora' };
const COLS = 4, ROWS = 3, WIDE = 0.6, CELL = 96, FALLING = 5;

let picture: THREE.Texture | undefined;
export function fallenLeaves(under: Under[], base: string): THREE.Mesh[] {
  if (!picture) {
    picture = new THREE.Texture();
    picture.colorSpace = THREE.SRGBColorSpace;
    picture.anisotropy = 8;
    const tex = picture;
    void need(`${base}trees/litter.webp`, async (r) => createImageBitmap(await r.blob())).then((bitmap) => {
      tex.image = bitmap;
      tex.onUpdate = () => bitmap.close();
      tex.needsUpdate = true;
    }).catch((e) => console.warn('no litter texture', e));
  }
  let seed = 4711;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lying = new Map<string, { spot: number[]; tone: number[] }>(), falling = { spot: [] as number[], tone: [] as number[], fall: [] as number[] };
  const c = new THREE.Color(), dry = new THREE.Color('#6e4f2c');
  for (const { x: tx, z: tz, r, top, base: foot, leaf, color } of under) {
    const here = groundHeight(tx, tz), kind = Math.max(0, KINDS.indexOf(LIKE[leaf] ?? leaf));
    const tone = () => [...c.copy(color).lerp(dry, 0.1 + 0.6 * R()).multiplyScalar(0.55 + R() * 0.4).toArray().map((v) => Math.min(255, Math.sqrt(v) * 255)), kind];
    const many = Math.round(THREE.MathUtils.clamp(r * r * 7, 30, 200));
    for (let k = 0; k < many + FALLING; k++) {
      const a = R() * 6.283, d = r * 1.4 * R() ** 0.7, x = tx + Math.cos(a) * d, z = tz + Math.sin(a) * d, y = foot + 0.088 + groundHeight(x, z) - here;
      if (k < many) {
        const key = `${Math.floor(x / CELL)} ${Math.floor(z / CELL)}`, cell = lying.get(key) ?? { spot: [], tone: [] };
        lying.set(key, cell);
        cell.spot.push(x, y + R() * 0.006, z, R());
        cell.tone.push(...tone());
      } else {
        falling.spot.push(x, y, z, R());
        falling.tone.push(...tone());
        falling.fall.push((top - foot) * 0.7, 0.04 + R() * 0.025);
      }
    }
  }
  const square = (spot: number[], tone: number[]) => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aSpot', new THREE.InstancedBufferAttribute(new Float32Array(spot), 4));
    g.setAttribute('aTone', new THREE.InstancedBufferAttribute(new Uint8Array(tone), 4));
    g.instanceCount = spot.length / 4;
    const box = new THREE.Box3();
    for (let i = 0; i < spot.length; i += 4) box.expandByPoint(new THREE.Vector3(spot[i], spot[i + 1], spot[i + 2]));
    g.boundingBox = box.expandByScalar(0.5);
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    return g;
  };
  const skin = (flying: boolean) => {
    const mat = new THREE.MeshStandardMaterial({ map: flying ? null : picture, alphaTest: 0.5, roughness: 0.8, side: THREE.DoubleSide });
    mark(mat, 'G_CLEAN', 'G_NO_SNOW');
    mat.onBeforeCompile = (shader) => {
      if (flying) Object.assign(shader.uniforms, history);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nattribute vec4 aSpot, aTone;\nvarying vec3 vTone;\nvarying vec2 vLeaf;\n${flying ? 'attribute vec2 aFall;\nuniform float gTime, gWind;\n' + HISTORY : ''}`)
        .replace('#include <uv_vertex>', `#include <uv_vertex>
  vTone = aTone.rgb * aTone.rgb / 65025.0;
  vLeaf = uv * 2.0 - 1.0;
  float turn = aSpot.w * 6.2832;
  ${flying ? '' : `vMapUv = ( vec2( mod( aTone.w, ${COLS}.0 ), ${ROWS - 1}.0 - floor( aTone.w / ${COLS}.0 ) ) + clamp( uv, 0.004, 0.996 ) ) / vec2( ${COLS}.0, ${ROWS}.0 );`}`)
        .replace('#include <beginnormal_vertex>', flying ? `// it rocks from side to side while it turns
  float lRock = sin( gTime * 2.3 + turn * 9.0 ), lTurn = gTime * 1.1 + turn * 5.0;
  vec3 lSpin = vec3( cos( lTurn ), 0.5 * lRock, sin( lTurn ) ), lTilt = normalize( cross( lSpin, vec3( 0.4 * lRock, 1.0, 0.3 ) ) );
  lSpin = normalize( lSpin );
  vec3 objectNormal = cross( lTilt, lSpin );` : 'vec3 objectNormal = normal;')
        .replace('#include <begin_vertex>', flying ? `float down = 1.0 - fract( gTime * 0.09 + turn );
  vec3 transformed = aSpot.xyz + vec3( sin( gTime * 1.7 + turn * 9.0 ) * 0.7, down * aFall.x, cos( gTime * 1.3 + turn * 5.0 ) * 0.7 );
  transformed.xz += carried( ( 1.0 - down ) / 0.09 ) * ( 0.55 * gWind );
  transformed += ( lSpin * vLeaf.x + lTilt * vLeaf.y ) * aFall.y;` : `float size = ${WIDE.toFixed(2)} * ( fract( aSpot.w * 13.0 ) < 0.5 ? -1.0 : 1.0 );
  vec3 transformed = aSpot.xyz + vec3( position.x * size * cos( turn ) - position.z * ${WIDE.toFixed(2)} * sin( turn ), 0.0, position.x * size * sin( turn ) + position.z * ${WIDE.toFixed(2)} * cos( turn ) );`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTone;\nvarying vec2 vLeaf;')
        // the scan gives the veins and the light and dark, the tree its colour
        .replace('#include <color_fragment>', flying ? `diffuseColor.rgb = vTone;
  if ( abs( vLeaf.x ) > 0.62 * sqrt( max( 0.0, 1.0 - vLeaf.y * vLeaf.y ) ) * ( 0.75 - 0.25 * vLeaf.y ) + 0.03 ) discard;` : 'diffuseColor.rgb = vTone * ( 0.12 + dot( diffuseColor.rgb, vec3( 0.3, 0.6, 0.1 ) ) * 3.0 );');
    };
    mat.customProgramCacheKey = () => `tiny-wien-litter-${flying ? 'falling' : 'lying'}`;
    return mat;
  };
  const still = skin(false), out = [...lying.values()].map(({ spot, tone }) => new THREE.Mesh(square(spot, tone), still));
  const g = square(falling.spot, falling.tone), sailing = new THREE.Mesh(g, skin(true));
  g.setAttribute('aFall', new THREE.InstancedBufferAttribute(new Float32Array(falling.fall), 2));
  sailing.userData.moves = 0;
  sailing.frustumCulled = false;
  out.push(sailing);
  for (const m of out) m.receiveShadow = true;
  return out;
}
