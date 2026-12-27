import { add, type V3 } from '../lib/math.ts';
import { human } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { inChurch } from '../churchPlaces.ts';
import { cherubHead, plumes, rosette } from './saints.ts';
import { inscribe } from '../letters.ts';
import { mantle } from './peter-saints.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const STONE = '#b7afa0';
const WHITE = '#e4e1d8';
const near = (s: Sculpt, n: number, f: number, m = STONE) => { s.tone = m; s.nearTris = n; s.farTris = f; };

/** pointed leaf lying on the wall, seen from its face */
const leaf = (s: Sculpt, p: V3, deg: number, L: number, w: number) => s.at({ pos: p, rz: -deg }, () => {
  s.ell([0, L * 0.5, 0], [w, L * 0.52, 0.03], { k: 0.01 });
  s.limb([0, 0, 0.022], [0, L * 0.92, 0.024], 0.008, 0.004, { k: 0.004 });
});
/** curved palm branch: ribs along a bent stem */
function palm(s: Sculpt, stem: V3[], n: number, L: number) {
  const at = (u: number): V3 => { const q = u * (stem.length - 1), i = Math.min(stem.length - 2, Math.floor(q)), t = q - i; return [0, 1, 2].map((c) => stem[i][c] + (stem[i + 1][c] - stem[i][c]) * t) as V3; };
  s.tube(stem, range(stem.length).map((i) => 0.032 - i * 0.004), { k: 0.012 });
  for (const i of range(n)) {
    const u = 0.15 + (0.85 * i) / (n - 1), p = at(u), q = at(Math.max(0, u - 0.05)), a = Math.atan2(p[0] - q[0], p[1] - q[1]), l = L * (0.75 + 0.4 * Math.sin(u * 2.6));
    for (const f of [-1, 1]) { const b = a + f * (0.75 - 0.35 * u); s.tube([p, add(p, [Math.sin(b) * l * 0.5, Math.cos(b) * l * 0.5, 0.045]), add(p, [Math.sin(b - f * 0.35) * l, Math.cos(b - f * 0.35) * l, 0.02])], [0.022, 0.04, 0.008], { k: 0.008 }); }
  }
}
/** white cross on red in a ring between palm and laurel; origin at the ring's centre on the wall */
function emblem(s: Sculpt) {
  near(s, 30000, 900, WHITE);
  s.at({ rx: 90 }, () => {
    s.lathe([[0, 0], [0.6, 0], [0.6, 0.05], [0, 0.05]], '#b0453c', 72);
    s.lathe([[0.58, 0], [0.6, 0.11], [0.64, 0.13], [0.67, 0.1], [0.7, 0.1], [0.72, 0]], WHITE, 72);
  });
  for (const i of range(4)) s.at({ rz: i * 90 }, () => {
    const rim: Array<[number, number]> = [[0.02, 0.02], [0.24, 0.55], [0, 0.38], [-0.24, 0.55], [-0.02, 0.02]];
    const P = (q: [number, number], z: number) => s['P']([q[0], q[1], z]);
    for (const j of [0, 1]) { const [a, b, c] = j ? [rim[2], rim[3], rim[4]] : [rim[0], rim[1], rim[2]], o: [number, number] = [0, 0]; s['quad'](P(o, 0.09), P(a, 0.09), P(b, 0.09), P(c, 0.09), WHITE); }
    for (const j of range(4)) s['quad'](P(rim[j], 0.09), P(rim[j], 0.05), P(rim[j + 1], 0.05), P(rim[j + 1], 0.09), WHITE);
  });
  s.piece(() => {
    s.tone = '#cfc9bb';
    palm(s, [[0.08, -0.82, 0.05], [-0.34, -0.74, 0.06], [-0.76, -0.46, 0.06], [-1.0, -0.12, 0.05]], 12, 0.6);
    // laurel: one stem with side twigs
    const stem: V3[] = [[-0.1, -0.84, 0.05], [0.34, -0.72, 0.06], [0.74, -0.42, 0.06], [0.98, 0.02, 0.05], [0.98, 0.36, 0.05]];
    s.tube(stem, [0.034, 0.03, 0.026, 0.02, 0.012], { k: 0.012 });
    const twigs: V3[][] = [[stem[1], [0.72, -0.72, 0.06], [1.0, -0.6, 0.05]], [stem[2], [1.14, -0.32, 0.06], [1.44, 0.1, 0.05]], [stem[2], [0.86, -0.06, 0.07], [0.9, 0.2, 0.05]], [stem[3], [1.2, 0.14, 0.06], [1.24, 0.34, 0.05]], stem.slice(1)];
    for (const t of twigs) { s.tube(t, 0.014, { k: 0.008 }); const n = t.length * 2 - 1; for (const i of range(n)) { const q = i / 2, j = Math.min(t.length - 2, Math.floor(q)), u = q - j, p = [0, 1, 2].map((c) => t[j][c] + (t[j + 1][c] - t[j][c]) * u) as V3, a = (Math.atan2(t[j + 1][0] - t[j][0], t[j + 1][1] - t[j][1]) * 180) / Math.PI; for (const f of [-1, 1]) leaf(s, add(p, [0, 0, 0.02 + (i % 2) * 0.025]), a + f * 48, 0.22, 0.05); if (i === n - 1) leaf(s, add(p, [0, 0, 0.03]), a, 0.22, 0.05); } }
    s.tube([[-0.05, -0.9, 0.09], [0, -0.78, 0.1], [0.05, -0.9, 0.09]], 0.02, { k: 0.006 });
  }, 0.022);
}
const chain = (s: Sculpt, a: V3, b: V3) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.11); s.limb(a, b, 0.03, 0.03, { k: 0.008 }); for (const i of range(n)) { const p = [0, 1, 2].map((c) => a[c] + (b[c] - a[c]) * ((i + 0.5) / n)) as V3; s.ell(p, i % 2 ? [0.036, 0.05, 0.05] : [0.05, 0.05, 0.036], { k: 0.01 }); } };
/** censer on three chains; origin at the panel's middle foot */
function censer(s: Sculpt) {
  near(s, 14000, 300);
  s.piece(() => {
    s.ring([0, 3.27, 0.05], 0.1, 0.022, [0, 0, 1], { k: 0.004 });
    s.limb([0, 3.17, 0.05], [0, 3.0, 0.06], 0.03, 0.05, { k: 0.02 });
    for (const f of [-1, 1]) s.tube([[0, 3.02, 0.06], [f * 0.13, 2.9, 0.06], [f * 0.2, 2.98, 0.06]], [0.045, 0.035, 0.022], { k: 0.015 });
    chain(s, [-0.13, 2.92, 0.05], [-0.42, 0.86, 0.05]); chain(s, [0, 2.95, 0.06], [-0.02, 0.86, 0.1]); chain(s, [0.13, 2.92, 0.05], [0.4, 0.86, 0.05]);
    for (const f of [-1, 1]) s.tube([[f * 0.42, 0.82, 0.07], [f * 0.5, 0.74, 0.07], [f * 0.42, 0.62, 0.08], [f * 0.24, 0.52, 0.1], [0, 0.6, 0.12]], [0.05, 0.05, 0.075, 0.1, 0.1], { k: 0.03 });
    for (const x of [-0.42, 0, 0.42]) { s.ell([x, 0.84, 0.09], [0.055, 0.07, 0.05], { k: 0.02 }); s.ball([x, 0.93, 0.08], 0.03, { k: 0.01 }); }
    for (const i of range(9)) s.tube([[(i - 4) * 0.028, 0.32, 0.08], [(i - 4) * 0.055, 0.46, 0.15], [(i - 4) * 0.07, 0.6, 0.17]], [0.018, 0.028, 0.022], { k: 0.01 });
    for (const i of range(3)) for (const j of range(3 - i + 1)) s.ball([(j - (3 - i) / 2) * 0.085, 0.32 - i * 0.07, 0.08], 0.046, { k: 0.012 });
  }, 0.022);
}
/** fluted lamp with a lid on chains */
function lamp(s: Sculpt) {
  near(s, 14000, 300);
  s.piece(() => {
    s.ring([-0.04, 3.28, 0.05], 0.1, 0.022, [0, 0, 1], { k: 0.004 });
    s.ring([-0.24, 3.12, 0.05], 0.05, 0.014, [0, 0, 1], { k: 0.004 });
    s.limb([-0.2, 3.1, 0.05], [-0.1, 3.1, 0.06], 0.016, 0.016, { k: 0.006 });
    s.tube([[-0.24, 2.98, 0.05], [-0.04, 3.1, 0.07], [0.16, 2.98, 0.05]], [0.03, 0.075, 0.03], { k: 0.015 });
    s.slab([-0.04, 2.97, 0.05], [0.44, 0.04, 0.07], 0.01);
    chain(s, [-0.18, 2.95, 0.05], [-0.4, 0.92, 0.07]); chain(s, [-0.04, 2.95, 0.06], [0, 1.2, 0.1]); chain(s, [0.1, 2.95, 0.05], [0.42, 0.92, 0.07]);
    // flame-like finial and lid
    for (const i of range(5)) s.tube([[0, 1.06, 0.1], [(i - 2) * 0.05, 1.16, 0.12], [(i - 2) * 0.09, 1.24 + 0.03 * (2 - Math.abs(i - 2)), 0.1]], [0.03, 0.026, 0.01], { k: 0.01 });
    for (const [w, y] of [[0.16, 1.03], [0.28, 0.98], [0.4, 0.93]]) s.slab([0, y, 0.07], [w * 2, 0.06, 0.12], 0.02, { k: 0.01 });
    s.slab([0, 0.86, 0.08], [0.96, 0.05, 0.15], 0.015);
    for (const f of [-1, 1]) s.ell([f * 0.46, 0.76, 0.09], [0.045, 0.075, 0.05], { k: 0.01 });
    s.detail(() => { s.ell([0, 0.74, 0.02], [0.45, 0.34, 0.17], { k: 0 }); for (const i of range(11)) { const a = (i - 5) * 0.27; s.tube([[Math.sin(a) * 0.45, 0.74, 0.02 + Math.cos(a) * 0.16], [Math.sin(a) * 0.38, 0.57, 0.02 + Math.cos(a) * 0.145], [Math.sin(a) * 0.16, 0.42, 0.08]], [0.03, 0.03, 0.012], { k: 0.01 }); } }, 0.019);
    s.slab([0, 0.83, 0.1], [0.94, 0.1, 0.12], 0.02);
    rosette(s, [0, 0.76, 0.2], 0.07);
    s.limb([0, 0.42, 0.07], [0, 0.32, 0.07], 0.06, 0.05, { k: 0.02 });
    s.slab([0, 0.28, 0.07], [0.36, 0.06, 0.12], 0.02);
  }, 0.022);
}
/** round relief of twelve leaves about a flower */
function disc(s: Sculpt) {
  near(s, 9000, 220);
  s.at({ rx: 90 }, () => s.lathe([[0, 0], [0.46, 0], [0.46, 0.07], [0.42, 0.075], [0.41, 0.045], [0, 0.045]], STONE, 64));
  s.piece(() => {
    for (const i of range(12)) s.at({ rz: i * 30 }, () => { for (const f of [-1, 0, 1]) s.tube([[0, 0.18, 0.05], [f * 0.03, 0.28, 0.08], [f * 0.06, 0.37 - Math.abs(f) * 0.05, 0.055]], [0.012, 0.024, 0.012], { k: 0.008 }); });
    s.ring([0, 0, 0.05], 0.175, 0.016, [0, 0, 1], { k: 0.004 });
    rosette(s, [0, 0, 0.05], 0.14);
  }, 0.017);
}
/** cherub between palms over the round-arched window; origin at the crown of its arch */
function crest(s: Sculpt) {
  near(s, 20000, 500);
  s.piece(() => {
    cherubHead(s, [0, 0.42, 0.14], [0, -0.1, 1], 0.36);
    for (const f of [-1, 1]) { plumes(s, [[f * 0.1, 0.24, 0.06], [f * 0.24, 0.46, 0.07], [f * 0.2, 0.74, 0.05]], [f * 0.6, -0.3, 0], [f * 0.2, 0.8, 0], 0.2, { n: 6, r: 0.026 }); plumes(s, [[f * 0.08, 0.2, 0.06], [f * 0.1, 0.04, 0.06], [f * 0.02, -0.12, 0.06]], [f * 0.5, -0.4, 0], [f * 0.1, -1, 0], 0.16, { n: 5, r: 0.024 }); }
  }, 0.026);
  s.piece(() => { for (const f of [-1, 1]) for (const [a, b, c, n, L] of [[[1.5, -0.62, 0.05], [1.36, -0.16, 0.06], [1.32, 0.3, 0.05], 7, 0.36], [[1.44, -0.42, 0.05], [1.1, 0.12, 0.07], [0.52, 0.3, 0.05], 10, 0.42]] as Array<[V3, V3, V3, number, number]>) palm(s, [a, b, c].map((p): V3 => [f * p[0], p[1], p[2]]), n, L); }, 0.024);
}
/** the Baptist, half reclining, pours water over the head of Christ; origin in the gable's foot */
function baptism(s: Sculpt) {
  near(s, 14000, 500, WHITE);
  s.at({ pos: [0.36, -0.5, 0], scale: 0.86 }, () => s.piece(() => {
    s.tone = WHITE;
    const j = human(s, { dress: 'nude', tone: WHITE, hair: 'curly', beard: 'short', pelvis: [0.1, 0.62, 0.02], side: -4, twist: -20, head: { yaw: -52, pitch: 6 }, handR: [-0.72, 1.36, 0.16], elbowR: [-0.4, -1, 0.2], palmR: { palm: [0, -1, 0.2], dir: [-0.8, 0.2, 0.2], curl: 0.5 }, handL: [0.42, 0.72, 0.12], elbowL: [1, 0.2, 0], footL: [0.5, 0.1, 0.1], footR: [0.1, 0.1, 0.1] });
    s.focus(j.head, 0.18);
    mantle(s, [[[0.1, 1.17, 0.06], [0.24, 1.1, 0.02]], [[0.0, 1.0, 0.17], [0.2, 0.92, 0.15]], [[-0.16, 0.82, 0.15], [0.02, 0.72, 0.2]]], { folds: 4, amp: 0.02 });
    mantle(s, [[[-0.14, 0.76, 0.12], [0.1, 0.72, 0.19], [0.34, 0.74, 0.1]], [[-0.12, 0.58, 0.2], [0.16, 0.54, 0.27], [0.44, 0.56, 0.14]], [[-0.08, 0.36, 0.24], [0.24, 0.32, 0.3], [0.56, 0.36, 0.16]]], { folds: 6, amp: 0.035 });
    s.ell([-0.8, 1.35, 0.16], [0.09, 0.04, 0.06], { k: 0.01 });
    for (const i of range(3)) s.tube([[-0.84 + i * 0.03, 1.33, 0.16], [-0.86 + i * 0.04, 1.16, 0.16]], 0.01, { k: 0.004 });
  }, 0.036));
  s.at({ pos: [-0.36, -0.62, 0], scale: 0.86 }, () => s.piece(() => { const j = human(s, { dress: 'nude', tone: WHITE, hair: 'long', beard: 'full', pelvis: [0, 0.4, 0.02], lean: 14, twist: 30, head: { yaw: 40, pitch: 26 }, handL: [0.1, 0.8, 0.24], handR: [-0.04, 0.82, 0.24], footL: [0.1, 0.05, 0], footR: [-0.1, 0.05, 0] }); s.focus(j.head, 0.18); }, 0.036));
}

function tablet(s: Sculpt) {
  s.farTris = 0;
  const rows: Array<[string, number]> = [['AEDES · VETVSTATE · SQVALENS', 1.9], ['SACRA · IOANNI · BAPTISTAE', 1.65], ['ORDINIS · HIEROSOLYMITANI · COELESTI · PATRONO', 2.55], ['REFECTA · ET · ORNATA · ANNO · MDCCCVIII', 2.3]];
  inscribe(s, rows.map(([t, w], i) => [t, 0.085, 0.652 - i * 0.165, w]), 0.002, '#d9b377');
}

const place = 'Malteserkirche';
const at = (x: number, y: number, z: number) => inChurch('malteser', x, y, z);
const part = (id: string, name: string, about: string, p: ReturnType<typeof at>, build: Work['build'], also?: Array<ReturnType<typeof at>>): Work => ({ id: `malteser-${id}`, name, about, place, series: place, photo: 'malteser', artist: '', year: '1806–08', fixed: true, ...p, build, ...(also ? { also } : {}) });

export default works(
  part('kreuz', 'Malteserkreuz', 'Cross of the order between palm and laurel, under the tablet.', at(0, 6.5, 0), emblem),
  part('tafel', 'Inschrift', 'Tablet of 1808.', at(0, 7.4, 0.112), tablet),
  part('fass', 'Weihrauchfass', 'Censer on chains in the left panel.', at(-3.65, 4.6, 0.05), censer),
  part('ampel', 'Ampel', 'Hanging lamp in the right panel.', at(3.65, 4.6, 0.05), lamp),
  part('rosetten', 'Rosetten', 'Round leaf reliefs of the outer bays.', at(-3.65, 10.26, 0.05), disc, [at(3.65, 10.26, 0.05)]),
  part('cherub', 'Cherub mit Palmen', 'Winged head between palms over the window.', at(0, 11.28, 0.02), crest),
  part('taufe', 'Taufe Christi', 'Relief in the gable.', at(0, 15.6, 0.32), baptism),
);
