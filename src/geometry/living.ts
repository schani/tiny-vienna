import { loadCars, onCars } from './life/carModels';
import { loadHorses } from './life/horses';
import { breath } from '../render/breath';
import { GROWTH } from '../outline';
import * as THREE from 'three';
import type { CityData } from '../types';
import { FLOOR, PEOPLE, TABLES } from './christmas/sites';
import { BLOCK, GRASS, type WalkCells, WalkGrid } from './life/grid';
import { SCENE_SPOTS } from './scenes';
import { BodyMesh, P, POSE } from './life/bodyMesh';
import { newFeet, setFeet, stepFeet, writeFeet, type Body, type Feet } from './life/gait';
import { LifeMesh, lifeUniforms, lifeView, rng } from './life/kit';
import { duckGeometry, FOLDED, PIGEON, pigeonShapes, SPREAD } from './life/figures';
import { buildCrowd, type Crowd } from './life/people';
import { buildTraffic, type Traffic } from './life/traffic';
import { road } from './life/road';
import { buildTrams, type Trams } from './life/trams';
import type { Mover, TrafficData } from './life/types';
import { buildPlumes, type SmokeSource } from './life/smoke';
import { hex, type Season } from './life/wardrobe';
import type { Xf } from './kit';
import { groundHeight } from './terrain';

export type FollowMode = 'none' | 'tram' | 'fiaker' | 'pigeon';

export interface LivingCitySystem {
  group: THREE.Group;
  /** parked vehicles, to be painted with the city */
  parked: THREE.Group;
  /** chooses their shapes for a view */
  settleParked: (zoom: number, at: { x: number; z: number }) => void;
  update: (dt: number) => void;
  /** people, traffic and trams are there, or will not come */
  peopled: Promise<void>;
  /** where steam and smoke come from */
  rise: (steam: SmokeSource[], chimneys: SmokeSource[]) => void;
  setNightMode: (night: boolean) => void;
  setFrozen: (frozen: boolean) => void;
  /** what people wear */
  setSeason: (season: Season) => void;
  setRain: (rain: boolean, snow?: boolean) => void;
  /** the crowd follows the clock, 0..24 */
  setHour: (hour: number) => void;
  getFollowTarget: (mode: FollowMode) => Pick<Mover, 'x' | 'z' | 'fx' | 'fz' | 'speed'> | null;
  /** pigeons within `reach` metres fly up; true if there were any */
  startle: (x: number, z: number, reach: number) => boolean;
  /** share of the chimneys in use */
  setHeating: (share: number) => void;
  debugTraffic: () => unknown[];
  counts: () => Record<string, number>;
  /** what lies and stands where in the streets, once it is known */
  grid: () => WalkGrid | null;
  addRoomGuest: Crowd['addRoomGuest'];
  /** somebody else on foot, for whom drivers brake */
  walker: { x: number; z: number } | null;
  people: () => ReturnType<Crowd['people']>;
  dogs: () => ReturnType<Crowd['dogs']>;
  /** adds everything that drives */
  movers: (out: Mover[]) => void;
}

/**
 * Street life of the 1st district, built from OSM + Stadt Wien OGD (public/data/traffic.json):
 *  - crowds by street (Graben, Kärntner Straße, Stephansplatz packed; lanes quiet), tour groups,
 *    Mozart ticket sellers, photographers, buskers, people on benches, dog walkers
 *  - parked cars per OSM parking:* lanes, taxi ranks (TAXIOGD), delivery vans at loading zones (LADEZONEOGD)
 *  - moving traffic on the oneway-aware road graph with signals, buses 1A/2A/3A/59A on their routes
 *  - Fiakers queuing at the official stands (FIAKEROGD) and touring the lanes
 *  - ULF & Flexity trams on lines 1/2/71/D stopping at the real platforms
 *  - pigeons on the squares, ducks in the Burggarten pond, smoke and steam
 */
export function buildLivingCity(
  data: CityData,
  /** public/data/traffic.json */
  routes: Promise<TrafficData | null>,
  /** the models of people and dogs */
  figures: Promise<unknown>,
  /** where people sit, once the ground is laid */
  ground: Promise<{ seats: Array<[number, number, number]>; chairs: Xf[]; walk: WalkCells | null }>,
  /** parked vehicles have come or gone; `finer`: only their shapes have */
  onParked: (finer?: boolean) => void
): LivingCitySystem {
  const group = new THREE.Group();
  group.name = 'living';
  let crowd: Crowd | null = null;
  let traffic: Traffic | null = null;
  let trams: Trams | null = null;
  const parked = new THREE.Group();
  let walkGrid: WalkGrid | null = null;
  let pigeons: Pigeons | null = null;
  let night = false;
  let hour = 16;
  let season: Season = 'spring';
  let rain = false, snow = false;
  void loadCars().then(loadHorses);
  onCars((coarse) => {
    traffic?.reshape();
    if (traffic) onParked(!coarse);
  });

  const peopled = Promise.all([routes, figures, ground]).then(async ([T, , { seats, chairs, walk }]) => {
    if (!T || !walk) return;
    const grid = (walkGrid = new WalkGrid(walk));
    grid.winter = season === 'winter';
    await breath();
    traffic = await buildTraffic(T, grid);
    await breath();
    for (const { x, z, r } of Object.values(SCENE_SPOTS).flat()) grid.stampCircle(x, z, r, GRASS);
    // nobody walks through the awnings over the sunken way of Griechengasse 3
    grid.stampLine([[473.3, -585.9], [497.1, -572.1]], 2.2, BLOCK);
    traffic.fence(grid);
    await breath();
    crowd = await buildCrowd(T, grid, 9000, (out) => {
      traffic?.movers(out);
      trams?.movers(out);
    }, road);
    for (const d of traffic.drivers) crowd.addStatic('driver', d.x, d.z, d.yaw);
    await breath();
    for (const places of parties()) crowd.addParty(places, FLOOR);
    const R = rng(99);
    for (const [x, z, yaw] of seats) {
      if (R() > 0.55) continue;
      const off = R() < 0.5 ? -0.5 : 0.45;
      const c = Math.cos(yaw), s = Math.sin(yaw);
      crowd.addStatic('sitter', x + off * c - 0.09 * s, z - off * s - 0.09 * c, yaw, { night: R() < 0.2 });
    }
    for (let i = 0; i + 1 < chairs.length; i += 2) {
      if (R() > 0.5) continue;
      for (const [x, floor, z, yaw] of R() < 0.25 ? [chairs[i]] : [chairs[i], chairs[i + 1]])
        crowd.addStatic('sitter', x - 0.07 * Math.sin(yaw), z - 0.07 * Math.cos(yaw), yaw, { floor });
    }
    crowd.setSeason(season);
    crowd.setRain(rain, snow);
    await breath();
    trams = await buildTrams(T);
    const { occupied } = crowd;
    road.people = (x, z, r, t) => occupied(x, z, r, t) || (!!system.walker && Math.hypot(system.walker.x - x, system.walker.z - z) < r + 0.7);
    await breath();
    pigeons = buildPigeons(group, grid, crowd);
    group.add(traffic.group, crowd.group, trams.group);
    crowd.setHour(hour);
    traffic.setNight(night);
    traffic.setSeason(season);
    grid.compact();
    parked.add(traffic.still);
    onParked();
  });

  // ducks on the pond in the Burggarten
  const pondX = -309.9;
  const pondZ = 189.2;
  const duckCount = 5;
  const ducks = new LifeMesh(duckGeometry(), duckCount, 'ducks');
  const [drake, hen] = [['#a9a49a', '#1f5b3f', '#6f675c'], ['#8a6a48', '#7a5c3d', '#6b5138']].map((c) => c.map((v) => new THREE.Color(v)));
  for (let i = 0; i < duckCount; i++) {
    const [body, head, wing] = i % 2 ? hen : drake;
    ducks.colors(ducks.alloc(), body, head, wing);
  }
  ducks.commitColors();
  group.add(ducks.mesh);

  // Pigeons circling high over Stephansdom, Burggarten and the Oper
  const birdAnchors = data.landmarks
    .filter((l) => l.id === 'stephansdom' || l.id === 'burggarten' || l.id === 'staatsoper')
    .map((l) => ({ x: l.x, z: l.z }));
  const birdCount = 14;
  const birds = new BodyMesh(pigeonShapes(), birdCount, 'birds');
  for (let i = 0; i < birdCount; i++) plumage(birds, birds.alloc(), i * 0.07, SPREAD);
  group.add(birds.mesh);

  let smoke: ReturnType<typeof buildPlumes> | null = null;
  let share: Parameters<ReturnType<typeof buildPlumes>['setShare']>[0] = {};
  const rise = (steam: SmokeSource[], chimneys: SmokeSource[]) => {
    smoke?.mesh.removeFromParent();
    smoke?.mesh.geometry.dispose();
    smoke = buildPlumes([...steam.map((s) => ({ ...s, kind: 'vent' as const })), ...chimneys.map((s) => ({ ...s, kind: 'chimney' as const }))]);
    smoke.setShare(share);
    group.add(smoke.mesh);
  };

  let elapsed = 0;
  const lead = { x: 0, z: 0, fx: 0, fz: 1, speed: 12 };

  const update = (dt: number) => {
    elapsed += dt;
    lifeUniforms.uTime.value = elapsed;
    traffic?.update(dt);
    crowd?.update(dt);
    trams?.update(dt);
    pigeons?.update(dt);
    smoke?.update();

    for (let i = 0; i < duckCount; i++) {
      const ang = elapsed * (0.26 + i * 0.04) + i * 1.3;
      const rx = 3.2 + (i % 3) * 2.2;
      const rz = 2.4 + (i % 2) * 1.8;
      ducks.pose(i, pondX + Math.cos(ang) * rx, 0.26, pondZ + Math.sin(ang) * rz, Math.atan2(-Math.sin(ang) * rx, Math.cos(ang) * rz), 1.3);
    }
    ducks.commit();

    if (birdAnchors.length) {
      for (let i = 0; i < birdCount; i++) {
        const anchor = birdAnchors[i % birdAnchors.length];
        const radius = 36 + (i % 4) * 16;
        const ang = elapsed * (0.28 + (i % 3) * 0.06) + i * 1.4;
        const bx = anchor.x + Math.cos(ang) * radius;
        const bz = anchor.z + Math.sin(ang) * radius;
        const by = 48 + (i % 4) * 9 + Math.sin(elapsed * 3.5 + i) * 1.4;
        if (i === 0) Object.assign(lead, { x: bx, z: bz, fx: -Math.sin(ang), fz: Math.cos(ang) });
        // some wingbeats, then a glide
        const t = elapsed + i * 0.7;
        const beat = Math.min(1, Math.max(0, Math.sin(t * 0.9) * 3 + 1.4));
        fly(birds.p, i, bx, by + groundHeight(bx, bz), bz, -ang, 0.12 + beat * Math.sin(t * 34) * 0.7, 0);
      }
      birds.commit();
    }
  };

  const setNightMode = (n: boolean) => {
    night = n;
    lifeUniforms.uNight.value = n ? 1 : 0;
    traffic?.setNight(n);
    onParked();
  };

  const getFollowTarget: LivingCitySystem['getFollowTarget'] = (mode) => {
    if (mode === 'tram') return trams?.follow() ?? null;
    if (mode === 'fiaker') return traffic?.fiakerFollow() ?? null;
    if (mode === 'pigeon') return lead;
    return null;
  };

  update(0);
  const system: LivingCitySystem = {
    group,
    peopled,
    parked,
    settleParked: (zoom, at) => traffic?.settle(zoom, at.x, at.z),
    update,
    rise,
    setNightMode,
    setFrozen: (frozen) => {
      ducks.mesh.visible = !frozen;
    },
    setSeason: (to) => {
      season = to;
      if (walkGrid) walkGrid.winter = to === 'winter';
      crowd?.setSeason(to);
      traffic?.setSeason(to);
    },
    setRain: (to, snowy = false) => {
      rain = to;
      snow = snowy;
      crowd?.setRain(to, snow);
    },
    setHour: (h) => {
      hour = h;
      crowd?.setHour(h);
    },
    getFollowTarget,
    startle: (x, z, reach) => pigeons?.startle(x, z, reach) ?? false,
    // on mild days few stoves are lit
    setHeating: (to) => {
      share = { chimney: to * to };
      smoke?.setShare(share);
    },
    debugTraffic: () => traffic?.debug() ?? [],
    counts: () => traffic?.counts() ?? {},
    people: () => crowd?.people() ?? [],
    dogs: () => crowd?.dogs() ?? [],
    grid: () => walkGrid,
    addRoomGuest: (guest) => crowd?.addRoomGuest(guest),
    walker: null,
    movers: (out) => {
      traffic?.movers(out);
      trams?.movers(out);
    },
  };
  return system;
}

/** who stands together at the Christmas markets: those round one table, and those who stand close to each other elsewhere */
function parties(): number[][][] {
  const near = (p: number[], q: number[], r: number) => Math.hypot(p[0] - q[0], p[1] - q[1]) < r;
  const tables = TABLES.map((t) => PEOPLE.filter((p) => near(p, t, 0.95))), others = PEOPLE.filter((p) => !TABLES.some((t) => near(p, t, 0.95))), rest: number[][][] = [];
  for (const p of others) {
    const there = rest.find((g) => g.length < 4 && g.some((q) => near(p, q, 1.35)));
    if (there) there.push(p);
    else rest.push([p]);
  }
  return [...tables, ...rest].filter((g) => g.length);
}

interface Pigeons {
  update: (dt: number) => void;
  startle: (x: number, z: number, reach: number) => boolean;
}

/** a town pigeon's colours, `v` 0..1 from the common blue-grey to white */
function plumage(mesh: BodyMesh, i: number, v: number, wings: number): void {
  const [top, wing, dark, neck] = v < 0.72 ? ['#7f858f', '#a3a8af', '#474c57', '#4c6660'] : v < 0.86 ? ['#54555c', '#5f6168', '#35363c', '#4a4a5e'] : v < 0.95 ? ['#8f7d72', '#b0a094', '#6a4c3f', '#7a5c56'] : ['#dcd9d2', '#e2dfd8', '#a9a59e', '#c9c6c0'];
  mesh.dress(i, { top: hex(top), coat: hex(wing), bottom: hex(dark), accent: hex(neck), shoes: hex('#a8524a'), skin: 0, hair: 0, mask: wings, girth: 0.24, wide: 0 });
}

/** in the air: wings `beat` radians up */
function fly(p: Float32Array, i: number, x: number, y: number, z: number, yaw: number, beat: number, climb: number): void {
  const o = i * POSE;
  p.fill(0, o, o + POSE);
  p[o] = x;
  p[o + 1] = y;
  p[o + 2] = z;
  p[o + P.SCALE] = 1;
  p[o + P.SIN] = Math.sin(yaw);
  p[o + P.COS] = Math.cos(yaw);
  p[o + P.LA] = beat;
  p[o + P.LEAN] = -climb;
  // legs drawn up under the tail
  p[o + P.LX] = -PIGEON.x;
  p[o + P.RX] = PIGEON.x;
  p[o + P.LZ] = p[o + P.RZ] = -0.04;
  p[o + P.LY] = p[o + P.RY] = 0.045;
}

const LEGS = { hip: PIGEON.hip, hipX: PIGEON.x, knee: PIGEON.knee, ankle: PIGEON.ankle };

/** Pigeon flocks pecking on the squares; they flutter off when someone walks into them. */
function buildPigeons(group: THREE.Group, grid: WalkGrid, crowd: Crowd): Pigeons {
  const R = rng(1234);
  const squares: Array<[number, number, number]> = [
    [200, -300, 22], [160, -250, 12], [-20, -300, 12], [40, -265, 10], [-250, -205, 14], [-75, 200, 12], [40, 0, 10], [-200, -60, 10],
    [-440, -30, 18], [-60, 330, 10], [0, -345, 8], [-160, -270, 8],
  ];
  interface Bird extends Body {
    tx: number; tz: number; feet: Feet; settled: boolean;
    /** place in the flight, 0..1, -1 on the ground */
    air: number;
    fromX: number; fromZ: number; lasts: number; height: number;
    /** seconds until it thinks of something else; pecking until then */
    idle: number; peck: boolean; dip: number; gaze: number;
    ax: number; az: number; r: number; v: number;
  }
  const flock: Bird[] = [];
  for (const [ax, az, r] of squares) {
    const n = 10 + Math.floor(R() * 14);
    for (let k = 0; k < n; k++) {
      for (let t = 0; t < 20; t++) {
        const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r;
        const x = ax + Math.cos(a) * d, z = az + Math.sin(a) * d;
        if (!grid.free(x, z)) continue;
        flock.push({ x, z, yaw: R() * 6.28, speed: 0, turn: 0, tx: x, tz: z, feet: newFeet(R), settled: false, air: -1, fromX: 0, fromZ: 0, lasts: 1, height: 1, idle: R() * 4, peck: R() < 0.5, dip: 0, gaze: 0, ax, az, r, v: R() });
        break;
      }
    }
  }
  const mesh = new BodyMesh(pigeonShapes(), flock.length, 'pigeons');
  flock.forEach((b) => {
    b.feet.stance = [0.004, -0.004];
    b.feet.out = 0.15;
    plumage(mesh, mesh.alloc(), b.v, FOLDED);
  });
  group.add(mesh.mesh);
  const ground = (x: number, z: number) => grid.height(x, z) + groundHeight(x, z);

  /** up and away, to land some metres off */
  const takeOff = (i: number, reach: number): void => {
    const b = flock[i];
    for (let t = 0; t < 12; t++) {
      const a = R() * 6.28, d = reach * (0.6 + R());
      const x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d;
      if (!grid.free(x, z) || Math.hypot(x - b.ax, z - b.az) > b.r + 4 || crowd.occupied(x, z, 1.5)) continue;
      Object.assign(b, { tx: x, tz: z, fromX: b.x, fromZ: b.z, air: 0, lasts: 0.9 + d / 5.5, height: 0.8 + d * 0.16, speed: 0, turn: 0 });
      plumage(mesh, i, b.v, SPREAD);
      return;
    }
  };
  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  const update = (dt: number): void => {
    const time = lifeUniforms.uTime.value;
    for (let i = 0; i < flock.length; i++) {
      const b = flock[i];
      if (b.air >= 0) {
        b.air = Math.min(1, b.air + dt / b.lasts);
        const t = b.air, k = t * t * (3 - 2 * t);
        b.x = b.fromX + (b.tx - b.fromX) * k;
        b.z = b.fromZ + (b.tz - b.fromZ) * k;
        b.yaw = wrap(b.yaw + Math.max(-9 * dt, Math.min(9 * dt, wrap(Math.atan2(b.tx - b.fromX, b.tz - b.fromZ) - b.yaw))));
        const h = b.height * 4 * t * (1 - t);
        // steep at both ends, tail spread for the landing
        fly(mesh.p, i, b.x, ground(b.x, b.z) + h, b.z, b.yaw, 0.15 + Math.sin(time * 46 + i) * 0.95, 0.9 * (1 - Math.sin(Math.PI * t)));
        if (t < 1) continue;
        b.air = -1;
        b.settled = false;
        b.idle = 1 + R();
        b.peck = false;
        plumage(mesh, i, b.v, FOLDED);
      }
      if ((i + Math.floor(time * 10)) % 12 === 0 && crowd.occupied(b.x, b.z, 0.9)) {
        takeOff(i, 4);
        if (b.air >= 0) continue;
      }
      const d = Math.hypot(b.tx - b.x, b.tz - b.z);
      if (d < 0.05 && (b.idle -= dt) < 0) {
        b.peck = R() < 0.6;
        b.idle = 0.6 + R() * 2.5;
        b.gaze = (R() - 0.5) * 1.6;
        const a = b.yaw + (R() - 0.5) * 3, far = 0.25 + R() * 0.9;
        const x = b.x + Math.sin(a) * far, z = b.z + Math.cos(a) * far;
        if (R() < 0.7 && grid.free(x, z)) [b.tx, b.tz] = [x, z];
      }
      const off = d < 0.05 ? 0 : wrap(Math.atan2(b.tx - b.x, b.tz - b.z) - b.yaw);
      const want = d < 0.05 ? 0 : (Math.abs(off) > 0.8 ? 0.03 : 0.3) * Math.min(1, d * 6);
      b.speed += Math.max(-1.5 * dt, Math.min(0.8 * dt, want - b.speed));
      b.turn = Math.max(-3.5, Math.min(3.5, off * 6));
      b.yaw = wrap(b.yaw + b.turn * dt);
      b.x += Math.sin(b.yaw) * b.speed * dt;
      b.z += Math.cos(b.yaw) * b.speed * dt;
      const o = i * POSE, { p } = mesh;
      p[o] = b.x;
      p[o + 2] = b.z;
      p[o + P.SCALE] = 1;
      if (!lifeView.inside(b.x, b.z, 1)) {
        b.settled = false;
        continue;
      }
      if (!b.settled) {
        p.fill(0, o + 4, o + POSE);
        setFeet(b.feet, b, LEGS, 1, ground, 0.1);
        b.settled = true;
      } else stepFeet(b.feet, b, LEGS, 1, dt, ground);
      p[o + 1] = b.feet.ground;
      p[o + P.SIN] = Math.sin(b.yaw);
      p[o + P.COS] = Math.cos(b.yaw);
      const dip = b.peck && d < 0.05 ? (Math.sin(time * 9 + i) > -0.2 ? 1 : 0.55) : 0;
      b.dip += (dip - b.dip) * Math.min(1, dt * 14);
      p[o + P.LEAN] = b.dip * 0.75;
      // the head nods with the steps
      p[o + P.HEAD_PITCH] = b.dip * 0.9 + (b.feet.swing < 0 ? 0 : Math.sin(b.feet.t * Math.PI) * 0.3);
      p[o + P.HEAD_YAW] += ((b.dip > 0.2 ? 0 : b.gaze) - p[o + P.HEAD_YAW]) * Math.min(1, dt * 10);
      writeFeet(p, o, b.feet, b, LEGS, 1, dt);
    }
    mesh.commit();
  };
  return {
    update,
    startle: (x, z, reach) => {
      let any = false;
      flock.forEach((b, i) => {
        if (b.air >= 0 || Math.hypot(b.x - x, b.z - z) >= reach) return;
        takeOff(i, 9);
        any = true;
      });
      return any;
    },
  };
}
