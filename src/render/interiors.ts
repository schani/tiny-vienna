import * as THREE from 'three';
import { need } from '../need';
import list from '../geometry/interiors.json';
import { interiorUniforms as u, refreshInterior } from './interiorShader';

const slots = Math.min(8, list.length);
const width = 1920,
  height = 1200;
const next = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** One shared pair of arrays. Replacing a layer releases the previous occupant
 * without allocating another texture or changing the shader's sampler count. */
export function interiors(renderer: THREE.WebGLRenderer, pavement: (x: number, z: number) => number) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const astc = gl.getExtension('WEBGL_compressed_texture_astc');
  const bc = gl.getExtension('EXT_texture_compression_bptc');
  const format = astc?.COMPRESSED_RGBA_ASTC_6x6_KHR ?? bc?.COMPRESSED_RGBA_BPTC_UNORM_EXT;
  if (!format || !slots || location.search.includes('noInteriors')) return () => {};
  // BC7 uses 4x4 blocks. Limit its mip chain to stay under 8 MiB including depth.
  const levels = astc ? 5 : 2;
  const target = gl.TEXTURE_2D_ARRAY;
  const near = list.some((p) => p.close) && !location.search.includes('noClose');
  const layers = slots + Number(near);
  function alloc(tex: THREE.DataArrayTexture, colour: boolean) {
    const t = gl.createTexture()!;
    gl.bindTexture(target, t);
    gl.texStorage3D(
      target,
      colour ? levels : 1,
      colour ? format! : gl.R8,
      width,
      colour ? height : height + 96,
      colour ? layers * 2 : layers,
    );
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, colour ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, colour ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(target, gl.TEXTURE_MAX_LEVEL, colour ? levels - 1 : 0);
    Object.assign(renderer.properties.get(tex) as object, { __webglTexture: t, __webglInit: true });
    renderer.state.unbindTexture();
    return t;
  }
  let worker: Promise<Worker> | undefined;
  let light: WebGLTexture, depth: WebGLTexture;
  const residents = Array<number>(layers).fill(-1);
  const active = new Map<number, number>(); // slot -> reserved shop
  const retry = new Map<number, number>();
  const base = new URL('data/surfaces/', document.baseURI).href;
  const pending = new Map<number, { resolve: (levels: Uint8Array[]) => void; reject: (error: Error) => void }>();
  let sequence = 0;
  let uploads = Promise.resolve();
  function decoder() {
    if (!worker) {
      const w = new Worker(new URL('./scans.worker.ts', import.meta.url), { type: 'module' });
      w.onerror = (event) => {
        for (const task of pending.values()) task.reject(Error(event.message));
        pending.clear();
        w.terminate();
        worker = undefined;
      };
      w.onmessage = ({ data }) => {
        const task = pending.get(data.id);
        pending.delete(data.id);
        if (data.levels) task?.resolve(data.levels);
        else task?.reject(Error(data.error));
      };
      // Start both decoder files in the same turn as the pictures. Waiting
      // for worker startup puts them behind hundreds of street requests.
      worker = Promise.all([
        need(base + 'basis/basis_transcoder.js', (r) => r.text(), { priority: 'high' }),
        need(base + 'basis/basis_transcoder.wasm', (r) => r.arrayBuffer(), { priority: 'high' }),
      ]).then(([code, wasmBinary]) => {
        w.postMessage({ base, code, wasmBinary }, [wasmBinary]);
        return w;
      }, () => w); // The worker can also load Basis on demand.
    }
    return worker;
  }
  async function decode(source: ArrayBuffer) {
    const w = await decoder();
    const id = ++sequence;
    return new Promise<Uint8Array[]>((resolve, reject) => {
      pending.set(id, { resolve, reject });
      w.postMessage({ id, base, source, format: astc ? 31 : 6 }, [source]);
    });
  }
  async function range(data: Response) {
    if (!data.body) throw Error('Missing depth');
    const raw = new Uint8Array(await new Response(data.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    if (raw.length !== width * (height + 96)) throw Error('Incomplete depth');
    return raw;
  }
  async function load(id: number, slot: number, k: number, priority: RequestPriority) {
    active.set(slot, id);
    const close = slot === slots;
    const shop = list[id];
    const replace = residents[slot] !== id;
    const dir = new URL('../interiors/' + shop.slug + (close ? '/close/' : '/'), base).href;
    try {
      decoder();
      const [bytes, images] = await Promise.all([
        replace ? need(dir + 'range.gz', range, { priority }) : undefined,
        need(dir + (k ? 'lamp.ktx2' : 'day.ktx2'), (r) => r.arrayBuffer(), { priority }).then(decode),
      ]);
      const block = astc ? 6 : 4;
      for (let l = 0; l < levels; l++)
        if (images[l]?.byteLength !== Math.ceil((width >> l) / block) * Math.ceil((height >> l) / block) * 16)
          throw Error('Incomplete colour');

      // Overlap requests and transcoding, but upload at most one array layer per frame.
      const upload = uploads.then(async () => {
        if (!light) {
          light = alloc(u.iLight.value, true);
          await next();
          depth = alloc(u.iDepth.value, false);
        }
        if (bytes) {
          await next();
          if (close) u.iNear.value.set(0, 0, 0, 0);
          else u.iRoom.value[slot].set(0, 0, 0, 0);
          residents[slot] = -1;
          gl.bindTexture(target, depth);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texSubImage3D(target, 0, 0, 0, slot, width, height + 96, 1, gl.RED, gl.UNSIGNED_BYTE, bytes);
          renderer.state.unbindTexture();
        }
        await next();
        gl.bindTexture(target, light);
        for (let l = 0; l < levels; l++)
          gl.compressedTexSubImage3D(target, l, 0, 0, slot * 2 + k, width >> l, height >> l, 1, format!, images[l]);
        renderer.state.unbindTexture();
        u.iMode.value[slot] = replace ? k : 2;
        refreshInterior();
        if (!replace) return;
        residents[slot] = id;
        if (close) {
          u.iNear.value.set(id + 1, slot, 0, shop.slug === 'heindl' ? 1 : 0);
          return;
        }
        u.iProjection.value[slot].fromArray(shop.projection);
        u.iFloor.value[slot] = pavement(shop.x + 0.7 * shop.nx, shop.z + 0.7 * shop.nz);
        u.iBounds.value[slot].fromArray(shop.bounds);
        u.iSize.value[slot].set(shop.w, shop.h, shop.d, (1.68 - shop.sill) / shop.h);
        u.iRoom.value[slot].set(id + 1, 0, shop.sill, shop.top - shop.sill);
        u.iCount.value = Math.max(u.iCount.value, slot + 1);
      });
      uploads = upload.catch(() => {});
      await upload;
    } catch (e) {
      retry.set(close ? -id - 1 : id, performance.now() + 30000);
      console.warn('Interior unavailable', shop.slug, e);
    } finally {
      active.delete(slot);
      dirty = true;
    }
  }
  let previousX = 0, previousZ = 0, last = 0, dirty = true;
  return (x: number, z: number, dt: number, windows: number) => {
    for (const v of u.iRoom.value)
      if (v.x && v.y < 1) {
        v.y = Math.min(1, v.y + dt * 2.5);
        refreshInterior();
      }
    if (u.iNear.value.x && u.iNear.value.z < 1) {
      u.iNear.value.z = Math.min(1, u.iNear.value.z + dt * 3);
      refreshInterior();
    }
    const now = performance.now();
    if (active.size >= 2 || (!dirty && dt && now - last < 300)) return;
    dirty = false;
    const elapsed = last ? Math.max(0.001, (now - last) / 1000) : Infinity;
    const dx = x - previousX, dz = z - previousZ;
    previousX = x;
    previousZ = z;
    last = now;
    const distance = list.map((p) => {
      const dx = x - p.x,
        dz = z - p.z;
      return Math.hypot(dx * p.nx + dz * p.nz, Math.max(0, Math.abs(dx * p.nz - dz * p.nx) - p.projection[0] * 0.5));
    });
    const nearest = distance
      .map((_, i) => i)
      .filter((i) => distance[i] < 44)
      .sort((a, b) => distance[a] - distance[b])
      .slice(0, slots);
    const first = nearest[0];
    // A runner covers six metres in less than the fade time. Give the nearest
    // display roughly a second of advance notice when moving towards it.
    const front = list[first];
    const approach = front ? Math.max(0, -(dx * front.nx + dz * front.nz) / elapsed) : 0;
    const preload = Math.min(22, Math.max(6, 1.1 * approach));
    const lamp = Number(windows >= 0.725);
    const blending = windows > 0.027 && windows < 1.423;
    function request(id: number, close: boolean, priority: RequestPriority, complete = false) {
      if (active.size >= 2 || (retry.get(close ? -id - 1 : id) ?? 0) > now) return;
      const assigned = (slot: number) => active.get(slot) ?? residents[slot];
      let slot = close ? slots : residents.findIndex((_, i) => i < slots && assigned(i) === id);
      if (slot < 0) {
        slot = residents.findIndex((r, i) => i < slots && !active.has(i) && r === -1);
        if (slot < 0) slot = residents.findIndex((r, i) => i < slots && !active.has(i) && !nearest.includes(r));
      }
      if (slot < 0 || active.has(slot)) return;
      const mode = u.iMode.value[slot];
      if (residents[slot] !== id) void load(id, slot, lamp, priority);
      else if (mode !== 2 && (complete || mode !== lamp || blending)) void load(id, slot, 1 - mode, priority);
    }
    if (first === undefined) return;
    request(first, false, 'high');
    const close = near && front.close && distance[first] < preload;
    const primary = residents.indexOf(first);
    if (close && primary >= 0 && primary < slots && (!blending || u.iMode.value[primary] === 2))
      request(first, true, 'high');
    for (const id of nearest.slice(1)) request(id, false, id === nearest[1] ? 'high' : 'auto');
    if (close) {
      if (residents[slots] !== first && !retry.has(-first - 1) && !retry.has(first)) return;
      request(first, true, 'low', true);
    }
    for (const id of nearest) request(id, false, 'low', true);
  };
}
