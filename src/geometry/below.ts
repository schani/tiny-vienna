import type { Block } from './landmarks/schottentor/faces';
import { entranceWalks } from './entranceWalk';
import { plinthFloor } from './landmarks/museums/plinth';
import { loadSteps } from './steps';
import { BLUT_HOUSE, blutFloor, blutRail } from './blutYard';
import { baseOf, groundHeight, landmarkLift } from './terrain';

/**
 * Ground that is not the street: hall and loop of the Schottentor interchange, the Mölkerbastei, the stairs of Maria am Gestade, the terrace of the Ruprechtskirche, quays of the Donaukanal, bed of the Wien,
 * the pond, the Tiefer Graben below the Hohe Brücke, and stairs and ramps of the landmarks. Loaded with the first steps on foot.
 */
interface Place {
  box: [x0: number, z0: number, x1: number, z1: number];
  /** surface at a place, the highest that somebody whose feet are at `from` can step on */
  level: (x: number, z: number, from?: number) => Floor | undefined;
  river?: boolean;
  /** boxes of the openings that the model fills in the street */
  pits?: Array<Place['box']>;
  /** is it the street beside stairs? */
  street?: (x: number, z: number) => boolean;
  /** is there a wall within `r` between feet and head? */
  wall: (x: number, z: number, from: number, r: number) => boolean;
}

export interface Floor { y: number; kind: string; /** quay or bed of a river */ river?: boolean }

/** what stops nobody: edges up to here above the feet */
const LOW = 0.3;
const HEAD = 1.75;
/** a step down that one takes without a second thought */
const DROP = 1.1;
/** somebody this far under the ground around is below the street */
const UNDER = 1.2;
const SQUARE = 4;

let places: Place[] | undefined;
let coming: Promise<void> | undefined;

/** Walls of a model, sorted into squares, at the height `lift`. */
function wallsOf(blocks: Block[], lift: number): Place['wall'] {
  const squares = new Map<number, Block[]>();
  const key = (i: number, j: number) => i * 8192 + j;
  for (const b of blocks) {
    const [i0, i1] = [Math.min(b[0], b[2]) - 0.6, Math.max(b[0], b[2]) + 0.6].map((v) => Math.floor(v / SQUARE) + 4096);
    const [j0, j1] = [Math.min(b[1], b[3]) - 0.6, Math.max(b[1], b[3]) + 0.6].map((v) => Math.floor(v / SQUARE) + 4096);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) squares.set(key(i, j), [...(squares.get(key(i, j)) ?? []), b]);
  }
  return (x, z, from, r) =>
    (squares.get(key(Math.floor(x / SQUARE) + 4096, Math.floor(z / SQUARE) + 4096)) ?? []).some(([ax, az, bx, bz, y0, y1]) => {
      if (y1 + lift < from + LOW || y0 + lift > from + HEAD) return false;
      const [dx, dz] = [bx - ax, bz - az];
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      return Math.hypot(x - ax - dx * t, z - az - dz * t) < r;
    });
}

const around = (cuts: number[][][], by: number): Place['box'] => {
  const all = cuts.flat();
  const [xs, zs] = [all.map((p) => p[0]), all.map((p) => p[1])];
  return [Math.min(...xs) - by, Math.min(...zs) - by, Math.max(...xs) + by, Math.max(...zs) + by];
};

export const belowKnown = (): boolean => places !== undefined;
/** never fails: without the files there is only the street */
export function loadBelow(): Promise<void> {
  return (coming ??= read().catch(() => void (places = [])));
}

async function read(): Promise<void> {
  const [pit, bastion, stairs, water, pitFile, bastionFile, stairsFile, canal, wien, pond, bridge, bridgeFile, priory, prioryFile, terrace, terraceFile] = await Promise.all([
    import('./landmarks/schottentor/level'), import('./landmarks/moelkerbastei/level'), import('./landmarks/maria-am-gestade/level'), import('./landmarks/water/level'),
    import('./landmarks/schottentor.json'), import('./landmarks/moelkerbastei.json'), import('./landmarks/maria-am-gestade.json'), import('./landmarks/donaukanal.json'), import('./landmarks/wienfluss.json'), import('./landmarks/stadtpark-teich.json'),
    import('./landmarks/hohe-bruecke/level'), import('./landmarks/hohe-bruecke.json'),
    import('./landmarks/dominikanerkirche/level'), import('./landmarks/dominikanerkirche.json'),
    import('./landmarks/ruprechtskirche/level'), import('./landmarks/ruprechtskirche.json'),
  ]);
  const rigid = (key: string, cuts: number[][][], { level, blocks }: Pick<typeof pit, 'level' | 'blocks'>, by: number, extent = cuts): Place => {
    const lift = landmarkLift(key) ?? 0;
    return {
      box: around(extent, by),
      pits: cuts.map((c) => around([c], 0.5)),
      level: (x, z, from) => {
        const at = level(x, z, from === undefined ? undefined : from - lift);
        return at && { y: at.y + lift, kind: at.kind };
      },
      wall: wallsOf(blocks, lift),
    };
  };
  const none = () => false;
  const steps = await loadSteps().catch(() => []);
  places = [
    ...entranceWalks(),
    {
      box: [-701, 160, -668, 193],
      level: (x,z) => {
        const h = plinthFloor(x,z);
        if (h === undefined) return;
        return h === 'wall' ? { y: groundHeight(x,z)+0.86, kind: 'wall' } : { y: groundHeight(x,z)+h, kind: 'stairs' };
      },
      wall: none,
    },
    {
      box: [341, -176, 352, -163],
      level: (x, z) => {
        const y = blutFloor(x, z);
        return y === undefined ? undefined : { y: y + baseOf(BLUT_HOUSE), kind: 'stairs' };
      },
      wall: wallsOf([blutRail], baseOf(BLUT_HOUSE)),
    },
    // the subways reach out under the streets around
    rigid('schottentor', pitFile.default.cuts, pit, 45),
    rigid('moelkerbastei', bastionFile.default.cuts, bastion, 4),
    rigid('maria-am-gestade', stairsFile.default.cuts, stairs, 4, [...stairsFile.default.cuts, stairs.porchBounds]),
    rigid('dominikanerkirche', prioryFile.default.cuts, priory, 4),
    rigid('ruprechtskirche', terraceFile.default.cuts, terrace, 4),
    // only what the deck covers, and the stairs; its heights have the lift in them
    { box: around(bridgeFile.default.cuts, 1), level: bridge.level, wall: wallsOf(bridge.blocks, landmarkLift('hohe-bruecke') ?? 0) },
    ...[canal, wien, pond].map((f): Place => ({ box: around(f.default.cuts, 40), level: water.bedLevel, wall: none, river: true })),
    // stairs and ramps of the landmarks
    ...steps.map((s): Place => ({ ...s, wall: none })),
  ];
}

/** Where models have ground of their own in the place of the street: boxes to look through. */
export const pits = (): Array<Place['box']> => (places ?? []).flatMap((p) => p.pits ?? []);

/** the places that reach into each square of TILE metres, made as they are asked for */
const TILE = 16, tiles = new Map<number, Place[]>();
const nowhere: Place[] = [];
const near = (x: number, z: number): Place[] => {
  if (!places) return nowhere;
  const i = Math.floor(x / TILE), k = Math.floor(z / TILE), key = i * 4096 + k;
  let here = tiles.get(key);
  if (!here) {
    here = places.filter(({ box: [x0, z0, x1, z1] }) => (i + 1) * TILE >= x0 && i * TILE <= x1 && (k + 1) * TILE >= z0 && k * TILE <= z1);
    tiles.set(key, here.length ? here : nowhere);
  }
  return here.length ? here.filter(({ box: [x0, z0, x1, z1] }) => x > x0 && x < x1 && z > z0 && z < z1) : nowhere;
};
const NO_WAY = new Set(['water', 'wall']);

/** Surface of these models at a place, the highest that somebody with the feet at `from` can step on; null outside. */
export function belowAt(x: number, z: number, from?: number): Floor | null {
  for (const p of near(x, z)) {
    const at = p.level(x, z, from);
    if (at) return { y: at.y, kind: at.kind, river: p.river };
  }
  return null;
}
/** is there a wall within `r` of somebody with the feet at `from`? */
export const belowWall = (x: number, z: number, from: number, r: number): boolean => near(x, z).some((p) => p.wall(x, z, from, r));

/** What the models of these places have under one's feet at (x, z); null where the street is what one stands on. */
export function belowFloor(x: number, z: number, from?: number): number | null {
  return belowAt(x, z, from)?.y ?? null;
}

/** Can one go to (x, z) with the feet at `from`? null where the city's own map of ways knows. */
export function belowFree(x: number, z: number, from: number): boolean | null {
  const here = near(x, z);
  if (!here.length) return null;
  if (here.some((p) => p.wall(x, z, from, 0.1))) return false;
  for (const p of here) {
    const at = p.level(x, z, from);
    if (at) return !NO_WAY.has(at.kind) && at.y > from - DROP && at.y < from + 0.65;
  }
  if (here.some((p) => p.street?.(x, z))) return from - 0.2 - groundHeight(x, z) < DROP;
  // earth on all sides, and no jumping off the bastion
  return Math.abs(from - 0.2 - groundHeight(x, z)) > UNDER ? false : null;
}

/** A place to start from off the streets, the nearest where there is water; null where the city's own map of ways knows. */
export function belowStand(x: number, z: number): [x: number, y: number, z: number] | null {
  if (!belowAt(x, z)) return null;
  for (let r = 0; r < 80; r += 1)
    for (let k = 0, n = Math.max(1, Math.round(r * 4)); k < n; k++) {
      const a = (k / n) * Math.PI * 2, [px, pz] = [x + Math.cos(a) * r, z + Math.sin(a) * r];
      const at = belowAt(px, pz);
      if (at && [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].every(([u, v]) => belowFree(px + u, pz + v, at.y))) return [px, at.y, pz];
    }
  return null;
}
