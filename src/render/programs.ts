import * as THREE from 'three';
import { breath, due } from './breath';

/**
 * Compiling a shader program takes about a tenth of a second, and every mix of texture, vertex colour, instancing and so on needs one.
 * Plain lit materials therefore all get the same features, with white textures and one-element attributes where they have none of their own.
 */

const WHITE = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
WHITE.needsUpdate = true;
const constants = new Map<string, THREE.InstancedBufferAttribute>();
/** The same value for every corner and instance; one buffer serves all that have it, however small it would be. */
export function constant(...v: number[]): THREE.InstancedBufferAttribute {
  const key = v.join(), known = constants.get(key);
  if (known) return known;
  const made = new THREE.InstancedBufferAttribute(new Float32Array(v), v.length, false, 1 << 30);
  constants.set(key, made);
  return made;
}
const ATTRIBUTES = { color: constant(1, 1, 1), uv: constant(0, 0), aBld: constant(0) };
const TINT = constant(1, 1, 1);

export const isConstant = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute): boolean => (a as THREE.InstancedBufferAttribute).meshPerAttribute === 1 << 30;

/** Gives a mesh another shape together with the constants its material reads. */
export function reshape(mesh: THREE.Mesh, g: THREE.BufferGeometry): void {
  for (const [name, a] of Object.entries(mesh.geometry.attributes)) if (isConstant(a) && !g.getAttribute(name)) g.setAttribute(name, a);
  mesh.geometry = g;
}

const isPlain = (m: THREE.Material): m is THREE.MeshStandardMaterial => m.type === 'MeshStandardMaterial' && !m.customProgramCacheKey() && !(m as THREE.MeshStandardMaterial).flatShading;

const done = new WeakSet<THREE.Material>();
/** whether a material reads texture coordinates; those that `unify` gave a white texture need none */
export const showsTexture = (m: THREE.Material): boolean =>
  m.defines?.USE_UV !== undefined || !done.has(m) || m.customProgramCacheKey() !== '|squash' || Object.values(m).some((v) => (v as THREE.Texture | null)?.isTexture && v !== WHITE);

/** `early`: only the materials; the shapes are not finished yet */
export function unify(root: THREE.Object3D, squash: (m: THREE.Material) => void, depthFor: (o: THREE.Mesh) => THREE.Material, early = false): void {
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => (o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh));
  const materials = (o: THREE.Mesh) => (Array.isArray(o.material) ? o.material : [o.material]);
  /** their corners carry colours they do not show */
  const plainColor = new Set(meshes.flatMap((o) => (o.geometry.getAttribute('color') ? materials(o).filter((m) => !m.vertexColors) : [])));
  for (const o of meshes) {
    const mats = materials(o);
    const tagged = !!o.geometry.getAttribute('aBld');
    for (const m of mats) {
      // The backing follows crooked() even for building zero. Give its
      // ink the same displacement, without changing the ink shader's maps.
      if (!tagged && (m.userData.press || m.userData.letters || m.userData.signalLens)) {
        if (!early) o.geometry.setAttribute('aBld', ATTRIBUTES.aBld);
        squash(m);
        continue;
      }
      if (done.has(m) || !isPlain(m)) continue;
      done.add(m);
      if (m.defines && !('STANDARD' in m.defines)) m.defines = { STANDARD: '', ...m.defines };
      m.map ??= WHITE;
      m.emissiveMap ??= WHITE;
      if (!plainColor.has(m)) m.vertexColors = true;
      squash(m);
    }
    if (early) continue;
    if (mats.some((m) => done.has(m))) {
      for (const [name, a] of Object.entries(ATTRIBUTES)) if (!o.geometry.getAttribute(name)) o.geometry.setAttribute(name, a);
      const inst = o as THREE.InstancedMesh;
      if (inst.isInstancedMesh) inst.instanceColor ??= TINT;
    }
    if (!o.castShadow || o.customDepthMaterial || (!tagged && mats.some((m) => m.alphaTest))) continue;
    if (!tagged) o.geometry.setAttribute('aBld', ATTRIBUTES.aBld);
    o.customDepthMaterial = depthFor(o);
  }
}

const waiting: Array<() => void> = [];
/** how many programs the driver gets at once: it compiles one after the other, and all that is drawn meanwhile waits behind them */
const AT_ONCE = 6, AT_ONCE_LIVE = 4;
let liveCompile = false;
export function setProgramsLive(live: boolean): void {
  liveCompile = live;
}
/** passed as soon as the driver has worked off the last lot; asking the programs themselves would hold up the page */
let fence: WebGLSync | null = null;
let looking = false;

function look(renderer: THREE.WebGLRenderer): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (fence && gl.getSyncParameter(fence, gl.SYNC_STATUS) === gl.SIGNALED) {
    gl.deleteSync(fence);
    fence = null;
  }
  if (!fence && waiting.length) {
    const programs = renderer.info.programs!, before = programs.length;
    // while loading in batches, smaller ones once the city is open; when all is there one at a time, so that no step on foot waits for several
    const still = document.body.dataset.ready === '1', batch = still ? 1 : liveCompile ? AT_ONCE_LIVE : AT_ONCE, t0 = performance.now();
    while (waiting.length && programs.length < before + batch) {
      waiting.shift()!();
      if (still && performance.now() - t0 > 6) break;
    }
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
  }
  looking = !!fence;
  if (looking) setTimeout(() => look(renderer), 4);
}

const asked = new WeakMap<THREE.Material, Set<string>>();
/** whether a mesh needs a program that none asked for yet */
function isNew(material: THREE.Material, o: THREE.Object3D, target: THREE.WebGLRenderTarget | null): boolean {
  const g = (o as THREE.Mesh).geometry, inst = o as THREE.InstancedMesh;
  const key = [material.customProgramCacheKey().length, target?.texture.id, o.type, !!inst.isInstancedMesh, !!inst.instanceColor, !!inst.morphTexture, ...['uv', 'uv1', 'color', 'normal', 'tangent'].map((a) => g.getAttribute(a)?.itemSize)].join();
  let keys = asked.get(material);
  if (!keys) asked.set(material, (keys = new Set()));
  if (keys.has(key)) return false;
  keys.add(key);
  return true;
}

/** Has the driver compile all programs `scene`, or a part of it, needs when drawn to `target`, a few at a time, without waiting for them. */
export function request(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null, shadows = false, part: THREE.Object3D = scene): void {
  part.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh && !(o as THREE.Points).isPoints && !(o as THREE.Line).isLine && !(o as THREE.Sprite).isSprite) return;
    for (const material of Array.isArray(m.material) ? m.material : [m.material]) {
      if (isNew(material, o, target)) waiting.push(() => compile(renderer, twin(o, material), scene, camera, target));
      const depth = m.customDepthMaterial ?? DEPTH;
      if (!shadows || !m.castShadow) continue;
      const side = material.shadowSide ?? (material.side === THREE.FrontSide ? THREE.BackSide : material.side === THREE.BackSide ? THREE.FrontSide : material.side);
      const map = (material as THREE.MeshStandardMaterial).map ?? null;
      const alphaMap = (material as THREE.MeshStandardMaterial).alphaMap ?? null;
      const key = `${depth.uuid}${side}${!!map}${!!alphaMap}${material.alphaTest > 0}${(o as THREE.InstancedMesh).isInstancedMesh}`;
      if (askedDepth.has(key)) continue;
      askedDepth.add(key);
      const ask = (side: THREE.Side) => {
        // as three sets it up when drawing shadows
        Object.assign(depth, { side, map, alphaMap, alphaTest: material.alphaTest });
        const { fog } = scene;
        scene.fog = null;
        compile(renderer, twin(o, depth), scene, camera, target);
        scene.fog = fog;
      };
      waiting.push(() => ask(side));
      if (side !== THREE.BackSide) continue;
      if (both) both.push(() => ask(THREE.DoubleSide));
      else waiting.push(() => ask(THREE.DoubleSide));
    }
  });
  if (!looking) look(renderer);
}
const askedDepth = new Set<string>();
/** Shadows close by are cast by both sides of a wall: programs for that wait until somebody may go for a walk. Null: they no longer do. */
let both: Array<() => void> | null = [];
export function requestBothSides(renderer: THREE.WebGLRenderer): void {
  waiting.push(...(both ?? []));
  both = null;
  if (!looking) look(renderer);
}
/** as three draws the shadow of what brings nothing of its own for that */
const DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });

/** a mesh of the same kind, alone */
function twin(o: THREE.Object3D, material: THREE.Material): THREE.Object3D {
  const t = Object.create(o) as THREE.Mesh;
  return Object.assign(t, { material, children: [] });
}

const fronts = new WeakMap<THREE.Scene, THREE.Scene>();
/** the scene with nothing but its lights: three looks through all of it for them, every time it compiles */
function lightsOf(scene: THREE.Scene): THREE.Scene {
  let front = fronts.get(scene);
  if (!front) fronts.set(scene, (front = Object.create(scene) as THREE.Scene));
  front.children = scene.children.filter((o) => (o as THREE.Light).isLight);
  return front;
}

function compile(renderer: THREE.WebGLRenderer, o: THREE.Object3D, scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null): void {
  const old = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.compile(o, camera, lightsOf(scene));
  renderer.setRenderTarget(old);
}

/** Resolves when the graphics driver has finished all programs asked for so far, and what three reads from each at its first use is read. */
export async function compiled(renderer: THREE.WebGLRenderer): Promise<void> {
  type Program = { isReady: () => boolean; getUniforms: () => unknown; getAttributes: () => unknown };
  const open = new Set(renderer.info.programs as unknown as Program[]);
  while (looking || open.size) {
    for (const p of open) {
      // one that was thrown away in the meantime never says that it is ready: whoever waited for it waited for ever
      if (!(renderer.info.programs as unknown as Program[]).includes(p)) { open.delete(p); continue; }
      if (!p.isReady()) continue;
      open.delete(p);
      p.getUniforms();
      p.getAttributes();
      if (due()) await breath();
    }
    if (!looking && !open.size) break;
    await new Promise((r) => setTimeout(r, 4));
    if (looking) for (const p of renderer.info.programs as unknown as Program[]) open.add(p);
  }
}
