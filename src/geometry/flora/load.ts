import * as THREE from 'three';
import { free } from '../../render/free';
import catalogue from './models.json';
import type { Head, Model } from './format';
import type { Answer, Ask, Lists } from './flora.worker';
import { flora, needleLayers } from './materials';

/** Fetches the grown trees and the pictures of their leaves and bark; a few workers unpack them. */

/** boughs are as large as leaves */
const LEAF = 512, BARK = 512;
let once: Promise<Lists> | undefined;

function fetchAll(renderer: THREE.WebGLRenderer, base: string) {
  const { models, leaves, barks } = catalogue as unknown as Head & { models: Model[] };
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
  const ask = <T extends Answer>(q: Ask) => new Promise<T>((done, fail) => jobs.push({ ask: q, done: (a) => ('error' in a ? fail(new Error(a.error)) : done(a as T)) }));
  type Picture = Extract<Answer, { look: unknown }>;
  const afar = ask<Extract<Answer, { boughs: unknown }>>({ boughs: `${root}boughs.webp`, kinds: leaves.map(({ bare }, i) => ({ bare, needle: needleLayers[i] })), blocks });
  const grown = ask<Extract<Answer, { points: unknown }>>({ trees: `${root}trees.bin`, models });
  const leafy = leaves.map(({ name, bare }, i) => ask<Picture>({ leaf: `${root}leaf-${name}.webp`, bare: !!bare, needle: needleLayers[i], side: LEAF / less, blocks }));
  const barky = barks.map(({ name }) => ask<Picture>({ bark: `${root}bark-${name}.webp`, side: BARK / less, blocks }));
  for (let i = 0; i < Math.min(3, jobs.length); i++) {
    const w = new Worker(new URL('./flora.worker.ts', import.meta.url), { type: 'module' });
    const next = () => {
      const j = jobs.shift();
      if (!j) return w.terminate();
      const end = (a: Answer) => (j.done(a), next());
      w.onmessage = ({ data }: MessageEvent<Answer>) => end(data);
      w.onerror = () => end({ error: 'the worker broke' });
      w.postMessage(j.ask);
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

export async function fetchFlora(renderer: THREE.WebGLRenderer, base: string, use: (lists: Lists) => void): Promise<void> {
  use(await (once ??= fetchAll(renderer, base)));
}
