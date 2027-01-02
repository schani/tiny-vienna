import * as THREE from 'three';
import { display, makeDisplay, showDisplay } from './shopDisplay';
import { maybeGunzip, need } from '../need';
import list from '../geometry/interiors.json';
import { interiorUniforms as u, refreshInterior } from './interiorShader';

// Vite serves .gz with Content-Encoding, so fetch can already have
// inflated the body. Cached responses may no longer carry that header.
export async function roomData(response: Response, length: number): Promise<Uint8Array> {
  const body = await response.arrayBuffer();
  const data = body.byteLength === length ? body : await maybeGunzip(body);
  if (data.byteLength !== length) throw Error('Incomplete room data');
  return new Uint8Array(data);
}

async function completeWebp(response: Response): Promise<Blob> {
  const blob = await response.blob();
  if (blob.size < 12) throw Error('Incomplete room data');
  const head = new DataView(await blob.slice(0, 12).arrayBuffer());
  if (head.getUint32(0) !== 0x52494646 || head.getUint32(8) !== 0x57454250 || head.getUint32(4, true) + 8 !== blob.size)
    throw Error('Incomplete room data');
  return blob;
}

const slots = Math.min(8, list.length);
const width = 1920,
  height = 1200;
const next = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** One shared pair of arrays. Replacing a layer releases the previous occupant
 * without allocating another texture or changing the shader's sampler count. */
export function interiors(renderer: THREE.WebGLRenderer, pavement: (x: number, z: number) => number) {
  u.iSlats.value = 1 + list.findIndex((shop) => shop.slug === 'feldapotheke');
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const astc = gl.getExtension('WEBGL_compressed_texture_astc');
  const bc = gl.getExtension('EXT_texture_compression_bptc');
  const format = astc?.COMPRESSED_RGBA_ASTC_6x6_KHR ?? bc?.COMPRESSED_RGBA_BPTC_UNORM_EXT;
  if (!format || !slots || location.search.includes('noInteriors')) return () => {};
  // BC7 uses 4x4 blocks. Limit its mip chain to stay under 8 MiB including depth.
  const levels = astc ? 5 : 2;
  const target = gl.TEXTURE_2D_ARRAY;
  const near = list.some((p) => p.close) && !location.search.includes('noClose');
  const layers = slots + (near ? 4 : 0);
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
  const residents = Array<number>(slots + Number(near)).fill(-1);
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
  async function decode(source: ArrayBuffer, maxLevels: number) {
    const w = await decoder();
    const id = ++sequence;
    return new Promise<Uint8Array[]>((resolve, reject) => {
      pending.set(id, { resolve, reject });
      w.postMessage({ id, base, source, format: astc ? 31 : 6, maxLevels }, [source]);
    });
  }
  const bitmapOpts: ImageBitmapOptions = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
  const rangeBytes = (data: Response) => roomData(data, width * (height + 96));
  const isDepthWebp = (shop: (typeof list)[number]) => Boolean((shop as { depthWebp?: boolean }).depthWebp);
  const hasDisplay = (id: number) => Boolean(list[id]?.display);
  async function load(id: number, slot: number, k: number, priority: RequestPriority) {
    active.set(slot, id);
    const close = slot === slots;
    const shop = list[id];
    const webp = isDepthWebp(shop);
    const replace = residents[slot] !== id;
    const rear = close && hasDisplay(id);
    const dir = new URL('../interiors/' + shop.slug + (rear ? '/display/' : close ? '/close/' : '/'), base).href;
    let pending: ReturnType<typeof makeDisplay> | undefined;
    let rangeBitmap: ImageBitmap | undefined, aborted = false;
    const rangeImage = (data: Response) => completeWebp(data).then((b) => createImageBitmap(b, bitmapOpts)).then((bmp) => {
      if (aborted) { bmp.close(); return bmp; }
      rangeBitmap = bmp;
      return bmp;
    });
    try {
      decoder();
      const [depthData, images, stock, lighting, labels] = await Promise.all([
        replace
          ? webp
            ? need(dir + 'range.webp', rangeImage, { priority })
            : need(dir + 'range.gz', rangeBytes, { priority })
          : undefined,
        need(dir + (k ? 'lamp.ktx2' : 'day.ktx2'), (r) => r.arrayBuffer(), { priority }).then((b) => decode(b, levels)),
        rear && replace ? need(dir + 'goods.gz', async r => JSON.parse(new TextDecoder().decode(await maybeGunzip(await r.arrayBuffer()))), { priority }) : undefined,
        rear && replace ? need(dir + 'light.gz', async r => new Uint8Array(await maybeGunzip(await r.arrayBuffer())), { priority }) : undefined,
        rear && replace ? need(dir + 'paper.ktx2', r=>r.arrayBuffer(), { priority }).then(b=>decode(b,levels)) : undefined,
      ]);
      if (stock && lighting && labels && wanted === id) {
        pending=makeDisplay(stock,u.iLight.value,2*(slot+1),lighting,shop.w,shop.sill,shop.top);
        pending.group.position.set(shop.x,pavement(shop.x + .7*shop.nx,shop.z + .7*shop.nz),shop.z);
        pending.group.rotation.y=Math.atan2(shop.nx,shop.nz);
      }
      if (rear && (wanted !== id || (replace && !pending))) return;
      if (depthData && !(depthData instanceof Uint8Array)) {
        if (depthData.width !== width || depthData.height !== height + 96) throw Error('Incomplete room data');
      }
      const block = astc ? 6 : 4;
      for (let l = 0; l < levels; l++)
        if ([images, labels].some(data => data && data[l]?.byteLength !== Math.ceil((width >> l) / block) * Math.ceil((height >> l) / block) * 16))
          throw Error('Incomplete colour');

      // Overlap requests and transcoding, but upload at most one array layer per frame.
      const upload = uploads.then(async () => {
        if (!light) {
          light = alloc(u.iLight.value, true);
          await next();
          depth = alloc(u.iDepth.value, false);
        }
        if (depthData) {
          await next();
          if (close) { u.iNear.value.set(0, 0, 0, 0); u.iDetail.value = 0; }
          else u.iRoom.value[slot].set(0, 0, 0, 0);
          residents[slot] = -1;
          gl.bindTexture(target, depth);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          if (depthData instanceof Uint8Array) {
            gl.texSubImage3D(target, 0, 0, 0, slot, width, height + 96, 1, gl.RED, gl.UNSIGNED_BYTE, depthData);
          } else {
            gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
            gl.texSubImage3D(target, 0, 0, 0, slot, width, height + 96, 1, gl.RED, gl.UNSIGNED_BYTE, depthData);
            gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
            depthData.close();
            rangeBitmap = undefined;
          }
          renderer.state.unbindTexture();
        }
        await next();
        gl.bindTexture(target, light);
        for (let l = 0; l < levels; l++)
          gl.compressedTexSubImage3D(target, l, 0, 0, slot * 2 + k, width >> l, height >> l, 1, format!, images[l]);
        // The rear is a single layer. Borrow the next unused near tile
        // for the paper atlas without allocating another colour texture.
        if (labels) for (let l=0;l<levels;l++)
          gl.compressedTexSubImage3D(target,l,0,0,2*(slot+1),width>>l,height>>l,1,format!,labels[l]);
        renderer.state.unbindTexture();
        u.iMode.value[slot] = replace ? k : 2;
        refreshInterior();
        if (!replace) return;
        if (rear && wanted !== id) return;
        residents[slot] = id;
        if (close) {
          if (pending) {
            u.iCards.value.fill(0);
            u.iCards.value.set(pending.shelves);
          }
          showDisplay(pending);
          pending=undefined;
          u.iPrint.value = 0;
          u.iNear.value.set(id + 1, slot, 0, rear ? -1 : shop.slug === 'heindl' ? 1 : 0);
          return;
        }
        u.iProjection.value[slot].fromArray(shop.projection);
        const lateral=(shop as { lateral?: number[] }).lateral;
        u.iLateral.value[slot].set(lateral?.[0] ?? 0, lateral ? (lateral[1] - shop.sill) / shop.h : 0, lateral?.[2] ?? 0);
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
      pending?.dispose();
      aborted = true;
      rangeBitmap?.close();
      active.delete(slot);
      dirty = true;
    }
  }
  // A single four-layer bank belongs to the nearest opening. Publish its
  // number only once every tile is present, never mid-replacement.
  let wanted = -1;
  async function detail(id: number, k: number, looking = false) {
    const start = slots, replace = residents[start] !== id;
    const dir = new URL('../interiors/' + list[id].slug + '/detail/', base).href;
    active.set(start, id);
    const read = (url: string, n: number) => need(dir + url, r => roomData(r, n), { priority: 'high' });
    try {
      const tile = async (n: number) => {
        const [pixels] = await need(dir + (k ? 'lamp' : 'day') + n + '.ktx2', r => r.arrayBuffer(),
          { priority: replace ? 'high' : 'low' }).then((b) => decode(b, 1));
        if (pixels?.length !== width * height * 16 / (astc ? 36 : 16)) throw Error('Incomplete detail image');
        return pixels;
      };
      async function lightTiles() {
        if (looking) return Promise.all([0, 1, 2, 3].map(tile));
        const pair = await Promise.all([0, 1].map(tile));
        if (wanted !== id) return pair;
        return pair.concat(await Promise.all([2, 3].map(tile)));
      }
      const webp = isDepthWebp(list[id]);
      const ranges = () =>
        replace && wanted === id
          ? webp
            ? Promise.all([0, 1, 2, 3].map((n) => need(dir + 'range' + n + '.webp', completeWebp, { priority: 'high' })))
            : read('range.gz', width * height * 4)
          : undefined;
      const signs = list[id].signs;
      const tags = () => {
        if (!replace || wanted !== id) return;
        if (signs) return read('signs.gz', width * 94 * 4 + 1152);
        if (list[id].cards) return read('cards.gz', width * 96 + 1152);
      };
      // At the pane, enqueue the complete current view in one turn. Waiting
      // for a decode between requests puts each behind more street traffic.
      const [tiles, depthData, cards] = looking
        ? await Promise.all([lightTiles(), ranges(), tags()])
        : [await lightTiles(), await ranges(), await tags()];
      if (wanted !== id || tiles.length !== 4) return;
      const upload = uploads.then(async () => {
        if (depthData) {
          u.iNear.value.set(0, 0, 0, 0);
          residents[start] = -1;
          u.iPrint.value = 0;
          if (cards) u.iCards.value.set(new Float32Array(cards.buffer, 0, 288));
        }
        for (let i = 0; i < 4; i++) {
          const slot = start + i;
          if (depthData) {
            if (depthData instanceof Uint8Array) {
              await next();
              gl.bindTexture(target, depth);
              gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
              gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
              gl.texSubImage3D(target, 0, 0, 0, slot, width, height, 1, gl.RED, gl.UNSIGNED_BYTE,
                depthData.subarray(i * width * height, (i + 1) * width * height));
              renderer.state.unbindTexture();
            } else {
              const slice = await createImageBitmap(depthData[i], bitmapOpts);
              try {
                if (slice.width !== width || slice.height !== height) throw Error('Incomplete room data');
                await next();
                gl.bindTexture(target, depth);
                gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
                gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
                gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
                gl.texSubImage3D(target, 0, 0, 0, slot, width, height, 1, gl.RED, gl.UNSIGNED_BYTE, slice);
                gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
                renderer.state.unbindTexture();
              } finally {
                slice.close();
              }
            }
            if (cards && (signs || !i)) {
              gl.bindTexture(target, depth);
              const rows = signs ? 94 : 96, offset = 1152 + i * width * rows;
              gl.texSubImage3D(target, 0, 0, height + Number(!!signs), slot, width, rows, 1, gl.RED, gl.UNSIGNED_BYTE,
                cards.subarray(offset, offset + width * rows));
              renderer.state.unbindTexture();
            }
          }
          await next();
          gl.bindTexture(target, light);
          gl.compressedTexSubImage3D(target, 0, 0, 0, slot * 2 + k, width, height, 1, format!, tiles[i]);
          renderer.state.unbindTexture();
        }
        u.iMode.value.fill(replace ? k : 2, start, start + 4);
        if (replace) {
          residents[start] = id;
          u.iNear.value.set(id + 1, start, 0, list[id].slug === 'heindl' ? 1 : 0);
          u.iDetail.value = id + 1;
          let count = 0;
          if (cards && signs) while (count < 12 && u.iCards.value[count * 24 + 7] > 0) count++;
          u.iPrint.value = count ? -count : Number(!!cards);
        }
        refreshInterior();
      });
      uploads = upload.catch(() => {});
      await upload;
    } catch (e) {
      retry.set(-id - 1, performance.now() + 30000);
      console.warn('Interior detail unavailable', list[id].slug, e);
    } finally {
      active.delete(start);
      dirty = true;
    }
  }
  let previousX = 0, previousZ = 0, last = 0, dirty = true;
  return (x: number, z: number, dt: number, windows: number, azimuth: number) => {
    for (const v of u.iRoom.value)
      if (v.x && v.y < 1) {
        v.y = Math.min(1, v.y + dt * 2.5);
        refreshInterior();
      }
    const fade = u.iNear.value.x === wanted + 1 ? 1 : 0;
    if (u.iNear.value.x && u.iNear.value.z !== fade) {
      u.iNear.value.z = THREE.MathUtils.clamp(u.iNear.value.z + dt * (fade ? 3.4 : -5), 0, 1);
      refreshInterior();
    }
    if (display) {
      display.lamp.value = THREE.MathUtils.smoothstep(windows, 0, 1.45);
      if (!fade && !u.iNear.value.z) {
        showDisplay();
        residents[slots] = -1;
        u.iNear.value.set(0, 0, 0, 0);
        refreshInterior();
      }
    }
    const now = performance.now();
    if (!dirty && dt && now - last < 150) return;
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
    // Prefetch along the approach, never for a second nearby shop.
    const front = list[first];
    const approach = front ? -(dx * front.nx + dz * front.nz) / elapsed : 0;
    // The overhead menus are legible farther out than the close cameras.
    // Keep the single resident bank, prefetch only the nearest signed room.
    const reach = hasDisplay(first) ? 12 : front?.signs ? 4.8 : 3;
    const close = near && front?.close && distance[first] < reach + (approach > .15 ? .4 : 0);
    wanted = close ? first : -1;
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
      if (close && residents[slot] !== id && u.iNear.value.z > 0) return;
      const mode = u.iMode.value[slot];
      if (close && list[id].fine) {
        if (residents[slot] !== id) {
          const facing = front.nx * Math.sin(azimuth) + front.nz * Math.cos(azimuth);
          void detail(id, lamp, distance[id] < 1.5 && facing > .5);
        } else if (mode !== 2 && (complete || mode !== lamp || blending)) void detail(id, 1 - mode);
        return;
      }
      if (residents[slot] !== id) void load(id, slot, lamp, priority);
      else if (mode !== 2 && (complete || mode !== lamp || blending)) void load(id, slot, 1 - mode, priority);
    }
    if (first === undefined) return;
    request(first, false, 'high');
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
