import * as THREE from 'three';
import type { BuildingRecord } from '../types';
import { shownStatueMaterial, sootyStatueMaterial, statueMaterial, statueMesh, statueGlow, type StatueLod } from './statueMesh';

export interface StatueRecord {
  id: string;
  name: string;
  place: string;
  artist: string;
  year: string;
  about: string;
  x: number;
  z: number;
  y?: number;
  facing: number;
  scale?: number;
  photo: string;
  series?: string;
  clear?: number;
  /** belongs to a building: no stop of the tour, and a click on it goes to the building */
  fixed?: boolean;
  also?: Array<Pick<StatueRecord, 'x' | 'z' | 'y' | 'facing' | 'scale'>>;
  /** building it is fixed to, when that is not the nearest one */
  wall?: string;
  /** what the tour shows of a work too small to see beside its base: height above the base, height of the view, both in metres */
  close?: [number, number];
  credit: { artist: string; license: string; page: string } | null;
  lods: StatueLod[];
}

/** Street level the plinths stand on. */
const STREET_Y = 0.2;
/** Below this camera zoom the far meshes are drawn. */
const NEAR_ZOOM = 3.2;

export const loadStatueRecords = async (): Promise<StatueRecord[]> => {
  const records: StatueRecord[] = await (await fetch('./data/statues.json')).json();
  return records.flatMap((r) => [r, ...(r.also ?? []).map((place) => ({ ...r, y: undefined, scale: undefined, ...place }))]);
};
/** the far meshes of all statues */
export const loadStatueModels = async (): Promise<ArrayBuffer> => (await fetch('./data/statues.bin')).arrayBuffer();

export interface Statues {
  group: THREE.Group;
  /** picks near or far shapes for a view */
  select: (view: { zoom: number; target: THREE.Vector3; azimuth: number; elevation: number }, hidden: (r: StatueRecord) => boolean, shown: StatueRecord | null, fine?: boolean) => void;
  /** whether its shape has arrived */
  here: (r: StatueRecord) => boolean;
  setNight: (glow: number) => void;
  pick: (ray: THREE.Raycaster) => { record: StatueRecord; distance: number } | null;
}

/** `arrived`: another shape can be shown; `far`: the ones for the view from afar, all at once */
export function buildStatues(records: StatueRecord[], models: Promise<ArrayBuffer>, arrived: (far?: THREE.Mesh[]) => void): Statues {
  const group = new THREE.Group();
  group.name = 'statues';
  // far meshes arrive in one file; near meshes one file per statue once the camera comes close; until then the far mesh stands in
  const slots: Array<{ r: StatueRecord; g: THREE.Group; far?: THREE.Mesh; near?: THREE.Mesh; loading?: boolean }> = [];

  for (const r of records) {
    const g = new THREE.Group();
    g.name = r.id;
    const a = THREE.MathUtils.degToRad(180 - r.facing);
    g.position.set(r.x, r.y ?? STREET_Y, r.z);
    g.rotation.y = a;
    g.scale.setScalar(r.scale ?? 1);
    slots.push({ r, g });
    g.updateMatrixWorld(true);
    group.add(g);
  }
  group.traverse((o) => {
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });

  const shapes = new Set<StatueRecord>();
  const place = (slot: (typeof slots)[number], bin: ArrayBuffer, lod: 0 | 1) => {
    const m = statueMesh(bin, slot.r.lods[lod], slot.r.id === 'herkules' ? 0.6 : undefined);
    m.userData.record = slot.r;
    m.updateMatrix();
    m.matrixAutoUpdate = false;
    slot.g.add(m);
    shapes.add(slot.r);
    m.updateMatrixWorld();
    return m;
  };
  models.then((bin) => {
    arrived(slots.map((slot) => (slot.far = place(slot, bin, 1))));
  });

  const nearFiles = new Map<string, Promise<ArrayBuffer>>();
  const loadNear = (slot: (typeof slots)[number]) => {
    slot.loading = true;
    const { id } = slot.r;
    if (!nearFiles.has(id)) nearFiles.set(id, fetch(`./data/statues/${id}.bin`).then((res) => res.arrayBuffer()));
    nearFiles
      .get(id)!
      .then((buf) => {
        slot.near = place(slot, buf, 0);
        arrived();
      })
      .catch(() => (slot.loading = false));
  };
  const select: Statues['select'] = ({ zoom, target, azimuth, elevation }, hidden, shown, fine = false) => {
    const close = zoom >= NEAR_ZOOM;
    // generous half view width in metres at this zoom
    const reach = 700 / zoom + 30;
    const back = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - elevation, azimuth);
    const from = new THREE.Vector3();
    for (const slot of slots) {
      // the finer shapes of the cathedral come with saints of their own; what else is on it is as dark as they are
      const { id } = slot.r, dom = fine && id.startsWith('dom-');
      slot.g.visible = !hidden(slot.r) && !(dom && id.startsWith('dom-heilige-'));
      // as seen on the screen: what is high up may stand far behind
      const inReach = close && from.copy(slot.g.position).sub(target).projectOnPlane(back).length() < reach;
      if (inReach && !slot.near && !slot.loading) loadNear(slot);
      const showNear = inReach && !!slot.near;
      if (slot.near) slot.near.visible = showNear;
      if (slot.far) slot.far.visible = !showNear;
      for (const m of [slot.far, slot.near]) if (m) m.material = slot.r === shown ? shownStatueMaterial : dom ? sootyStatueMaterial : statueMaterial;
    }
  };

  return {
    group,
    select,
    here: (r) => shapes.has(r),
    setNight: (glow) => void (statueGlow.value = glow),
    pick: (ray) => {
      const shown = slots.filter((slot) => slot.g.visible && !slot.r.fixed).map((slot) => (slot.near?.visible ? slot.near : slot.far)).filter((m) => !!m);
      const hit = ray.intersectObjects(shown, false)[0];
      return hit ? { record: hit.object.userData.record as StatueRecord, distance: hit.distance } : null;
    },
  };
}

/** Height of the statue's visual centre and its overall radius, in world metres. */
export function statueExtent(r: StatueRecord) {
  const l = r.lods[0];
  const s = r.scale ?? 1;
  const base = r.y ?? STREET_Y;
  if (r.close) return { midY: base + r.close[0], height: r.close[1], width: r.close[1] };
  return {
    midY: base + ((l.lo[1] + l.hi[1]) / 2) * s,
    height: (l.hi[1] - l.lo[1]) * s,
    width: Math.max(l.hi[0] - l.lo[0], l.hi[2] - l.lo[2]) * s,
  };
}

/**
 * Camera azimuth and elevation (degrees) that see the statue three-quarter from the front with the fewest rooftops in the way:
 * march sight lines across building footprints, trying bearings ever further from frontal, then steeper views for courtyards.
 */
export function bestView(r: StatueRecord, buildings: BuildingRecord[], tilt: number): { azimuth: number; elevation: number } {
  const { midY, height } = statueExtent(r);
  // sight lines to the middle and to the lower part, so plinth figures are not hidden behind eaves
  const aims = [midY, midY - height * 0.3];
  const reach = 120;
  const near = buildings.filter((b) => b.outer.some(([x, z]) => Math.hypot(x - r.x, z - r.z) < reach));
  const inside = (x: number, z: number, p: Array<[number, number]>) => {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  };
  const front = 180 - r.facing;
  let best = { azimuth: front, elevation: tilt };
  let bestCost = Infinity;
  for (const elevation of [tilt, tilt + 12, tilt + 24, tilt + 36]) {
    const t = Math.tan(THREE.MathUtils.degToRad(elevation));
    for (const off of [-28, 28, -14, 14, 0, -42, 42, -60, 60, -80, 80, -100, 100, -125, 125, -150, 150, 180]) {
      const az = THREE.MathUtils.degToRad(front + off);
      let blocked = 0;
      for (let d = 3; d < reach; d += 1.5) {
        const x = r.x + Math.sin(az) * d;
        const z = r.z + Math.cos(az) * d;
        for (const aim of aims) {
          const y = aim + d * t;
          if (near.some((b) => b.h + (b.roofH ?? 0) > y && b.minH < y && inside(x, z, b.outer) && !b.holes.some((h) => inside(x, z, h)))) blocked++;
        }
      }
      const cost = blocked * 12 + Math.abs(Math.abs(off) - 28) * 0.25 + (elevation - tilt) * 1.5;
      if (cost < bestCost) {
        bestCost = cost;
        best = { azimuth: front + off, elevation };
      }
    }
  }
  return best;
}
