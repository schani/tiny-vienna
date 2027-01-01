import type { BuildingRecord, Pt2 } from '../../types';
import { Part, type V3, type Win } from './iconicKit';
import { frame, scroll, volute } from './palaceKit';

/**
 * Baroque portals set before the fronts of ordinary houses.
 * Palais Neupauer-Breuner, Singerstraße 16 (1716): Commons "Singerstraße 16 Portal" (2015), "Palais Neupauer-Breuner" (2013) and
 * "Wien Innere Stadt Palais Neupauer-Breuner 929" (2024).
 * Palais Fürstenberg, Grünangergasse 4 (about 1720): Commons "Palais Fürstenberg Portal" (2014) and "Palais Fürstenberg 1" (2018).
 * The figures of both are in sculpture/works/palace-portals.ts.
 */

const PLASTER = 'plaster#e2ddd6';
const TRIM = '#dfdad2';
const FIGURE = '#efe9dd';
const OAK = 'oak#835432';
const IRON = '#23211f';
const GOLD = 'metal#d6a437';

/** tapering pillar under a half figure */
function pillar(p: Part, x: number, z: number) {
  p.box(TRIM, x - 0.56, x + 0.56, 0.2, 0.5, 0, z + 0.5);
  p.box(TRIM, x - 0.48, x + 0.48, 0.5, 1.15, 0, z + 0.42);
  // pillar, wider toward the top
  const [b, t] = [0.32, 0.46];
  const [y0, y1, f] = [1.15, 3.15, z + 0.34];
  p.quad(TRIM, [x - b, y0, f], [x + b, y0, f], [x + t, y1, f], [x - t, y1, f]);
  for (const s of [-1, 1]) {
    const o: V3[] = [[x + s * b, y0, f], [x + s * b, y0, 0], [x + s * t, y1, 0], [x + s * t, y1, f]];
    if (s > 0) p.quad(TRIM, o[0], o[1], o[2], o[3]);
    else p.quad(TRIM, o[1], o[0], o[3], o[2]);
  }
  p.quad(PLASTER, [x - b + 0.12, y0 + 0.2, f + 0.02], [x + b - 0.12, y0 + 0.2, f + 0.02], [x + t - 0.14, y1 - 0.2, f + 0.02], [x - t + 0.14, y1 - 0.2, f + 0.02]);
}

/** wrought scroll: spiral round (x, y) opening to the side of s, r wide */
function spiral(p: Part, m: string, x: number, y: number, z: number, r: number, s: number, turns = 1.6, t = 0.02, a0 = Math.PI / 2) {
  const n = Math.round(turns * 12);
  const at = (i: number): V3 => { const a = a0 - s * (i / n) * turns * 2 * Math.PI, q = r * (1 - 0.8 * (i / n)); return [x + Math.cos(a) * q, y + Math.sin(a) * q, z]; };
  p.detail(t * 2, () => p.curve(() => { for (let i = 0; i < n; i++) p.limb(m, at(i), at(i + 1), t, t, 5); }));
}

const ellipse = (x: number, y: number, a: number, b: number, n = 36): Pt2[] => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * a, y + Math.sin((i / n) * Math.PI * 2) * b]);

// Singerstraße 16, pal-1 and pal-5 in reference/streets/heroes/neupauer.
// Hinges are on the jambs. The near edges of the open leaves are visible
// head-on, the raised fields and drop handles from across the passage.
function folded(p: Part, x: number, s: number, width: number, top: number) {
  const q = new Part(), h = width / 2, stile = Math.min(0.115, width * 0.14);
  const recess = 'oak#56311f', raised = 'oak#92613e', rubbed = 'oak#aa7951';
  q.box(recess, -h, h, 0.28, top, -0.075, 0, true);
  for (const k of [-1, 1]) {
    const u = k * (h - stile / 2);
    q.box(OAK, u - stile / 2, u + stile / 2, 0.28, top, 0, 0.047);
  }
  const a = h - stile, cuts = [0.28, 0.94, 2.27, top];
  for (let i = 0; i < 3; i++) {
    const y = cuts[i], b = cuts[i + 1], low = y + 0.125, high = b - 0.07;
    q.box(OAK, -a, a, y, low, 0, 0.047);
    q.box(raised, -a + 0.07, a - 0.07, low + 0.07, high - 0.02, 0, 0.027);
    q.detail(0.045, () => {
      frame(q, raised, -a, a, low, b, 0, 0.033, 0.055);
      frame(q, OAK, -a + 0.04, a - 0.04, low + 0.04, b - 0.04, 0, 0.018, 0.035);
      q.box(rubbed, -a, a, low, low + 0.009, 0.055, 0.062);
    });
  }
  q.box(OAK, -a, a, top - 0.068, top, 0, 0.047);
  q.box('metal#776149', -h, h, 0.28, 0.44, 0.047, 0.056);
  q.detail(0.04, () => {
    const u = s * (h - stile / 2);
    for (const y of [0.58, 1.97, top - 0.22]) {
      q.box(IRON, u - 0.035, u + 0.035, y - 0.085, y + 0.085, 0.047, 0.062);
      q.lathe(IRON, [[0.016,y-0.1],[0.028,y-0.08],[0.025,y+0.08],[0.014,y+0.1]], s*h, 0.047, 7);
    }
    const brass = 'metal#b68b4d';
    q.box('metal#573d28', -u - 0.038, -u + 0.038, 1.15, 1.43, 0.047, 0.064);
    for (const y of [1.18, 1.39]) q.ball(brass, [-u, y, 0.077], [0.033, 0.034, 0.04], 7);
    q.limb(brass, [-u,1.18,0.106], [-u,1.39,0.106], 0.016, 0.016, 7);
    q.ball(IRON, [-u,1.26,0.066], [0.009,0.017,0.005], 6);
  });
  const angle = -s * (width > 1 ? 1.39 : 1.46);
  p.add(q, x - s * h * Math.cos(angle), 0, 0.43 + s * h * Math.sin(angle), angle);
}

function threshold(p: Part, x: number, w: number) {
  p.run([[x - w / 2, 0], [x + w / 2, 0]], [[0.72,0.07],[0.72,0.21],[0.705,0.234],[0.67,0.245],[0.36,0.24],[-0.34,0.215]], '#a69b88');
  for (const s of [-1, 1]) {
    const a = x + s * w / 2;
    p.box('#cfc4b1', a - 0.035, a + 0.035, 0.2, 3.22, 0, 0.32);
  }
}

function neupauer(p: Part) {
  const F = 0.6;
  const gate: Win = { x: 0, w: 2.7, lo: 0.2, hi: 5, arch: true };
  const doors = [-3.3, 3.3].map((x): Win => ({ x, w: 1.3, lo: 0.2, hi: 3.25 }));
  p.wall(PLASTER, -5.3, 5.3, 0.2, 6.2, [gate, ...doors], F, 0.28);
  for (const s of [-1, 1]) p.quad(PLASTER, ...((s > 0 ? [[5.3, 0.2, F], [5.3, 0.2, 0], [5.3, 6.2, 0], [5.3, 6.2, F]] : [[-5.3, 0.2, 0], [-5.3, 0.2, F], [-5.3, 6.2, F], [-5.3, 6.2, 0]]) as [V3, V3, V3, V3]));

  // Continue through to the vaulted hall of singerPieces.ts. No scenery
  // painted across the mouth: the second arch is at the far end of the hall.
  threshold(p, 0, gate.w);
  for (const s of [-1, 1]) folded(p, s * 1.265, s, 1.32, 3.39);
  p.box(OAK, -1.36, 1.36, 3.4, 3.73, 0.3, 0.53, true);
  // Built-up, stepped transom with a deep central key and gilt fillets.
  p.run([[-1.37,0.53],[-1.1,0.53],[-1.04,0.57],[-0.3,0.57],[-0.26,0.63],[0.26,0.63],[0.3,0.57],[1.04,0.57],[1.1,0.53],[1.37,0.53]],
    [[0,3.4],[0.055,3.42],[0.055,3.46],[0.025,3.49],[0.04,3.56],[0.04,3.63],[0.075,3.67],[0.075,3.71],[0,3.74]],
    [OAK,'oak#946442',OAK,'oak#75432a',OAK,'oak#986841',OAK,'oak#60432a']);
  p.box(OAK, -0.085, 0.085, 3.72, 4.98, 0.28, 0.47);
  p.detail(0.055, () => {
    for (let i=0; i<4; i++) {
      const y = 3.78 + i * 0.29;
      frame(p, 'oak#a87648', -0.07, 0.07, y, y+0.26, 0.47, 0.018, 0.018);
      p.ball('metal#936634', [0,y+0.13,0.49], [0.032,0.048,0.022], 7);
    }
  });
  p.arc('sky#45514f', 0, 3.65, 0, 1.35, 0.23, 0.25, 0, Math.PI, 24);
  for (const s of [-1, 1]) {
    for (const [x, y, r, k] of [[0.3, 4.62, 0.17, 1], [0.32, 4.2, 0.2, -1], [0.3, 3.86, 0.11, 1], [0.72, 4.36, 0.19, 1], [0.7, 3.95, 0.17, -1], [1.03, 4.05, 0.13, 1], [1.12, 3.82, 0.08, -1], [0.62, 4.64, 0.1, -1]]) {
      spiral(p, '#403d36', s*x, y, 0.385, r, s*k, 1.5, 0.012);
    }
    p.detail(0.04, () => {
      // Tie the curls to the perimeter and to the centre stile.
      for (const [x,y,a,b] of [[0.08,4.02,0.32,4.0],[0.32,4,0.7,4.12],[0.7,4.12,1.03,4.18],[1.03,4.18,1.15,4.13],[0.08,4.43,0.32,4.4],[0.32,4.4,0.62,4.54],[0.62,4.54,0.72,4.55],[0.3,4.79,0.3,4.9],[0.3,3.75,0.3,3.72],[0.7,3.78,0.7,3.72],[1.12,3.74,1.12,3.72]])
        p.limb(IRON,[s*x,y,0.385],[s*a,b,0.385],0.013,0.013,5);
    });
  }
  p.arc(IRON, 0, 3.65, 1.24, 1.32, 0.33, 0.41, 0, Math.PI, 24);
  p.arc(TRIM, 0, 3.65, 1.35, 1.6, F, F + 0.14, 0, Math.PI, 24);

  for (const w of doors) {
    const s = Math.sign(w.x);
    threshold(p, w.x, w.w);
    folded(p, w.x + s * 0.56, s, 1.14, 3.16);
    p.surround(TRIM, w, F, 0.16, 0.08, 0);
    p.box(TRIM, w.x - 0.86, w.x + 0.86, 3.41, 3.55, F, F + 0.14);
    // oval window with an iron grille under a mask
    const y = 4.65;
    p.prism('sky#485755', ellipse(w.x, y, 0.49, 0.59), F, F + 0.04);
    const rim = new Part();
    for (const [a,b,d] of [[0.47,0.5,0.14],[0.5,0.55,0.17],[0.55,0.62,0.125],[0.62,0.65,0.16],[0.65,0.72,0.09]]) {
      rim.curve(() => rim.arc(TRIM, 0, 0, a, b, 0, d, 0, Math.PI * 2, 36));
    }
    for (let j=1; j<rim.pos.length; j+=3) rim.pos[j] *= 1.2;
    p.add(rim, w.x, y, F);
    p.detail(0.035, () => {
      for (const t of [-1,1]) for (const k of [-1,0,1]) {
        const a = 0.5*k, b = Math.sqrt(0.5-a*a);
        p.limb(IRON, [w.x+0.48*(a-b),y+t*0.58*(a+b),F+0.11], [w.x+0.48*(a+b),y+t*0.58*(a-b),F+0.11], 0.012, 0.012, 5);
      }
      p.ball('metal#7b6137', [w.x,y,F+0.132], [0.045,0.045,0.028], 8);
    });
    for (const k of [-1, 1]) for (const [u, v, r, d] of [[0.17, 0.3, 0.13, 1], [0.24, 0, 0.13, -1], [0.17, -0.3, 0.13, 1]]) spiral(p, IRON, w.x + k * u, y + v, F + 0.13, r, k * d, 1.4, 0.01);
    for (const k of [-1, 1]) p.limb(TRIM, [w.x + k * 0.55, 3.95, F + 0.08], [w.x + k * 0.86, 3.72, F + 0.08], 0.1, 0.05, 4);
  }

  for (const x of [-4.7, -2.02, 2.02, 4.7]) pillar(p, x, F);

  // entablature: broken forward over the bearers, the middle carries the balcony
  p.box(TRIM, -5.3, 5.3, 5.9, 6.2, 0, F + 0.28);
  for (const [x0, x1] of [[-5.22, -4.18], [-2.5, -1.54], [1.54, 2.5], [4.18, 5.22]]) {
    p.box(TRIM, x0, x1, 5.06, 5.22, 0, F + 0.66);
    p.box(TRIM, x0 + 0.1, x1 - 0.1, 5.22, 5.62, 0, F + 0.56);
    p.box(TRIM, x0 - 0.06, x1 + 0.06, 5.62, 5.78, 0, F + 0.76);
  }
  for (const s of [-1, 1]) {
    p.box(TRIM, s * 4.7 - 0.72, s * 4.7 + 0.72, 5.78, 5.96, 0, F + 0.92);
    p.box(TRIM, s * 4.7 - 0.86, s * 4.7 + 0.86, 5.96, 6.2, 0, F + 1.06);
  }
  p.box(TRIM, -2.68, 2.68, 5.78, 5.96, 0, F + 0.98);
  p.box(TRIM, -2.86, 2.86, 5.96, 6.2, 0, F + 1.16);
  // balcony rail in black iron with gilt flowers and bellied corners
  const [r, y0, y1] = [F + 1.02, 6.28, 7.3];
  p.railing(IRON, -1.78, 1.78, y0, y1 - y0, r, 0.6, 0.03);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { spiral(p, IRON, -1.5 + i * 0.6 + s * 0.14, y0 + 0.52, r, 0.13, s, 1.5, 0.014); spiral(p, IRON, -1.5 + i * 0.6 + s * 0.13, y0 + 0.14, r, 0.1, -s, 1.4, 0.012); }
  p.box(IRON, -1.84, 1.84, y1 - 0.06, y1 + 0.02, r - 0.05, r + 0.05, true);
  p.box(IRON, -1.8, 1.8, y1 - 0.34, y1 - 0.3, r - 0.02, r + 0.02, true);
  p.box(IRON, -1.8, 1.8, y0 + 0.26, y0 + 0.3, r - 0.02, r + 0.02, true);
  for (const s of [-1, 1]) {
    for (const y of [y0, y0 + 0.28, y1 - 0.02]) p.limb(IRON, [s * 1.78, y, r], [s * 1.78, y, F + 0.2], 0.03, 0.03, 4);
    for (let i = 0; i < 4; i++) p.limb(IRON, [s * 1.78, y0, F + 0.25 + i * 0.2], [s * 1.78, y1, F + 0.25 + i * 0.2], 0.02, 0.02, 4);
    p.limb(GOLD, [s * 1.8, y0 + 0.18, r + 0.02], [s * 1.98, y0 + 0.5, r + 0.05], 0.05, 0.08, 5);
    p.limb(GOLD, [s * 1.98, y0 + 0.5, r + 0.05], [s * 1.84, y1 - 0.1, r + 0.02], 0.08, 0.05, 5);
  }
  for (let i = 0; i < 6; i++) {
    const x = -1.5 + i * 0.6;
    for (const k of [-1, 0, 1]) p.limb(GOLD, [x, y0 + 0.36, r + 0.03], [x + k * 0.13, y0 + 0.56 - Math.abs(k) * 0.05, r + 0.03], 0.035, 0.03, 4);
    p.box(GOLD, x - 0.13, x + 0.13, y1 - 0.27, y1 - 0.12, r + 0.02, r + 0.05);
  }
  p.box(GOLD, -0.05, 0.05, y0 + 0.05, y1 + 0.1, r + 0.02, r + 0.07);

  // pedestals of the two groups and the two great vases
  for (const s of [-1, 1]) {
    p.box(TRIM, s * 2.2 - 0.44, s * 2.2 + 0.44, 6.2, 6.95, 0, F + 0.72);
    p.box(TRIM, s * 2.2 - 0.54, s * 2.2 + 0.54, 6.95, 7.12, 0, F + 0.82);
    const x = s * 4.7;
    p.box(TRIM, x - 0.52, x + 0.52, 6.2, 6.45, 0, F + 0.8);
    p.box(TRIM, x - 0.4, x + 0.4, 6.45, 6.95, 0, F + 0.66);
    p.box(TRIM, x - 0.54, x + 0.54, 6.95, 7.12, 0, F + 0.8);
  }

  // balcony window between pilasters, over it the arms with the chequered pale
  const [B, H] = [0.2, 9.55];
  const w: Win = { x: 0, w: 1.36, lo: 6.3, hi: H };
  p.wall(PLASTER, -1.75, 1.75, 6.2, 11, [w], B, 0.14);
  p.pane(w, B - 0.1, '#f3f1ea', 2, 4, 0.08, '#47525a');
  p.surround(TRIM, w, B, 0.2, 0.1, 0);
  for (const s of [-1, 1]) {
    p.pilaster(TRIM, s * 1.24, 0.4, 6.2, 10.05, B, 0.24, 0.5);
    p.box(TRIM, s * 1.24 - 0.36, s * 1.24 + 0.36, 10.05, 10.3, B, B + 0.4);
    p.box(TRIM, s * 1.3 - 0.5, s * 1.3 + 0.5, 10.3, 10.48, B, B + 0.62);
    scroll(p, FIGURE, s * 0.72, 10.35, 11.25, B, 0.5, 0.3);
  }
}

const STONE = '#a39a88';
const PALE = '#b3aa98';
const DOOR = '#b58a58';

function fuerstenberg(p: Part) {
  // the column bases of the city's outline project half a metre
  const F = 0.32;
  const S = 3.25;
  p.wall(STONE, -1.5, 1.5, 0.2, 5.15, [{ x: 0, w: 2.2, lo: 0.2, hi: S + 1.1, arch: true }], F, 0.22);
  // jambs in blocks, imposts, wedge stones with open joints
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) p.box(PALE, s < 0 ? -1.55 : 1.1, s < 0 ? -1.1 : 1.55, 0.3 + i * 0.47, 0.71 + i * 0.47, F, F + 0.12);
    p.box(PALE, s < 0 ? -1.62 : 1.04, s < 0 ? -1.04 : 1.62, 3.1, 3.3, F, F + 0.22);
  }
  for (let i = 0; i < 11; i++) if (i !== 5) p.arc(PALE, 0, S, 1.1, i > 2 && i < 8 ? 1.74 : 1.56, F, F + 0.16, (Math.PI * (i + 0.05)) / 11, (Math.PI * (i + 0.95)) / 11, 2);

  // oak gate with an arched wicket, iron fanlight, enamel number
  // clear of the sill of the ordinary window behind
  const G = F - 0.16;
  p.box(DOOR, -1.12, 1.12, 0.2, 3.2, G - 0.1, G);
  p.box('#6b6656', -1.1, 1.1, 0.22, 0.5, G, G + 0.03);
  p.box('#9b7447', -1.1, 1.1, 3.02, 3.26, G, G + 0.08);
  for (const s of [-1, 1]) {
    frame(p, '#96703f', s < 0 ? -1.03 : 0.56, s < 0 ? -0.56 : 1.03, 0.6, 1.5, G, 0.05, 0.03);
    frame(p, '#96703f', s < 0 ? -1.03 : 0.08, s < 0 ? -0.08 : 1.03, 2.45, 2.95, G, 0.05, 0.03);
    p.box('#96703f', s * 0.47 - 0.04, s * 0.47 + 0.04, 0.5, 1.92, G, G + 0.05);
  }
  p.arc('#96703f', 0, 1.92, 0.43, 0.51, G, G + 0.05, 0, Math.PI, 12);
  p.arc('#96703f', 0, 1.92, 0.7, 0.75, G, G + 0.03, 0, Math.PI, 12);
  p.box('#2a2622', -0.43, -0.37, 1.05, 1.4, G + 0.02, G + 0.08);
  p.flat('#2c2b29', -1.12, 1.12, 3.2, S + 1.12, G - 0.02);
  for (const s of [-1, 1]) for (const [x, y, r, k] of [[0.2, 0.78, 0.14, 1], [0.24, 0.42, 0.18, -1], [0.2, 0.12, 0.1, 1], [0.6, 0.6, 0.15, 1], [0.6, 0.24, 0.17, -1], [0.88, 0.2, 0.12, 1]]) spiral(p, '#57534b', s * x, S + y, G + 0.03, r, s * k, 1.6, 0.016);
  p.box('#57534b', -0.015, 0.015, S, S + 1.05, G + 0.015, G + 0.045);
  p.box('#1f2f55', -0.15, 0.15, 3.12, 3.38, G + 0.08, G + 0.12);
  p.flat('#eef0f2', 0.01, 0.04, 3.17, 3.33, G + 0.125);
  p.flat('#eef0f2', -0.06, 0.07, 3.21, 3.24, G + 0.125);
  p.quad('#eef0f2', [-0.06, 3.21, G + 0.125], [-0.03, 3.21, G + 0.125], [0.03, 3.33, G + 0.125], [0, 3.33, G + 0.125]);

  for (const s of [-1, 1] as const) {
    const x = s * 1.95;
    const z = 0.74;
    // flared plinth, banded shaft, Tuscan capital and its piece of entablature
    p.box(PALE, x - 0.6, x + 0.6, 0.2, 0.42, 0, z + 0.54);
    p.box(PALE, x - 0.46, x + 0.46, 0.42, 0.76, 0, z + 0.42);
    const shaft = Array.from({ length: 7 }, (_, i) => 0.98 + i * 0.47).flatMap((y, i): Pt2[] => {
      const r = 0.37 - i * 0.009;
      return i % 2 ? [[r - 0.03, y], [r - 0.03, y + 0.47]] : [[r, y + 0.02], [r, y + 0.45]];
    });
    p.lathe(STONE, [[0.42, 0.76], [0.45, 0.82], [0.44, 0.9], [0.37, 0.96], ...shaft, [0.31, 4.3], [0.36, 4.36], [0.33, 4.42], [0.33, 4.5], [0.45, 4.62]], x, z, 12);
    p.box(PALE, x - 0.46, x + 0.46, 4.62, 4.74, 0, z + 0.46);
    p.box(PALE, x - 0.4, x + 0.4, 4.74, 4.94, 0, z + 0.4);
    p.box(PALE, x - 0.52, x + 0.52, 4.94, 5.05, 0, z + 0.52);
    p.box(PALE, x - 0.62, x + 0.62, 5.05, 5.2, 0, z + 0.62);
    // broken arched gable rolled up beside the arms
    p.arc(PALE, 0, S, 1.76, 2.06, F, F + 0.42, s > 0 ? 0.94 : Math.PI - 1.3, s > 0 ? 1.3 : Math.PI - 0.94, 6);
    p.arc(STONE, 0, S, 2.06, 2.14, F, F + 0.54, s > 0 ? 0.94 : Math.PI - 1.3, s > 0 ? 1.3 : Math.PI - 0.94, 6);
    volute(p, PALE, s * 0.56, S + 1.86, F + 0.3, 0.24, s === 1 ? -1 : 1, 0.26, 2);
  }
  p.box(PALE, -0.62, 0.62, 5.38, 5.6, 0, F + 0.3);
  // crowned shield on the keystone
  p.prism(PALE, [[-0.2, 4.3], [0.2, 4.3], [0.34, 5.2], [-0.34, 5.2]], F, F + 0.26);
}

/** draws round a point of the front from a to b, seen from outside from left to right; its middle if `at` is left out */
const before = (a: Pt2, b: Pt2, draw: (p: Part) => void, at?: number) => {
  const p = new Part();
  p.on(a, b, (q, len) => {
    const o = new Part();
    draw(o);
    q.add(o, at ?? len / 2, 0, 0);
  });
  return p;
};

/** Singerstraße: the middle of the five-axis risalit */
export const buildNeupauerPortal = (b: BuildingRecord) => before(b.outer[2], b.outer[3], neupauer);

/** Grünangergasse: between the two column bases in the city's outline */
export const buildFuerstenbergPortal = (b: BuildingRecord) => before(b.outer[10], b.outer[1], fuerstenberg, 9);
