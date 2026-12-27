import { add, lerp, mul, norm, type V3 } from '../lib/math.ts';
import { human, type HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { lobedLeaf, pressed, rosette } from './saints.ts';
import { letter } from '../letters.ts';
import { onPeter, PORCH } from './peter.ts';

const LEAD = '#3b3c41';
const rad = Math.PI / 180;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** porch coordinates to those of the shared origin */
const P = (x: number, y: number, z: number): V3 => [x, y - 8.2, z - 23];
/** front of the stone bell at its neck */
const BELL = 22.08;
/** projection of the stone bell at height y */
const swell = (y: number) => 1.2 * (1 - Math.sin((Math.min(1, Math.max(0, (y - 8.92) / 2.03)) * Math.PI) / 2)) ** 1.15;
/** front of the porch, hollowed toward the church */
const bow = (x: number) => 24.16 - 0.32 * (1 - (x / 2.36) ** 2);

/** garland of roses and leaves along pts, facing ry degrees */
function garland(s: Sculpt, pts: V3[], n: number, r: number, ry = 0) {
  const at = (u: number) => { const q = u * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(q)); return lerp(pts[i], pts[i + 1], q - i); };
  s.tube(range(9).map((i) => at(i / 8)), r * 0.35, { k: 0.01 });
  for (const i of range(n)) {
    const u = (i + 0.5) / n;
    const [a, b] = [at(Math.max(0, u - 0.05)), at(Math.min(1, u + 0.05))];
    const run = Math.atan2((b[0] - a[0]) * Math.cos(ry * rad) - (b[2] - a[2]) * Math.sin(ry * rad), b[1] - a[1]) / rad;
    s.at({ pos: at(u), ry }, () => {
      const q = r * (0.85 + 0.35 * Math.abs(Math.sin(i * 7.3)));
      if (i % 2) rosette(s, [Math.sin(i * 5) * r * 0.25, 0, r * 0.35], q);
      else for (const f of [-1, 0, 1]) lobedLeaf(s, [0, 0, r * 0.2], q * 1.5, run + f * 75 + Math.sin(i * 3.1) * 25);
    });
  }
}
/** C-scroll in the plane z of the frame: centre, radius, start and sweep in degrees */
function curl(s: Sculpt, c: V3, r: number, a0: number, sweep: number, w: number, turns = 1) {
  const n = 14 + Math.round(turns * 6);
  s.tube(range(n).map((i): V3 => { const u = i / (n - 1); const a = (a0 + sweep * u) * rad; const q = r * (1 - 0.78 * u ** 1.4); return add(c, [Math.cos(a) * q, Math.sin(a) * q, w * 0.6 * Math.sin(u * Math.PI)]); }), range(n).map((i) => w * (0.55 + 0.6 * Math.sin((i / (n - 1)) * Math.PI)) + (i === n - 1 ? w * 0.5 : 0)), { k: w * 0.3 });
}
/** small rocaille: fluted shell edge round an open eye */
function rocaille(s: Sculpt, c: V3, r: number, a0: number, sweep: number, n: number) {
  for (const i of range(n)) {
    const a = (a0 + (sweep * i) / (n - 1)) * rad;
    const d: V3 = [Math.cos(a), Math.sin(a), 0];
    const out = r * (i % 2 ? 1 : 0.88);
    s.tube([add(c, mul(d, r * 0.5)), add(c, add(mul(d, out * 0.8), [0, 0, r * 0.25])), add(c, add(mul(d, out), [0, 0, r * 0.1]))], [r * 0.09, r * 0.15, r * 0.1], { k: r * 0.05 });
  }
  s.tube(range(16).map((i): V3 => { const a = (a0 + (sweep * i) / 15) * rad; return add(c, [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.08]); }), r * 0.1, { k: r * 0.05 });
}

function bellOrnament(s: Sculpt) {
  s.tone = LEAD;
  s.nearTris = 45000;
  s.farTris = 1800;
  const z = BELL + 0.02;
  s.piece(() => {
    // broken ring of shell work under the arch
    const C = P(0, 10.98, z);
    const lobe = (u: number) => Math.abs(Math.cos(u * 9 * Math.PI));
    s.sheet(range(6).map((k) => range(136).map((i): V3 => {
      const u = i / 135, t = k / 5, a = (-64 + 308 * u) * rad;
      const w = lobe(u) ** 0.6;
      const r = 0.42 + 0.02 * w + t * (0.17 + 0.055 * w + (Math.abs(u - 0.5) < 0.07 ? 0.04 : 0)) + 0.012 * t * Math.sin(u * 190);
      return add(C, [Math.cos(a) * r, Math.sin(a) * r, 0.03 + 0.1 * w * Math.sin(Math.min(1, t * 1.25) * 1.9) + t * t * 0.025 * Math.sin(u * 190) + 0.06 * t ** 3]);
    })), 0.03, { k: 0.01 });
    for (const i of range(9)) { const a = (-64 + (308 * (i + 0.5)) / 9) * rad, d: V3 = [Math.cos(a), Math.sin(a), 0]; s.tube([add(C, add(mul(d, 0.42), [0, 0, 0.05])), add(C, add(mul(d, 0.52), [0, 0, 0.1])), add(C, add(mul(d, 0.63), [0, 0, 0.13]))], [0.016, 0.026, 0.02], { k: 0.012 }); }
    // eyes between the lobes
    for (const i of range(10)) { const a = (-64 + 30.8 * i) * rad; s.ball(add(C, [Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.13]), 0.034, { cut: true, k: 0.01 }); }
    for (const f of [-1, 1]) curl(s, add(C, [f * 0.3, -0.56, 0.05]), 0.13, f > 0 ? 40 : 140, f * 330, 0.035);
    // inner shell with its pearl
    const D = P(0, 10.5, z);
    for (const i of range(11)) {
      const a = (90 + (i - 5) * 17) * rad, d: V3 = [Math.cos(a), Math.sin(a), 0], L = 0.3 + 0.02 * Math.cos((i - 5) * Math.PI);
      s.tube([add(D, mul(d, 0.05)), add(D, add(mul(d, L * 0.6), [0, 0, 0.08])), add(D, add(mul(d, L), [0, 0, 0.05]))], [0.016, 0.036, 0.042], { k: 0.01 });
    }
    s.ball(add(D, [0, 0.1, 0.12]), 0.035, { k: 0.004 });
    s.tube([add(D, [-0.24, 0.02, 0.05]), add(D, [0, -0.06, 0.08]), add(D, [0.24, 0.02, 0.05])], [0.03, 0.045, 0.03], { k: 0.01 });
    const face = (x: number, y: number, d = 0.03) => P(x, y, BELL + swell(y) + d);
    for (const f of [-1, 1]) garland(s, [face(f * 0.5, 10.42), face(f * 0.66, 10.3), face(f * 0.82, 10.28), face(f * 0.97, 10.42), face(f * 1.02, 10.62, 0.06)], 7, 0.1);
    for (const f of [-1, 1]) {
      // consoles on the canted corners, garlands hanging from them
      s.at({ pos: [f * 1.12, 2.75, -1.1], ry: f * 48 }, () => {
        for (const i of [-2, -1, 0, 1, 2]) {
          const x = i * 0.055;
          s.tube([[x, -0.22, 0.02], [x, -0.12, 0.13], [x, -0.05, 0.24], [x, -0.1, 0.32], [x, -0.2, 0.3], [x, -0.36, 0.2], [x * 0.85, -0.55, 0.16], [x * 0.5, -0.78, 0.2], [x * 0.3, -0.86, 0.27]], [0.02, 0.034, 0.036, 0.036, 0.034, 0.034, 0.03, 0.026, 0.022], { k: 0.012 });
        }
        for (const g of [-1, 1]) curl(s, [g * 0.13, -0.14, 0.2], 0.1, 90, g * 400, 0.024, 2);
        for (const g of [-1, 1]) lobedLeaf(s, [g * 0.1, -0.42, 0.18], 0.24, g * 150);
      });
      const diag = (y: number, t = 0): V3 => { const p = swell(y) + 0.03; return P(f * (1.1 + 0.68 * p + t * 0.67), y, 21.88 + 0.74 * p - t * 0.74); };
      garland(s, [diag(10.1), diag(9.85), diag(9.6), diag(9.38), diag(9.18, 0.06)], 9, 0.1, f * 48);
      const flank = (y: number, z0: number): V3 => P(f * (1.28 + (21.68 - z0) * 0.28 + swell(y) / 0.973 + 0.03), y, z0);
      garland(s, [flank(10.8, 21.4), flank(10.5, 21.25), flank(10.2, 21.2), flank(9.9, 21.25)], 7, 0.1, f * 77);
    }
  }, 0.02);
}

function gable(s: Sculpt) {
  s.tone = LEAD;
  s.nearTris = 30000;
  s.farTris = 900;
  const z = bow(0) - 0.18;
  s.at({ rx: 90, pos: [0, 0, 0] }, () => s.frustum([[-1.45, 0.08], [1.45, 0.08], [0, -0.66]], [[-1.45, 0.08], [1.45, 0.08], [0, -0.66]], z - 23.1, z - 23, LEAD));
  pressed(s, [0, 0, z - 23], 0.3, (t) => t.piece(() => {
    const fig = (x: number, y: number, k: number, ry: number, o: HumanOpt) => t.at({ pos: [x, y, 0.03], ry, scale: k }, () => human(t, { dress: 'robe', hair: 'long', face: false, ...o }));
    fig(0.02, -0.03, 0.3, 14, { head: { yaw: 18, pitch: -8 }, side: -6, handL: [0.42, 1.92, 0.1], handR: [-0.3, 0.98, 0.25], footL: [0.2, 0.07, 0.1], beard: 'full' });
    fig(-0.36, -0.06, 0.25, -30, { pelvis: [0, 0.8, 0], lean: 14, handR: [-0.62, 1.5, 0.1], handL: [-0.2, 1.2, 0.4], footR: [-0.4, 0.07, 0.1] });
    fig(-0.6, -0.08, 0.24, 40, { pelvis: [0, 0.5, 0], lean: 24, footL: [0.2, 0.07, -0.4], kneeL: [0.2, -0.3, 1], handL: [0.3, 0.9, 0.5], handR: [0, 0.8, 0.5] });
    fig(-0.92, -0.08, 0.22, 65, { pelvis: [0, 0.3, -0.2], lean: 40, footL: [0.15, 0.07, -0.7], footR: [-0.1, 0.07, -0.6], kneeL: [0, -1, 0.5], kneeR: [0, -1, 0.5], handL: [0.2, 0.3, 0.5], handR: [-0.1, 0.5, 0.6] });
    fig(0.36, -0.06, 0.24, -30, { pelvis: [0, 0.56, 0], lean: 8, footL: [0.2, 0.07, 0.4], footR: [-0.1, 0.07, 0.35], handR: [-0.3, 1.1, 0.4], female: true, hair: 'bun' });
    fig(0.58, -0.06, 0.24, -20, { pelvis: [0, 0.54, 0], lean: 14, footL: [0.2, 0.07, 0.35], footR: [-0.1, 0.07, 0.3], handL: [0.3, 1.2, 0.3], beard: 'full' });
    fig(0.88, -0.08, 0.22, -60, { pelvis: [0, 0.36, -0.1], lean: 28, footL: [0.15, 0.07, -0.5], footR: [-0.1, 0.07, 0.3], kneeL: [0, -0.6, 1], handR: [-0.2, 0.9, 0.5] });
  }, 0.02), 0.02);
  // rocaille in the open corners
  s.piece(() => {
    for (const f of [-1, 1]) {
      const c = (x: number, y: number, d = -0.02): V3 => P(f * x, y, bow(x) + d);
      curl(s, c(1.72, 8.32), 0.12, f > 0 ? 200 : -20, f * -360, 0.03, 1);
      curl(s, c(1.93, 8.26), 0.1, f > 0 ? 0 : 180, f * 340, 0.028, 1);
      rocaille(s, c(1.86, 8.18), 0.12, 10, 160, 7);
      s.tube([c(1.62, 8.17), c(1.85, 8.2, 0.02), c(2.1, 8.2, 0.05), c(2.3, 8.22, 0.1)], [0.02, 0.028, 0.026, 0.02], { k: 0.01 });
      rosette(s, c(2.22, 8.26, 0.12), 0.075);
      for (const a of [50, 100, -60]) lobedLeaf(s, c(2.22, 8.25, 0.08), 0.13, a * f);
    }
  }, 0.019);
}

function doorOrnament(s: Sculpt) {
  s.tone = LEAD;
  s.nearTris = 30000;
  s.farTris = 700;
  s.piece(() => {
    for (const f of [-1, 1]) {
      const w = (x: number, y: number, d = 0.02): V3 => P(f * x, y, bow(x) - 0.16 + d);
      rocaille(s, w(1.55, 5.86), 0.18, f > 0 ? 20 : -160, 320, 13);
      garland(s, [w(1.62, 6.04), w(1.58, 6.25), w(1.47, 6.5), w(1.42, 6.8)], 9, 0.066);
      rocaille(s, w(1.2, 6.6), 0.13, f > 0 ? 60 : -60, 240, 9);
      curl(s, w(1.2, 6.6), 0.12, f > 0 ? 100 : 80, f * 330, 0.026);
      garland(s, [w(1.08, 6.72), w(1.07, 6.55), w(1.12, 6.42)], 4, 0.05);
      // brackets under the overdoor
      s.at({ pos: w(1.32, 5.3, 0.06) }, () => {
        curl(s, [0, 0, 0.03], 0.1, f > 0 ? 80 : 100, f * 380, 0.03, 2);
        s.tube([[0, -0.1, 0.03], [f * 0.03, -0.24, 0.05], [0, -0.38, 0.03], [f * 0.01, -0.44, 0.05]], [0.045, 0.04, 0.028, 0.03], { k: 0.012 });
        lobedLeaf(s, [0, -0.12, 0.06], 0.22, 180);
      });
    }
  }, 0.017);
  for (const [str, x, y, h, wide] of [['QUÆCUNQUE.', -0.51, 6.63, 0.12, 0.88], ['VOVI.', 0.17, 6.63, 0.12, 0.34], ['REDDAM.', 0.68, 6.63, 0.12, 0.58], ['PRO.SALUTE.', -0.53, 6.45, 0.12, 0.84], ['DOMINO.', 0.2, 6.45, 0.12, 0.54], ['JONÆ.2.V.10', 0.68, 6.42, 0.055, 0.32]] as Array<[string, number, number, number, number]>)
    s.at({ pos: P(x, y, bow(x) - 0.135), ry: (-Math.atan((0.64 * x) / 2.36 ** 2)) / rad }, () => letter(s, str, [0, h / 2, 0.002], h, wide, 'gold', { depth: 0.006 }));
}

/** flaming vase with two handles before the niche of the flank, console below; origin on the wall at the foot of the niche */
function urn(s: Sculpt) {
  s.tone = LEAD;
  s.nearTris = 22000;
  s.farTris = 700;
  s.lathe([[0.13, 0.06], [0.14, 0.1], [0.08, 0.15], [0.06, 0.22], [0.07, 0.28], [0.13, 0.33], [0.24, 0.42], [0.27, 0.5], [0.265, 0.55], [0.23, 0.58], [0.24, 0.62], [0.27, 0.95], [0.29, 1.0], [0.34, 1.04], [0.34, 1.08], [0.28, 1.12], [0.2, 1.18], [0.14, 1.26], [0.13, 1.34], [0.17, 1.38], [0.15, 1.42], [0, 1.42]], LEAD, 30, 0, -0.02);
  s.piece(() => {
    for (const i of range(16)) { const a = (i / 16) * 360 * rad; s.tube([[Math.sin(a) * 0.1, 0.32, Math.cos(a) * 0.1 - 0.02], [Math.sin(a) * 0.24, 0.43, Math.cos(a) * 0.24 - 0.02], [Math.sin(a) * 0.265, 0.53, Math.cos(a) * 0.265 - 0.02]], [0.016, 0.036, 0.022], { k: 0.006 }); }
    for (const f of [-1, 1]) {
      s.tube([[f * 0.3, 1.02, 0], [f * 0.4, 1.06, 0.03], [f * 0.41, 0.96, 0.04], [f * 0.33, 0.9, 0.02], [f * 0.29, 0.8, 0.02]], [0.03, 0.035, 0.032, 0.028, 0.02], { k: 0.01 });
      s.tube([[f * 0.26, 0.9, 0.08], [f * 0.16, 0.76, 0.22], [0, 0.72, 0.28]], 0.022, { k: 0.008 });
    }
    rosette(s, [0, 0.74, 0.28], 0.06);
    for (const i of range(9)) { const a = i * 2.4, r = 0.08 * (1 - i / 12); s.tube([[Math.sin(a) * 0.06, 1.38, Math.cos(a) * 0.06 - 0.02], [Math.sin(a) * 0.12, 1.52 + i * 0.03, Math.cos(a) * 0.1 - 0.02], [Math.sin(a + 0.8) * r, 1.68 + i * 0.045, Math.cos(a + 0.8) * r - 0.02], [Math.sin(a + 1.8) * r * 0.8, 1.82 + i * 0.055, Math.cos(a + 1.8) * r * 0.6 - 0.02]], [0.045, 0.06, 0.042, 0.012], { k: 0.012 }); }
  }, 0.022);
  // stone console with its drop
  s.at({ pos: [0, 0, 0] }, () => {
    const m = '#968f88';
    s.stack([{ w: 0.62, d: 0.4, h: 0.05, m }, { w: 0.7, d: 0.46, h: 0.05, m }], -0.06);
    s.piece(() => {
      s.tube([[0, -0.1, 0.1], [0, -0.22, 0.16], [0, -0.36, 0.08], [0, -0.52, 0.06]], [0.16, 0.13, 0.09, 0.05], { m, k: 0.03, squash: [[0, 0, 1], 0.7] });
      for (const f of [-1, 1]) curl(s, [f * 0.17, -0.16, 0.08], 0.1, 90, f * 380, 0.03, 2);
      lobedLeaf(s, [0, -0.2, 0.18], 0.32, 180, m);
    }, 0.022);
  });
}

/** scroll consoles, festoon and shell under a window hood of the sacristy; origin on the wall above the lintel */
function windowHead(s: Sculpt) {
  const m = '#d6ccb0';
  s.tone = m;
  s.nearTris = 9000;
  s.farTris = 400;
  s.piece(() => {
    for (const f of [-1, 1]) {
      s.tube([[f * 1.02, 1.1, 0.1], [f * 0.88, 1.08, 0.14], [f * 0.78, 0.95, 0.14], [f * 0.8, 0.78, 0.13], [f * 0.92, 0.62, 0.13], [f * 1.03, 0.5, 0.13]], [0.035, 0.05, 0.055, 0.05, 0.05, 0.045], { k: 0.012 });
      curl(s, [f * 1, 0.98, 0.12], 0.13, 90, f * -400, 0.034, 2);
      curl(s, [f * 0.98, 0.4, 0.12], 0.17, f > 0 ? 60 : 120, f * -420, 0.042, 2);
      s.tube([[f * 0.95, 0.3, 0.1], [f * 0.93, 0.12, 0.1], [f * 0.95, -0.12, 0.09], [f * 0.94, -0.36, 0.07]], [0.05, 0.045, 0.035, 0.02], { k: 0.01 });
      for (const y of [0.1, -0.08, -0.24]) lobedLeaf(s, [f * 0.94, y, 0.1], 0.13, 180);
      garland(s, [[f * 0.72, 0.86, 0.1], [f * 0.6, 0.62, 0.12], [f * 0.44, 0.52, 0.13], [f * 0.27, 0.62, 0.12], [f * 0.16, 0.8, 0.12]], 7, 0.085);
      rosette(s, [f * 0.72, 0.88, 0.1], 0.07);
      for (const a of [40, 75, 110]) lobedLeaf(s, [f * 0.1, 0.92, 0.1], 0.3, f * -a);
    }
    rocaille(s, [0, 0.9, 0.09], 0.2, 0, 180, 9);
    s.tube([[0, 0.86, 0.12], [0, 0.6, 0.12], [0, 0.36, 0.1]], [0.05, 0.035, 0.02], { k: 0.01 });
    for (const [x, y] of [[-0.07, 0.42], [0.07, 0.42], [0, 0.32]]) lobedLeaf(s, [x, y, 0.1], 0.15, 180 - x * 500);
  }, 0.019);
}
/** the sacristy windows: x along the wall, turned with it */
const heads = [1, -1].flatMap((f) => [onPeter(f * 12, 9.4, -15.25, f * 90), onPeter(f * 12, 9.4, -18.85, f * 90), onPeter(f * 8.65, 9.4, -22.5, 180)]);

const base = { place: 'Peterskirche', series: 'Peterskirche', photo: 'peterskirche', fixed: true, artist: 'Andrea Altomonte', year: '1751–1753' };
const part = (id: string, name: string, about: string, build: Work['build'], at = PORCH): Work => ({ id, name, about, ...base, ...at, build });
// middle of the niche on the flank wall (3.05, 23.6) – (3.5, 21.1)
const flank = (f: number) => onPeter(f * 3.2 + f * 0.02, 3.96, 22.47, f * 79.8);

export default works(
  part('peter-muschel', 'Muschel und Girlanden', 'Shell work, consoles and garlands on the stone hood.', bellOrnament),
  part('peter-giebel', 'Giebelrelief', 'Relief in the gable of the porch.', gable),
  part('peter-tor', 'Türschmuck', 'Rocaille, garlands and inscription (Jonah 2:10) over the door.', doorOrnament),
  { ...part('peter-fensterkopf', 'Fensterbekrönung', 'Festoon between scroll consoles over a sacristy window.', windowHead, heads[0]), also: heads.slice(1) },
  { ...part('peter-vase', 'Flammenvase', 'Flaming urn on the side of the porch.', urn, flank(1)), also: [flank(-1)] },
);
