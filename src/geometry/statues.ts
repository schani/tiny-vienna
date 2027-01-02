import { statueSwitchPixels } from './statueBytes';
import { statueReliefs } from './statueRelief';
import { sharedFile } from '../sharedFile';
import { cityFile, need } from '../need';
import * as THREE from 'three';
import { breath, due } from '../render/breath';
import { release } from '../render/compact';
import type { Horizon } from '../render/horizon';
import type { Area } from '../render/detail';
import type { BuildingRecord } from '../types';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { freyungStone, shownStatueMaterial, sootyStatueMaterial, statueMaterial, statueBytes, statueMesh, statueGlow, type StatueLod } from './statueMesh';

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
  partOf?: string;
  /** Independently packed figures sharing one placement, selection and LOD transition. */
  parts?: StatueRecord[];
}

// Restored ensembles retain less soot. Parliament's attic mixes Carrara marble
// and limestone (parlament.gv.at/aktuelles/news/archiv/j2021/037baustellenupdate).
// Use the catalogue group rather than assigning a quarry to each figure.
const finish = (r: StatueRecord) => r.series === 'Riesentor' && /^dom-(kopf-|kragtier|loewe-liegend|figur-|greif|samson)/.test(r.id) ? 'porch' :
  r.id === 'palmenhaus-brunnen' ? 'grotto' :
  r.id.startsWith('palmenhaus-girlande-') ? 'clean' : r.id === 'elisabeth-blumenschale' ? 'planter' : r.photo === 'elisabeth' ? 'bookmatched' :
  r.photo === 'josefsbrunnen' || r.photo === 'leopoldsbrunnen' || r.photo === 'jus-loewe' || r.photo === 'zeughausattika' || r.photo === 'parlament-attika' ? 'clean' : /\bzinc\b/i.test(r.about) ? 'zinc' : '';

/** Street level the plinths stand on. */
const STREET_Y = 0.2;

// The shallow Holdt relief shares the frame's limestone. Keep the cathedral lamps
// and soot, without the coarse granite grain of a freestanding monument.
const reliefStone = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
reliefStone.color.multiplyScalar(1.55);
reliefStone.onBeforeCompile = sootyStatueMaterial.onBeforeCompile;

/** Below this camera zoom the far meshes are drawn. */
const NEAR_ZOOM = 3.2;

export const loadStatueRecords = async (blob?: Blob | null): Promise<StatueRecord[]> => {
  const records: StatueRecord[] = JSON.parse(await (blob ?? await cityFile('statues.json')).text());
  const owners = new Map(records.filter(r => !r.partOf).map(r => [r.id, r]));
  for (const r of records) if (r.partOf) {
    const owner = owners.get(r.partOf);
    if (!owner) throw new Error('Missing statue for ' + r.id);
    (owner.parts ??= []).push(r);
  }
  return records.filter(r => !r.partOf).flatMap((r) => [r, ...(r.also ?? []).map((place) => ({ ...r, y: undefined, scale: undefined, ...place }))]);
};

/** bytes of a shape in memory, and in its file */
const bytesOf = (l: StatueLod) => l.n * 16 + l.i * (l.wide ? 4 : 2);
const codedOf = (l: StatueLod) => l.len.reduce((a, b) => a + b);
/** bytes of shapes that are held, on small devices less */
const HELD = Math.min(window.innerWidth, window.innerHeight) < 600 ? 3e7 : 7e7;
/** Statues that are fetched together (by unique mesh), and unneeded bytes between two that cost less than another request, and max bytes per range request. */
const TOGETHER = 256, BETWEEN = 65536, SPAN = 1.5e6;

let whole: Promise<ArrayBuffer> | null = null;
/** Part of the file with the far meshes. Servers that know no parts send all of it. */
async function farPart(from: number, to: number, urgent = false): Promise<ArrayBuffer> {
  if (whole) return (await whole).slice(from, to);
  return need('./data/statues.bin', async (res) => {
    if (res.status === 206) return res.arrayBuffer();
    const all = await res.arrayBuffer();
    whole ??= Promise.resolve(all);
    return all.slice(from, to);
  }, { headers: { Range: `bytes=${from}-${to - 1}` }, priority: urgent ? 'high' : 'low' });
}

export interface Statues {
  group: THREE.Group;
  /** picks near or far shapes for a view */
  select: (view: { camera?: THREE.PerspectiveCamera; horizon?: Horizon | null; zoom: number; target: THREE.Vector3; azimuth: number; elevation: number }, hidden: (r: StatueRecord) => boolean, shown: StatueRecord | null, fine?: boolean, skipDomSaints?: boolean, holdFar?: boolean) => void;
  /** Fetches the shapes that the views need, the first view first, then those around, and lets go of others when they become too many. `prefetch`: also fetch statues outside the current views. `nearOnly`: fetch only `views[0]` (near 80 m LOS). */
  look: (views: Array<{ x: number; z: number; area: Area }>, zoom: number, prefetch?: boolean, nearOnly?: boolean) => void;
  /** nothing is missing in the first two views last looked at */
  readonly fine: boolean;
  /** nothing is missing in `views[0]` (near 80 m LOS) */
  readonly nearFine: boolean;
  /** all visible near-80m statues from the last `select()` have their shapes */
  readonly nearReady: boolean;
  /** whether its shape has arrived */
  here: (r: StatueRecord) => boolean;
  setNight: (glow: number) => void;
  pick: (ray: THREE.Raycaster) => { record: StatueRecord; distance: number } | null;
}

interface Slot {
  r: StatueRecord;
  shape: StatueRecord;
  assembly?: Slot[];
  g: THREE.Group;
  centre: THREE.Vector3;
  bounds: THREE.Box3;
  /** World-space spacing divided by the allowed error in physical pixels. */
  detail: number;
  detailed?: boolean;
  far?: THREE.Mesh;
  near?: THREE.Mesh;
  loading?: boolean;
  /** the far mesh is on its way, or not to be asked for again before this time */
  asked?: number;
}

/** `arrived`: other shapes can be shown; `far`: the new ones for the view from afar; `gone`: meshes that were let go */
export function buildStatues(records: StatueRecord[], arrived: (far: THREE.Mesh[], gone: THREE.Mesh[], seen: boolean) => void): Statues {
  const group = new THREE.Group();
  group.name = 'statues';
  // far meshes lie in one file and are read from it by need; near meshes one file per statue once the camera comes close; until then the far mesh stands in
  const slots: Slot[] = [];

  for (const r of records) {
    const g = new THREE.Group();
    g.name = r.id;
    const a = THREE.MathUtils.degToRad(180 - r.facing);
    g.position.set(r.x, r.y ?? STREET_Y, r.z);
    g.rotation.y = a;
    g.scale.setScalar(r.scale ?? 1);
    g.updateMatrixWorld(true);
    const [near, far] = r.lods;
    const centre = new THREE.Vector3(...near.c).applyMatrix4(g.matrixWorld);
    const bounds = new THREE.Box3(new THREE.Vector3(...near.lo), new THREE.Vector3(...near.hi)).applyMatrix4(g.matrixWorld);
    const size = Math.max(...near.hi.map((v, i) => v - near.lo[i])) * g.scale.x;
    // A few flat reliefs have no far scan. Ask for them at 32 pixels across.
    const detail = size / statueSwitchPixels(far);
    const base: Slot = { r, shape: r, g, centre, bounds, detail };
    slots.push(base);
    if (r.parts) {
      const assembly = [base];
      for (const shape of r.parts) {
        const [l, coarse] = shape.lods;
        bounds.union(new THREE.Box3(new THREE.Vector3(...l.lo), new THREE.Vector3(...l.hi)).applyMatrix4(g.matrixWorld));
        const span = Math.max(...l.hi.map((v, i) => v - l.lo[i])) * g.scale.x;
        base.detail = Math.max(base.detail, span / statueSwitchPixels(coarse));
        const part = { r, shape, g, centre, bounds, detail };
        assembly.push(part);
        slots.push(part);
      }
      bounds.getCenter(centre);
      for (const s of assembly) {
        s.assembly = assembly;
        s.detail = base.detail;
      }
    }
    group.add(g);
  }
  group.traverse((o) => {
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });

  const standing = new Map(slots.map((slot) => [slot.r, slot]));
  let held = 0;
  const place = (slot: Slot, coded: Uint8Array, lod: 0 | 1) => {
    const l = slot.shape.lods[lod], m = statueMesh(statueBytes(coded, l), l, slot.r.id === 'herkules' ? 0.6 : undefined, finish(slot.r), lod === 0);
    m.userData.record = slot.r;
    m.updateMatrix();
    m.matrixAutoUpdate = false;
    m.visible = false;
    slot.g.add(m);
    m.updateMatrixWorld();
    m.userData.bytes = m.geometry.attributes.position.count * 20 + m.geometry.index!.array.byteLength;
    if (lod === 0) m.userData.bytes += statueReliefs(slot.shape.id, m, () => arrived([], [], true));
    held += m.userData.bytes;
    return m;
  };

  let busy = false, fine = false, nearFine = false, unseen = false, nearPending = 0, selectedOnce = false;
  /** the far meshes of some statues, neighbours in the file with one request; copies sharing one mesh are fetched and decoded once */
  const fetchFar = async (some: Slot[], seen: boolean, urgent: boolean) => {
    busy = true;
    // group by offset so `also` copies are downloaded and meshopt-decoded once
    const byOff = new Map<number, Slot[]>();
    for (const slot of some) {
      slot.asked = Infinity;
      const off = slot.shape.lods[1].off, list = byOff.get(off);
      if (list) list.push(slot);
      else byOff.set(off, [slot]);
    }
    const groups = [...byOff.entries()].sort((a, b) => a[0] - b[0]);
    const runs: Array<{ from: number; to: number; groups: Array<[number, Slot[]]> }> = [];
    for (const entry of groups) {
      const [off, list] = entry, l = list[0].shape.lods[1], last = runs[runs.length - 1], to = off + (l.packed ?? codedOf(l));
      if (last && off - last.to < BETWEEN && to - last.from <= SPAN) {
        last.to = Math.max(last.to, to);
        last.groups.push(entry);
      } else runs.push({ from: off, to, groups: [entry] });
    }
    // at most two range requests at a time so parts and data keep the rest of the line
    const queue = [...runs];
    const lane = async () => {
      for (let run = queue.shift(); run; run = queue.shift()) {
        const pending: Array<{ slot: Slot; mesh: THREE.Mesh; bytes: number }> = [];
        let failed = false;
        try {
          const [bin] = await Promise.all([farPart(run.from, run.to, urgent), MeshoptDecoder.ready]);
          for (const [off, list] of run.groups) {
            if (due()) await breath();
            const l = list[0].shape.lods[1];
            const block = new Uint8Array(bin, off - run.from, l.packed ?? codedOf(l));
            const coded = l.packed ? new Uint8Array(await new Response(new Blob([block]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) : block;
            const decoded = statueBytes(coded, l);
            const bytes = bytesOf(l);
            list.forEach((slot, idx) => {
              const m = statueMesh(idx ? decoded.slice(0) : decoded, l, slot.r.id === 'herkules' ? 0.6 : undefined, finish(slot.r), false);
              m.userData.record = slot.r;
              m.updateMatrix();
              m.matrixAutoUpdate = false;
              m.visible = false;
              pending.push({ slot, mesh: m, bytes });
            });
          }
        } catch {
          failed = true;
        }
        // Attach and hand over synchronously after all awaits so `look()` cannot
        // evict a mesh before `arrived()` adopts it into `detail`.
        const come: THREE.Mesh[] = [];
        for (const { slot, mesh, bytes } of pending) {
          if (slot.far) {
            mesh.geometry.dispose();
            continue;
          }
          slot.g.add(mesh);
          mesh.updateMatrixWorld();
          held += bytes;
          come.push((slot.far = mesh));
        }
        if (failed) {
          for (const [, list] of run.groups) for (const slot of list) if (!slot.far) slot.asked = performance.now() + 5000;
        }
        if (come.length) arrived(come, [], seen);
      }
    };
    await Promise.all([lane(), lane()]);
    busy = false;
  };
  const look: Statues['look'] = (views, zoom, prefetch = true, nearOnly = false) => {
    const now = performance.now();
    const ranked = slots.map((slot) => {
      const { position: p } = slot.g, l = slot.r.lods[0], size = slot.assembly ? slot.bounds.max.y - slot.bounds.min.y : Math.max(l.hi[0] - l.lo[0], l.hi[1] - l.lo[1]) * (slot.r.scale ?? 1);
      // what stands on a roof is seen beside the ground below it
      const k = size * zoom < 1.2 ? -1 : views.findIndex((v) => v.area(p.x, p.z, size + Math.max(0, p.y)));
      return { slot, k: k < 0 ? views.length : k, d: Math.hypot(p.x - views[0].x, p.z - views[0].z) };
    }).sort((a, b) => a.k - b.k || a.d - b.d);
    // flat reliefs have nothing to show from afar
    const missing = ranked.filter(({ slot }) => !slot.far && slot.shape.lods[1].n);
    nearFine = !missing.some(({ k }) => k === 0);
    fine = !missing.some(({ k }) => k < 2);
    if (!busy) {
      // before the opening view is ready fetch only what is in view (k < 2, or k < 1 when nearOnly); margin and off-screen statues follow once ready
      const limit = nearOnly ? 1 : prefetch ? views.length : 2;
      const due = missing.filter(({ slot, k }) => (slot.asked ?? 0) < now && (k < limit || (prefetch && !nearOnly && held < HELD * 0.8)));
      const urgent = due.length > 0 && due[0].k === 0;
      const seen = due.length > 0 && due[0].k < views.length;
      if (due.length) {
        const picked: Slot[] = [], offs = new Set<number>();
        for (const { slot, k } of due) {
          if (urgent ? k !== 0 : (k < views.length) !== seen) continue;
          const off = slot.shape.lods[1].off;
          if (!offs.has(off) && offs.size >= TOGETHER) continue;
          offs.add(off);
          picked.push(slot);
        }
        if (picked.length) {
          void fetchFar(picked, seen, urgent);
          unseen ||= !seen;
        }
      } else if (unseen) {
        // their shadows
        unseen = false;
        arrived([], [], true);
      }
    }
    if (held <= HELD) return;
    const gone: THREE.Mesh[] = [];
    for (const lod of ['near', 'far'] as const)
      for (let i = ranked.length - 1; i >= 0 && held > HELD * 0.9 && ranked[i].k === views.length; i--) {
        const { slot } = ranked[i], mesh = slot[lod];
        if (!mesh) continue;
        gone.push(mesh);
        held -= mesh.userData.bytes ?? bytesOf(slot.shape.lods[1]);
        slot[lod] = undefined;
        if (lod === 'near') slot.loading = false;
        else slot.asked = 0;
      }
    if (gone.length) arrived([], gone, false);
  };

  let told: ReturnType<typeof setTimeout> | undefined;
  const nearFiles = new Map<string, Promise<Uint8Array>>();
  let activeNear = 0, holdFarNear = false;
  let queuedNear: Array<{ slot: Slot; tier: number }> = [];
  /** one after the other: at the start of a walk many come at once */
  let placing: Promise<unknown> = Promise.resolve();
  const pumpNear = () => {
    for (let i = 0; i < queuedNear.length; ) {
      const { slot, tier } = queuedNear[i];
      if (slot.near || slot.loading) { queuedNear.splice(i, 1); continue; }
      if (holdFarNear && tier > 1) break;
      const cap = tier <= 1 ? 6 : 3;
      if (activeNear >= cap && !nearFiles.has(slot.shape.id)) {
        if (tier > 1) break;
        i++;
        continue;
      }
      queuedNear.splice(i, 1);
      loadNear(slot, tier <= 1 ? 'high' : 'low');
    }
  };
  const loadNear = (slot: (typeof slots)[number], priority: RequestPriority) => {
    slot.loading = true;
    const { id } = slot.shape;
    // those that stand in several places are asked for by all of them at once
    if (!nearFiles.has(id)) {
      activeNear++;
      nearFiles.set(id, nearShape(id, priority).finally(() => {
        activeNear--;
        nearFiles.delete(id);
        pumpNear();
      }));
    }
    nearFiles
      .get(id)!
      .then(async (buf) => {
        await (placing = placing.then(() => (due() ? breath() : undefined)).then(() => {
          const m = (slot.near = place(slot, buf, 0));
          const col = m.geometry.getAttribute('color');
          if (col) release(col);
        }).catch(() => (slot.loading = false)));
        // one new picture for all that come together
        told ??= setTimeout(() => {
          told = undefined;
          arrived([], [], true);
        }, holdFarNear ? 40 : 250);
      })
      .catch(() => (slot.loading = false));
  };
  const frustum = new THREE.Frustum(), projScreen = new THREE.Matrix4();
  const select: Statues['select'] = ({ camera, horizon, zoom, target, azimuth, elevation }, hidden, shown, fine = false, skipDomSaints = false, holdFar = false) => {
    const close = zoom >= NEAR_ZOOM;
    // generous half view width in metres at this zoom
    const reach = 700 / zoom + 30;
    const focal = camera ? window.innerHeight * window.devicePixelRatio / (2 * Math.tan(THREE.MathUtils.degToRad(camera.getEffectiveFOV()) / 2)) : 0;
    const back = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - elevation, azimuth);
    const from = new THREE.Vector3();
    if (camera) frustum.setFromProjectionMatrix(projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const wantNear: Array<{ slot: Slot; tier: number; score: number }> = [];
    let pending = 0;
    selectedOnce = true;
    for (const slot of slots) {
      // the finer shapes of the cathedral come with saints of their own; what else is on it is as dark as they are
      const { id } = slot.r, dom = fine && id.startsWith('dom-'), skipSaint = (fine || skipDomSaints) && id.startsWith('dom-heilige-');
      slot.g.visible = !hidden(slot.r) && !(dom && id.startsWith('dom-heilige-'));
      // The map projects onto a plane. In perspective a turn in place
      // changes neither the distance to the scan nor its projected spacing.
      let inReach: boolean, dist: number, inSight: boolean;
      if (camera) {
        dist = camera.position.distanceTo(slot.centre);
        const limit = slot.detail * focal;
        // Fetch ahead of the switch and retain detail on the way out.
        inReach = dist < limit + 18;
        slot.detailed = dist < limit + (slot.detailed ? 9 : 0);
        inSight = dist < 14 || frustum.intersectsBox(slot.bounds);
      } else {
        slot.detailed = undefined;
        dist = Math.hypot(slot.g.position.x - target.x, slot.g.position.z - target.z);
        inReach = close && from.copy(slot.g.position).sub(target).projectOnPlane(back).length() < reach;
        inSight = inReach;
      }
      // A turn may reveal any side of the street, but cannot reveal a scan
      // entirely behind another building. Keep its distant mesh available.
      const occluded = !!horizon?.hidesBox(slot.bounds);
      const isShown = slot.r === shown;
      const tier = isShown ? 0 : inSight && dist < 80 ? 1 : inSight ? 2 : 3;
      if (slot.g.visible && !skipSaint && !occluded) {
        if (tier <= 1 && ((slot.detailed ?? inReach) ? !slot.near : (slot.shape.lods[1].n > 0 && !slot.far))) pending++;
        if (inReach && !slot.near && !slot.loading) {
          wantNear.push({ slot, tier, score: dist / Math.max(0.5, slot.detail * 40) });
        }
      }
      // Both files can arrive on different frames. Keep the whole monument
      // at the previous resolution until its last figure can switch too.
      const ready = slot.assembly?.every(s => !!s.near) ?? !!slot.near;
      const coarse = slot.assembly?.every(s => !!s.far) ?? !!slot.far;
      const showNear = ready && ((slot.detailed ?? inReach) || (!!slot.assembly && !coarse));
      if (slot.near) slot.near.visible = showNear;
      if (slot.far) slot.far.visible = coarse && !showNear;
      const stone = id === 'dom-epitaph-nord' ? reliefStone : sootyStatueMaterial;
      const material = slot.r === shown ? shownStatueMaterial : dom ? stone : id === 'austriabrunnen' ? freyungStone : statueMaterial;
      if (slot.far) slot.far.material = material;
      if (slot.near) {
        if (Array.isArray(slot.near.material)) slot.near.material[0] = material;
        else slot.near.material = material;
      }
    }
    nearPending = pending;
    holdFarNear = holdFar;
    wantNear.sort((a, b) => a.tier - b.tier || a.score - b.score);
    queuedNear = wantNear.map(({ slot, tier }) => ({ slot, tier }));
    pumpNear();
  };

  return {
    group,
    select,
    look,
    get fine() {
      return fine;
    },
    get nearFine() {
      return nearFine;
    },
    get nearReady() {
      return selectedOnce && nearPending === 0 && !told;
    },
    here: (r) => {
      const slot = standing.get(r)!;
      return slot.assembly ? slot.assembly.every(s => !!s.far) || slot.assembly.every(s => !!s.near) : !!(slot.far || slot.near);
    },
    setNight: (glow) => void (statueGlow.value = glow),
    pick: (ray) => {
      const shown = slots.filter((slot) => slot.g.visible && !slot.r.fixed).map((slot) => (slot.near?.visible ? slot.near : slot.far)).filter((m): m is NonNullable<typeof m> => !!m?.visible);
      const hit = ray.intersectObjects(shown, false)[0];
      return hit ? { record: hit.object.userData.record as StatueRecord, distance: hit.distance } : null;
    },
  };
}

/** Height of the statue's visual centre and its overall radius, in world metres. */
export function statueExtent(r: StatueRecord) {
  const l = r.lods[0];
  const top = r.parts ? Math.max(l.hi[1], ...r.parts.map(p => p.lods[0].hi[1])) : l.hi[1];
  const s = r.scale ?? 1;
  const base = r.y ?? STREET_Y;
  if (r.close) return { midY: base + r.close[0], height: r.close[1], width: r.close[1] };
  return {
    midY: base + ((l.lo[1] + top) / 2) * s,
    height: (top - l.lo[1]) * s,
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

/** the fine shape of a statue; the published ones are compressed, see vite.config.ts */
async function nearShape(id: string, priority: RequestPriority = 'auto'): Promise<Uint8Array> {
  await MeshoptDecoder.ready;
  if (!import.meta.env.PROD) return need(`./data/statues/${id}.bin`, async (res) => new Uint8Array(await res.arrayBuffer()), { priority });
  return need('./data/statues/' + sharedFile('data/statues', id + '.bin') + '.gz', async (res) => {
    const bytes = new Uint8Array(await res.arrayBuffer());
    // some servers say `content-encoding: gzip` for such files, and the browser has unpacked them already
    if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  }, { priority });
}
