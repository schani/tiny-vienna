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
  let worker: Worker | undefined;
  let light: WebGLTexture, depth: WebGLTexture;
  const residents = Array<number>(slots).fill(-1);
  const retry = new Map<number, number>();
  let previousX = 0, previousZ = 0;
  let busy = false,
    last = 0;
  const base = new URL('data/surfaces/', document.baseURI).href;
  function decode(file: string) {
    return new Promise<Uint8Array[]>((resolve, reject) => {
      worker ??= new Worker(new URL('./scans.worker.ts', import.meta.url), { type: 'module' });
      worker.onerror = reject;
      worker.onmessage = ({ data }) => (data.levels ? resolve(data.levels) : reject(Error(data.error)));
      worker.postMessage({ id: 0, base, file, format: astc ? 31 : 6 });
    });
  }
  async function load(id: number, slot: number) {
    busy = true;
    const close = slot === slots;
    const shop = list[id],
      dir = '../interiors/' + shop.slug + (close ? '/close/' : '/');
    try {
      const bytes = await need(new URL(dir + 'range.gz', base).href, async (data) => {
        if (!data.body) throw Error('Missing depth');
        const raw = new Uint8Array(await new Response(data.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
        if (raw.length !== width * (height + 96)) throw Error('Incomplete depth');
        return raw;
      });
      const day = await decode(dir + 'day.ktx2'),
        lamp = await decode(dir + 'lamp.ktx2');
      const block = astc ? 6 : 4;
      for (const images of [day, lamp])
        for (let l = 0; l < levels; l++)
          if (images[l]?.byteLength !== Math.ceil((width >> l) / block) * Math.ceil((height >> l) / block) * 16)
            throw Error('Incomplete colour');
      if (!light) {
        light = alloc(u.iLight.value, true);
        await next();
        depth = alloc(u.iDepth.value, false);
        await next();
      }
      if (close) u.iNear.value.set(0, 0, 0, 0);
      else {
        u.iRoom.value[slot].set(0, 0, 0, 0);
        residents[slot] = -1;
      }
      gl.bindTexture(target, depth);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage3D(target, 0, 0, 0, slot, width, height + 96, 1, gl.RED, gl.UNSIGNED_BYTE, bytes);
      renderer.state.unbindTexture();
      for (const [k, images] of [day, lamp].entries()) {
        await next();
        gl.bindTexture(target, light);
        for (let l = 0; l < levels; l++)
          gl.compressedTexSubImage3D(target, l, 0, 0, slot * 2 + k, width >> l, height >> l, 1, format!, images[l]);
        renderer.state.unbindTexture();
      }
      if (close) {
        // Only the flat medallions passed the close-up silhouette check.
        // Elsewhere, fall back to the wider grid at disocclusions.
        u.iNear.value.set(id + 1, slot, 0, shop.slug === 'heindl' ? 1 : 0);
        return;
      }
      u.iProjection.value[slot].fromArray(shop.projection);
      u.iFloor.value[slot] = pavement(shop.x + 0.7 * shop.nx, shop.z + 0.7 * shop.nz);
      u.iBounds.value[slot].fromArray(shop.bounds);
      u.iSize.value[slot].set(shop.w, shop.h, shop.d, (1.68 - shop.sill) / shop.h);
      // Bespoke masonry openings are taller than the standard shop units.
      // Scale the captured aperture to them instead of stretching its last row.
      const openingHeight = shop.top - shop.sill;
      u.iRoom.value[slot].set(id + 1, 0, shop.sill, openingHeight);
      u.iCount.value = Math.max(u.iCount.value, slot + 1);
      residents[slot] = id;
    } catch (e) {
      retry.set(close ? -id - 1 : id, performance.now() + 30000);
      worker?.terminate();
      worker = undefined;
      console.warn('Interior unavailable', shop.slug, e);
    } finally {
      busy = false;
    }
  }
  return (x: number, z: number, dt: number) => {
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
    if (busy || now - last < 300) return;
    const elapsed = (now - last) / 1000;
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
    if (
      near &&
      first !== undefined &&
      list[first].close &&
      distance[first] < preload &&
      residents.includes(first) &&
      u.iNear.value.x !== first + 1 &&
      (retry.get(-first - 1) ?? 0) < now
    ) {
      void load(first, slots);
      return;
    }
    const id = nearest.find((i) => !residents.includes(i) && (retry.get(i) ?? 0) < now);
    if (id === undefined) return;
    const slot = residents.includes(-1) ? residents.indexOf(-1) : residents.findIndex((i) => !nearest.includes(i));
    if (slot >= 0) void load(id, slot);
  };
}
