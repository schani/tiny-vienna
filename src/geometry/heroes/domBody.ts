import { lackner, oilMount } from './domLackner';
import { APSES } from './domApses';
import { corners, hidden, type DomSurvey } from '../stephansdomParts';
import { type Opening, outline, type Tint, type V2, type V3 } from './churchKit';
import { type Head, Tracery } from './domTracery';
import { COPPER, DARK, DEEP, type DomKit, type Glazed, GLOOM, HOLE, TRIM, WALL } from './domKit';
import { AXIS, CHOIR_RIDGE, choirAt, GABLE_TOP, GABLES, NAVE_FALL, NAVE_RIDGE } from './domRoof';
import { buttress, eagle } from './domTowers';
import { westFront } from './domWest';

const SOUTH = 19.2;
const NORTH = -17.6;
const RIDGE = '#b39468';
const HALF = Math.PI / 2;

/** draws on the south side (s = 1) or, mirrored about the axis of the frame, on the north side; x keeps its direction */
const flank = (k: DomKit, s: number, z: number, draw: (x: (v: number) => number) => void) => k.at(0, 0, z, s > 0 ? 0 : Math.PI, () => draw((v) => v * s));
const gothic = (x: number, y: number, w: number, h: number, lights: number, more: Partial<Glazed> = {}): Glazed => ({ x, y, w, h, top: 'gothic', lights, ...more });

/** double chapel south or north of the Heidentürme */
function westChapel(k: DomKit, s: number) {
  const z = s > 0 ? 22.2 : -20.6;
  flank(k, s, z, (X) => {
    const wins: Glazed[] = [];
    for (const x of [-28.3, -22.55]) {
      wins.push(gothic(X(x), 3.7, 3, 9, 3, { head: x < -25 ? 'five' : 'chapel3', splay: 0.5 }));
      for (const e of [-1.32, 1.32]) wins.push(gothic(X(x + e), 13.7, 1.7, 6.8, 3, { pane: 'blue', head: 'upper', apron: 1.8, splay: 0.42 }));
    }
    const [a, b] = [Math.min(X(-32), X(-18.6)), Math.max(X(-32), X(-18.6))];
    k.pierced(WALL, a, b, 0.2, 21.4, 0, wins);
    // "Exterior of St. Stephen's Cathedral, Vienna (2)", Commons: moulded foot, uneven ashlar, a steep sill all along
    k.plinth([[a, 0], [b, 0]], 0.95, 0.16);
    k.masonry(a, b, 1.1, 3.12, 0);
    k.at((a + b) / 2, 0, 0, 0, () => {
      k.mould(TRIM, [[-6.7, 0], [6.7, 0]], [[0, 3.02], [0.05, 3.1], [0.1, 3.12], [0.13, 3.17], [0.2, 3.2], [0.24, 3.24], [0.24, 3.29], [0.21, 3.34], [0.02, 3.7]]);
      k.mould(TRIM, [[-6.7, 0], [6.7, 0]], [[0, 13.1], [0.28, 13.25], [0.28, 13.4], [0, 13.7]]);
      k.leafCornice(13.4, 21.4, 0, 0.42);
      k.parapet(-6.7, 6.7, 21.6, 1.4, 0.12);
    });
    if (s > 0) {
      // slim shaft with an empty tabernacle beside the pier, bronze tablet on it, red marble epitaph under a stone roof; Panoramax 76a721e3
      k.solidLathe(TRIM, [[0.17, 0.2], [0.17, 1.02], [0.15, 1.1], [0.1, 1.2], [0.1, 2.72], [0.13, 2.78], [0.1, 2.86], [0.1, 3.0]], -27.05, 0.2, 8);
      k.saint(-27.05, 3.5, 0.04, 1.02);
      k.box('#8b8577', -26, -25.1, 2, 4.7, 1.5, 1.72);
      k.box('#a39c8c', -26.08, -25.02, 4.7, 4.85, 1.5, 1.86);
      k.box('#a39c8c', -26.08, -25.02, 1.86, 2, 1.5, 1.86);
      k.inscribe({ lines: ['ZVM · GEDENKEN', 'AN · DIE · MEISTER', 'DER · DOMBAVHVTTE', 'DIE · DIESES · HAVS', 'ERBAVTEN', 'VND · NACH · DEM · BRANDE', 'VOM · APRIL · 1945', 'WIEDER · ERRICHTETEN', 'MCMLII'], x: -25.55, y: 3.4, z: 1.735, w: 0.72, h: 1.9, stone: '#46574f', ink: 'rgba(196,206,180,.95)', over: 'cross' });
      const RED = '#6e5048';
      const e = -21.07;
      k.box(RED, e - 0.5, e + 0.5, 1.3, 2.86, 0.02, 0.1);
      k.inscribe({ lines: ['Anno · dni · M · CCCC · LXXI', 'an sand Augustins tag', 'ist gestorben der edl', 'vnd vest ritter', 'her Wolfgang Holczer', 'dem got genedig sey', 'vnd allen gelaubigen', 'selen · Amen'], x: e, y: 2.08, z: 0.102, w: 0.92, h: 1.5, stone: '#6e5048', over: 'cross' });
      const FRAME = '#8d8375';
      for (const s of [-1, 1]) {
        k.solidLathe(FRAME, [[0.09, 1.24], [0.09, 1.32], [0.075, 1.35], [0.085, 1.39], [0.06, 1.43], [0.055, 2.66], [0.075, 2.7], [0.06, 2.74], [0.1, 2.85], [0.1, 2.9]], e + s * 0.52, 0.12, 12);
        k.volute(FRAME, e + s * 0.36, 1.02, 0.1, 0.02, 0.2, s);
      }
      k.mould(FRAME, [[e - 0.62, 0.06], [e + 0.62, 0.06]], [[0.02, 1.1], [0.1, 1.13], [0.14, 1.18], [0.12, 1.24], [0, 1.26]]);
      k.mould(FRAME, [[e - 0.62, 0.06], [e + 0.62, 0.06]], [[0.02, 2.88], [0.1, 2.91], [0.12, 2.96], [0.18, 3], [0.2, 3.05], [0, 3.1]]);
    }
    for (const x of [-31.2, -25.55, -19.5]) k.at(X(x), 0, 0, 0, () => buttress(k, 1.45, 1.5, { head: 20.4, pin: 29.6, saint: 9, blind: true, free: s > 0 && x === -25.55 ? [-0.53, 0.53, 1.86, 4.86] : undefined }));
  });
  k.at(-18.6, 0, (z + (s > 0 ? SOUTH : NORTH)) / 2, HALF, () => k.quad(WALL, [-1.6, 0.2, 0], [1.6, 0.2, 0], [1.6, 21.6, 0], [-1.6, 21.6, 0]));
}

/** one side of the nave: paired windows, buttresses and the high gables with their openwork */
function naveSide(k: DomKit, s: number) {
  const bays: V2[] = [[-18.6, -9.25], [-9.25, 0.65], [0.65, 10.6], [10.6, 20.5]];
  flank(k, s, s > 0 ? SOUTH : NORTH, (X) => {
    bays.forEach(([p, q], i) => {
      const c = GABLES[i];
      const [a, b] = [Math.min(X(p), X(q)), Math.max(X(p), X(q))];
      const heads: Head[] = i % 2 ? ['lozenge', 'four'] : ['four', 'lozenge'];
      k.pierced(WALL, a, b, 0.2, 21, 0, [-1.95, 1.95].map((e, j) => gothic(X(c + e), 6, 2.75, 13.1, 4, { splay: 0.5, deep: 1.1, head: heads[j] })));
      k.plinth([[a, 0], [b, 0]], 1.05, 0.16);
      k.masonry(a, b, 1.2, 4.95, 0);
      k.at(X(c), 0, 0, 0, () => {
        const [foot, rail] = [21, 28.8];
        const top = s > 0 ? GABLE_TOP : GABLE_TOP + 0.6;
        const hw = 3.3;
        k.again('bay base', () => {
          k.solidLathe(TRIM, [[0.2, 6], [0.1, 6.4], [0.1, 16], [0.2, 16.5]], 0, 0.02, 6);
          k.bars(TRIM, new Tracery(0.12).foiled(0, 18.9, 0.88, 4, 0, 0.9).foils(0, 18.9, 0.4, 4, Math.PI / 4, 0.4).bars, 0, 0, 0);
          for (const x of [-3.95, 3.95]) k.bars(TRIM, new Tracery(0.1).foiled(x, 18.95, 0.5, 4, 0, 0.9).bars, 0, 0, 0);
          k.leafCornice(8.4, 20.7, 0.05, 0.45);
          k.mould(TRIM, [[-4.2, 0], [4.2, 0]], [[0, 5], [0.24, 5.15], [0.24, 5.3], [0, 5.6]]);
          // the great gable stands open before the roof behind it, over an arcade
          k.quad(GLOOM, [-4.5, foot, -0.06], [4.5, foot, -0.06], [4.5, 25.6, -0.06], [-4.5, 25.6, -0.06]);
          k.quad(GLOOM, [-4.5, 25.6, -0.06], [4.5, 25.6, -0.06], [hw, rail, -0.06], [-hw, rail, -0.06]);
          const under = new Tracery(0.13);
          for (let q = -3; q <= 3; q++) {
            under.line([[q, foot], [q, rail - 1.1]]);
            if (q < 3) under.light(q + 0.5, 0.47, rail - 1.05);
          }
          k.bars(TRIM, under.bars, 0, 0, 0.02);
          for (const e of [-1, 1]) k.slab(TRIM, [[e * 4.55, 25.4], [e * 4.95, 25.4], [e * (hw + 0.38), rail], [e * hw, rail]], -0.3, 0.32, true);
          k.box(TRIM, -hw, hw, rail - 0.1, rail + 0.12, 0, 0.42);
          for (const x of [-3.1, 3.1]) k.wimperg(x, foot, 0.62, 1.34, { rail: 1.55, spring: 3.15, eave: 3.6, h: 7.3, lights: 4, kind: 'four', finial: 2.1 });
          k.box(TRIM, -4.45, 4.45, foot - 0.05, foot + 0.12, 0, 0.75);
          for (const x of [-1.55, 1.55]) k.pinnacle(TRIM, x, foot, 0.62, 9.6, 0.36, 0, 5, 0.62);
          for (const x of [-4.5, 4.5]) k.pinnacle(TRIM, x, foot, 0.5, 8.6, 0.4, 0, 5, 0.6);
        });
        k.again(`bay mid ${i % 2}`, () => k.wimperg(0, foot, 0.62, 1.34, { rail: 1.55, spring: 3.15, eave: 3.6, h: 7.3, lights: 4, kind: i % 2 ? 'lozenge' : 'fish', finial: 2.1 }));
        k.again(`bay top ${i % 2} ${s}`, () => k.wimperg(0, rail, 0.2, hw, { rail: 0, spring: 3.1, eave: 0, h: top - rail, lights: 4, kind: i % 2 ? 'four' : 'five', finial: 2.6, arch: 1.6, wings: 0.62 }));
      });
    });
    for (const x of [-9.25, 0.65, 10.6]) {
      k.at(X(x), 0, 0, 0, () => {
        buttress(k, 1.65, 3.6, { head: 20.2, pin: 31.8, saint: 12.6, blind: true, extra: [14.6, 3, 9.6, 0.95] });
      });
    }
  });
}

/** hood over a pointed window w wide with its apex at top: follows the arch, then draws up to a finial */
function ogee(k: DomKit, w: number, top: number, z: number, rise: number) {
  const hw = w / 2 + 0.08;
  const foot = top - hw * 1.732;
  const arc = Array.from({ length: 8 }, (_, q): V2 => { const a = (q / 7) * 0.76; return [-hw + 2 * hw * Math.cos(a), foot + 2 * hw * Math.sin(a)]; });
  const from = arc[7];
  for (let q = 1; q <= 5; q++) {
    const t = q / 5;
    arc.push([(1 - t) ** 2 * from[0] + 2 * t * (1 - t) * 0.12 * w, (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * (top + 0.06) + t * t * (top + rise)]);
  }
  for (const s of [-1, 1]) {
    k.bars(TRIM, [{ p: arc.map(([x, y]): V2 => [s * x, y]), w: 0.14, d: 0.16 }], 0, 0, z);
    for (const q of [2, 4, 6, 8, 10]) k.leaf(TRIM, s * (arc[q][0] + 0.13), arc[q][1] + 0.08, z + 0.02, 0.15, s * 0.8);
  }
  k.finial(TRIM, 0, top + rise - 0.12, z + 0.06, 0.6);
}

/** Two leaves of old oak, `w` either way from the middle: boards on a frame with a moulded edge, long iron straps that split into scrolls, rows of forged nails, a lock and ring handles */
function oakLeaves(k: DomKit, w: number, top: number) {
  const IRON: Tint = '#2b2927', NAIL: Tint = '#36332f', BOARD: Tint[] = ['#54402f', '#4c3929', '#5b4634', '#483626'];
  k.box('#241c16', -w, w, 0.3, top, 0, 0.02);
  // a worn step of stone; it reaches down to the street
  k.box(TRIM, -w, w, 0.2, 0.224, 0, 0.17);
  for (const s of [-1, 1]) {
    const [a, b] = [s > 0 ? 0.012 : -w, s > 0 ? w : -0.012], n = Math.round((b - a) / 0.135);
    for (let i = 0; i < n; i++) k.box(BOARD[(i * 5 + (s > 0 ? 2 : 0)) % 4], a + ((b - a) * i) / n + 0.003, a + ((b - a) * (i + 1)) / n - 0.003, 0.225, top - 0.02, 0.018, 0.05 + ((i * 7) % 3) * 0.0015);
    k.fine(() => {
      // the edge of the leaf, and the ledge that throws off the rain
      const ring: V2[] = [[a, 0.225], [b, 0.225], [b, top - 0.02], [a, top - 0.02]];
      k.bars('#46331f', [{ p: [...ring, ring[0]], w: 0.075, d: 0.022 }], 0, 0, 0.05);
      k.mould('#46331f', [[a, 0.05], [b, 0.05]], [[0, 0.235], [0.075, 0.24], [0.08, 0.265], [0.05, 0.3], [0.03, 0.335], [0, 0.345]]);
      const hinge = s * (w - 0.03), reach = (b - a) - 0.1, Z = 0.062;
      for (const y of [0.72, (top + 0.3) / 2, top - 0.5]) {
        const X = (u: number) => hinge - s * u * reach;
        // the strap grows thinner from its eye to its lily
        const edge = (e: number) => Array.from({ length: 9 }, (_, i): V2 => [X((i / 8) * 0.86), y + e * (0.036 - 0.017 * (i / 8) + (i % 4 === 2 ? 0.007 : 0))]);
        const strap = [...edge(-1), ...edge(1).reverse()];
        k.slab(IRON, s > 0 ? strap.reverse() : strap, 0.045, Z + 0.008);
        k.limb(IRON, [hinge + s * 0.012, y - 0.055, Z], [hinge + s * 0.012, y + 0.055, Z], 0.019, 0.019, 10);
        const curl = (u: number, e: number, r: number, turns: number) => {
          // a branch leaves the strap and rolls up
          const [x0, y0] = [X(u), y + e * 0.02], p: V3[] = [];
          for (let i = 0; i <= 22; i++) { const t = i / 22, g = Math.PI * (0.5 + turns * 2 * t), q = r * (1 - 0.78 * t); p.push([x0 - s * (r * 1.15 + Math.cos(g) * q * -1), y0 + e * (r * 1.02 - Math.sin(g) * q), Z - 0.002]); }
          k.tube(IRON, [[x0 + s * 0.05, y + e * 0.012, Z - 0.002], ...p], 0.0085, 7);
          const end = p[p.length - 1];
          k.ball(IRON, end, [0.017, 0.017, 0.012], 8);
        };
        for (const e of [-1, 1]) { curl(0.34, e, 0.075, 0.85); curl(0.62, e, 0.062, 0.85); }
        // lily at its end
        const tip = X(0.86);
        for (const e of [-1, 0, 1]) k.tube(IRON, Array.from({ length: 8 }, (_, i): V3 => { const t = i / 7; return [tip - s * reach * 0.13 * (e ? Math.sin(t * 2.2) * 0.72 : t), y + e * 0.07 * t ** 1.4, Z]; }), e ? 0.0085 : 0.011, 7);
        for (let i = 0; i < 7; i++) k.ball(NAIL, [X(0.05 + i * 0.125), y, Z + 0.008], [0.013, 0.013, 0.009], 8);
      }
      // nails between the straps, one row in each second gap
      for (const y of [0.45, 0.98, 1.24, (top + 0.3) / 2 + 0.42, top - 0.86, top - 0.16]) for (let i = 0; i < n; i++) k.ball(NAIL, [a + ((b - a) * (i + 0.5)) / n, y, 0.053], [0.0125, 0.0125, 0.01], 8);
      // plate of the lock, a ring to pull
      const g = s * 0.115, h = 1.34;
      k.slab(IRON, [[g - 0.05, h - 0.13], [g + 0.05, h - 0.13], [g + 0.062, h - 0.06], [g + 0.045, h], [g + 0.062, h + 0.06], [g, h + 0.16], [g - 0.062, h + 0.06], [g - 0.045, h], [g - 0.062, h - 0.06]], 0.045, 0.06);
      k.ball(IRON, [g, h + 0.04, 0.066], [0.03, 0.03, 0.022], 12);
      k.tube(IRON, Array.from({ length: 25 }, (_, i): V3 => { const t = (i / 24) * Math.PI * 2; return [g + Math.sin(t) * 0.058, h - 0.022 + Math.cos(t) * 0.062, 0.088 - 0.012 * Math.cos(t)]; }), 0.0085, 9);
      if (s > 0) { k.box('#0c0b0a', g - 0.006, g + 0.006, h - 0.115, h - 0.08, 0.059, 0.0612); k.ball('#0c0b0a', [g, h - 0.078, 0.0596], [0.0095, 0.0095, 0.002], 10); }
      // the rail that covers the gap
      if (s > 0) { k.box('#4b3828', -0.028, 0.034, 0.23, top - 0.02, 0.045, 0.078); for (let y = 0.5; y < top - 0.2; y += 0.36) k.ball(NAIL, [0.003, y, 0.078], [0.012, 0.012, 0.009], 8); }
    });
  }
}
/** porch of the Singertor or the Bischofstor before the first bay */
function porch(k: DomKit, s: number) {
  flank(k, s, s > 0 ? SOUTH : NORTH, (X) => {
    const plan: V2[] = [[-2.5, 0], [-2.5, 3.2], [-1.5, 4.9], [1.5, 4.9], [2.5, 3.2], [2.5, 0]];
    k.at(X(-12.9), 0, 0, 0, () => k.again('porch', () => {
      k.edges(plan, false, (l, i) => {
        const mid = i === 2;
        k.pierced(WALL, -l / 2, l / 2, 0.2, 9, 0, [mid ? gothic(0, 4, 2.1, 3.9, 4, { splay: 0.3, head: 'porch' }) : gothic(0, i === 0 || i === 4 ? 2 : 3.6, Math.min(1.7, l * 0.55), i === 0 || i === 4 ? 5.4 : 4, 2, { splay: 0.25 })]);
        if (mid) {
          oakLeaves(k, 0.95, 3.6);
          k.box(TRIM, -1.1, 1.1, 3.55, 3.85, 0, 0.16);
        } else if (l < 2.7) oakLeaves(k, 0.6, 3.1);
        if (mid) ogee(k, 2.7, 8.2, 0, 0.75);
        else ogee(k, Math.min(1.7, l * 0.55) + 0.5, 7.85, 0, 0.7);
        k.parapet(-l / 2, l / 2, 9.2, 1.1, 0.05, TRIM, 0.8);
      });
      k.course(plan, 9, 0.4, 0.3, false);
      k.deck(DEEP, plan, 9.1);
      for (const [x, z] of plan.slice(1, 5)) {
        k.pinnacle(TRIM, x, 0.2, z, 13.6, 0.62, Math.PI / 4, 7, 0.66);
        k.at(x, 0, z, Math.atan2(x, z), () => k.saint(0, 4.4, 0.3, 1.5));
      }
    }));
  });
}

/** walls of a closed outline, with the ends of each */
function walls(k: DomKit, p: V2[], draw: (length: number, x: number, z: number) => void) {
  const turn = p.reduce((s, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * z; }, 0);
  const q = turn > 0 ? [...p].reverse() : p;
  k.edges(q, true, (l, i) => {
    const [a, b] = [q[i], q[(i + 1) % q.length]];
    draw(l, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  });
}

/** foot of the roof behind the parapet */
const EAVES = ([[35.2, 18.1], [60.2, 18.1], [64.2, 14.4], [64.2, 7.4], [69.5, 7], [72.9, 2.7], [72.9, -2.7], [69.5, -6.5], [64.2, -6.9], [64.2, -14], [60.2, -17.7], [35.2, -17.7]] as V2[]).map(([x, d]): V2 => [x, AXIS + d]);
/** buttresses around the apses: foot and direction */
const PIERS: V3[] = [[60.3, 18.9, 0.33], [64.5, 15.5, 1.1], [69.5, 8, 0.41], [73.2, 4, 1.27], [73.2, -1.5, 1.94], [69.6, -5.9, 2.7], [64.5, -13.2, 2.06], [60.3, -16.8, 2.83]];

function choir(k: DomKit) {
  const crown = (l: number) => {
    k.leafCornice(l, 21.6, 0, 0.4);
    k.arcade(-l / 2, l / 2, 21.7, 1.85, 0.12);
    k.plinth([[-l / 2 - 0.16, 0], [l / 2 + 0.16, 0]], 1.35, 0.18);
    k.masonry(-l / 2, l / 2, 1.5, 5, 0);
    k.mould(TRIM, [[-l / 2, 0], [l / 2, 0]], [[0, 5], [0.24, 5.15], [0.24, 5.3], [0, 5.7]]);
  };
  for (const s of [-1, 1])
    flank(k, s, s > 0 ? 19.1 : -17.1, (X) => {
      const [a, b] = [Math.min(X(36.4), X(60.1)), Math.max(X(36.4), X(60.1))];
      k.at(0, 0, 0, 0, () => k.again('choir flank upper', () => {
        k.pierced(WALL, 36.4, 60.1, 0.2, 21.6, 0, [[38.3, 1.6], [44, 3], [51.6, 3], [57.95, 2.2]].map(([x, w]) => gothic(x, 5.9, w, 13, w > 2.5 ? 4 : w > 2 ? 3 : 2, { splay: 0.55, deep: 1, pane: 'grid', head: x < 50 ? 'five' : 'three' })));
        k.at((36.4 + 60.1) / 2, 0, 0, 0, () => {
          const l = 60.1 - 36.4;
          k.arcade(-l / 2, l / 2, 21.7, 1.85, 0.12);
          k.mould(TRIM, [[-l / 2, 0], [l / 2, 0]], [[0, 5], [0.24, 5.15], [0.24, 5.3], [0, 5.7]]);
        });
      }), [s, 1, 1]);
      k.at((a + b) / 2, 0, 0, 0, () => {
        const l = b - a;
        k.leafCornice(l, 21.6, 0, 0.4);
        // The projecting string course stops against the two jambs. Otherwise
        // its two rolls run straight through the lower tier of rocks.
        const centre = lackner.x - (a + b) / 2;
        const runs = s > 0 ? [[-l / 2 - .16, centre - 1.14], [centre + 1.14, l / 2 + .16]]
          : [[-l / 2 - .16, l / 2 + .16]];
        for (const [left, right] of runs) k.plinth([[left, 0], [right, 0]], 1.35, .18);
        if (s > 0) k.masonry(centre - 1.14, centre + 1.14, .2, 1.5, 0);
        k.masonry(-l / 2, l / 2, 1.5, 5, 0);
      });
      if (s > 0) oilMount(k);
      for (const x of [40.25, 47.9, 55.5]) k.at(X(x), 0, 0, 0, () => buttress(k, 1.45, 2.1, { head: 17, pin: 28.2 }));
    });
  k.edges(APSES, false, (l, i) => {
    const w = l > 6 ? 3 : l > 5.4 ? 2.8 : 2.5;
    k.pierced(WALL, -l / 2, l / 2, 0.2, 21.6, 0, [gothic(0, 5.9, w, 13, w > 2.9 ? 4 : 3, { splay: 0.5, deep: 1, pane: 'grid', head: (['three', 'five', 'four', 'seven'] as const)[i % 4] })]);
    crown(l);
  });
  k.edges(EAVES, false, (l, i) => {
    const top = i === EAVES.length - 2 ? 22.88 : 22.34;
    k.quad(DEEP, [-l / 2, 21.4, 0], [l / 2, 21.4, 0], [l / 2, top, 0], [-l / 2, top, 0]);
  });
  for (const [x, z, a] of PIERS) k.at(x, 0, z, a, () => buttress(k, 1.45, 2.3, { head: 17, pin: 28.2 }));
}

/** forged bars before a window: uprights through the eyes of flat ones, and a moulded frame of stone round it */
function grating(k: DomKit, x: number, y: number, w: number, h: number) {
  k.at(x, y, 0, 0, () => k.again(`grating ${w.toFixed(3)} ${h.toFixed(3)}`, () => {
    const IRON: Tint = '#2f2d2b', NODE: Tint = '#383532', n = Math.max(3, Math.round(w / 0.145)), m = Math.max(2, Math.round(h / 0.36)), z = -0.1;
    const high = (u: number) => { const p = outline({ x: 0, y: 0, w, h, top: 'seg' }); let q = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (Math.abs(b[0] - a[0]) > 1e-6 && (a[0] - u) * (b[0] - u) <= 0) q = Math.max(q, a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])); }); return q; };
    for (let i = 1; i < n; i++) k.limb(IRON, [-w / 2 + (i * w) / n, 0, z], [-w / 2 + (i * w) / n, high(-w / 2 + (i * w) / n), z], 0.0095, 0.0095, 8);
    for (let j = 1; j < m; j++) {
      const q = ((j - 0.3) * h) / m;
      if (q > high(-w / 2 + 0.03)) continue;
      k.box(IRON, -w / 2 - 0.01, w / 2 + 0.01, q - 0.005, q + 0.005, z - 0.014, z + 0.014);
      for (let i = 1; i < n; i++) k.ball(NODE, [-w / 2 + (i * w) / n, q, z], [0.0195, 0.0105, 0.0195], 8);
    }
    const edge = (b: number) => outline({ x: 0, y: 0, w, h, top: 'seg' }, b), ring = edge(0.09);
    k.bars(TRIM, [{ p: ring.slice(1).concat([ring[0]]), w: 0.1, d: 0.06 }], 0, 0, 0.012);
  }));
}

/** plain room at the foot of the walls: windows by wall length, cornice and roof */
function annexe(k: DomKit, p: V2[], h: number, o: { wall?: string; win?: V2; sill?: number; pitch?: number; roof?: string }) {
  const [w, hw] = o.win ?? [1.2, 2.4];
  walls(k, p, (l, mx, mz) => {
    if (hidden(mx, mz)) return;
    const n = Math.floor(l / (w * 2.9));
    k.wall(o.wall ?? WALL, -l / 2, l / 2, 0.2, h, 0, Array.from({ length: n }, (_, j): Opening => ({ x: ((j + 0.5) / n - 0.5) * l, y: o.sill ?? 1.7, w, h: hw, top: 'seg', fill: 'glass:#4a5358', bars: [2, 3], bar: '#4b4034', deep: 0.35 })));
    if (l > 1.5) {
      k.plinth([[-l / 2 - 0.08, 0], [l / 2 + 0.08, 0]], 0.7, 0.1);
      if (!o.wall) k.masonry(-l / 2, l / 2, 0.86, h - 0.32, 0, { ends: [true, true], skip: Array.from({ length: n }, (_, j) => { const x = ((j + 0.5) / n - 0.5) * l; return [x - w * 0.7, x + w * 0.7, (o.sill ?? 1.7) - 0.2, (o.sill ?? 1.7) + hw + 0.1]; }) });
      k.box(TRIM, -l / 2 - 0.2, l / 2 + 0.2, h - 0.3, h, 0, 0.26);
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) / n - 0.5) * l;
        k.box(TRIM, x - w * 0.68, x + w * 0.68, (o.sill ?? 1.7) - 0.18, o.sill ?? 1.7, 0, 0.14);
        k.fine(() => grating(k, x, o.sill ?? 1.7, w, hw));
      }
    }
  });
  k.deck(o.roof ?? COPPER, p, h);
}
const hip = (k: DomKit, x0: number, x1: number, z0: number, z1: number, y: number, r0: V3, r1: V3, t = COPPER) => {
  k.roof(t, [[x0, y, z1], [x1, y, z1], r1, r0]);
  k.roof(t, [[x0, y, z0], [x1, y, z0], r1, r0]);
  k.roof(t, [[x0, y, z0], [x0, y, z1], r0]);
  k.roof(t, [[x1, y, z0], [x1, y, z1], r1]);
};

/** sacristies and passages around the foot; heights from the city's LOD2.1 model */
function annexes(k: DomKit, survey: DomSurvey) {
  // two small arches between the west chapel and the Singertor
  k.at(-17.3, 0, 21.4, 0, () => {
    k.pierced(WALL, -1.4, 1.4, 0.2, 3.5, 0, [-0.62, 0.62].map((x) => ({ x, y: 0.2, w: 0.92, h: 2.7, top: 'gothic' as const, fill: null, splay: 0.12, deep: 0.5 })));
    k.box(HOLE, -1.3, 1.3, 0.2, 3.2, -0.6, -0.52);
    k.box(TRIM, -1.4, 1.4, 3.35, 3.6, 0, 0.25);
    k.roof('#5d4038', [[-1.4, 3.6, 0.4], [1.4, 3.6, 0.4], [1.4, 5.1, -2.2], [-1.4, 5.1, -2.2]]);
  });
  // lower sacristy on the south side
  annexe(k, [[-8.6, 19.2], [-8.6, 30.7], [14, 30.4], [14, 19.2]], 6.5, { win: [1.35, 2.7] });
  hip(k, -8.8, 14.2, 20, 30.6, 6.5, [-5, 9.3, 26.2], [14.1, 9.3, 26.2]);
  for (const x of [-1.5, 4.5, 8.5]) k.box(DARK, x - 0.45, x + 0.45, 7.9, 8.35, 28.2, 28.8);
  annexe(k, [[13.9, 18], [13.9, 31.6], [17.8, 31.6], [17.8, 18]], 12.8, { win: [0.9, 2.2], sill: 8.6, roof: 'sheet:#5f6d66' });
  annexe(k, survey.outline('w665004863'), 5.8, { win: [1, 2], roof: 'sheet:#5c6b62' });
  annexe(k, survey.outline('w664680633'), 4.9, { win: [1.1, 1.9], roof: 'sheet:#86988f' });
  // north-east sacristy with its hipped copper roof
  annexe(k, survey.outline('w664680634'), 4.9, { win: [1.1, 1.8] });
  hip(k, 64.9, 75.2, -15.4, -3, 4.9, [67.5, 6.6, -7], [71.4, 6.6, -10.5]);
  annexe(k, survey.outline('w664680635'), 3.8, { wall: '#cfc7b6', win: [1.3, 0.8], sill: 2, roof: 'sheet:#6f9484' });
  // north side: sacristy and the lower passage before it
  annexe(k, [[-8.4, -17.6], [14.2, -17.6], [14.2, -28], [-8.4, -28]], 6.5, { win: [1.3, 2.6] });
  k.roof(COPPER, [[-8.7, 6.55, -28.3], [14.2, 6.55, -28.3], [14.2, 8.2, -17.7], [-8.7, 8.2, -17.7]]);
  annexe(k, [[-8.4, -28], [17.4, -28], [17.4, -33.4], [-8.4, -32.3]], 2.7, { win: [1.4, 1.5], sill: 0.8, roof: '#8b8e8c' });

  // portico beside the Capistran pulpit and the seat under its arch
  k.at(58.35, 0, -21.3, Math.PI, () => {
    k.box(HOLE, -1.2, 1.2, 0.2, 3.7, 0, 0.03);
    for (const s of [-1, 1]) k.pilaster(TRIM, s * 1.6, 0.2, 4.2, 0.6, 0, 0.3);
    k.wall(WALL, -2, 2, 0.2, 4.4, 0, [{ x: 0, y: 0.2, w: 2.2, h: 3.5, fill: null, deep: 0.6 }]);
    k.box(TRIM, -2.2, 2.2, 4.2, 4.7, -4, 0.5);
    for (const s of [-1, 1]) k.quad(WALL, s > 0 ? [2, 0.2, 0] : [-2, 0.2, -4], s > 0 ? [2, 0.2, -4] : [-2, 0.2, 0], s > 0 ? [2, 4.4, -4] : [-2, 4.4, 0], s > 0 ? [2, 4.4, 0] : [-2, 4.4, -4]);
    k.sheet(TRIM, [[-2.2, 4.7], [2.2, 4.7], [0, 5.5]], [], 0.4);
    for (const s of [-1, 1]) k.roof(COPPER, [[s * 2.4, 4.68, 0.55], [0, 5.55, 0.55], [0, 5.55, -4], [s * 2.4, 4.68, -4]]);
    k.box(DEEP, -2.4, 2.4, 0.2, 0.55, 0, 0.9);
  });
  k.edges([[66.3, -15], [62.6, -17.8]], false, (l) => {
    k.wall(WALL, -l / 2, l / 2, 0.2, 4.6, 0, [{ x: 0, y: 1, w: l * 0.78, h: 2.9, top: 'seg', fill: '#6d655a', deep: 1 }]);
    k.box(TRIM, -l / 2, l / 2, 4.3, 4.65, 0, 0.3);
    k.roof(COPPER, [[-l / 2, 4.65, 0.4], [l / 2, 4.65, 0.4], [l / 2, 5.6, -2.4], [-l / 2, 5.6, -2.4]]);
  });
}

/** octagonal chapel on the flank of a tower, on its surveyed plan */
function towerChapel(k: DomKit, p: V2[], h: number, outside: (x: number, z: number) => boolean) {
  if (!p.length) return;
  walls(k, p, (l, mx, mz) => {
    if (!outside(mx, mz)) return;
    if (l < 1.5) return k.quad(WALL, [-l / 2, 0.2, 0], [l / 2, 0.2, 0], [l / 2, h, 0], [-l / 2, h, 0]);
    const w = Math.min(1.9, l * 0.52);
    k.pierced(WALL, -l / 2, l / 2, 0.2, h, 0, [gothic(0, 3, w, h - 5.4, 2, { splay: 0.35 })]);
    k.gable(0, h - 3.6, 0.35, Math.min(1.5, l * 0.42), 3.2, { fill: 'none', step: 0.5, finial: 0.9, cope: 0.15 });
    k.parapet(-l / 2, l / 2, h + 0.1, 1.2, 0.05, TRIM, 0.85);
    k.plinth([[-l / 2 - 0.14, 0], [l / 2 + 0.14, 0]], 1.6, 0.16);
    k.masonry(-l / 2, l / 2, 1.75, 2.6, 0);
  });
  k.course(p, h, 0.4, 0.3);
  k.deck(DEEP, p, h + 0.05);
  for (const [x, z, a] of corners(p, 0.1)) if (outside(x, z)) k.at(x, 0, z, a, () => k.again(`chapel corner ${h}`, () => k.pinnacle(TRIM, 0, 1.4, 0, h + 1.8, 0.55, 0, 5, 0.72)));
}

/** three pointed portals between the buttresses of a tower, half width w; +z outward */
function portal(k: DomKit, w: number, h: number) {
  const g = (w * 2) / 3;
  k.hall(w, h * 0.66 + 0.2, () => k.again('oak 0.86 3.5', () => oakLeaves(k, 0.86, 3.5)));
  k.pierced(WALL, -w, w, 0.2, h, 0, [-1, 0, 1].map((i) => ({ x: i * g, y: 0.2, w: g * 0.62, h: h * 0.66, top: 'gothic' as const, fill: null, splay: 0.42, deep: 1.6, lights: 2, hood: true })));
  for (const i of [-1, 0, 1]) {
    k.at(i * g, 0, 0, 0, () => k.again(`portal gable ${g.toFixed(2)} ${h.toFixed(2)}`, () => k.gable(0, h * 0.6, 0.3, g * 0.46, h * 0.3, { fill: 'none', step: 0.5, finial: 1 })));
  }
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    k.at(i * g, 0, 0, 0, () => {
      k.box(WALL, -0.32, 0.32, 0.2, h * 0.5, 0, 0.75);
      k.saint(0, h * 0.36, 0.72, 1.7);
      k.again(`portal pin ${h.toFixed(2)}`, () => k.pinnacle(TRIM, 0, h * 0.5, 0.4, h * 0.72, 0.62, 0, 5, 0.45));
    });
  }
  k.at(0, 0, 0, 0, () => k.leafCornice(w * 2, h, 0, 0.4));
  k.parapet(-w, w, h + 0.15, 1.2, 0.1);
}

/** porch of the Adlertor under the north tower, +z outward; "Adlertor am Stephansdom in Wien", Commons: cornice 11 m, arches 9.45 m, set-off 5.8 m, gates 4.4 m */
function adlertor(k: DomKit) {
  const [IRON, BASE, DARKWALL, SHAFT] = ['#34383b', '#cbc4b7', 'block:#7d7770', '#8b847b'];
  const [STEP, HALFW, SPLAY, APEX] = [3.05, 1.03, 0.2, 9.45];
  k.pierced(DARKWALL, -4.6, 4.6, 0.2, 11, 0, [-1, 0, 1].map((i) => ({ x: i * STEP, y: 0.2, w: HALFW * 2, h: APEX - 0.2, top: 'gothic' as const, fill: null, splay: SPLAY, deep: 0.6, lights: 1, hood: false })));
  // porch behind: panelled wall, dim vault with ribs fanning from corbels, a saint above the doors
  k.box('#5c564c', -4.6, 4.6, 0.2, 7.7, -2.62, -2.52);
  for (let q = -11; q <= 11; q++) k.box('#68614f', q * 0.4 - 0.03, q * 0.4 + 0.03, 0.2, 7.5, -2.52, -2.47);
  k.box('#6f6757', -4.6, 4.6, 6.2, 6.32, -2.52, -2.4);
  k.quad('#4f4a43', [-4.6, 7.5, -2.52], [4.6, 7.5, -2.52], [4.6, 10.4, -0.6], [-4.6, 10.4, -0.6]);
  for (const i of [-1, 0, 1]) for (let q = -2; q <= 2; q++) k.limb('#6e6758', [i * STEP + q * 0.05, 6.9, -2.42], [i * STEP + q * 0.62, 10, -0.92], 0.045, 0.045, 4);
  k.solidLathe('#7d7566', [[0, 4.35], [0.2, 4.55], [0.2, 4.65]], 0, -2.3, 6);
  for (const s of [-1, 1]) k.box('#46291f', s * 0.5 - 0.42, s * 0.5 + 0.42, 0.2, 3.5, -2.47, -2.4);
  for (const i of [-1, 0, 1]) {
    k.at(i * STEP, 0, 0, 0, () => k.again('adlertor bay', () => {
      // ogee hood: along the arch, then drawn up to a finial
      const hw = HALFW + SPLAY;
      const foot = APEX + SPLAY - hw * 1.732;
      const on = (r: number, a: number): V2 => [-hw + r * Math.cos(a), foot + r * Math.sin(a)];
      const inner = Array.from({ length: 9 }, (_, q) => on(2 * hw, (q / 8) * (Math.PI / 3)));
      const outer = Array.from({ length: 6 }, (_, q) => on(2 * hw + 0.16, (q / 5) * 0.68));
      const from = outer[5];
      for (let q = 1; q <= 5; q++) {
        const t = q / 5;
        const [b, c]: V2[] = [[0.24, 9.86], [0.04, 10.45]];
        outer.push([(1 - t) ** 2 * from[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]]);
      }
      for (const s of [-1, 1]) {
        k.slab(SHAFT, [...outer, ...[...inner].reverse()].map(([u, v]): V2 => [s * u, v]), 0, 0.26);
        for (const q of [3, 5, 7, 9]) k.ball(SHAFT, [s * (outer[q][0] + 0.07), outer[q][1] + 0.06, 0.18], 0.1, 6);
      }
      k.finial(SHAFT, 0, 10.3, 0.16, 0.75);
      for (const e of [-0.85, -0.42, 0.42, 0.85]) k.box(SHAFT, e - 0.03, e + 0.03, e ** 2 < 0.3 ? 10 : 9.5, 10.5, 0, 0.07);
      // iron gate
      for (let q = 0; q <= 10; q++) k.box(IRON, -1.02 + q * 0.204 - 0.016, -1.02 + q * 0.204 + 0.016, 0.25, 4.4, -0.72, -0.69);
      for (const [y, h] of [[0.22, 0.5], [1.7, 0.05], [3.3, 0.06], [3.85, 0.06], [4.32, 0.07]]) k.box(IRON, -1.05, 1.05, y, y + h, -0.73, -0.68);
      for (let q = 0; q < 5; q++)
        for (const y of [0.75, 1.2, 3.92])
          for (const e of [-1, 1]) k.limb(IRON, [-0.82 + q * 0.41 - e * 0.2, y, -0.7], [-0.82 + q * 0.41 + e * 0.2, y + 0.4, -0.7], 0.018, 0.018, 4);
    }));
  }
  for (const x of [-7.72, -4.58, -1.525, 1.525, 4.58, 7.72]) {
    const [inner, outer] = [Math.abs(x) < 2, Math.abs(x) > 7];
    const kind = inner ? 'in' : outer ? 'out' : 'mid';
    k.at(x, 0, 0, 0, () => k.again(`adlertor pier ${kind}`, () => {
      const t = inner ? DARKWALL : WALL;
      const u = inner ? SHAFT : TRIM;
      const z = inner ? 0.12 : 0.3;
      const turn = Math.PI / 8;
      k.solidLathe(BASE, [[0.92, 0.2], [0.92, 1.05], [0.78, 1.12], [0.62, 1.32]], 0, z, 8, [1, 1], turn);
      k.solidLathe(t, [[0.52, 1.3], [0.52, 5.6]], 0, z, 8, [1, 1], turn);
      k.solidLathe('#c2bcb1', [[0.52, 5.56], [0.64, 5.66], [0.64, 5.74], [0.35, 6.12]], 0, z, 8, [1, 1], turn);
      const y = outer ? 8.55 : 8.95;
      k.solidLathe(t, [[0.35, 6], [0.35, y - 0.35]], 0, z, 8, [1, 1], turn);
      // saint in a tabernacle: bracket, two colonnettes, crocketed spire
      k.solidLathe(u, [[0.36, y - 0.4], [0.44, y - 0.12], [0.44, y]], 0, z + 0.02, 8, [1, 1], turn);
      k.box(t, -0.3, 0.3, y, 10.5, z - 0.3, z - 0.08);
      for (const s of [-1, 1]) k.limb(u, [s * 0.33, y, z + 0.22], [s * 0.33, 10.35, z + 0.22], 0.045, 0.045, 5);
      k.solidLathe(u, [[0.3, 10.2], [0.44, 10.35], [0.44, 10.6], [0.3, 10.7]], 0, z, 8, [1, 1], turn);
      k.pinnacle(u, 0, 10.4, z, inner ? 7.6 : 6.4, 0.58, 0, 7, 0.2);
    }));
  }
  k.leafCornice(8.4, 11, 0, 0.36);
  k.parapet(-4.4, 4.4, 11.15, 0.95, 0.12, SHAFT, 0.62);
  // epitaphs between the buttresses: red slab in a white frame to the left, pale one hung on the wall to the right
  for (const e of [5.72, 6.15, 6.58]) for (const s of [-1, 1]) k.box('#99938c', s * e - 0.04, s * e + 0.04, 6.1, 10.6, 0, 0.1);
  const WHITE = '#dcd8cf';
  k.box(WHITE, -6.85, -5.4, 1.25, 3.55, 0, 0.16);
  k.box('#a9826c', -6.56, -5.69, 1.5, 3.3, 0.16, 0.19);
  // what Konrad Celtis had written for himself, 1508
  k.inscribe({ lines: ['DEO · OPT · MAX', 'CON · CELTI · PROTVCIO', 'POE · OSTROFRANCO', 'EX · TESTAMENTO', 'PIE · POSITVM', 'OB · AN · CHRI · MDVIII', 'II · NO · FEB · VIXIT', 'ANNOS · XLVIIII', 'DIES · III', 'VI · VO'], x: -6.125, y: 2.4, z: 0.192, w: 0.84, h: 1.72, stone: '#a9826c', over: 'wreath' });
  for (const x of [-6.72, -5.53]) k.box(WHITE, x - 0.1, x + 0.1, 1.45, 3.5, 0.16, 0.28);
  k.box(WHITE, -6.95, -5.3, 3.55, 3.72, 0, 0.38);
  k.box(WHITE, -6.95, -5.3, 1.25, 1.42, 0, 0.34);
  k.sheet(WHITE, [[-6.95, 3.72], [-5.3, 3.72], [-6.125, 4.08]], [], 0.32);
  const PALE = '#bdb3a2';
  k.box(PALE, 5.4, 6.85, 2.95, 4.65, 0, 0.16);
  k.box('#cfc8ba', 5.68, 6.57, 3.1, 4.4, 0.16, 0.19);
  k.inscribe({ lines: ['MEMORIAE', 'GEORGII · PRANTNER', 'CAES · MAIEST · CONSIL', 'ET · VXORIS · ANNAE', 'FILII · MOESTISSIMI', 'POSVERVNT', 'MDCVII'], x: 6.125, y: 3.75, z: 0.192, w: 0.86, h: 1.26, stone: '#cfc8ba', over: 'ihs' });
  k.box(PALE, 5.3, 6.95, 4.65, 4.8, 0, 0.34);
  k.sheet(PALE, [[5.3, 4.8], [6.95, 4.8], [6.125, 5.18]], [], 0.28);
  k.box(PALE, 5.3, 6.95, 2.8, 2.95, 0, 0.32);
  k.slab(PALE, [[5.45, 2.8], [5.7, 2.4], [6.55, 2.4], [6.8, 2.8]], 0, 0.2);
  k.box('#d6d1c6', 5.65, 6.6, 1.4, 2.3, 0, 0.1);
  k.inscribe({ lines: ['Hier ruhet in Gott', 'Herr Joseph Wagner', 'bürgerl. Steinmetzmeister', 'gest. den 9ten May 1782', 'im 58sten Jahre', 'seines Alters'], x: 6.125, y: 1.85, z: 0.102, w: 0.92, h: 0.87, stone: '#d6d1c6', italic: true });
  // red slab on the set-back wall further left
  k.box('#b08a70', -10.16, -9.44, 1.5, 3.3, -3.4, -3.16);
  k.inscribe({ lines: ['HIC · SEPVLTVS · EST', 'VENERABILIS · VIR', 'MAGISTER', 'NICOLAVS · KRENBERGER', 'DE · WIENNA', 'QVI · OBIIT · A · D', 'M · CCCC · LXIII', 'IN · DIE · S · LVCIE', 'ORATE · PRO · EO'], x: -9.8, y: 2.4, z: -3.158, w: 0.7, h: 1.76, stone: '#b08a70', over: 'cross' });
}

/** foot of the south tower below its buttress tiers, on the surveyed plan */
function towerFoot(k: DomKit, p: V2[], h: number) {
  walls(k, p, (l, mx, mz) => {
    if (hidden(mx, mz)) return;
    if (l < 1.1) return k.quad(TRIM, [-l / 2, 0.2, 0], [l / 2, 0.2, 0], [l / 2, h, 0], [-l / 2, h, 0], 0.92);
    // the vestibule lies behind this side
    const open = k.hollow && mz > 31 && Math.abs(mx - 25.4) < 2 && l > 5, foot = open ? 8.2 : 7;
    if (open) return k.blind(-l / 2, l / 2, foot, h, 0, Math.max(1, Math.round(l / 0.95)));
    k.quad(WALL, [-l / 2, 0.2, 0], [l / 2, 0.2, 0], [l / 2, 7, 0], [-l / 2, 7, 0]);
    k.blind(-l / 2, l / 2, 7, h, 0, Math.max(1, Math.round(l / 0.95)));
    k.plinth([[-l / 2 - 0.14, 0], [l / 2 + 0.14, 0]], 1.35, 0.16);
    k.masonry(-l / 2, l / 2, 1.5, 6.95, 0, { ends: [true, true] });
  });
  k.course(p, h, 0.45, 0.28);
  k.course(p, 7, 0.25, 0.12);
  k.deck(DEEP, p, h);
  for (const [x, z, a] of corners(p, 0.2)) {
    if (hidden(x, z)) continue;
    k.at(x, 0, z, a, () => k.saint(0, 8, 0.1, 1.8));
    k.at(x, 0, z, a, () => k.again('foot corner', () => k.pinnacle(TRIM, 0, 10.8, 0, 10.5, 0.66, 0, 5, 0.5)));
  }
}

/** window in the roof slope at x, s metres below the ridge */
function hatch(k: DomKit, side: number, x: number, s: number) {
  const d = s / Math.hypot(1, NAVE_FALL);
  k.at(x, NAVE_RIDGE - d * NAVE_FALL, AXIS + side * d, side > 0 ? 0 : Math.PI, () => k.again('hatch', () => {
    // "Stephansdom Dach Detail", Commons: grey stone front with a sunk triangle, four panes, copper cheeks
    const STONE = '#c2bfb8';
    k.wall(STONE, -0.5, 0.5, -0.12, 1, 0.62, [{ x: 0, y: 0.1, w: 0.68, h: 0.74, fill: null, deep: 0.1 }], [[-0.5, -0.12], [0.5, -0.12], [0.5, 0.88], [0.62, 0.94], [0, 1.62], [-0.62, 0.94], [-0.5, 0.88]]);
    k.box('#2b2f34', -0.34, 0.34, 0.1, 0.84, 0.5, 0.53);
    for (const [a, b, c, d] of [[-0.34, 0.34, 0.455, 0.485], [-0.015, 0.015, 0.1, 0.84]]) k.box('#8f8d88', a, b, c, d, 0.53, 0.56);
    k.box(STONE, -0.52, 0.52, -0.1, 0.06, 0.6, 0.72);
    k.bars('#8d8a84', [{ p: [[-0.24, 1.03], [0, 1.3], [0.24, 1.03]], w: 0.035, d: 0.03 }], 0, 0, 0.62);
    for (const e of [-1, 1]) {
      k.slab(STONE, [[e * 0.5, 0.86], [e * 0.66, 0.96], [0, 1.68], [0, 1.52]], 0.6, 0.74);
      k.box('#5d5955', e * 0.54 - 0.05, e * 0.54 + 0.05, -0.3, 0.9, -0.6, 0.5);
      k.box(COPPER, e * 0.56 - 0.05, e * 0.56 + 0.05, -0.3, 0.9, 0.5, 0.62);
      k.roof('sheet:#93a297', [[e * 0.7, 0.92, 0.72], [0, 1.7, 0.72], [0, 1.7, -0.3], [e * 0.7, 0.92, -0.05]]);
    }
  }));
}

/** rows of ridge tiles, dormers, rods and crosses on the glazed roofs */
function roofTrim(k: DomKit) {
  const line = (a: V3, b: V3, r = 0.17) => k.ridge(RIDGE, a, b, r);
  const N = (x: number, y: number, s: number): V3 => [x, y + 0.05, AXIS + (s * (NAVE_RIDGE - y)) / NAVE_FALL];
  line([-22.5, NAVE_RIDGE, AXIS], [32.3, NAVE_RIDGE, AXIS]);
  line([35.2, CHOIR_RIDGE, AXIS], [66.9, CHOIR_RIDGE, AXIS]);
  for (const s of [-1, 1]) {
    line(N(-22.5, NAVE_RIDGE, s), N(-27.6, 40, s));
    line(N(32.3, NAVE_RIDGE, s), N(35.55, 23, s));
    const z = (d: number) => AXIS + s * d;
    line([60.2, CHOIR_RIDGE, AXIS], [60.2, choirAt(z(18)), z(18)], 0.12);
    line([60.2, choirAt(z(6.6)), z(6.6)], [64.3, 22.2, z(s > 0 ? 14.5 : 14.1)]);
    const inner = s > 0 ? 7.1 : 6.6;
    line([66.9, CHOIR_RIDGE, AXIS], [69.6, 22.2, z(inner)]);
    line([66.9, CHOIR_RIDGE, AXIS], [73, 22.2, z(2.8)]);
    line([-29.3, 29.6, z(14.7)], [-31.4, 22, z(20.7)], 0.13);
    line([-23.2, 31.2, z(13.4)], [-18.9, 22, z(20.7)], 0.13);
    for (const x of GABLES) line([x, GABLE_TOP + 0.05, z(18)], [x, GABLE_TOP + 0.05, z((NAVE_RIDGE - GABLE_TOP) / NAVE_FALL)], 0.13);
    for (const x of [-20, -10.3, -0.4, 9.4, 19.4, 29.1]) for (const d of [4.6, 13.4, 21.7]) hatch(k, s, x, d);
  }
  // roof lights in the slope behind the west gallery and in the hipped roofs beside it
  const pitch = Math.atan2(1, 7.3 / (NAVE_RIDGE - 31.4));
  for (const [z, y] of [[-1.1, 54.6], [1.1, 54.6], [-5.6, 45.6], [5.6, 45.6]]) {
    const x = -22.5 - ((NAVE_RIDGE - y) / (NAVE_RIDGE - 31.4)) * 7.3;
    k.at(x, y, AXIS + z, -HALF, () => {
      const at = (u: number, v: number, o: number): V3 => [u, v * Math.sin(pitch) + o * Math.cos(pitch), o * Math.sin(pitch) - v * Math.cos(pitch)];
      const pane = (t: string, w: number, h: number, o: number) => k.quad(t, at(-w, -h, o), at(w, -h, o), at(w, h, o), at(-w, h, o));
      pane(COPPER, 0.62, 0.42, 0.14);
      pane('glass:#7d8a90', 0.48, 0.28, 0.15);
      for (const s of [-1, 1]) {
        k.quad(COPPER, ...(s > 0 ? [at(0.62, -0.42, 0.14), at(0.62, -0.42, 0), at(0.62, 0.42, 0), at(0.62, 0.42, 0.14)] : [at(-0.62, 0.42, 0.14), at(-0.62, 0.42, 0), at(-0.62, -0.42, 0), at(-0.62, -0.42, 0.14)]) as [V3, V3, V3, V3]);
      }
      k.quad(COPPER, at(-0.62, -0.42, 0), at(0.62, -0.42, 0), at(0.62, -0.42, 0.14), at(-0.62, -0.42, 0.14));
    });
  }
  k.lathe(COPPER, [[0.3, NAVE_RIDGE], [0.16, NAVE_RIDGE + 0.8], [0.09, NAVE_RIDGE + 2.4]], -22.4, AXIS, 6);
  k.ball(COPPER, [-22.4, NAVE_RIDGE + 2.6, AXIS], 0.32, 8);
  k.at(-22.4, NAVE_RIDGE + 2.8, AXIS, HALF, () => {
    k.box(COPPER, -0.06, 0.06, 0, 2, -0.06, 0.06);
    k.box(COPPER, -0.5, 0.5, 1.25, 1.37, -0.05, 0.05);
  });
  k.lathe(COPPER, [[0.34, CHOIR_RIDGE], [0.2, CHOIR_RIDGE + 0.9], [0.3, CHOIR_RIDGE + 1], [0.1, CHOIR_RIDGE + 1.3], [0.22, CHOIR_RIDGE + 1.9], [0.09, CHOIR_RIDGE + 2.2], [0.24, CHOIR_RIDGE + 2.9], [0.07, CHOIR_RIDGE + 3.2], [0.05, CHOIR_RIDGE + 3.6]], 66.9, AXIS, 6);
  k.at(0, 0, 0, 0, () => eagle(k, COPPER, 66.9, CHOIR_RIDGE + 3.5, AXIS, 0.8, false));
  k.finial(TRIM, 32.4, NAVE_RIDGE, AXIS, 2.6);
}

/** the body in parts that can be drawn one by one */
export const bodyParts = (survey: DomSurvey): Record<'front' | 'nave' | 'choir' | 'foot' | 'ridge', (k: DomKit) => void> => ({
  front: westFront,
  nave: (k) => {
    for (const s of [-1, 1]) {
      westChapel(k, s);
      naveSide(k, s);
      porch(k, s);
    }
  },
  choir,
  foot: (k) => {
    annexes(k, survey);
    towerFoot(k, survey.outline('w485310800'), 15);
    towerChapel(k, survey.outline('w665004859'), 12.6, (x, z) => x > 36.8 && z > 19.2);
    towerChapel(k, survey.outline('w664680636'), 14.4, (x, z) => x > 36.8 && z < -17.4);
    k.at(25.4, 0, 35.8, 0, () => portal(k, 4.5, 10.8));
    k.quad(DEEP, [20.9, 10.9, 35.8], [29.9, 10.9, 35.8], [29.9, 14.7, 32.8], [20.9, 14.7, 32.8]);
    k.at(25.85, 0, -34.1, Math.PI, () => adlertor(k));
    k.quad(DEEP, [30.35, 11.1, -34.1], [21.35, 11.1, -34.1], [21.35, 14.4, -31.4], [30.35, 14.4, -31.4]);
  },
  ridge: (k) => {
    roofTrim(k);
    // attic floors under the roofs
    k.deck(DARK, [[-29, SOUTH - 0.4], [36.9, SOUTH - 0.4], [36.9, NORTH + 0.4], [-29, NORTH + 0.4]], 20.9);
    k.deck(DARK, [[35, 19], [60, 19], [64.7, 15.4], [64.7, 8], [69.7, 8], [73.3, 4], [73.3, -1.7], [69.7, -6], [64.7, -6], [64.7, -13.3], [60.1, -17], [35, -17]], 21.4);
    // the end wall of the nave above the choir
    k.quad(WALL, [36.2, 0.2, SOUTH], [36.2, 0.2, NORTH], [36.2, 22, NORTH], [36.2, 22, SOUTH]);
  },
});
export function buildDomBody(k: DomKit, survey: DomSurvey) {
  for (const draw of Object.values(bodyParts(survey))) draw(k);
}
