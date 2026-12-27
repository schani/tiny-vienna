import * as THREE from 'three';

/**
 * Compiling a shader program takes about a tenth of a second, and every mix of texture, vertex colour, instancing and so on needs one.
 * Plain lit materials therefore all get the same features, with white textures and one-element attributes where they have none of their own.
 */

const WHITE = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
WHITE.needsUpdate = true;
/** the same value for every corner and instance */
export const constant = (...v: number[]) => new THREE.InstancedBufferAttribute(new Float32Array(v), v.length, false, 1 << 30);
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
  !done.has(m) || m.customProgramCacheKey() !== '|squash' || Object.values(m).some((v) => (v as THREE.Texture | null)?.isTexture && v !== WHITE);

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
      if (done.has(m) || !isPlain(m)) continue;
      done.add(m);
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

/** Asks the driver for all programs `scene` needs when drawn to `target`, without waiting for them. */
export function request(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null): void {
  const old = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.compile(scene, camera);
  renderer.setRenderTarget(old);
}

/** The same for the shadow pass. */
export function requestShadows(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget): void {
  const stage = new THREE.Scene();
  const seen = new Set<string>();
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    const key = `${m.customDepthMaterial?.uuid}${(m as THREE.InstancedMesh).isInstancedMesh}`;
    if (!m.isMesh || !m.castShadow || !m.customDepthMaterial || seen.has(key)) return;
    seen.add(key);
    const twin = (m as THREE.InstancedMesh).isInstancedMesh ? new THREE.InstancedMesh(m.geometry, m.customDepthMaterial, 1) : new THREE.Mesh(m.geometry, m.customDepthMaterial);
    if ((twin as THREE.InstancedMesh).isInstancedMesh && (m as THREE.InstancedMesh).instanceColor) (twin as THREE.InstancedMesh).instanceColor = TINT;
    const side = Array.isArray(m.material) ? m.material[0].side : m.material.side;
    // as three turns it round when drawing shadows
    m.customDepthMaterial.side = side === THREE.FrontSide ? THREE.BackSide : side === THREE.BackSide ? THREE.FrontSide : side;
    stage.add(twin);
  });
  const old = renderer.getRenderTarget();
  const { fog } = scene;
  scene.fog = null;
  renderer.setRenderTarget(target);
  renderer.compile(stage, camera, scene);
  renderer.setRenderTarget(old);
  scene.fog = fog;
}

/** Resolves when the graphics driver has finished all programs asked for so far. */
export function compiled(renderer: THREE.WebGLRenderer): Promise<void> {
  const open = new Set(renderer.info.programs as unknown as Array<{ isReady: () => boolean }>);
  return new Promise((done) => {
    const look = () => {
      for (const p of open) if (p.isReady()) open.delete(p);
      if (open.size) setTimeout(look, 10);
      else done();
    };
    look();
  });
}
