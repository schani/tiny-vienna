import * as THREE from 'three';
import { need } from '../../need';
import { free } from '../../render/free';
import catalogue from './models.json';
import type { Head } from './format';
import type { Answer, Ask, Lists } from './flora.worker';
import { flora, needleLayers } from './materials';

/** Fetches the grown trees and the pictures of their leaves and bark; a few workers unpack them. */

/** boughs are as large as leaves */
const LEAF = 512, BARK = 512;
let once: Promise<Lists> | undefined;

function fetchAll(renderer: THREE.WebGLRenderer, base: string) {
  const { leaves, barks } = catalogue as unknown as Head;
  const blocks = renderer.extensions.has('WEBGL_compressed_texture_s3tc') && renderer.extensions.has('WEBGL_compressed_texture_s3tc_srgb'), less = blocks ? 1 : 2;
  const root = new URL(`${base}trees/`, location.href).href;
  barks.forEach(({ size }, i) => flora.uBarkSize.value[i].set(...size));
  // Negative values distinguish terminal brushes and the two kinds of comb.
  leaves.forEach(({ span, bare, name }, i) => {
    const shape = name === 'pinus' ? -1 : name === 'picea' ? -2 : name === 'taxus' ? -3 : bare;
    flora.uLeafKind.value[i].set((2 * span) / 0.5, shape);
  });
  flora.uBloom.value = leaves.findIndex((l) => l.name === 'bloom');
  type Job = { ask: Ask; done: (a: Answer) => void };
  const jobs: Job[] = [];
  const idle: Array<() => void> = [];
  let boughsPending = true;
  const wake = () => { while (idle.length && (jobs.length || !boughsPending)) idle.shift()!(); };
  const ask = <T extends Answer>(q: Ask, front = false) => new Promise<T>((done, fail) => {
    const job: Job = { ask: q, done: (a) => ('error' in a ? fail(new Error(a.error)) : done(a as T)) };
    if (front) jobs.unshift(job);
    else jobs.push(job);
    wake();
  });
  type Picture = Extract<Answer, { look: unknown }>;
  const kinds = leaves.map(({ bare }, i) => ({ bare, needle: needleLayers[i] }));
  const grown = ask<Extract<Answer, { points: unknown }>>({ trees: `${root}trees.bin` });
  const leafy = leaves.map(({ name, bare }, i) => ask<Picture>({ leaf: `${root}leaf-${name}.webp`, bare: !!bare, needle: needleLayers[i], side: LEAF / less, blocks }));
  const barky = barks.map(({ name }) => ask<Picture>({ bark: `${root}bark-${name}.webp`, side: BARK / less, blocks }));
  // Fetch boughs.webp once and fan its 20 species rows across all flora workers.
  const step = Math.max(1, Math.ceil(kinds.length / 4));
  const afar = need(`${root}boughs.webp`, (r) => r.blob()).then(
    (blob) => {
      const chunks: Array<Promise<Extract<Answer, { boughs: unknown }>>> = [];
      for (let from = 0; from < kinds.length; from += step) {
        chunks.push(ask<Extract<Answer, { boughs: unknown }>>({ boughs: blob, from, kinds: kinds.slice(from, from + step), blocks }, true));
      }
      boughsPending = false;
      wake();
      return Promise.all(chunks).then((cs) => ({ boughs: cs.flatMap((c) => c.boughs) }));
    },
    (err) => {
      boughsPending = false;
      wake();
      throw err;
    },
  );
  const workerCount = Math.min(4, Math.max(3, navigator.hardwareConcurrency || 3), jobs.length);
  for (let i = 0; i < workerCount; i++) {
    const w = new Worker(new URL('./flora.worker.ts', import.meta.url), { type: 'module' });
    const next = () => {
      const j = jobs.shift();
      if (j) {
        const end = (a: Answer) => (j.done(a), next());
        w.onmessage = ({ data }: MessageEvent<Answer>) => end(data);
        w.onerror = () => end({ error: 'the worker broke' });
        w.postMessage(j.ask);
      } else if (boughsPending) {
        idle.push(next);
      } else {
        w.terminate();
      }
    };
    next();
  }
  const stack = (all: Uint8Array[][], side: number, color: boolean, repeat: boolean) => {
    const mipmaps = all[0].map((first, l) => {
      const data = new Uint8Array(first.length * all.length);
      all.forEach((a, i) => data.set(a[l], i * first.length));
      return { data, width: Math.max(1, side >> l), height: Math.max(1, side >> l) };
    });
    const t = new THREE.CompressedArrayTexture(mipmaps as unknown as ImageData[], side, side, all.length, (blocks ? THREE.RGBA_S3TC_DXT5_Format : THREE.RGBAFormat) as THREE.CompressedPixelFormat);
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.anisotropy = repeat ? 8 : 2;
    t.needsUpdate = true;
    // the graphics card has them now
    t.onUpdate = () => {
      for (const m of mipmaps) free(m.data);
      t.mipmaps = mipmaps.map(({ width, height }) => ({ data: new Uint8Array(0), width, height })) as unknown as ImageData[];
    };
    return t;
  };
  const pictures = Promise.all([
    // the boughs lie behind the leaves in the same stack, so that a dot needs one look
    Promise.all([Promise.all(leafy), afar]).then(([near, { boughs }]) => {
      const a = [...near, ...boughs.map(({ look, form }) => ({ look: look.slice(less - 1), form: form.slice(less - 1) }))];
      flora.uLeafLook.value = stack(a.map((p) => p.look), LEAF / less, true, false);
      flora.uLeafForm.value = stack(a.map((p) => p.form), LEAF / less / 2, false, false);
    }),
    Promise.all(barky).then((a) => {
      flora.uBarkLook.value = stack(a.map((p) => p.look), BARK / less, true, true);
      flora.uBarkForm.value = stack(a.map((p) => p.form), BARK / less, false, true);
    }),
  ]);
  return Promise.all([grown, pictures]).then(([g]) => g);
}

export function preloadFlora(renderer: THREE.WebGLRenderer, base: string): void {
  void (once ??= fetchAll(renderer, base)).catch(() => {});
}

export async function fetchFlora(renderer: THREE.WebGLRenderer, base: string, use: (lists: Lists) => void): Promise<void> {
  use(await (once ??= fetchAll(renderer, base)));
}
