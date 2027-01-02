import { casts, stones } from '../src/geometry/heroes/domMemorials';
import { gethsemane } from './dom_lackner';
import { carving } from './dom_casts';
/**
 * Bakes the outside of the cathedral as one sees it on foot (geometry/dom/outKit.ts) into clusters of every fineness
 * plus GPU-instanced canonical stamps (`stamps.bin`); writes public/data/dom-out/.
 * Streams one part at a time to keep peak memory under ~500 MB.
 *   CLUSTER=<the built cluster.cpp> node scripts/bake_dom_shape.mjs bake_dom_out.ts all
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type * as THREE from 'three';
import { domStone } from '../src/geometry/stephansdom';
import { OutKit, createStampRegistry, type Piece, type StampRef } from '../src/geometry/dom/outKit';
import { OUTSIDE } from '../src/geometry/dom/outside';
import { Kit } from '../src/geometry/heroes/churchKit';
import { smooth } from '../src/geometry/heroes/domTracery';
import { AXIS } from '../src/geometry/heroes/domRoof';
import { WEST } from '../src/geometry/heroes/domWest';
import type { BuildingRecord } from '../src/types';
import { clusters } from './clusters/give';
import { writeStampsBin } from './clusters/packStamps';

const PARTS = ['foot', 'front', 'nave', 'choir', 'south', 'north', 'west', 'ridge'];
const BANDS = [[-9, 7, 0.0012], [7, 17, 0.0035], [17, 34, 0.007], [34, 55, 0.012], [55, 80, 0.018], [80, 200, 0.025]] as const;

const root = process.env.ROOT!, out = join(root, 'public/data/dom-out');
mkdirSync(out, { recursive: true });
const city = JSON.parse(readFileSync(join(root, 'public/data/innere-stadt.json'), 'utf8')) as { buildings: BuildingRecord[] };
smooth(1.5);
const near = (v: number) => Math.round(v * 1e5) / 1e5, list = (m: THREE.Matrix4) => m.elements.map(near);
const domParts = domStone(city.buildings.filter((b) => b.name.startsWith('Stephansdom')));
const arg = process.argv[2] ?? 'all';
const selected = arg === 'all' ? PARTS : [arg];

for (const part of selected) {
  if (!domParts.map(([, , p]) => p[part]).find(Boolean)) throw new Error(`no such part: ${part}`);
}

// Clean old outputs
if (arg === 'all') {
  for (const f of readdirSync(out)) {
    if (f.endsWith('.json') || f.endsWith('.twg') || f.endsWith('.pages') || f.endsWith('.bin')) rmSync(join(out, f));
  }
} else {
  const part = selected[0];
  for (const f of readdirSync(out)) if (f === `${part}.json` || f.startsWith(`${part}.`) || f.startsWith(`${part}-`) || f.startsWith(`${part}_`)) rmSync(join(out, f));
}

// Pass 1 (zero-allocation): discover cross-part shared piece keys, global minY, and groundDrop
interface KeyMeta {
  parts: Set<string>;
  minY: number;
  groundDrop: boolean;
  sharedName?: string;
  bandNames?: string[];
  partHash?: string;
}
const keyMeta = new Map<string, KeyMeta>();
{
  const realTri = Kit.prototype.tri;
  Kit.prototype.tri = function () { /* dry discovery */ };
  try {
    for (const part of selected) {
      const draw = domParts.map(([, , p]) => p[part]).find(Boolean)!;
      const k = new OutKit();
      if (part === 'front') casts.add(k);
      draw(k);
      const { pieces } = k.taken(part);
      pieces.forEach((p, q) => {
        if (q === 0 || p.key.startsWith('epitaph-')) return;
        let meta = keyMeta.get(p.key);
        if (!meta) keyMeta.set(p.key, (meta = { parts: new Set(), minY: Infinity, groundDrop: true }));
        meta.parts.add(part);
        for (const m of p.places) {
          if (m.elements[13] < meta.minY) meta.minY = m.elements[13];
          if (Math.abs(m.elements[13]) >= 0.01) meta.groundDrop = false;
        }
      });
    }
  } finally {
    Kit.prototype.tri = realTri;
  }
}
let sharedId = 0;
for (const meta of keyMeta.values()) {
  if (meta.parts.size > 1) meta.sharedName = `s-${sharedId++}`;
}

const hashParts = (parts: Piece['parts']): string => {
  let h = parts.length;
  for (const r of parts) {
    h = Math.imul(h ^ r.pos.length, 16777619);
    for (let i = 0; i < r.pos.length; i += Math.max(1, Math.floor(r.pos.length / 97))) {
      h = Math.imul(h ^ Math.round(r.pos[i] * 1000), 16777619);
    }
  }
  return `${parts.map((r) => `${r.finish}:${r.pos.length}`).join(',')}|${h >>> 0}`;
};

// Pass 2 (streaming): build, cluster, and release one part at a time
const stampRegistry = createStampRegistry();
const stampPieces: Array<{ places: THREE.Matrix4[]; stamps: StampRef[] }> = [];
const [CAPITALS, DECK, PAVED] = [3.3, 0.24, -0.98];
let grandTotal = 0;

for (const part of selected) {
  const draw = domParts.map(([, , p]) => p[part]).find(Boolean)!;
  const k = new OutKit(stampRegistry);
  k.stampMode = true;
  if (part === 'front') casts.add(k);
  draw(k);
  const { pieces, niches, stamps } = k.taken(part);
  if (part === 'front') pieces.push(...stones.map(carving));
  if (part === 'choir') pieces.push(gethsemane());
  if (part === 'front') for (const p of pieces) for (const place of p.places.slice(0, 1)) {
    const back = place.clone().invert(), m = place.elements;
    if (p.places.length > 1) continue;
    for (const r of p.parts) for (let v = 0; v < r.pos.length; v += 3) {
      const [a, b, c] = [r.pos[v], r.pos[v + 1], r.pos[v + 2]];
      const [x, y, z] = [0, 1, 2].map((i) => m[i] * a + m[i + 4] * b + m[i + 8] * c + m[i + 12]);
      const aside = Math.abs(z - AXIS);
      if (x > -30.2 || aside > 3.1 || y >= 4.15) continue;
      const share = Math.min(1, (3.1 - aside) / 0.35);
      let to = y;
      if (y > 3.55 && aside < 1.06 && Math.abs(x - (WEST + 1.36)) < 0.03) to = y - 1.1;
      else if (y < CAPITALS && y > 0.204) to = y - ((CAPITALS - y) / (CAPITALS - DECK)) * (DECK - PAVED) * share;
      if (to === y) continue;
      const e = back.elements;
      for (let i = 0; i < 3; i++) r.pos[v + i] = e[i] * x + e[i + 4] * to + e[i + 8] * z + e[i + 12];
    }
  }

  const scene: { pieces: Array<{ name: string; places: number[][] }>; niches: Array<{ place: number[]; h: number }> } = {
    pieces: [],
    niches: niches.map((n) => ({ place: list(n.place), h: near(n.h) })),
  };

  let localIdx = 1;
  for (let q = 0; q < pieces.length; q++) {
    const p = pieces[q];
    const refs = stamps.get(p.key);
    if (refs && refs.length && p.places.length) stampPieces.push({ places: p.places, stamps: refs });

    const isWhole = q === 0;
    const isEpitaph = p.key.startsWith('epitaph-');
    const meta = !isWhole && !isEpitaph ? keyMeta.get(p.key) : undefined;
    const serialized = p.places.map(list);

    // If this piece is shared across parts and already clustered with matching geometry, reuse its .twg names!
    if (meta?.sharedName && meta.bandNames) {
      if (hashParts(p.parts) === meta.partHash) {
        for (const as of meta.bandNames) scene.pieces.push({ name: as, places: serialized });
        p.parts = [];
        continue;
      }
    }

    const baseName = isWhole ? part : meta?.sharedName && !meta.bandNames ? meta.sharedName : `${part}-${localIdx++}`;
    const up = meta?.sharedName && !meta.bandNames ? meta.minY : Math.min(...p.places.map((m) => m.elements[13]));
    const groundDrop = meta?.sharedName && !meta.bandNames ? meta.groundDrop : p.places.every((m) => Math.abs(m.elements[13]) < 0.01);
    const bandNames: string[] = [];

    BANDS.forEach(([lo, hi, keep], b) => {
      const parts = p.parts.map((r) => {
        const at: number[] = [];
        for (let t = 0; t < r.pos.length; t += 9) { const y = up + Math.min(r.pos[t + 1], r.pos[t + 4], r.pos[t + 7]); if (y >= lo && y < hi) at.push(t); }
        const take = (a: Float32Array, n: number) => { const o = new Float32Array(at.length * n * 3); at.forEach((t, i) => o.set(a.subarray((t / 3) * n, (t / 3) * n + n * 3), i * n * 3)); return o; };
        return { finish: r.finish, pos: take(r.pos, 3), nor: take(r.nor, 3), col: take(r.col, 3), uv: r.uv };
      }).filter((r) => r.pos.length);
      const count = parts.reduce((s, r) => s + r.pos.length / 9, 0);
      if (!count) return;
      if (groundDrop) for (const r of parts) for (let v = 1; v < r.pos.length; v += 3) if (Math.abs(r.pos[v] - 0.2) < 0.004) r.pos[v] = -1.8;
      grandTotal += count;
      const as = b ? `${baseName}_${b}` : baseName;
      bandNames.push(as);
      scene.pieces.push({ name: as, places: serialized });
      console.log(`${as}: "${p.key}" ${count} triangles, ${p.places.length} times`);
      if (process.env.CLUSTER) clusters(out, as, parts as never, OUTSIDE, isEpitaph ? 0 : keep);
    });

    if (meta?.sharedName && !meta.bandNames) {
      meta.bandNames = bandNames;
      meta.partHash = hashParts(p.parts);
    }
    p.parts = []; // free immediately!
  }

  writeFileSync(join(out, `${part}.json`), JSON.stringify(scene));
  console.log(`${part}.json: ${scene.pieces.length} pieces at ${scene.pieces.reduce((s, p) => s + p.places.length, 0)} places, ${scene.niches.length} niches`);
}

if (arg === 'all' && process.env.CLUSTER) {
  const info = await writeStampsBin(join(out, 'stamps.bin'), {
    defs: [...stampRegistry.defs.values()],
    pieces: stampPieces,
    stuffs: OUTSIDE,
  });
  console.log(`stamps.bin: ${info.meshes} canonical meshes (${info.lod0Tris} LOD0 tris), ${info.localStamps} local -> ${info.worldStamps} world stamps, ${(info.rawBytes / 1e6).toFixed(2)} MB raw -> ${(info.gzBytes / 1e6).toFixed(2)} MB gz`);
}
console.log(`TOTAL non-stamp pre-cluster triangles: ${grandTotal}`);
