import { dropCachedParts } from './fileCache';
import { sharedFile } from './sharedFile';
import { cityFile, maybeGunzip, need } from './need';
import * as THREE from 'three';
import { G } from './render/shading';
import './style.css';
import type { BuildingRecord, CityData, FacadeRecord, LandmarkRecord, Mood, Pt2 } from './types';
import { IsometricCameraController } from './camera';
import { openPacked, packCover, showCover } from './geometry/cover';
import { ROAD, TRACK } from './geometry/life/grid';
import { meter } from './render/meter';
import { clearAround, Loading } from './poster';
import { ontoMap, OUTLINE_BOX } from './outline';
import { groupBuildings, landmarkOf } from './landmarks';
import { openRoofs, prepare, recordsOf, type ContextMeta } from './geometry/houseWorks';
import type { ShopData } from './geometry/shopfronts';
import { eavesMin, freeRoofs, roofKeys, roofTone, type Roofs } from './geometry/roofModel';
import { isStand } from './geometry/stands';
import { createCutaway, depthFor, patch, statueOwner } from './geometry/cutaway';
import type { Panel } from './geometry/press';
import { indexFootprints } from './geometry/footprints';
import type { RoadsDetail } from './geometry/streets';
import { readRoads } from './geometry/roadsPack';
import type { StreetscapeData } from './geometry/streetscape';
import { rememberEntrances } from './geometry/entranceWalk';
import { stairwell } from './geometry/stairwell';
import { setLifeView } from './geometry/life/kit';
import { bodyPixels, peopleFrom } from './geometry/life/bodyMesh';
import { rideView } from './geometry/life/ride';
import { dressShopFolk } from './geometry/shopFolk';
import { citizensNearReady, dressCitizens, holdBackgroundCitizens, loadCitizens, shapeCitizens } from './geometry/life/citizens';
import { loadDogs } from './geometry/life/dogs';
import { buildLivingCity, type FollowMode } from './geometry/living';
import { buildTrees } from './geometry/trees';
import { preloadFlora } from './geometry/flora/load';
import { LANDMARK_FILES, landmarkSections, REPLACED } from './geometry/heroes';
import { Builders } from './geometry/builders';
import { grounds, placesOf, Sections, share, squares, type Host, type Section, type View } from './geometry/sections';
import { fetchKept, keep, keptParts, tidy } from './geometry/store';
import type { Built, FileName, Files, Work } from './geometry/works';
import heroRecords from './geometry/replaced.json';
import { buildScenes } from './geometry/scenes';
import { isYew } from './geometry/elisabethPlan';
import { clockClearing } from './geometry/scenes/flowerClock';
import { plantTerrace } from './geometry/scenes/pelargoniums';
import { volksgarten } from './geometry/scenes/roses';
import { grillparzer } from './geometry/scenes/grillparzer';
import { pools } from './geometry/scenes/pools';
import type { Christmas } from './geometry/christmas';
import { groundedModels } from './geometry/onGround';
import { buildingBase, getRelief, fixedLift, groundHeight, landmarkLift, layFoundations, levelUnder, loadTerrain, raisedRecords, standingLift, trueGroundUnder } from './geometry/terrain';
import { bestView, buildStatues, loadStatueRecords, statueExtent, type StatueRecord } from './geometry/statues';
import { Pipeline } from './postprocess/pipeline';
import { Atmosphere } from './render/atmosphere';
import { FAR_ZOOM } from './render/detail';
import { Canvases } from './render/canvases';
import { coarseness, Shaper } from './render/shapes';
import type { Area } from './render/detail';
import { Courier } from './render/courier';
import { cloudOpening } from './render/cloudOpening';
import { startClouds } from './render/cumulus';
import { seenFrom, Stage } from './render/stage';
import { floodlight } from './render/floodlights';
import type { TrafficData } from './geometry/life/types';
import { createLightGrid } from './render/lightGrid';
import { gardenPath } from './geometry/gardenPaths';
import type { Gaze, Turf } from './geometry/turf';
import { compiled, setProgramsLive, unify } from './render/programs';
import { sampleMaterials } from './render/samples';
import { fetchScans, SCANS } from './render/scans';
import { breath, due } from './render/breath';
import type { GridLamp } from './render/lightGrid';
import { eveningAt, seasonOf, type Season, type Weather } from './render/sky';
import { painted, resolveWallColor } from './palette';
import type { Satellite } from './satellite';
import type { Tour } from './tour';
import { palmenhaus } from './geometry/palmenhaus';
import { glasshouseEyes } from './geometry/palmenhaus/eyes';
import { PALMENHAUS_ID } from './geometry/terrace';
import type { StreetRuntime } from './streetMode';
import { Shipment } from './geometry/shipped';

/** stacks that smoke */
const SMOKING = 140;

const unflat = (a: number[]): Pt2[] => {
  const out: Pt2[] = [];
  for (let i = 0; i < a.length; i += 2) out.push([a[i], a[i + 1]]);
  return out;
};
const pip = (x: number, z: number, ring: Pt2[]): boolean => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi) inside = !inside;
  }
  return inside;
};
const inRing = (x: number, z: number, r: number[]): boolean => {
  let inside = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1] + 1e-12) + r[i]) inside = !inside;
  return inside;
};
function initStairLevels(data: StreetscapeData | null, roads: RoadsDetail | null): void {
  if (!data) return;
  if (roads) {
    const stations = data.stairwells.map((s) => {
      const [hx, hz] = stairwell(s, data.pavilions).at(-0.12);
      s.level = 0.2;
      return { s, hx, hz };
    });
    for (const surface of roads.surfaces) {
      const y = surface[2], ring = surface[4];
      if (y <= 0.2 || !ring) continue;
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let j = 0; j < ring.length; j += 2) {
        x0 = Math.min(x0, ring[j]); x1 = Math.max(x1, ring[j]);
        z0 = Math.min(z0, ring[j + 1]); z1 = Math.max(z1, ring[j + 1]);
      }
      for (const t of stations) {
        if (y <= (t.s.level ?? 0.2) || t.hx < x0 || t.hx > x1 || t.hz < z0 || t.hz > z1) continue;
        if (inRing(t.hx, t.hz, ring) && !surface.slice(5).some((h) => inRing(t.hx, t.hz, h as number[]))) t.s.level = y;
      }
    }
  }
  rememberEntrances(data);
}

async function init() {
  const builders = new Builders();
  const shaper = new Shaper();
  const canvas = document.getElementById('scene') as HTMLCanvasElement;
  const controller = new IsometricCameraController(canvas, ontoMap, groundHeight);
  const loading = new Loading(controller);
  const landmarksEl = document.getElementById('landmarks')!;
  const inspectorEl = document.getElementById('inspector')!;
  const inspKicker = document.getElementById('insp-kicker')!;
  const inspTitle = document.getElementById('insp-title')!;
  const inspDesc = document.getElementById('insp-desc')!;
  const inspMeta = document.getElementById('insp-meta')!;

  const params = new URLSearchParams(location.search);
  // Preload street/hall chunk early when a direct walking or close link is opened.
  const eagerStreetMod = params.has('walk') || params.has('x') || params.has('view') ? import('./streetMode') : null;
  // for checks on small machines: only the houses within so many metres of the view, ?x=…&z=…&around=200
  const around = ['x', 'z', 'around'].map((k) => Number(params.get(k)));
  const near = around[2] ? around : null;
  const cell = coarseness();
  const mark = `${cell} ${near ?? ''}`, baking = params.has('bake');

  // Kick off startup fetches in critical-first order without waiting on a single barrier.
  const coreNames: Record<Exclude<FileName, 'traffic' | 'shops'>, string> = {
    city: 'innere-stadt.json',
    roads: __BUILD__ ? 'roads-detail.bin' : 'roads-detail.json',
    cover: 'cover.bin',
    roofs: 'roofs.bin',
    statues: 'statues.json',
    streetscape: 'streetscape.json',
    meta: 'context-meta.json',
    facades: 'facades.json',
    ridges: 'ridges.json',
  };
  const fetchCity = (f: string) =>
    cityFile(f).catch(() => null).then((file) => {
      loading.add(0.01);
      return file;
    });
  const filePs = Object.fromEntries(Object.entries(coreNames).map(([k, f]) => [k, fetchCity(f)])) as Record<FileName, Promise<Blob | null>>;
  const terrainP = loadTerrain();
  // Defer traffic.json (1.4 MB) and shops.json (766 KB, only needed on click/local build) until critical map files are queued.
  filePs.traffic = fetchCity('traffic.json');
  filePs.shops = filePs.roads.then(() => fetchCity('shops.json'));
  const figures = Promise.all([loadDogs('./data/'), loadCitizens('./data/', params.has('walk'))]);
  let views: Record<string, [number, number]> = {};
  let viewsLoadP: Promise<Record<string, [number, number]>> | null = null;
  const loadViews = () => (viewsLoadP ??= need('./data/statue-views.json', (r) => r.json() as Promise<Record<string, [number, number]>>).then((v) => (views = v)).catch(() => views));
  if (params.has('statue')) void loadViews();
  let shopsData: ShopData | null = null;
  let shopsLoadP: Promise<ShopData | null> | null = null;
  const loadShops = () => (shopsLoadP ??= filePs.shops.then(async (f) => (shopsData = f ? (JSON.parse(await f.text()) as ShopData) : null)));

  const patchesP = filePs.cover.then((file) => (file ? packCover(file) : null));
  // after an earlier visit the workers find all (or some) of their work done, and need not re-download cached parts
  const keptP = Promise.all([fetchKept(`whole ${cell}`).then(Boolean), baking ? Promise.resolve(new Set<string>()) : keptParts(mark)]);
  const shipmentP = keptP.then(async ([again, kept]) => {
    if (kept.size) builders.haveCached(kept);
    if (again || baking || builders.alone) return null;
    return Shipment.open(mark, loading.covers, (share) => loading.add(0.1 * share), kept);
  });

  // Create the WebGL context, courier and scene immediately while files download.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  // in production builds skip synchronous getShaderInfoLog / getProgramInfoLog IPC round-trips on every program
  renderer.debug.checkShaderErrors = !__BUILD__;
  meter(renderer);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // what the page has to ask the driver comes before the driver gets work: later each answer would take until that is done
  renderer.capabilities.getMaxAnisotropy();
  for (const name of ['WEBGL_compressed_texture_s3tc', 'WEBGL_compressed_texture_s3tc_srgb', 'WEBGL_compressed_texture_astc', 'EXT_texture_compression_bptc', 'EXT_texture_filter_anisotropic', 'EXT_color_buffer_float', 'WEBGL_multi_draw']) renderer.extensions.has(name);
  const courier = new Courier(renderer);

  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  scene.add(sun);
  const skyLight = new THREE.HemisphereLight();
  scene.add(skyLight);
  const fill = new THREE.DirectionalLight('#b9d4f2');
  fill.position.set(340, 260, -300);
  scene.add(fill);
  scene.fog = new THREE.FogExp2(0xffffff, 0.0002);

  // Start uploading roof cover as soon as cover.worker finishes, in parallel with map parsing.
  const covered = baking
    ? Promise.resolve()
    : Promise.all([keptP, patchesP]).then(([[again], patches]) => (patches ? showCover(renderer, Promise.resolve(patches), !again) : undefined));
  void shipmentP.then((ship) => { if (ship) builders.receive(ship, covered); });

  const readFile = async <T,>(p: Promise<Blob | null>, none: T): Promise<T> => {
    const f = await p;
    return f ? (JSON.parse(await f.text()) as T) : none;
  };
  const roadsDetailP = filePs.roads.then((f) => readRoads(f));
  const dataP = readFile<CityData>(filePs.city, null!);
  // Begin flora fetches & 4-worker DXT5 squeezing once the two largest startup files land.
  if (!baking) void Promise.all([filePs.city, filePs.roads]).then(() => preloadFlora(renderer, './data/'));

  let [roadsDetail] = await Promise.all([roadsDetailP, courier.ready]);
  const pipeline = new Pipeline(renderer, roadsDetail?.features.plate?.side);
  /** on foot everything is drawn anew in each frame: slower devices then get a coarser picture */
  let thrift = 0;
  const fit = () => pipeline.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio, thrift);
  fit();

  // the driver compiles the common shader programs while the remaining city files parse
  const samples = new THREE.Scene();
  samples.add(sampleMaterials());
  unify(samples, patch, depthFor);
  samples.traverse((o) => o.userData.tagged && patch((o as THREE.Mesh).material as THREE.Material));
  scene.add(samples);
  pipeline.prepare(scene, new THREE.OrthographicCamera());
  scene.remove(samples);

  const data = await dataP;
  await breath();
  const [statueRecords, metaLoaded, ridges, facadesLoaded, streetscape, roofsBuf] = await Promise.all([
    filePs.statues.then(loadStatueRecords),
    readFile<ContextMeta>(filePs.meta, []),
    readFile<Roofs['ridges']>(filePs.ridges, {}),
    readFile<Record<string, FacadeRecord>>(filePs.facades, {}).then(painted),
    readFile<StreetscapeData | null>(filePs.streetscape, null),
    filePs.roofs.then(async (f) => (f ? maybeGunzip(await f.arrayBuffer()) : null)),
    terrainP,
  ]);
  let contextMeta: ContextMeta | null = metaLoaded;
  let facades: Record<string, FacadeRecord> | null = facadesLoaded;
  let streetscapeRef: StreetscapeData | null = streetscape;
  initStairLevels(streetscapeRef, roadsDetail);
  let roofs: Roofs | null = openRoofs(roofsBuf, ridges);
  loading.add(0, 'Building the city…');
  prepare(data, roadsDetail, near, REPLACED);
  // the landmarks with a file of their own are listed like the others
  for (const [id, f] of LANDMARK_FILES) {
    const { lat, lon } = data.meta.center, [x, z] = f.at;
    data.landmarks.push({ id, name: f.title, subtitle: f.kicker, description: f.about, x, z, view: f.view, lat: lat - z / 111320, lon: lon + x / (111320 * Math.cos((lat * Math.PI) / 180)) });
  }
  if (builders.alone) {
    const ss = await import('./geometry/streetscape');
    ss.setStreetscapeData(streetscapeRef, roadsDetail);
    ss.setStreetscapeSurfaces(roadsDetail, data.parks);
  }

  if (due()) await breath();
  const freezeStatic = (obj: THREE.Object3D) => {
    obj.traverse((child) => {
      if ((child as THREE.InstancedMesh).isInstancedMesh) return;
      child.updateMatrix();
      child.matrixAutoUpdate = false;
    });
  };

  // the city model's buildings, then the blocks at the map edge
  const { records, buildings: allBuildings } = recordsOf(data, roadsDetail?.context, contextMeta, roofs);
  contextMeta = null;
  if (due()) await breath();
  const footprints = indexFootprints(allBuildings);
  if (due()) await breath();
  const groupOf = groupBuildings(allBuildings, footprints.at);
  // landmarks are modelled on the true ground
  trueGroundUnder(groundedModels(LANDMARK_FILES, REPLACED, allBuildings, groupOf));
  if (due()) await breath();
  const onGround = statueRecords.filter((r) => !r.fixed && !r.wall && (r.y ?? 0) < 2);
  levelUnder(onGround.map((r) => ({ x: r.x, z: r.z, r: statueExtent(r).width / 2 })));
  levelUnder(pools);
  if (due()) await breath();
  await layFoundations(allBuildings, footprints, groupOf);

  if (due()) await breath();
  // the ordinary houses; OSM plinth stubs under statues are left out, the sculpted pedestals replace them
  const isStatuePlinth = (b: BuildingRecord) => {
    if (b.name === 'Mahnmal gegen Krieg und Faschismus') return true;
    if (b.h > 4) return false;
    const xs = b.outer.map((p) => p[0]);
    const zs = b.outer.map((p) => p[1]);
    if (Math.max(...xs) - Math.min(...xs) > 4 || Math.max(...zs) - Math.min(...zs) > 4) return false;
    return statueRecords.some((r) => r.x > Math.min(...xs) - 1 && r.x < Math.max(...xs) + 1 && r.z > Math.min(...zs) - 1 && r.z < Math.max(...zs) + 1);
  };
  const heroSkipIds = new Set(REPLACED);
  const skip = new Set(records.flatMap((b, i) => (heroSkipIds.has(b.id) || isStatuePlinth(b) || facades?.[b.id]?.copyOf || isStand(b) ? [i] : [])));
  const clearings = statueRecords.filter((r) => r.clear).map((r) => ({ x: r.x, z: r.z, r: r.clear! }));
  clearings.push(clockClearing);
  if (due()) await breath();
  const landmarks = landmarkSections();
  share(landmarks, records, records.flatMap((b, i) => (heroSkipIds.has(b.id) ? [i] : [])));
  const everywhere = { x: 0, z: 0, reach: 1e4, records: [] };
  const list: Section[] = [{ work: { kind: 'shops', id: 'shops' }, ...everywhere }, { work: { kind: 'furniture', id: 'furniture' }, ...everywhere }, { work: { kind: 'walk', id: 'walk' }, ...everywhere }, ...grounds(roadsDetail), ...squares(records, skip), ...landmarks];
  const filesAllP = Promise.all(Object.entries(filePs).map(async ([k, p]) => [k, await p] as const)).then((entries) => Object.fromEntries(entries) as Files);
  const workersReady = Promise.all([filesAllP, keptP, shipmentP]).then(([files, [again], ship]) => {
    builders.tell({ do: 'open', files, around: near, landmarks: REPLACED, fonts: new URL('./fonts/', location.href).href, now: !again && !ship });
    builders.tell({ do: 'site', site: { relief: getRelief(), skip, replaced: REPLACED, clearings, cell, mark } });
  });
  if (baking) {
    await workersReady;
    const patches = await patchesP;
    if (patches) await openPacked(Promise.resolve(patches));
    return (await import('./geometry/bake')).bake(builders, list, mark, (s) => clearAround(controller.state, placesOf(s)), (wide) => seenFrom(controller.state, wide, 20));
  }
  if (builders.alone) await workersReady;
  void tidy();
  // messages only reach a new worker once the page has been idle for a moment
  await new Promise((r) => setTimeout(r));
  if (due()) await breath();
  const raisedBuildings = raisedRecords(allBuildings);

  // statues on or against a facade go with their building
  const wallOf = new Map(statueRecords.map((r) => [r, r.wall ? allBuildings.findIndex((b) => b.id === r.wall) : footprints.nearest(r.x, r.z, 2.5)]));
  for (const r of statueRecords) {
    const y = r.y ?? 0.2;
    const wall = wallOf.get(r)!;
    wallOf.set(r, statueOwner(r, wall, footprints));
    const host = wall < 0 && y > 2 ? footprints.nearest(r.x, r.z, 24) : wall;
    // on a garden wall that came with a landmark: as high as that
    const own = r.wall && wall < 0 ? landmarkLift(r.wall) : undefined;
    r.y = y + (own ?? (host >= 0 ? fixedLift(host, r.x, y, r.z) : standingLift(r.x, y, r.z)));
  }

  if (due()) await breath();
  // buildings that hide the street squash flat; props and leftovers find their building by position
  const cutaway = createCutaway(allBuildings, footprints, groupOf, (i) => allBuildings[i].name.startsWith('Stephansdom') || isStand(allBuildings[i]), (i) => floodlight(allBuildings[i]), (i) => (allBuildings[i].name.startsWith('Stephansdom') ? 0 : heroSkipIds.has(allBuildings[i].id) ? 0.5 : 1));
  if (due()) await breath();
  const scenes = buildScenes(data, streetscapeRef, statueRecords, renderer);
  streetscapeRef = null;
  scene.add(scenes.group);
  let shownStatue: StatueRecord | null = null;
  const statueHidden = (r: StatueRecord) => r !== shownStatue && cutaway.isFlat(wallOf.get(r)!);
  const fountainHidden = (r: StatueRecord) => !statues.here(r) || statueHidden(r);

  let stage: Stage | null = null;
  if (due()) await breath();
  // 1. What needs little time, trees first; the driver compiles its programs meanwhile
  const trees = buildTrees(data.trees.filter((tr) => !isYew(tr) && !clearings.some((c) => Math.hypot(tr.x - c.x, tr.z - c.z) < c.r)), (t) =>
    t.y ? buildingBase(footprints.nearest(t.x, t.z, 24)) : groundHeight(t.x, t.z) + (t.off ?? 0),
    (x, z) => footprints.at(x, z).length > 0,
    data.roads
  );
  scene.add(trees.group, trees.litter);
  const leaves = trees.load(renderer, './data/').catch((e: unknown) => console.warn('no leaves', e));
  freezeStatic(trees.group);

  if (due()) await breath();
  const statues = buildStatues(statueRecords, (far, gone, seen) => {
    stage?.welcome(far, seen);
    stage?.release(gone);
  });
  scene.add(statues.group);

  if (due()) await breath();
  // 2. Living Vienna (trams, Fiakers, cars, pedestrians, pond ducks, pigeons, chimney smoke)
  type Streets = Pick<Built, 'seats' | 'chairs' | 'walk'>;
  let laid!: (g: Streets) => void;
  const streets = {} as Partial<Record<Work['kind'], Built>>;
  const living = buildLivingCity(data, readFile<TrafficData | null>(filePs.traffic, null), figures, new Promise<Streets>((done) => (laid = done)), (finer) => (finer ? stage?.refined() : stage?.touch('shape')));
  const palms = palmenhaus(renderer, buildingBase(allBuildings.findIndex(b => b.id === PALMENHAUS_ID)), living, () => atmosphere.season === 'winter');
  scene.add(living.group, palms.group);

  if (due()) await breath();
  cutaway.adopt(scene);
  if (due()) await breath();
  pipeline.prepare(scene, controller.camera);
  await breath();

  // 3. The houses, the landmarks and the ground arrive from the workers, part by part
  /** what blocks light: houses and landmarks */
  const masses = new THREE.Group();
  const paving = new THREE.Group();
  const dom = new THREE.Group();
  masses.add(dom);
  scene.add(masses, paving);
  let createHighlight: ((buildings: BuildingRecord[], indices: number[]) => THREE.Mesh) | null = null;
  let highlightP: Promise<(buildings: BuildingRecord[], indices: number[]) => THREE.Mesh> | null = null;
  const loadHighlighter = () => (highlightP ??= import('./geometry/highlighter').then((m) => (createHighlight = m.createHighlighter(records))));
  /** what lights up in the evening */
  const lit = { windows: new Set<THREE.MeshStandardMaterial>(), hero: new Set<THREE.MeshStandardMaterial>(), globes: new Set<THREE.MeshStandardMaterial>(), halos: new Set<THREE.MeshBasicMaterial>(), posters: new Set<THREE.MeshStandardMaterial>(), nightly: new Set<THREE.MeshStandardMaterial>() };
  /** what comes and goes with the year */
  const dressed: THREE.Mesh[] = [];
  const lamps: GridLamp[] = [];
  const steam: Built['steam'] = [], chimneys: Built['chimneys'] = [];
  const skipped = new Set<string>();

  const { x0, z0, x1, z1 } = OUTLINE_BOX;
  const grid = createLightGrid(renderer, scene, {
    box: new THREE.Vector4(x0 - 12, z0 - 12, x1 - x0 + 24, z1 - z0 + 24),
    solid: masses,
    trees: data.trees,
    floor: paving,
    ground: groundHeight,
    coarsen: () => stage?.coarsen(),
    walls: allBuildings.map((b) => ({ outer: b.outer, color: facades?.[b.id]?.wall ?? `#${resolveWallColor(b).getHexString()}` })),
  });
  let christmas: Christmas | null = null;

  renderer.shadowMap.autoUpdate = false;
  // most of the city lies only on the graphics card: allow context restore so the page reloads cleanly
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  controller.depthAt = (x, y) => pipeline.depthAt(x, y);

  let isDark: boolean | null = null;
  /** sets everything that glows to the light of the hour */
  const shine = (l: { windows: number; lamps: number; night: number }) => {
    for (const m of lit.nightly) m.emissiveIntensity = m.userData.night[l.night > 0.4 ? 1 : 0];
    for (const m of lit.windows) m.emissiveIntensity = l.windows;
    for (const m of lit.hero) m.emissiveIntensity = l.windows * 0.9 * (m.userData.share ?? 1);
    for (const m of lit.globes) m.emissiveIntensity = l.lamps;
    for (const m of lit.posters) m.emissiveIntensity = 0.05 + Math.min(1, l.lamps / 2.6);
    for (const m of lit.halos) m.opacity = l.lamps > 0.3 ? 0.07 : 0;
  };
  const atmosphere = new Atmosphere(scene, { sun, sky: skyLight, fill }, grid, pipeline, (l, a) => {
    shine(l);
    statues.setNight(l.statues);
    living.setHour(a.clock);
    scenes.set({ night: l.night, hour: a.clock, season: a.season, weather: a.weather, wind: G.gAir.value.z });
    christmas?.setNight(THREE.MathUtils.clamp(l.lamps, 0, 1));
    const dark = l.night > 0.4;
    if (dark === isDark) return;
    isDark = dark;
    living.setNightMode(dark);
  });
  if (due()) await breath();
  const canvases = new Canvases(renderer);

  /** grass near whoever looks closely; made when somebody does */
  const blades = new THREE.Group();
  const lawns = roadsDetail?.surfaces.filter(([t, m, y]) => (m === 'WI' && t !== 'BL') || gardenPath(m, y)) ?? [];
  let turf: Turf | null | undefined;
  const mow = (gaze: Omit<Gaze, 'season'> | null) => {
    // Turf starts with zero instances. Even that empty draw can block
    // on a shader before compiled() has heard back from the driver.
    blades.visible = !!gaze && !!turf;
    const ways = gaze && living.grid();
    if (!ways) return;
    if (turf === undefined) {
      turf = null;
      void Promise.all([import('./geometry/turf'), ensureStreet().then((s) => s.loadBelow())]).then(async ([m]) => {
        const made = new m.Turf(blades, { ...data, lawns }, ways);
        pipeline.prepare(scene, controller.camera, blades);
        await compiled(renderer);
        turf = made;
      });
    }
    turf?.update({ ...gaze, season: atmosphere.season });
    G.gBlades.value = turf ? gaze.high : 0;
  };

  const highlights = new THREE.Group();
  highlights.add(trees.stumps);
  scene.add(highlights);
  const seasonal = new THREE.Group();
  scene.add(seasonal);
  grillparzer(seasonal);
  const roses = volksgarten(seasonal, data.trees);
  roses(atmosphere.season);
  const pelargoniums = plantTerrace(seasonal, statueRecords);
  pelargoniums(atmosphere.season);
  const stageParts: { still: THREE.Object3D[]; grove: THREE.Object3D; moving: THREE.Object3D[]; beyond?: THREE.Group } = {
    still: [masses, paving, statues.group, trees.litter, seasonal, living.parked],
    grove: trees.group,
    moving: [living.group, palms.group, scenes.group, highlights, blades],
  };
  let street: StreetRuntime | null = null;
  let streetInitP: Promise<StreetRuntime> | null = null;
  let pendingPanels: Panel[] = [];
  let eavesCache: Array<number[] | null> | null = null;
  const mapCanvas = document.getElementById('minimap') as HTMLCanvasElement;
  let walkTarget: { x: number; z: number; azimuth: number } | null = null;
  let placeStart = false;
  let holdingVeil = false;
  const nearDom = (x: number, z: number) => Math.hypot(x - 205, z + 285) < 210;
  const walkCone = (x: number, z: number, azimuth: number, reach = 80): Area => {
    const fx = -Math.sin(azimuth), fz = -Math.cos(azimuth);
    return (px, pz, r) => {
      const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz);
      return d - r < 22 || (d - r < reach && dx * fx + dz * fz > 0.35 * d - r * 1.25);
    };
  };
  const placeNear = (s: typeof controller.state, aspect: number, reach = 80): Area => {
    const seen = seenFrom(s, aspect, 12);
    return (px, pz, r) => seen(px, pz, r) && Math.hypot(px - s.target.x, pz - s.target.z) - r < reach;
  };
  const painter = (stage = new Stage(
    renderer,
    scene,
    { sun, sky: skyLight, fill, direction: atmosphere.light, solar: atmosphere.sunDir },
    stageParts,
    controller,
    () => pipeline.grid,
    (v, fine) => {
      const walking = !!street?.walk.on;
      statues.select(walking ? { ...v, camera: street!.walk.camera, horizon: stage?.horizon } : v, statueHidden, shownStatue, fine, walking && (street!.facade.active || nearDom(street!.walk.at.x, street!.walk.at.z)), holdingVeil);
      living.settleParked(v.zoom, v.target);
    },
    cutaway,
    shaper,
    courier
  ));

  const wear = (m: THREE.Mesh) => {
    m.userData.off = !m.userData.seasons.includes(atmosphere.season);
    m.visible = !m.userData.off;
  };
  /** SMOKING of the stacks smoke, spread over the city */
  const rise = () => {
    const n = Math.min(SMOKING, chimneys.length);
    living.rise(steam, Array.from({ length: n }, (_, i) => chimneys[Math.floor(((i + 0.5) * chimneys.length) / n)]).map((c) => ({ ...c, hidden: () => cutaway.isFlat(c.building) })));
  };
  let stands: Map<Section, THREE.Mesh> | null = null;
  let shown = false;
  /** when each part came, for the painter */
  const joined = new Map<Section, number>();
  const canvasSize = () => window.innerWidth / Math.max(1, window.innerHeight);
  const host: Host = {
    land: ({ work }, b, group, materials) => {
      const put = (to: Set<never>, from: number[]) => from.forEach((i) => to.add(materials[i] as never));
      put(lit.windows as Set<never>, b.windows);
      put(lit.hero as Set<never>, b.hero);
      put(lit.globes as Set<never>, b.globes);
      put(lit.halos as Set<never>, b.halos);
      for (const m of materials as THREE.MeshStandardMaterial[]) {
        if (m.userData.night) lit.nightly.add(m);
        if (m.userData.poster) lit.posters.add(m);
      }
      cutaway.adopt(group);
      group.traverse((o) => {
        if (!o.userData.seasons) return;
        dressed.push(o as THREE.Mesh);
        wear(o as THREE.Mesh);
      });
      (work.kind === 'ground' || work.kind === 'furniture' ? paving : work.id.startsWith('stephansdom/') ? dom : masses).add(group);
      group.updateMatrixWorld(true);
      const section = list.find((s) => s.work === work)!;
      joined.set(section, painter.join(group, stands?.get(section)));
      stands?.delete(section);
      lamps.push(...b.lamps);
      steam.push(...b.steam);
      chimneys.push(...b.chimneys);
      b.replaced.forEach((id) => skipped.add(id));
      if (work.kind === 'furniture' || work.kind === 'walk') {
        if (b.panels) {
          if (street) street.streetPanels(b.panels);
          else pendingPanels = b.panels;
        }
        streets[work.kind] = b;
        if (streets.furniture && streets.walk) {
          laid({ ...streets.furniture, walk: streets.walk.walk });
          delete streets.furniture;
          delete streets.walk;
        }
      }
      if (shown) shine(atmosphere.look);
      pipeline.prepare(scene, controller.camera, group);
    },
    furnish: (batch) => painter.furnish(batch),
    strip: (piece) => painter.strip(piece),
    hang: (picture, pixels, small, seen) => painter.hang(picture, pixels, small, seen),
    views: (): View[] => {
      const walking = !!street?.walk.on;
      if (walking || walkTarget) {
        const { x, z } = walking ? street!.walk.at : walkTarget!, azimuth = walking ? street!.walk.azimuth : walkTarget!.azimuth;
        const disc = (reach: number) => (px: number, pz: number, r: number) => Math.hypot(px - x, pz - z) < reach + r;
        // the picture is about as high as it is far away
        const dot = (far: number) => far * painter.dot(660);
        // Facade replaces the cathedral's outside within its fetch zone on foot
        const skip = nearDom(x, z) ? (s: Section) => s.work.id.startsWith('stephansdom/') : undefined;
        let fx = -Math.sin(azimuth), fz = -Math.cos(azimuth);
        let eyeY = groundHeight(x, z) + 1.9;
        if (walking) {
          const e = street!.walk.camera.matrixWorld.elements, flat = Math.hypot(e[8], e[10]) || 1;
          fx = -e[8] / flat;
          fz = -e[10] / flat;
          eyeY = street!.walk.camera.position.y;
        }
        const far = !loading.over && street ? street.skyline(x, eyeY, z, fx, fz, canvasSize()) : undefined;
        const cone: View = { x, z, near: true, area: walkCone(x, z, Math.atan2(-fx, -fz), 80), far, pixel: 0, dot, skip, ahead: [fx, fz] };
        const around = (radius: number, pixel: number): View => ({ x, z, near: true, radius, area: disc(radius), pixel, dot, skip });
        return [cone, around(145, 0), around(220, 0.1)];
      }
      const aspect = canvasSize();
      const look = (s: typeof controller.state, slack: number): View => ({ x: s.target.x, z: s.target.z, near: s.zoom > FAR_ZOOM * 0.85, area: seenFrom(s, aspect, slack), pixel: 1 / painter.sharpness(s.zoom), dot: () => painter.dot(s.zoom) });
      if (shownStatue || (placeStart && !loading.over)) {
        const focus = shownStatue ? controller.heading : controller.state;
        const close: View = { x: focus.target.x, z: focus.target.z, near: focus.zoom > FAR_ZOOM * 0.85, area: placeNear(focus, aspect, 80), pixel: 1 / painter.sharpness(focus.zoom), dot: () => painter.dot(focus.zoom) };
        return [close, look(controller.state, 20), look(controller.heading, 20), look(controller.heading, THREE.MathUtils.clamp(25 * controller.heading.zoom, 50, 160))];
      }
      // whoever looks from further up pans further, but would hardly see the fine shapes come in at the edge
      return [look(controller.state, 20), look(controller.heading, 20), look(controller.heading, THREE.MathUtils.clamp(25 * controller.heading.zoom, 50, 160))];
    },
  };
  const sections = new Sections(builders, list, host, Math.min(window.innerWidth, window.innerHeight) < 600 ? 1e8 : 1.6e8);
  let go!: () => void;
  const open = new Promise<void>((done) => (go = done));
  sections.start(open, () => loading.add(0.7 / list.length));
  let followMode: FollowMode = 'none';
  const clearFollow = () => {
    followMode = 'none';
    document.querySelectorAll('.follow-btn.active').forEach((el) => el.classList.remove('active'));
  };

  canvas.addEventListener('pointerdown', () => {
    if (followMode !== 'none') clearFollow();
  });

  const leaveStatue = () => {
    if (shownStatue) painter.touch('shape');
    shownStatue = null;
    cutaway.focus = null;
    controller.covered.left = controller.covered.bottom = 0;
  };

  // Building selection & highlight
  let activeHighlight: THREE.Mesh | null = null;
  const clearHighlight = () => {
    if (activeHighlight) {
      highlights.remove(activeHighlight);
      activeHighlight.geometry.dispose();
      activeHighlight = null;
    }
  };

  const hideStatueParts = () => {
    leaveStatue();
    document.getElementById('insp-photo')!.hidden = true;
    document.getElementById('tour-nav')!.hidden = true;
  };

  let highlightSeq = 0;
  const showBuildingCard = (b: BuildingRecord, bIdx: number) => {
    clearHighlight();
    hideStatueParts();
    const lm = landmarkOf(b);
    const lit = lm ? raisedBuildings.flatMap((o, i) => (landmarkOf(o) === lm ? [i] : [])) : [bIdx];
    const seq = ++highlightSeq;
    const applyHighlight = (fn: (buildings: BuildingRecord[], indices: number[]) => THREE.Mesh) => {
      if (seq !== highlightSeq || inspectorEl.hidden) return;
      activeHighlight = fn(lit.map((i) => raisedBuildings[i]), lit);
      highlights.add(activeHighlight);
    };
    if (createHighlight) applyHighlight(createHighlight);
    else void loadHighlighter().then(applyHighlight);
    if (lm) {
      inspKicker.textContent = lm.kicker;
      inspTitle.textContent = lm.name;
      inspDesc.textContent = lm.about;
      inspMeta.innerHTML = `
        <div><dt>Height</dt><dd>${Math.max(...allBuildings.filter((o) => landmarkOf(o) === lm).map((o) => o.h)).toFixed(0)} m</dd></div>
        <div><dt>District</dt><dd>1010 Wien · Innere Stadt</dd></div>
      `;
      inspectorEl.hidden = false;
      return;
    }

    inspKicker.textContent = b.isPart ? 'Architectural Part' : `${isStand(b) ? 'Street stand' : 'Building'} · 1. Bezirk`;
    const whole = allBuildings.flatMap((o, i) => (groupOf(i) === groupOf(bIdx) ? [o.id] : []));
    const fillShopInfo = (shops: ShopData | null) => {
      const number = shops?.numbers?.find((n) => whole.includes(n.b));
      const address = b.address || (number ? `${number.street} ${number.hn}` : '');
      const inside = shops ? [...new Set(shops.pois.filter((p) => whole.includes(p.b) && p.name).map((p) => p.name))] : [];
      inspTitle.textContent = b.name || address || (isStand(b) && inside[0]) || 'Innere Stadt Building';
      inspDesc.textContent = [
        b.name ? address : '',
        inside.length ? `In this building: ${inside.slice(0, 8).join(', ')}${inside.length > 8 ? ` and ${inside.length - 8} more` : ''}.` : '',
      ]
        .filter(Boolean)
        .join(' · ');
    };
    fillShopInfo(shopsData);
    if (!shopsData) void loadShops().then((shops) => { if (seq === highlightSeq && !inspectorEl.hidden && shops) fillShopInfo(shops); });
    inspMeta.innerHTML = `
      <div><dt>Height</dt><dd>${b.h.toFixed(1)} m</dd></div>
      <div><dt>Roof</dt><dd>${b.roofShape || 'flat'}</dd></div>
      <div><dt>Levels</dt><dd>${b.levels ?? '—'}</dd></div>
      ${b.id.startsWith('context') ? '' : `<div><dt>OSM ID</dt><dd>${b.id}</dd></div>`}
    `;
    inspectorEl.hidden = false;
  };

  const showLandmarkCard = (lm: LandmarkRecord) => {
    clearHighlight();
    hideStatueParts();
    inspKicker.textContent = lm.subtitle;
    inspTitle.textContent = lm.name;
    inspDesc.textContent = lm.description;
    inspMeta.innerHTML = `
      <div><dt>Coordinates</dt><dd>${lm.lat.toFixed(4)}° N, ${lm.lon.toFixed(4)}° E</dd></div>
      <div><dt>District</dt><dd>1010 Wien · Innere Stadt</dd></div>
    `;
    inspectorEl.hidden = false;
  };

  const inspPhoto = document.getElementById('insp-photo') as HTMLElement;
  const photoImg = inspPhoto.querySelector('img')!;
  const photoCredit = inspPhoto.querySelector('a')!;
  const tourNav = document.getElementById('tour-nav')!;
  const tourCount = document.getElementById('tour-count')!;
  let tourAt = -1;
  const STATUE_TILT = 23; // near eye level, so faces and poses read

  const stops = statueRecords.filter((r) => !r.fixed);
  const showStatue = (r: StatueRecord, fly = true) => {
    clearHighlight();
    clearFollow();
    document.querySelectorAll('.landmark-pill.active').forEach((el) => el.classList.remove('active'));
    tourAt = stops.indexOf(r);
    inspKicker.textContent = r.series ? `${r.place} · ${r.series}` : r.place;
    inspTitle.textContent = r.name;
    inspDesc.textContent = r.about;
    inspMeta.replaceChildren(
      ...[['Artist', r.artist], ['Year', r.year]].map(([k, v]) => {
        const d = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = k;
        dd.textContent = v;
        d.append(dt, dd);
        return d;
      })
    );
    inspPhoto.hidden = !r.credit;
    if (r.credit) {
      photoImg.src = './photos/statues/' + sharedFile('photos/statues', r.photo + '.webp');
      photoImg.alt = `Photograph of ${r.name}`;
      photoCredit.textContent = `Photo: ${r.credit.artist}, ${r.credit.license}`;
      photoCredit.href = r.credit.page;
    }
    tourNav.hidden = false;
    tourCount.textContent = `${tourAt + 1} / ${stops.length}`;
    inspectorEl.hidden = false;
    const e = statueExtent(r);
    shownStatue = r;
    painter.touch('shape');
    // the building it stands on or leans against has to stay
    cutaway.focus = { x: r.x, z: r.z, half: e.width / 2, bottom: e.midY - e.height / 2, top: e.midY + e.height / 2, keep: wallOf.get(r)! };
    const card = inspectorEl.getBoundingClientRect();
    const beside = window.innerWidth > 900;
    // Centre the monument in the space between the inspector and the badge.
    const right = beside ? window.innerWidth - document.querySelector('.badge')!.getBoundingClientRect().left : 0;
    controller.covered.left = beside ? card.right - right : 0;
    controller.covered.bottom = beside ? 0 : window.innerHeight - card.top;
    if (fly) {
      const free = { w: window.innerWidth - (beside ? card.right + right : 0), h: window.innerHeight - controller.covered.bottom };
      const zoom = r.close ? 660 / r.close[1] : Math.min(80, 330 / (Math.max(e.height, e.width * 0.75) * 0.72 + 1), (560 * Math.min(free.w / (e.width + 1), free.h / (e.height + 1))) / window.innerHeight);
      const [azimuth, elevation] = views[r.id] ?? Object.values(bestView(r, raisedBuildings, STATUE_TILT));
      controller.flyTo(r.x, r.z, zoom, azimuth, e.midY, elevation);
    }
    if (shown) {
      builders.shipment?.view(sections.whenNeeded());
      builders.ready();
      sections.look(false);
      const h = controller.heading;
      statues.look(host.views(), h.zoom, false, true);
      statues.select({ zoom: h.zoom, target: h.target, azimuth: h.azimuth, elevation: h.elevation }, statueHidden, shownStatue, false, false, false);
    }
  };
  const stepTour = (d: number) => showStatue(stops[(tourAt + d + stops.length) % stops.length]);
  document.getElementById('tour-prev')!.addEventListener('click', () => stepTour(-1));
  document.getElementById('tour-next')!.addEventListener('click', () => stepTour(1));
  document.getElementById('btn-statues')!.addEventListener('click', () => stepTour(tourAt < 0 ? 1 : 0));
  document.getElementById('btn-statues')!.querySelector('b')!.textContent = String(stops.length);

  document.getElementById('insp-close')!.addEventListener('click', () => {
    inspectorEl.hidden = true;
    leaveStatue();
    clearHighlight();
    document.querySelectorAll('.landmark-pill.active').forEach((el) => el.classList.remove('active'));
  });

  // Click raycasting
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  /** The building at a place on the screen: what the picture shows there, else what stands behind it (a tree, a tram). */
  const pickBuilding = (clientX: number, clientY: number): { distance: number; point: THREE.Vector3; building: number } | null => {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, controller.camera);
    const depth = pipeline.depthAt(pointer.x, pointer.y, 2);
    if (depth === null) return null;
    const { origin, direction } = raycaster.ray;
    const seen = new THREE.Vector3(pointer.x, pointer.y, depth * 2 - 1).unproject(controller.camera);
    const found = (p: THREE.Vector3, building: number) => ({ distance: p.distanceTo(origin), point: seen, building });
    const p = new THREE.Vector3();
    for (let d = 0.35; d < 400; d += 0.4) {
      p.copy(seen).addScaledVector(direction, d);
      if (p.y < groundHeight(p.x, p.z) + 0.3) return null;
      const here = footprints.at(p.x, p.z).filter((i) => p.y < allBuildings[i].h + buildingBase(i) + 0.5 && !cutaway.isFlat(i));
      if (here.length) return found(p, here.find((i) => !allBuildings[i].isPart) ?? here[0]);
      // cornices, balconies and signs stick out
      const near = d < 0.4 ? footprints.nearest(p.x, p.z, 1.3) : -1;
      if (near >= 0 && !cutaway.isFlat(near)) return found(p, near);
    }
    return null;
  };
  /** outward direction of the wall at a point; null on a roof */
  const wallAt = (p: THREE.Vector3, building: number): [number, number] | null => {
    const { outer } = allBuildings[building];
    let best = 1.3, out: [number, number] | null = null;
    for (let i = 0, j = outer.length - 1; i < outer.length; j = i++) {
      const [ax, az] = outer[j], dx = outer[i][0] - ax, dz = outer[i][1] - az, len = Math.hypot(dx, dz);
      if (len < 0.3) continue;
      const t = THREE.MathUtils.clamp(((p.x - ax) * dx + (p.z - az) * dz) / (len * len), 0, 1);
      const d = Math.hypot(p.x - ax - dx * t, p.z - az - dz * t);
      if (d >= best) continue;
      best = d;
      const side = footprints.at(ax + dx / 2 + (dz / len) * 0.2, az + dz / 2 - (dx / len) * 0.2).includes(building) ? -1 : 1;
      out = [(dz / len) * side, (-dx / len) * side];
    }
    return out;
  };
  /** the building hops, pigeons fly up */
  const touchBuilding = (i: number, p: THREE.Vector3) => {
    cutaway.poke(i);
    living.startle(p.x, p.z, /^(Church|Cathedral)/.test(landmarkOf(allBuildings[i])?.kicker ?? '') ? 60 : 12);
  };
  const excavation = unflat(roadsDetail?.features.michaelerExcavation ?? []);
  controller.onClick = (clientX, clientY) => {
    const hit = pickBuilding(clientX, clientY);
    const statue = statues.pick(raycaster);
    if (statue && (!hit || statue.distance < hit.distance + 1.5)) {
      showStatue(statue.record);
      return;
    }
    if (!hit) {
      inspectorEl.hidden = true;
      leaveStatue();
      clearHighlight();
      const p = streetUnder(raycaster.ray);
      if (p && pip(p.x, p.z, excavation)) {
        hideStatueParts();
        inspKicker.textContent = 'Archaeology · Michaelerplatz';
        inspTitle.textContent = 'Vindobona';
        inspDesc.textContent = 'Here the Limes road met the road to Scarbantia. The low walls belonged to houses and workshops outside the Roman fortress, the canabae legionis. The thick wall enclosed the Renaissance court garden, the Paradeisgartel. The house foundations are from the early 1800s. Excavators also found footings of the old Burgtheater in the south of the dig.';
        inspMeta.innerHTML = `
          <div><dt>Excavated</dt><dd>1990–91</dd></div>
          <div><dt>Sources</dt><dd><a href="https://www.wienmuseum.at/die_ausgrabungen_am_michaelerplatz" target="_blank" rel="noopener">Wien Museum</a> · <a href="https://www.wienmuseum.at/der_michaelerplatz" target="_blank" rel="noopener">Excavation history</a></dd></div>`;
        inspectorEl.hidden = false;
        return;
      }
      if (p) living.startle(p.x, p.z, 9);
      return;
    }
    touchBuilding(hit.building, hit.point);
    document.querySelectorAll('.landmark-pill.active').forEach((el) => el.classList.remove('active'));
    showBuildingCard(allBuildings[hit.building], hit.building);
  };

  // Double-click turns to face the clicked facade or the houses along the street under the cursor
  const streetUnder = (ray: THREE.Ray) => {
    const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.27);
    const p = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      if (!ray.intersectPlane(ground, p)) return null;
      ground.constant = -0.27 - groundHeight(p.x, p.z);
    }
    return p;
  };
  controller.onDoubleClick = (clientX, clientY) => {
    const hit = pickBuilding(clientX, clientY);
    const p = hit?.point ?? streetUnder(raycaster.ray);
    if (!p) return;
    clearFollow();
    let [nx, nz] = (hit && wallAt(hit.point, hit.building)) ?? [0, 0];
    let { x, z } = p;
    if (nx || nz) {
      x += nx * 5;
      z += nz * 5;
    } else {
      let near = Infinity;
      for (const road of data.roads)
        for (let i = 1; i < road.pts.length; i++) {
          const [ax, az] = road.pts[i - 1];
          const dx = road.pts[i][0] - ax;
          const dz = road.pts[i][1] - az;
          const len = Math.hypot(dx, dz);
          if (!road.name || len < 1) continue;
          const t = THREE.MathUtils.clamp(((p.x - ax) * dx + (p.z - az) * dz) / (len * len), 0, 1);
          const d = Math.hypot(p.x - ax - dx * t, p.z - az - dz * t);
          if (d >= near) continue;
          near = d;
          x = ax + dx * t;
          z = az + dz * t;
          nx = dz / len;
          nz = -dx / len;
        }
      const v = controller.view;
      if (nx * Math.sin(v.azimuth) + nz * Math.cos(v.azimuth) < 0) {
        nx = -nx;
        nz = -nz;
      }
    }
    controller.flyTo(x, z, Math.max(controller.zoom, 12), THREE.MathUtils.radToDeg(Math.atan2(nx, nz)) + 18, undefined, 34);
  };

  // Landmark postcard pills
  for (const lm of data.landmarks) {
    const btn = document.createElement('button');
    btn.className = 'landmark-pill';
    btn.textContent = lm.name;
    btn.addEventListener('click', () => {
      clearFollow();
      document.querySelectorAll('.landmark-pill.active').forEach((el) => el.classList.remove('active'));
      btn.classList.add('active');
      controller.flyTo(lm.view.x, lm.view.z, lm.view.zoom, lm.view.azimuth, undefined, lm.view.tilt);
      showLandmarkCard(lm);
    });
    landmarksEl.appendChild(btn);
  }

  // Follow Tram / Fiaker / Pigeon buttons
  document.querySelectorAll<HTMLButtonElement>('.follow-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.follow as FollowMode;
      if (followMode === mode) {
        clearFollow();
        return;
      }
      clearFollow();
      followMode = mode;
      btn.classList.add('active');
    });
  });

  const tourBtn = document.getElementById('btn-tour')!;
  let tour: Tour | null = null;
  let tourP: Promise<Tour> | null = null;
  const loadTour = () => (tourP ??= import('./tour').then(({ Tour: T }) => {
    tour = new T(controller, (on) => {
      tourBtn.classList.toggle('active', on);
      if (!on) return;
      clearFollow();
      inspectorEl.hidden = true;
      leaveStatue();
      clearHighlight();
    });
    const tw = (window as unknown as Record<string, Record<string, unknown>>).__tinyWien;
    if (tw) tw.tour = tour;
    return tour;
  }));
  tourBtn.addEventListener('click', () => {
    if (tour) tour.set(!tour.on);
    else void loadTour().then((t) => t.set(true));
  });

  // Clock, season, weather
  const clock = document.getElementById('clock') as HTMLInputElement;
  const clockLabel = document.getElementById('clock-label')!;
  const nowBtn = document.getElementById('btn-now')!;
  const choose = (cls: string, on: (b: HTMLButtonElement) => boolean) => document.querySelectorAll<HTMLButtonElement>(`.${cls}`).forEach((b) => b.classList.toggle('active', on(b)));
  let live = false;
  const setClock = (h: number, mood?: Mood) => {
    atmosphere.clock = h % 24;
    clock.value = String(atmosphere.clock);
    const min = Math.round(atmosphere.clock * 60) % 1440;
    clockLabel.textContent = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
    choose('mood-btn', (b) => b.dataset.mood === mood);
  };
  let christmasP: Promise<void> | null = null;
  /** leaves, café gardens and other things that come and go with the year */
  const dressFor = (s: Season) => {
    trees.setSeason(s);
    roses(s);
    pelargoniums(s);
    living.setFrozen(s === 'winter');
    living.setSeason(s);
    living.setHeating({ winter: 1, autumn: 0.45, spring: 0.25, summer: 0 }[s]);
    dressed.forEach(wear);
    painter.regrow();
    const advent = s === 'winter';
    if (advent === !!christmas?.group.visible) return;
    if (!christmas) {
      if (!christmasP) {
        christmasP = import('./geometry/christmas').then(({ buildChristmas }) => {
          seasonal.add((christmas = buildChristmas(data)).group);
          painter.welcome(christmas.instanced);
          canvases.collect(christmas.group);
          christmas.group.visible = atmosphere.season === 'winter';
          christmas.setNight(THREE.MathUtils.clamp(atmosphere.look.lamps, 0, 1));
          if (shown) grid.setLamps(shining());
        });
      }
      return;
    }
    christmas.group.visible = advent;
    if (shown) grid.setLamps(shining());
  };
  const shining = () => (christmas?.group.visible ? [...lamps, ...christmas.lights.map((l) => ({ ...l, power: l.power * 4 }))] : lamps);
  const setSeason = (s: Season) => {
    atmosphere.season = s;
    choose('season-btn', (b) => b.dataset.season === s);
    dressFor(s);
    if (s !== 'winter' && atmosphere.weather === 'snow') setWeather('clear');
  };
  const setWeather = (w: Weather) => {
    atmosphere.weather = w;
    living.setRain(w === 'rain', w === 'snow');
    choose('weather-btn', (b) => b.dataset.weather === w);
    if (w === 'snow' && atmosphere.season !== 'winter') setSeason('winter');
  };
  const applyMood = (mood: Mood) => setClock(mood === 'afternoon' ? 15 : eveningAt(atmosphere.season, mood === 'golden' ? 9 : -9), mood);
  const setLive = (on: boolean) => {
    live = on;
    nowBtn.classList.toggle('active', on);
    if (on) followClock();
  };
  /** date and time in Vienna, wherever the viewer is */
  const followClock = () => {
    const part = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Vienna', month: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, Number(p.value)]));
    if (seasonOf(part.month) !== atmosphere.season) setSeason(seasonOf(part.month));
    setClock(part.hour + part.minute / 60);
  };
  setInterval(() => live && followClock(), 20000);
  const byHand = (fn: () => void) => () => {
    setLive(false);
    fn();
  };
  document.querySelectorAll<HTMLButtonElement>('.mood-btn').forEach((b) => b.addEventListener('click', byHand(() => applyMood(b.dataset.mood as Mood))));
  document.querySelectorAll<HTMLButtonElement>('.season-btn').forEach((b) => b.addEventListener('click', byHand(() => setSeason(b.dataset.season as Season))));
  document.querySelectorAll<HTMLButtonElement>('.weather-btn').forEach((b) => b.addEventListener('click', () => setWeather(b.dataset.weather as Weather)));
  clock.addEventListener('input', byHand(() => setClock(Number(clock.value))));
  nowBtn.addEventListener('click', () => setLive(!live));

  // Camera buttons
  document.getElementById('btn-zoom-in')!.addEventListener('click', () => controller.zoomBy(1.3));
  document.getElementById('btn-zoom-out')!.addEventListener('click', () => controller.zoomBy(1 / 1.3));
  document.getElementById('btn-rotate')!.addEventListener('click', () => controller.rotateStep(45));
  const cutBtn = document.getElementById('btn-cut')!;
  const toggleCut = () => cutBtn.classList.toggle('active', (cutaway.enabled = !cutaway.enabled));
  cutBtn.addEventListener('click', toggleCut);
  if (new URLSearchParams(location.search).get('cut') === '0') toggleCut();
  // the photo from above; nothing is flattened meanwhile, so that all of it can be compared
  let satellite: Satellite | null = null;
  let satP: Promise<Satellite> | null = null;
  const loadSatellite = () => (satP ??= import('./satellite').then(({ Satellite: S }) => {
    satellite = new S(document.getElementById('canvas-wrap')!, data.meta.center);
    const tw = (window as unknown as Record<string, Record<string, unknown>>).__tinyWien;
    if (tw) tw.satellite = satellite;
    return satellite;
  }));
  const mix = document.getElementById('satellite-mix') as HTMLInputElement;
  let cutBefore = false;
  const setSatellite = (on: boolean) => {
    if (!on && !satellite) return;
    if (!satellite) {
      void loadSatellite().then(() => setSatellite(on));
      return;
    }
    if (on === satellite.on) return;
    satellite.on = on;
    if (on) cutBefore = cutaway.enabled;
    if (cutaway.enabled !== (!on && cutBefore)) toggleCut();
    controller.setAbove(on);
    document.getElementById('btn-satellite')!.classList.toggle('active', on);
    document.getElementById('satellite-bar')!.hidden = !on;
  };
  document.getElementById('btn-satellite')!.addEventListener('click', () => setSatellite(!satellite?.on));
  mix.addEventListener('input', () => (document.getElementById('satellite-share')!.textContent = `${mix.value} %`));

  const ensureStreet = (): Promise<StreetRuntime> => (streetInitP ??= (eagerStreetMod ?? import('./streetMode')).then(({ createStreetMode }) => {
    const rt = createStreetMode({
      renderer, canvas, mapCanvas, data, roadsDetail, allBuildings, raisedBuildings, footprints, skip,
      eavesOf: (i) => (eavesCache ? eavesCache[i] : eavesMin(roofs, roofOf[i], buildingBase(i))),
      noHorizon: params.has('allhouses'),
      sceneTarget: () => pipeline.sceneTarget,
      grid: () => pipeline.grid,
      lights: { sun, sky: skyLight, direction: atmosphere.light },
      preparePart: (part) => (pipeline.prepare(scene, controller.camera, part), compiled(renderer)),
      trees, sections,
      onBeyondLamps: (at) => {
        const those = lamps.filter((l) => l.reach > 12);
        lamps.push(...at.filter((p) => those.every((l) => Math.hypot(l.x - p.x, l.z - p.z) > 17)).map((p) => ({ ...p, color: '#ffe6c4', power: 9, reach: 25, down: true })));
        grid.setLamps(shining());
      },
      onBeyondTouch: () => stage?.touch('shape'),
      livingGrid: living.grid,
      gardenFloor: palms.floor,
      pendingPanels,
    });
    pendingPanels = [];
    roadsDetail = null;
    eavesCache = null;
    street = rt;
    stageParts.moving.push(rt.indoors.doors.group);
    stageParts.beyond = rt.beyond.group;
    pipeline.prepare(scene, controller.camera, rt.indoors.doors.group);
    if (shown) painter.sendMoving();
    painter.horizon = rt.horizon;
    rt.walk.onHold = (held) => document.body.classList.toggle('looking', held);
    rt.walk.onLeave = () => setWalk(false);
    const tw = (window as unknown as Record<string, Record<string, unknown>>).__tinyWien;
    if (tw) Object.assign(tw, { walk: rt.walk, indoors: rt.indoors, facade: rt.facade });
    return rt;
  }));

  const walkBar = document.getElementById('walk-bar')!;
  const streetSign = document.getElementById('walk-street')!;
  const streetName = (x: number, z: number): string => {
    // one street over the other
    if (street?.underBridge(x, z)) return street.walk.at.y < groundHeight(x, z) - 3 ? 'Tiefer Graben' : 'Hohe Brücke';
    let best = '', least = 16;
    for (const road of data.roads) {
      if (!road.name) continue;
      for (let i = 1; i < road.pts.length; i++) {
        const [ax, az] = road.pts[i - 1], dx = road.pts[i][0] - ax, dz = road.pts[i][1] - az;
        const t = THREE.MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
        const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
        if (d < least) [best, least] = [road.name, d];
      }
    }
    return best;
  };
  const outside = () => ({ sun: atmosphere.light, sunLight: atmosphere.churchSun, zenith: atmosphere.look.churchZenith, horizon: atmosphere.look.churchHorizon, night: atmosphere.look.night, time: atmosphere.time });
  /** how long a frame took before the picture was last made coarser; `spared`: until when that is of no use */
  let was = 0, spared = 0;
  let cutOnMap = false;
  const setWalk = (on: boolean, x = controller.view.x, z = controller.view.z, azimuth = controller.view.azimuth, floor?: number) => {
    if (!on && !street) return;
    if (!street) {
      void ensureStreet().then(() => setWalk(on, x, z, azimuth, floor));
      return;
    }
    const { walk, indoors, facade, minimap, loadBelow, belowKnown } = street;
    if (on === walk.on) return;
    if (on && !belowKnown()) {
      // quays and subways have to be known before one can stand on them
      void loadBelow().then(() => setWalk(true, x, z, azimuth, floor));
      return;
    }
    if (on) {
      setSatellite(false);
      clearFollow();
      tour?.set(false);
      if (!walk.enter(x, z, azimuth, floor)) return;
      walkTarget = null;
      requestInteriors(walk.at.x, walk.at.z, 0);
      inspectorEl.hidden = true;
      leaveStatue();
      clearHighlight();
      cutOnMap = cutaway.enabled;
      controller.asleep = true;
      painter.enterStreet();
      builders.shipment?.view(sections.whenNeeded());
      builders.ready();
      sections.look(false);
      const walkBehind = painter.horizon?.from(walk.camera.position.x, walk.camera.position.y, walk.camera.position.z) ?? null;
      if (holdingVeil && indoors.holds(walk.camera.position)) indoors.warmView(walk.camera);
      else facade.update(walk.camera.position, walk.camera, walkBehind, true);
      void shapeCitizens(true);
      const e = walk.camera.matrixWorld.elements, flat = Math.hypot(e[8], e[10]) || 1;
      setLifeView(painter.lifeArea(walk.camera.position, -e[8] / flat, -e[10] / flat), false, 13);
      peopleFrom(walk.camera.position, walk.camera, renderer.domElement.height);
      dressCitizens(renderer, './data/');
      statues.look(host.views(), 28, false, true);
      statues.select({ camera: walk.camera, horizon: painter.horizon, zoom: 7.9, target: walk.at, azimuth: walk.azimuth, elevation: 0.3 }, statueHidden, shownStatue, facade.ready, facade.active || nearDom(walk.at.x, walk.at.z), holdingVeil);
    } else {
      walk.leave();
      G.gVeil.value.w = 0;
      living.walker = null;
      pipeline.setStreet(null, G.gZenith.value, 0, 0, 0, 0);
      indoors.update(null, outside(), 0);
      // A move between walking views can leave and re-enter in the same turn.
      // Release the cathedral before the next paint only if we stayed on the map.
      queueMicrotask(() => { if (!walk.on) facade.update(null); });
      peopleFrom(null);
      thrift = was = spared = 0;
      fit();
      controller.asleep = false;
      controller.place(walk.at.x, groundHeight(walk.at.x, walk.at.z), walk.at.z, walk.azimuth, 14);
      controller.flyTo(walk.at.x, walk.at.z, 4);
    }
    if (cutaway.enabled !== (!on && cutOnMap)) toggleCut();
    if (!on) painter.leaveStreet();
    walkBar.hidden = mapCanvas.hidden = !on;
    if (!on) minimap.rest();
    document.body.classList.toggle('on-foot', on);
    document.body.classList.toggle('looking', on && walk.held);
  };
  document.getElementById('btn-walk')!.addEventListener('click', () => setWalk(true));
  document.getElementById('walk-leave')!.addEventListener('click', () => setWalk(false));
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyG' && !e.ctrlKey && !e.metaKey && !e.altKey) setWalk(!street?.walk.on);
  });
  document.getElementById('btn-tilt')!.addEventListener('click', () => (satellite?.on ? setSatellite(false) : controller.toggleTilt()));
  document.getElementById('btn-reset')!.addEventListener('click', () => {
    clearFollow();
    controller.reset();
    inspectorEl.hidden = true;
    clearHighlight();
    document.querySelectorAll('.landmark-pill.active').forEach((el) => el.classList.remove('active'));
  });

  window.addEventListener('resize', () => {
    fit();
    controller.grid = pipeline.grid;
  });

  // URL query presets for instant multi-quadrant verification
  const view = params.get('view');
  const presets: Record<string, [number, number, number, number]> = {
    staatsoper: [-65, 325, 2.75, -32],
    albertina: [-110, 195, 2.95, -35],
    hofburg: [-270, -175, 2.55, -38],
    palmenhaus: [-235, 130, 2.85, -35],
    michaelerplatz: [-240, -220, 2.95, -35],
    peterskirche: [0, -345, 2.95, -35],
    haashaus: [135, -245, 2.85, -35],
    stephansdom: [215, -265, 2.55, -35],
    'stephansdom-west': [205, -285, 3.25, -125],
    franziskaner: [325, -20, 2.95, -35],
    kaerntner: [70, 150, 2.75, -35],
  };
  controller.grid = pipeline.grid;
  const settle = () => {
    for (let i = 0; i < 60; i++) controller.update(0.05);
  };
  const statueParam = statueRecords.find((r) => r.id === params.get('statue'));
  if (statueParam) {
    await loadViews();
    showStatue(statueParam);
    if (params.has('az')) controller.flyTo(statueParam.x, statueParam.z, Number(params.get('zoom') || 12), Number(params.get('az')), statueExtent(statueParam).midY);
    settle();
  } else if (view && presets[view]) {
    const [vx, vz, vzoo, vaz] = presets[view];
    controller.flyTo(vx, vz, vzoo, vaz, undefined, params.has('el') ? Number(params.get('el')) : undefined);
    settle();
  } else if (params.has('x') && params.has('z')) {
    const vx = Number(params.get('x'));
    const vz = Number(params.get('z'));
    const vzoo = Number(params.get('zoom') || 2.8);
    const vaz = Number(params.get('az') || -35);
    controller.flyTo(vx, vz, vzoo, vaz, undefined, params.has('el') ? Number(params.get('el')) : undefined);
    settle();
  }

  setSeason((params.get('season') as Season) ?? 'spring');
  if (params.has('weather')) setWeather(params.get('weather') as Weather);
  if (params.has('mood')) applyMood(params.get('mood') as Mood);
  if (params.has('clock')) setClock(Number(params.get('clock')));
  if (params.has('now')) setLive(true);
  startClouds(cloudOpening(atmosphere.season, atmosphere.clock, params.has('weather'), new THREE.Vector2()));
  if (params.has('satellite')) setSatellite(true);
  atmosphere.update(0, controller.camera, controller.zoom, false, true);

  let wantsWalk = params.has('walk');
  placeStart = !loading.covers && (wantsWalk || !!statueParam || !!(view && presets[view]) || (params.has('x') && params.has('z')));
  if (wantsWalk) walkTarget = { x: controller.state.target.x, z: controller.state.target.z, azimuth: controller.state.azimuth };
  const walkPreview = walkTarget ? (() => {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const fov = THREE.MathUtils.radToDeg(aspect < 1 ? Math.min(1.5, 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(62) / 2) / Math.sqrt(aspect))) : THREE.MathUtils.degToRad(62));
    const c = new THREE.PerspectiveCamera(fov, aspect, 0.12, 2500);
    c.position.set(walkTarget.x, groundHeight(walkTarget.x, walkTarget.z) + 1.9, walkTarget.z);
    c.rotation.set(0.04, walkTarget.azimuth, 0, 'YXZ');
    c.updateMatrixWorld();
    return c;
  })() : null;

  (window as unknown as Record<string, unknown>).__tinyWien = { sections, scenes, palms, controller, cutaway, living, applyMood, setClock, setSeason, setWeather, atmosphere, grid, stage, satellite, G, SCANS, pipeline, data, scene, renderer, tour, walk: null, setWalk, indoors: null, facade: null, statues, loading };

  // the parts may come in now; what is in view has to stand before the picture gives way to the city
  const initAt = performance.now();
  pipeline.prepare(scene, controller.camera);
  painter.prepare(pipeline.sceneTarget);
  const roofOf = roofKeys(allBuildings);
  const [again] = await keptP;
  const shipment = await shipmentP;
  if (shipment && !builders.shipment) builders.receive(shipment, covered);
  if (placeStart || again || builders.alone || !builders.shipment) await covered;
  let walkStreet: StreetRuntime | null = null;
  if (wantsWalk) {
    holdBackgroundCitizens(true);
    walkStreet = await ensureStreet();
    void walkStreet.loadBelow();
    void figures.then(() => shapeCitizens(true));
  }
  if (!loading.covers) builders.shipment?.view(sections.whenNeeded());
  go();
  const walkBehind = walkPreview ? painter.horizon?.from(Math.round(walkPreview.position.x / 6) * 6, walkPreview.position.y, Math.round(walkPreview.position.z / 6) * 6) ?? null : null;
  if (walkPreview && walkStreet) {
    if (!walkStreet.indoors.prefetch(walkTarget!.x, walkTarget!.z, walkPreview)) {
      walkStreet.facade.update(walkPreview.position, walkPreview, walkBehind, true);
    }
    statues.select({ camera: walkPreview, horizon: painter.horizon, zoom: 7.9, target: walkPreview.position, azimuth: walkTarget!.azimuth, elevation: 0.3 }, statueHidden, shownStatue, false, nearDom(walkTarget!.x, walkTarget!.z), true);
  } else if (placeStart) {
    const s = controller.state;
    statues.select({ zoom: s.zoom, target: s.target, azimuth: s.azimuth, elevation: s.elevation }, statueHidden, shownStatue, false, false, true);
  }
  const eaveOf = (i: number) => {
    const es = eavesMin(roofs, roofOf[i], buildingBase(i))?.filter((v) => Number.isFinite(v));
    if (!es?.length) return undefined;
    es.sort((a, b) => a - b);
    return es[es.length >> 1];
  };
  const makeStands = (ahead?: Area) => sections.standIns(allBuildings, (i) => ({ wall: facades?.[allBuildings[i].id]?.wall, roof: roofTone(roofs, roofOf[i]), eave: eaveOf(i) }), ahead);
  /** What has to stand before the city opens, if a picture covers the rest: metres up the screen from its middle. */
  const ENOUGH = 110;
  const early = loading.covers && !builders.alone;
  const middle = () => seenFrom(controller.state, canvasSize(), -140 / controller.state.zoom);
  /** While the workers build the last parts, all that the first picture needs besides them. */
  const rehearse = async () => {
    await makeStands(wantsWalk ? undefined : middle());
    await living.peopled.catch(console.error);
    for (const part of [scene, living.parked, ...(street ? [street.indoors.doors.group] : [])]) pipeline.prepare(scene, controller.camera, part);
    await compiled(renderer);
    if (walkPreview) {
      const e = walkPreview.matrixWorld.elements, flat = Math.hypot(e[8], e[10]) || 1;
      setLifeView(painter.lifeArea(walkPreview.position, -e[8] / flat, -e[10] / flat), false, 13);
      living.update(0);
      await breath();
      peopleFrom(walkPreview.position, walkPreview, renderer.domElement.height);
      dressCitizens(renderer, './data/');
      pipeline.prepareControls();
      await painter.prepareStreet(pipeline.sceneTarget);
      return;
    }
    living.update(0);
    await breath();
    await covered;
    setLifeView(painter.liveArea(), controller.zoom < FAR_ZOOM, controller.zoom);
    await painter.rehearse(pipeline.sceneTarget);
    // A close link has no poster. seenAll never enters its cover loop, so
    // use the remaining wait for fine geometry to prepare the first step.
    if (!early) {
      pipeline.prepareControls();
      await painter.prepareStreet(pipeline.sceneTarget);
    }
  };
  if (placeStart) {
    builders.release();
    if (host.views()[0].near) builders.ready();
  }
  let rehearsal: Promise<void> | null = null, idle = 0, calm = 0, looks = 0;
  await new Promise<void>((done) => {
    const look = () => {
      sections.look();
      if (!early) statues.look(host.views(), wantsWalk ? 28 : controller.zoom, false, placeStart);
      if (walkPreview && street) {
        if (!street.indoors.prefetch(walkTarget!.x, walkTarget!.z, walkPreview)) {
          street.facade.update(walkPreview.position, walkPreview, walkBehind, true);
        }
        statues.select({ camera: walkPreview, horizon: painter.horizon, zoom: 7.9, target: walkPreview.position, azimuth: walkTarget!.azimuth, elevation: 0.3 }, statueHidden, shownStatue, street.facade.ready, street.facade.active || nearDom(walkTarget!.x, walkTarget!.z), true);
      } else if (placeStart) {
        const s = controller.state;
        statues.select({ zoom: s.zoom, target: s.target, azimuth: s.azimuth, elevation: s.elevation }, statueHidden, shownStatue, false, false, true);
      }
      const clear = clearAround(controller.state, sections.missing());
      if (streets.furniture && streets.walk && (placeStart || clear > ENOUGH / 2)) rehearsal ??= rehearse();
      const readySections = sections.fine && (placeStart ? statues.nearFine && (wantsWalk || statues.nearReady) : statues.fine);
      // who has begun to look around gets the city as soon as the middle of the view stands, with blocks at its edges
      if (readySections || (placeStart && performance.now() - initAt > 12000) || (early && clear > ENOUGH) || (loading.used && sections.stands(middle()))) done();
      else {
        // somebody looks around: what is in the middle now comes first, and is enough
        if (loading.used && looks++ % 10 === 0) builders.shipment?.view(sections.whenNeeded(middle()));
        // what mostly is enough has come, but this window shows more
        if (!placeStart && builders.quiet && ++calm > 5) builders.shipment!.wider();
        // all that came with the site for this view stands, and more is needed
        if (!placeStart && builders.quiet && (++idle > 20 || loading.used)) {
          void covered.then(() => builders.release());
          // whoever comes in close up waits for the fine shapes as well; from afar they have time until the city is open
          if (host.views()[0].near) builders.ready();
        }
        setTimeout(look, 30);
      }
    };
    look();
  });
  loading.add(0, wantsWalk ? 'Stepping into the street…' : 'Turning on the light…');
  await rehearsal;
  if (christmasP) await christmasP;
  if (satP) await satP;
  const late = !sections.whole;
  if (late) {
    stands = await makeStands();
    for (const [, m] of stands) {
      m.userData.standIn = true;
      m.castShadow = m.receiveShadow = true;
      cutaway.adopt(m);
      masses.add(m);
    }
  }
  if (!walkStreet && !params.has('allhouses')) {
    eavesCache = raisedBuildings.map((b, i) => (b.isPart || b.h < 7 || skip.has(i) ? null : eavesMin(roofs, roofOf[i], buildingBase(i))));
  }
  freeRoofs(roofs);
  roofs = null;
  facades = null;
  roofOf.length = 0;
  rise();
  grid.setLamps(shining());
  shown = true;
  shine(atmosphere.look);
  await breath();
  pipeline.prepare(scene, controller.camera);
  // its doors belong to the church and not to the map
  if (walkStreet) pipeline.prepare(scene, controller.camera, walkStreet.indoors.doors.group);
  painter.sendMoving();
  await Promise.all([compiled(renderer), painter.ready, leaves, covered]);

  // Use the same raised paving that carries the walker. A shop's floor
  // stays fixed at its threshold as the street rises or falls beside it.
  const pavement = (x: number,z: number) => {
    const on = living.grid()!;
    return groundHeight(x,z) + on.height(x,z,on.free(x,z,ROAD | TRACK) ? 0.32 : 0.2);
  };
  let updateInteriors: ReturnType<StreetRuntime['interiors']> | undefined;
  function requestInteriors(x: number, z: number, dt: number) {
    if (street?.walk.on && document.body.dataset.ready === "1" && living.grid())
      (updateInteriors ??= street.interiors(renderer, pavement))(x, z, dt, atmosphere.look.windows, street.walk.azimuth);
  }
  const startWalk = async () => {
    const sm = await ensureStreet();
    await sm.loadBelow();
    if (!statueParam && !(view && presets[view]) && params.has('x') && params.has('z')) {
      const x = Number(params.get('x')), z = Number(params.get('z')), az = controller.view.azimuth;
      const palm = await palms.arrival(x, z);
      if (sm.walk.on) return;
      if (typeof palm === 'number') return setWalk(true, x, z, az, palm);
      for (const hall of sm.indoors.halls) {
        const floor = await hall.arrival(x, z);
        if (sm.walk.on) return;
        if (floor !== null) return setWalk(true, x, z, az, floor);
      }
    }
    setWalk(true);
  };

  const seenAll = async () => {
    let striding = false;
    const from = { ...controller.state, target: controller.state.target.clone() }, painted = (s: Section) => joined.get(s)! <= painter.shown;
    while (!loading.over) {
      const whole = sections.fine && statues.fine && !sections.missing(painted, host.views()[0].area).length;
      // all is built and the view is painted for a last time: now the first step of a walk can get ready without taking the machine from anybody
      if (whole && !striding) {
        striding = true;
        void painter.prepareStreet(pipeline.sceneTarget);
      }
      loading.clear(whole ? Infinity : clearAround(from, sections.missing(painted)));
      await new Promise((r) => setTimeout(r, 150));
    }
    painter.covered = false;
    builders.ready();
    while (!sections.fine) await new Promise((r) => setTimeout(r, 300));
    builders.ease(true);
  };

  let bgReleased = false;
  const releaseBackground = () => {
    if (bgReleased) return;
    bgReleased = true;
    holdingVeil = false;
    courier.live = true;
    holdBackgroundCitizens(false);
    setProgramsLive(true);
    void ensureStreet();
    if (early) statues.look(host.views(), controller.zoom, false);
    painter.covered = !loading.over;
    builders.ease(false);
    builders.release();
    builders.shipment?.rest();
    if (street?.walk.on) statues.select({ camera: street.walk.camera, horizon: painter.horizon, zoom: 7.9, target: street.walk.at, azimuth: street.walk.azimuth, elevation: 0.3 }, statueHidden, shownStatue, street.facade.ready, street.facade.active || nearDom(street.walk.at.x, street.walk.at.z), false);
    if (placeStart && !params.has('plain')) void fetchScans(renderer, 'data/surfaces/', ['asphalt', 'granite', 'guss', 'plaster', 'aged', 'mossy', 'flaking', 'runs', 'stone', 'lawn', 'soil'], () => painter.touch('look'));
    void seenAll();
  };

  let holdStart = 0, nearDrawn = 0;
  if (wantsWalk) {
    holdingVeil = true;
    holdStart = performance.now();
    wantsWalk = false;
    if (living.grid()) await startWalk();
    else wantsWalk = true;
  } else {
    await painter.finish();
    if (placeStart) {
      holdingVeil = true;
      holdStart = performance.now();
    } else {
      loading.open(clearAround(controller.state, sections.missing()));
      releaseBackground();
    }
  }

  void (builders.alone ? sections.complete : Promise.resolve()).then(() => canvases.collect(scene));
  void sections.stored.then((all) => {
    if (!all || near) return;
    const retained = sections.retainedFiles;
    if (!retained) void keep(`whole ${cell}`, new Uint8Array(1));
    void dropCachedParts(retained);
  });
  void sections.complete.then(async () => {
    // the parts that came late take part in the light, and smoke
    if (late) {
      rise();
      grid.renew();
      grid.setLamps(shining());
    }
    const replaced = Object.values(heroRecords).flat();
    const known = new Set(replaced);
    const missing = [...skipped].filter((id) => !known.has(id) && !LANDMARK_FILES.some(([, f]) => f.replaces.includes(id))), idle = replaced.filter((id) => !skipped.has(id));
    if (missing.length || idle.length) console.error('src/geometry/replaced.json is out of date: it needs', JSON.stringify(missing.sort()), 'and no longer', JSON.stringify(idle));
  });

  let prev = performance.now();
  let frameCount = 0;
  let visibleFrames = 0;
  /** the light the map was last painted in, and whether it was still being worked out */
  let shone = 0, working = false;
  /** one frame from within the streets */
  const lately: number[] = [];
  let cachedBehindKey = '', cachedBehind: ReturnType<NonNullable<typeof painter.horizon>['from']> | null = null;
  const behindFor = (pos: THREE.Vector3) => {
    if (!painter.horizon) return null;
    const sx = Math.round(pos.x / 6) * 6, sy = Math.round(pos.y / 1.5), sz = Math.round(pos.z / 6) * 6;
    const k = `${sx} ${sy} ${sz}`;
    if (k !== cachedBehindKey) { cachedBehindKey = k; cachedBehind = painter.horizon.from(sx, pos.y, sz); }
    return cachedBehind;
  };
  const stroll = (dt: number, gap: number) => {
    const { walk, indoors, facade, minimap, readPanels } = street!;
    if (!holdingVeil) {
      lately.push(gap);
      if (lately.length === 50) {
        const usual = lately.sort((a, b) => a - b)[25];
        // in the church a coarser drawing, put together over several pictures, costs least
        if (usual > 21 && (indoors.within > 0.5 ? indoors.coarser() : facade.ready && facade.coarser())) { /* seen to */ }
        // while parts of the city are still on their way the frames take long because of them
        else if (sections.whole && performance.now() > spared) {
          if (was && usual > was * 0.9) {
            // it was not the pixels: they are wanted back
            thrift--;
            fit();
            was = 0;
            spared = performance.now() + 60000;
          } else if (usual > 21 && thrift < 3) {
            was = usual;
            thrift++;
            fit();
          } else was = 0;
        }
        lately.length = 0;
      }
    }
    walk.update(dt);
    const { at, camera, azimuth } = walk;
    requestInteriors(at.x, at.z, dt);
    // nobody on the street minds those below it
    living.walker = Math.abs(at.y - groundHeight(at.x, at.z)) < 2 ? at : null;
    controller.place(at.x, at.y, at.z, azimuth, 14);
    atmosphere.update(dt, camera, 14, false);
    // clear air is not quite clear along a street, and in fog the next corner is gone
    const air = scene.fog as THREE.FogExp2, clear = air.density;
    const { rain, snow, fog } = atmosphere.air;
    air.density = 0.00055 + 0.0012 * Math.max(rain, snow) + 0.017 * fog;
    G.gHaze.value = 0;
    // that fog lies over the roofs seen from above; in the street one stands in it
    const over = G.gMist.value.x;
    G.gMist.value.x = 0;
    if (grid.busy || frameCount % 4 === 0) grid.step(dt, false, holdingVeil ? 0.8 : 0.2);
    const e = camera.matrixWorld.elements, flat = Math.hypot(e[8], e[10]) || 1;
    setLifeView(painter.lifeArea(camera.position, -e[8] / flat, -e[10] / flat), false, 13);
    rideView.zoom = 9;
    rideView.eye = camera.position;
    rideView.near = { x: camera.position.x, z: camera.position.z, r: 36 };
    pipeline.setStreet(camera, G.gZenith.value, azimuth, walk.tilt, atmosphere.time, gap / 1000);
    dressCitizens(renderer, './data/');
    if (!holdingVeil) dressShopFolk(renderer, './data/');
    peopleFrom(camera.position, camera, renderer.domElement.height);
    palms.update(at.x, at.z, dt, atmosphere.time, atmosphere.look.night, true, camera.position);
    indoors.update(camera.position, outside(), dt);
    if (holdingVeil && indoors.holds(camera.position)) indoors.warmView(camera);
    else facade.update(camera.position, camera, holdingVeil || !facade.ready ? behindFor(camera.position) : null, holdingVeil);
    if (holdingVeil) statues.select({ camera, horizon: painter.horizon, zoom: 7.9, target: at, azimuth, elevation: 0.3 }, statueHidden, shownStatue, facade.ready, facade.active || nearDom(at.x, at.z), true);
    readPanels(camera, dt);
    mow(indoors.within ? null : { x: at.x, z: at.z, ahead: [-e[8] / flat, -e[10] / flat], pixel: [0, (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / pipeline.grid.h], high: 1 });
    // by day eyes get used to the shade of a narrow street; under a roof they forget it, or they would be dazzled twice on coming out
    pipeline.adapt(dt);
    glasshouseEyes(pipeline, atmosphere.look.night, palms.inside, indoors.within, indoors.exposure);
    pipeline.render((target) => painter.walk(target, camera, atmosphere.look.night, indoors, facade, atmosphere.look.windows), painter.horizon);
    air.density = clear;
    G.gMist.value.x = over;
    minimap.draw(at.x, at.z, azimuth, walk.dash, dt, living.movers);
    if (frameCount % 15 === 0) streetSign.textContent = palms.title ?? indoors.title(camera.position) ?? streetName(at.x, at.z);
  };
  /** by night both views are taken with the lens open wider */
  const dark = () => 1 + 0.35 * atmosphere.look.night;
  /** `open`: it can be used; `ready`: all in view is there as well */
  const settled = () => {
    frameCount++;
    if (holdingVeil) {
      const walking = !!street?.walk.on;
      const domReady = !walking ? true
        : street!.indoors.holds(street!.walk.camera.position)
          ? street!.indoors.nearReady(street!.walk.camera)
          : street!.facade.nearReady(street!.walk.camera, behindFor(street!.walk.camera.position));
      const nearDone = walking
        ? sections.stands() && statues.nearReady && citizensNearReady() && domReady
        : sections.stands() && statues.nearReady;
      nearDrawn = nearDone ? nearDrawn + 1 : 0;
      const now = performance.now();
      // Let distant detail miss the usual deadline. Give foreground
      // scans time to finish too, with a fail-safe for offline assets.
      // On foot the houses in view must stand: since the squares are smaller, one of them stood there as a bare block for some seconds.
      const late = now - holdStart > 10000 || now - initAt > 17000;
      // Whoever opens the page in front of the cathedral must not see its
      // statues hang in the air: the city has no other walls for it there.
      // Nothing opens before it stands; a minute is for assets that never come.
      const standing = !walking || street!.indoors.holds(street!.walk.camera.position) || !street!.facade.wanted(street!.walk.camera.position) || street!.facade.ready;
      if ((standing && (nearDrawn >= 2 || (late && (!walking || (sections.stands() && citizensNearReady(true)))) || now - holdStart > 25000)) || now - holdStart > 60000) {
        loading.open(clearAround(controller.state, sections.missing()));
        releaseBackground();
      }
      return;
    }
    if (++visibleFrames === 3) {
      document.body.dataset.open = '1';
      if (early || !rehearsal) pipeline.prepareControls();
      painter.prepareMinerals(pipeline.sceneTarget);
      grid.prepareLamps();
      // the surfaces as they were photographed, what covers most first
      if (!placeStart && !params.has('plain')) void fetchScans(renderer, 'data/surfaces/', ['asphalt', 'granite', 'guss', 'plaster', 'aged', 'mossy', 'flaking', 'runs', 'stone', 'lawn', 'soil'], () => painter.touch('look'));
    }
    if (visibleFrames >= 3 && loading.over && !document.body.dataset.ready) {
      document.body.dataset.ready = '1';
      sections.opened();
      since = performance.now();
      void loadTour();
      void loadHighlighter();
      void loadViews();
      void ensureStreet().then((s) => s.loadBelow());
      // for whoever goes for a walk: the clouds and the people lie at hand
      setTimeout(() => void need('./data/sky/cumulus.bin', (r) => r.arrayBuffer(), { priority: 'low' }).catch(() => {}).then(() => shapeCitizens()), 5000);
    }
  };
  let resting = '', since = 0;
  const animate = (now: number) => {
    requestAnimationFrame(animate);
    const gap = now - prev;
    const dt = Math.min(0.05, gap / 1000);
    prev = now;
    if (wantsWalk && living.grid()) {
      wantsWalk = false;
      void startWalk();
    }
    if (frameCount % 120 === 60) canvases.release();
    const walking = !!street?.walk.on;
    if (frameCount % 6 === 0) {
      const views = host.views();
      if (views[0].near) builders.ready();
      if (builders.pending) {
        const v = controller.state;
        const pose = walking ? [street!.walk.at.x, street!.walk.at.z, street!.walk.azimuth, street!.walk.tilt] : [v.target.x, v.target.z, v.zoom, v.azimuth, v.elevation];
        const key = pose.map(n => n.toFixed(4)).join(' ');
        if (key !== resting) [resting, since] = [key, now];
      }
      sections.look(now - since >= 1000);
      statues.look(views, walking ? 28 : Math.max(controller.zoom, controller.heading.zoom), loading.over, holdingVeil);
    }
    living.update(dt);
    christmas?.update(dt);
    scenes.update(dt, controller.view, fountainHidden);
    if (cutaway.update(dt, controller.view)) painter.touch('cut');
    if (trees.keepClear(cutaway.focus, controller.view)) painter.regrow();
    street?.beyond.update(walking && loading.over, atmosphere.look, atmosphere.season);
    if (walking) {
      stroll(dt, gap);
      loading.update(dt);
      settled();
      return;
    }
    if (followMode !== 'none') {
      const target = living.getFollowTarget(followMode);
      if (target) {
        // more of the way ahead than of the way behind
        const ahead = Math.min(26, target.speed * 3);
        controller.flyTo(target.x + target.fx * ahead, target.z + target.fz * ahead, followMode === 'pigeon' ? 1.85 : 2.9);
      }
    }
    tour?.update(dt, followMode === 'none' && inspectorEl.hidden && !document.hidden);
    controller.grid = pipeline.grid;
    controller.update(dt);
    atmosphere.update(dt, controller.camera, controller.zoom, cutaway.open);
    const v = controller.view;
    palms.update(v.x, v.z, dt, atmosphere.time, atmosphere.look.night, false, controller.camera.position, v.zoom > 10);
    // The light is worked out bit by bit, quickly while the picture still stands for the city. The map is painted anew when that shows
    grid.step(dt, false, loading.over ? 0.35 : 0.8);
    const light = G.gOn.value + G.gSunMix.value;
    if ((light !== shone && frameCount % 20 === 0) || (working && !grid.busy)) {
      painter.touch('look');
      shone = light;
    }
    working = grid.busy;
    setLifeView(painter.liveArea(), v.zoom < FAR_ZOOM, v.zoom);
    const pixels = renderer.domElement.height;
    if (bodyPixels(controller.camera, pixels, 0, 0, 0, 1) >= 7) dressCitizens(renderer, './data/', true);
    peopleFrom(null, controller.camera, pixels, painter.liveArea(3));
    rideView.zoom = v.zoom;
    rideView.eye = null;
    rideView.near = { x: v.x, z: v.z, r: v.zoom > 14 ? 660 / v.zoom : 0 };
    mow(v.zoom > 14 ? { x: v.x, z: v.z, pixel: [660 / v.zoom / pipeline.grid.h, 0], high: THREE.MathUtils.smoothstep(v.zoom, 14, 22) } : null);
    painter.advance(gap);
    pipeline.setEyes(dark(), 0);
    pipeline.setView(v.zoom, v.elevation, 660 / v.zoom, { x: v.x * Math.cos(v.azimuth) - v.z * Math.sin(v.azimuth), y: (-v.x * Math.sin(v.azimuth) - v.z * Math.cos(v.azimuth)) * Math.sin(v.elevation) }, atmosphere.time, controller.camera, atmosphere.look.background);
    pipeline.render((target) => painter.draw(target, controller.camera));
    satellite?.update(controller.camera, Number(mix.value) / 100, v.y);
    loading.update(dt);
    settled();
  };
  requestAnimationFrame(animate);
}

init().catch((err) => {
  console.error('Failed to initialize Tiny Wien POC:', err);
  const text = document.getElementById('load-text');
  if (text) text.textContent = `This did not work: ${String(err)}`;
});
