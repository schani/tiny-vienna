import * as THREE from 'three';
import earcut from 'earcut';
import { LEVEL, supple } from '../render/crooked';
import type { BuildingRecord, Pt2 } from '../types';
import { patch } from './cutaway';
import { ensureWinding, pointInRing, spread } from './rings';
import { isStand } from './stands';

/** The glow over a chosen building. It has a file of its own because the page needs it, and not what houses are built from: that is for the workers. */

export type Highlighter = (records: BuildingRecord[], at: number[]) => THREE.Mesh;
export function createHighlighter(buildings: BuildingRecord[]): Highlighter {

  const glow = [
    // the stencil counts how often a line of sight that ends on something is still within the shell
    ...[[THREE.BackSide, THREE.IncrementWrapStencilOp], [THREE.FrontSide, THREE.DecrementWrapStencilOp]].map(
      ([side, op]) => new THREE.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: false, side: side as THREE.Side, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilZFail: op as THREE.StencilOp })
    ),
    new THREE.MeshBasicMaterial({ color: '#f5a623', transparent: true, opacity: 0.4, depthTest: false, depthWrite: false, side: THREE.BackSide, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 0, stencilZPass: THREE.ZeroStencilOp }),
  ];
  glow.forEach((m) => patch(m));

  /**
   * Tints all that lies within the outlines of buildings, whatever its shape: roofs, chimneys and mouldings, but not the street behind a ridge.
   * `at`: their places in the list of all buildings; the shell leans and sinks with their walls.
   */
  return (records, at) => {
    const pos: number[] = [];
    const ids: number[] = [];
    records.forEach((b, i) => {
      const y0 = Math.max(0, b.minH) + 0.3;
      const y1 = b.h + (isStand(b) ? 0.3 : 60);
      const near = buildings.filter((o) => o.id !== b.id && o.outer.some(([x, z]) => Math.hypot(x - b.outer[0][0], z - b.outer[0][1]) < 160));
      // cornices reach over the street, not over the neighbours
      const outer = spread(ensureWinding(b.outer, false), isStand(b) ? 0.2 : 0.65, (x, z) => near.some((o) => pointInRing(x, z, o.outer)));
      const holes = (b.holes || []).filter((h) => h.length >= 3).map((h) => ensureWinding(h, true));
      // in bands from level to level: `supple` would cut a tall narrow wall into millions of slivers
      const bands = [y0];
      for (let y = (Math.floor(y0 / LEVEL) + 1) * LEVEL; y < y1; y += LEVEL) bands.push(y);
      bands.push(y1);
      for (const ring of [outer, ...holes])
        ring.forEach(([ax, az], k) => {
          const [bx, bz] = ring[(k + 1) % ring.length];
          for (let n = 1; n < bands.length; n++) {
            const [lo, hi] = [bands[n - 1], bands[n]];
            pos.push(ax, lo, az, bx, lo, bz, bx, hi, bz, ax, lo, az, bx, hi, bz, ax, hi, az);
          }
        });
      const all = [outer, ...holes].flat();
      const starts = holes.map((_, k) => outer.length + holes.slice(0, k).reduce((n, h) => n + h.length, 0));
      const tris = earcut(all.flat(), starts.length ? starts : undefined, 2);
      for (let t = 0; t < tris.length; t += 3) {
        const [p, q, r] = [all[tris[t]], all[tris[t + 1]], all[tris[t + 2]]];
        const up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0;
        for (const [y, face] of [[y1, up ? [p, q, r] : [p, r, q]], [y0, up ? [p, r, q] : [p, q, r]]] as Array<[number, Pt2[]]>) for (const [x, z] of face) pos.push(x, y, z);
      }
      while (ids.length < pos.length / 3) ids.push(at[i] + 1);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aBld', new THREE.Float32BufferAttribute(ids, 1));
    supple(g);
    const [back, front, tint] = glow.map((m, i) => {
      const mesh = new THREE.Mesh(g, m);
      mesh.frustumCulled = false;
      mesh.renderOrder = 100 + i;
      return mesh;
    });
    tint.add(back, front);
    return tint;
  };
}
