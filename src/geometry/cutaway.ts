import * as THREE from 'three';
import type { BuildingRecord } from '../types';
import type { Footprints } from './footprints';
import type { StatueRecord } from './statues';
import { PALMENHAUS_ID, TOP } from './terrace';
import { buildingBase, groundHeight } from './terrain';
import { CROOKED } from '../render/crooked';
import { isConstant, unify } from '../render/programs';

/**
 * Buildings that hide the street in the middle of the view squash flat, so ground floors can be seen in narrow lanes.
 * Every building mesh carries `aBld` (index in data.buildings + 1); the vertex shader looks its height factor up in a texture.
 */

const GROUND = 0.2;
const FLAT = 0.03;
/** the street has to fill the view before anything moves */
const MIN_ZOOM = 5.5;

/** Give a mesh its building index; `building` maps a world position to an index in data.buildings or -1. */
export function tagMesh(mesh: THREE.Mesh, building: (x: number, z: number) => number): void {
  if (mesh.geometry.getAttribute('aBld')) return;
  const p = new THREE.Vector3();
  const inst = mesh as THREE.InstancedMesh;
  if (inst.isInstancedMesh) {
    const ids = new Float32Array(inst.count);
    const m = new THREE.Matrix4();
    for (let i = 0; i < inst.count; i++) {
      inst.getMatrixAt(i, m);
      p.setFromMatrixPosition(m).applyMatrix4(mesh.matrixWorld);
      ids[i] = building(p.x, p.z) + 1;
    }
    mesh.geometry.setAttribute('aBld', new THREE.InstancedBufferAttribute(ids, 1));
    return;
  }
  const pos = mesh.geometry.getAttribute('position');
  const votes = new Map<number, number>();
  const step = Math.max(1, Math.floor(pos.count / 12));
  for (let i = 0; i < pos.count; i += step) {
    p.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
    const b = building(p.x, p.z);
    votes.set(b, (votes.get(b) ?? 0) + 1);
  }
  const id = [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? -1;
  // the same corners with another number
  const g = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(mesh.geometry.attributes)) g.setAttribute(name, a);
  Object.assign(g, { index: mesh.geometry.index, groups: mesh.geometry.groups, morphAttributes: mesh.geometry.morphAttributes, morphTargetsRelative: mesh.geometry.morphTargetsRelative });
  g.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(pos.count).fill(id + 1), 1));
  mesh.geometry = g;
}

/** for each building how flat it is; in the second row the height of its eaves in the world, and how far it may be out of true */
const uSquash = { value: null as THREE.DataTexture | null };
const patched = new Set<THREE.Material>();
/** lets a material follow its building when that sinks */
export const patch = (mat: THREE.Material) => {
  if (patched.has(mat)) return;
  patched.add(mat);
  const before = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    before.call(mat, shader, renderer);
    Object.assign(shader.uniforms, { uSquash });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aBld;
uniform sampler2D uSquash;
varying vec4 vFlood;
${CROOKED}vec4 squash( vec4 w ) {
vec4 s = texelFetch( uSquash, ivec2( int( aBld + 0.5 ), 0 ), 0 );
vec4 house = texelFetch( uSquash, ivec2( int( aBld + 0.5 ), 1 ), 0 );
vFlood = vec4( s.ba, aBld, house.r );
float y0 = ${GROUND.toFixed(2)} + s.g;
if ( w.y > y0 ) {
w.xyz += house.g * crooked( w.xyz, y0 );
w.y = y0 + ( w.y - y0 ) * s.r;
}
return w;
}`
      )
      .replace(
        '#include <project_vertex>',
        `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = viewMatrix * squash( modelMatrix * mvPosition );
gl_Position = projectionMatrix * mvPosition;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
worldPosition = squash( worldPosition );
#endif`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#define G_FLOOD\nvarying vec4 vFlood;\n#include <common>')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1.0 + 1.6 * vFlood.y;');
  };
  mat.customProgramCacheKey = () => `${key}|squash`;
  mat.needsUpdate = true;
};

// three changes the side of a depth material with every mesh, and its program with instancing: one each
const depths = new Map<string, THREE.Material>();
export const depthFor = (o: THREE.Mesh) => {
  const key = `${(o as THREE.InstancedMesh).isInstancedMesh}${Array.isArray(o.material) || o.material.side}`;
  let mat = depths.get(key);
  if (!mat) {
    depths.set(key, (mat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })));
    patch(mat);
  }
  return mat;
};

/** Something to keep in sight: its centre, half width and vertical range; `keep` is a building that has to stay standing. */
export interface Focus {
  x: number;
  z: number;
  half: number;
  bottom: number;
  top: number;
  keep: number;
}

export interface Cutaway {
  enabled: boolean;
  /** while the view centres on it, only what stands in front of it is flattened */
  focus: Focus | null;
  /** squashes the tagged meshes under `root`; plain materials share their shader programs; `early`: before the shapes are finished */
  adopt: (root: THREE.Object3D, early?: boolean) => void;
  /** advances the animation; true while anything moves */
  update: (dt: number, view: { zoom: number; azimuth: number; elevation: number; x: number; z: number; pivot: THREE.Vector3 | null }) => boolean;
  isFlat: (building: number) => boolean;
  /** the building answers a click: a small jump, and its lit windows flare up */
  poke: (building: number) => void;
  /** some building is flattened */
  readonly open: boolean;
  /** remembers how the buildings stand now */
  hold: () => void;
  /** what is drawn: the buildings as they are, as they were held, or all standing */
  show: (which: 'live' | 'held' | 'whole') => void;
}

// Scans are separate scene objects, not aBld meshes. Portico figures
// project as far as 7.5 m from the cadastral wall (Rathausplatz 3).
// Keep detached monuments on their own, even in the middle of a court.
export function statueOwner(r: StatueRecord, wall: number, footprints: Footprints): number {
  return wall < 0 && r.fixed && (r.y ?? 0) > 2 && r.wall !== 'none' ? footprints.nearest(r.x, r.z, 8) : wall;
}

// An open patch inside one house is its courtyard. Count only the first
// wall along each spoke, grouping wings before taking the majority. The
// two sides of a street normally belong to different houses.
export function streetSpace(cx: number, cz: number, reach: number, footprints: Footprints, groupOf: (i: number) => number) {
  const pts: Array<[number, number]> = [];
  const walls = new Map<number, number>();
  const rays = 48;
  let court = -1;
  for (let a = 0; a < rays; a++) {
    const sx = Math.sin((a / rays) * Math.PI * 2);
    const sz = Math.cos((a / rays) * Math.PI * 2);
    for (let d = 2; d < reach; d += 2) {
      const x = cx + sx * d, z = cz + sz * d;
      const first = footprints.at(x, z)[0];
      if (first !== undefined) {
        const g = groupOf(first), count = (walls.get(g) ?? 0) + 1;
        walls.set(g, count);
        if (count > rays / 2) court = g;
        break;
      }
      if (d % 4 === 0) pts.push([x, z]);
    }
  }
  return { pts, court };
}

export function createCutaway(
  buildings: BuildingRecord[],
  footprints: Footprints,
  groupOf: (building: number) => number,
  exempt: (building: number) => boolean,
  floodlit: (building: number) => number,
  /** how far it may be out of true: dressed stone stays straighter than render */
  crooked: (building: number) => number
): Cutaway {
  const n = buildings.length + 1;
  const k = new Float32Array(n).fill(1);
  /** ground of a building above the street; what lies below it stays */
  const raised = new Float32Array(n);
  buildings.forEach((_, i) => { raised[i + 1] = buildingBase(i) + (buildings[groupOf(i)].id === PALMENHAUS_ID ? TOP - GROUND : 0); });
  const goal = new Float32Array(n).fill(1);
  const texels = new Float32Array(n * 8);
  buildings.forEach((_, i) => { texels[(i + 1) * 4 + 2] = floodlit(i); });
  /** seconds since a building was clicked */
  const poked = new Map<number, number>();
  const HOP = 1.4;
  const fill = () => {
    for (let i = 0; i < n; i++) { texels[i * 4] = k[i]; texels[i * 4 + 1] = raised[i]; texels[i * 4 + 3] = 0; }
    for (const [i, t] of poked) {
      texels[i * 4] *= 1 + 0.075 * Math.exp(-4.5 * t) * Math.sin(17 * t);
      texels[i * 4 + 3] = Math.min(1, t * 12) * (1 - t / HOP);
    }
  };
  fill();
  const texture = (data: Float32Array) => {
    const t = new THREE.DataTexture(data, n, 2, THREE.RGBAFormat, THREE.FloatType);
    t.needsUpdate = true;
    return t;
  };
  buildings.forEach((b, i) => texels.set([b.h + buildingBase(i), crooked(i)], (n + i + 1) * 4));
  // Slot zero is the street, not a house. Leave its bend weight at zero.
  // The walk surface, laid paving, stair ink and hall pictures all use
  // the draped coordinates directly, including well above datum level.
  const tex = texture(texels);
  const shown = { live: tex, held: texture(texels.slice()), whole: texture(texels.slice()) };
  let heldNow = true;
  uSquash.value = tex;

  const adopt = (root: THREE.Object3D, early = false) => {
    const tagged: THREE.Mesh[] = [];
    root.traverse((o) => (o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.getAttribute('aBld') && !isConstant((o as THREE.Mesh).geometry.getAttribute('aBld')) && tagged.push(o as THREE.Mesh));
    unify(root, patch, depthFor, early);
    for (const m of tagged) for (const mat of Array.isArray(m.material) ? m.material : [m.material]) patch(mat);
  };

  const members = new Map<number, number[]>();
  buildings.forEach((_, i) => {
    const g = groupOf(i);
    const list = members.get(g);
    if (list) list.push(i);
    else members.set(g, [i]);
  });

  const small = new Set(
    [...members].filter(([, list]) => list.every((i) => {
      const xs = buildings[i].outer.map((p) => p[0]), zs = buildings[i].outer.map((p) => p[1]);
      return buildings[i].isPart || (Math.max(...xs) - Math.min(...xs)) * (Math.max(...zs) - Math.min(...zs)) < 260;
    })).map(([g]) => g)
  );
  /** stair towers, OSM parts and other small pieces go with the flattened building they lean on */
  const withPieces = (flat: Set<number>, hits: Map<number, number>, x: number, z: number, reach: number): Set<number> => {
    const flatIdx = new Set([...flat].flatMap((g) => members.get(g)!));
    for (const g of small) {
      if (flat.has(g) || exempt(g)) continue;
      if (Math.hypot(buildings[g].outer[0][0] - x, buildings[g].outer[0][1] - z) > reach) continue;
      const touches = buildings[g].outer.filter(([px, pz]) => footprints.nearest(px, pz, 4, flatIdx) >= 0).length;
      if (hits.has(g) ? touches > 0 : touches > buildings[g].outer.length / 2) flat.add(g);
    }
    return flat;
  };

  /** buildings on the sight lines to the focus */
  const inFrontOf = (f: Focus, view: { azimuth: number; elevation: number }): Set<number> => {
    const t = Math.tan(view.elevation);
    const dx = Math.sin(view.azimuth);
    const dz = Math.cos(view.azimuth);
    const hits = new Map<number, number>();
    for (const side of [-0.8, 0, 0.8])
      for (const up of [0.1, 0.5, 0.9]) {
        const seen = new Set<number>();
        for (let d = 0.5; d < 140; d += 0.75) {
          const y = f.bottom + (f.top - f.bottom) * up + d * t;
          for (const b of footprints.at(f.x + dz * side * f.half + dx * d, f.z - dx * side * f.half + dz * d))
            if (buildings[b].h + raised[b + 1] > y && (!buildings[b].minH || buildings[b].minH + raised[b + 1] < y)) seen.add(groupOf(b));
        }
        for (const g of seen) hits.set(g, (hits.get(g) ?? 0) + 1);
      }
    const kept = f.keep >= 0 ? groupOf(f.keep) : -1;
    const flat = new Set([...hits].filter(([g, c]) => c > 1 && g !== kept && !exempt(g)).map(([g]) => g));
    hits.delete(kept);
    return new Set([...withPieces(flat, hits, f.x, f.z, 140)].filter((g) => g !== kept));
  };

  /** the spot on a building that the view turns around */
  const spotOn = (p: THREE.Vector3 | null, zoom: number): Focus | null => {
    if (!p || p.y < groundHeight(p.x, p.z) + 2.5) return null;
    const keep = footprints.nearest(p.x, p.z, 3);
    return keep < 0 ? null : { x: p.x, z: p.z, half: THREE.MathUtils.clamp(40 / zoom, 1, 6), bottom: p.y - 1.5, top: p.y + 1.5, keep };
  };

  /** buildings between the camera and the street space around the view centre */
  const blockers = (view: { zoom: number; azimuth: number; elevation: number; x: number; z: number }): Set<number> | null => {
    if (footprints.at(view.x, view.z).length) return null;
    const reach = THREE.MathUtils.clamp(430 / view.zoom, 18, 75);
    const { pts, court } = streetSpace(view.x, view.z, reach, footprints, groupOf);
    const t = Math.tan(view.elevation);
    const dx = Math.sin(view.azimuth);
    const dz = Math.cos(view.azimuth);
    const hits = new Map<number, number>();
    for (const [x, z] of pts) {
      const seen = new Set<number>();
      for (let d = 1.5; d * t < 70; d += 1.5)
        for (const b of footprints.at(x + dx * d, z + dz * d))
          if (buildings[b].h + raised[b + 1] > groundHeight(x, z) + d * t + 1.5) seen.add(groupOf(b));
      for (const g of seen) hits.set(g, (hits.get(g) ?? 0) + 1);
    }
    const need = Math.max(2, pts.length * 0.03);
    const flat = new Set([...hits].filter(([g, c]) => c >= need && !exempt(g)).map(([g]) => g));
    flat.delete(court);
    withPieces(flat, hits, view.x, view.z, reach * 2);
    flat.delete(court);
    return flat;
  };

  /** is the middle of the view on this group of buildings? */
  const inMiddle = (group: number, view: { azimuth: number; elevation: number; x: number; z: number }): boolean => {
    const t = Math.tan(view.elevation);
    for (let d = 0; d < 180; d += 1.5)
      for (const b of footprints.at(view.x + Math.sin(view.azimuth) * d, view.z + Math.cos(view.azimuth) * d))
        if (groupOf(b) === group && buildings[b].h + raised[b + 1] > groundHeight(view.x, view.z) + d * t) return true;
    return false;
  };

  let since = 1;
  let last = '';
  /** the group the view last turned around; it stands until the view has left it */
  let spared = -1;
  let overRoof = 0;
  let open = false;
  const api: Cutaway = {
    enabled: true,
    focus: null,
    adopt,
    get open() {
      return open;
    },
    hold: () => {
      if (heldNow) return;
      heldNow = true;
      (shown.held.image.data as unknown as Float32Array).set(texels);
      shown.held.needsUpdate = true;
    },
    show: (which) => {
      uSquash.value = shown[which];
    },
    isFlat: (b) => k[b + 1] < 0.5,
    poke: (b) => {
      for (const i of members.get(groupOf(b))!) poked.set(i + 1, 0);
    },
    update: (dt, view) => {
      since += dt;
      const key = `${api.enabled}|${api.focus?.x}|${api.focus?.z}|${view.zoom.toFixed(1)}|${view.azimuth.toFixed(2)}|${view.elevation.toFixed(2)}|${view.x.toFixed(0)}|${view.z.toFixed(0)}|${!view.pivot}`;
      if (since > 0.12 && (key !== last || overRoof > 0)) {
        const f = api.focus && Math.hypot(api.focus.x - view.x, api.focus.z - view.z) < 4 ? api.focus : null;
        const spot = spotOn(view.pivot, view.zoom);
        if (spot) spared = groupOf(spot.keep);
        else if (spared >= 0 && !inMiddle(spared, view)) spared = -1;
        const found = !api.enabled ? new Set<number>() : f ? inFrontOf(f, view) : view.zoom < MIN_ZOOM ? new Set<number>() : spot ? inFrontOf(spot, view) : blockers(view);
        found?.delete(spared);
        // panning across a roof keeps the last street open for a moment
        overRoof = found ? 0 : overRoof + since;
        if (found || overRoof > 0.5) {
          goal.fill(1);
          for (const g of found ?? []) for (const b of members.get(g)!) goal[b + 1] = FLAT;
          overRoof = 0;
          open = !!found?.size;
        }
        since = 0;
        last = key;
      }
      let moving = false;
      const e = 1 - Math.exp(-9 * dt);
      for (let i = 1; i < n; i++) {
        if (k[i] === goal[i]) continue;
        k[i] += (goal[i] - k[i]) * e;
        if (Math.abs(goal[i] - k[i]) < 0.002) k[i] = goal[i];
        moving = true;
      }
      for (const [i, t] of poked) {
        if (t > HOP) poked.delete(i);
        else poked.set(i, t + dt);
        moving = true;
      }
      if (moving) {
        fill();
        tex.needsUpdate = true;
        heldNow = false;
      }
      return moving;
    },
  };
  return api;
}
