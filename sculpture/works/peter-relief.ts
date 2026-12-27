import { add, lerp, type V3 } from '../lib/math.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { drape, type DrapeOpt } from '../lib/drape.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { pressed } from './saints.ts';
import { letter } from '../letters.ts';
import { onPeter } from './peter.ts';

const STONE = '#c9b69a';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const D = Math.PI / 180;

/** figure `tall` metres high with its feet at x, y and its robe drawn over it, turned by ry toward its own left */
type Man = [x: number, y: number, z: number, tall: number, ry: number, o: HumanOpt, more?: (s: Sculpt, j: Joints) => void];
const stand = (t: Sculpt, [x, y, z, tall, ry, o, more]: Man) =>
  t.at({ pos: [x, y, z], ry, scale: tall / 1.84 }, () => t.piece(() => {
    const j = human(t, { dress: 'robe', beard: 'full', hair: 'long', headScale: 1.08, ...o });
    t.focus(j.head, 0.25);
    more?.(t, j);
  }, 0.045));
/** mantle down the back from both shoulders */
const cope = (t: Sculpt, j: Joints, hem: number, wide: number, back = 0.3, o: DrapeOpt = {}) => {
  const row = (y: number, w: number, z: number): V3[] => range(9).map((i) => { const a = ((i / 8) * 2 - 1) * 2.1; return [-Math.sin(a) * w + j.neck[0] * 0.5, y, -Math.cos(a) * z]; });
  drape(t, [row(1.5, 0.17, 0.13), row(1.3, 0.3, 0.2), row(0.8, 0.36, back * 0.9), row(hem, wide, back)], { folds: 9, amp: 0.045, top: 0.3, thick: 0.035, ...o });
};

function charlemagne(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 60000;
  s.farTris = 3200;
  const g = -0.26;
  s.block([0, 2.95, g - 0.06], [4.7, 5.6, 0.1]);
  s.block([0, 0.34, g + 0.06], [4.7, 0.42, 0.2]);
  s.at({ pos: [0, 0.6, g + 0.13] }, () => s.block([0, 0, 0], [4.72, 0.16, 0.34]));
  letter(s, 'KAISER KARL DEM GROSSEN - DEM GRÜNDER DES OSTREICHS - STIFTER DIESER KIRCHE', [0, 0.415, g + 0.162], 0.15, 4.3, '#6a5844');
  // steps to the place of the cross
  for (const [x0, x1, y0, y1, d] of [[-0.84, 0.86, 0.66, 1.42, 0.3], [-1.0, 0.42, 1.42, 1.72, 0.24], [-0.62, 0.0, 1.72, 2.06, 0.18], [0.0, 0.95, 1.42, 1.72, 0.2]]) s.block([(x0 + x1) / 2, (y0 + y1) / 2, g + d / 2], [x1 - x0, y1 - y0, d]);
  // town wall, gate, tower and round temple in the thinnest relief
  s.piece(() => {
    const wall = (u: number): V3 => [-2.2 + 2.7 * u, 4.55 - 0.78 * u ** 0.8, g + 0.01];
    for (const i of range(11)) { const p = wall(i / 10); s.slab([p[0], p[1] - 0.02, p[2]], [0.13, 0.13, 0.05], 0.008); }
    s.tube(range(9).map((i) => add(wall(i / 8), [0, -0.12, 0])), 0.022, { k: 0.01 });
    for (const [x, y] of [[-1.66, 3.6], [-1.32, 3.6]]) s.limb([x, 3.0, g], [x, y + 0.1, g], 0.06, 0.06);
    s.tube(range(9).map((i): V3 => [-1.32 + 0.16 - Math.cos((i / 8) * Math.PI) * 0.17, 3.72 + Math.sin((i / 8) * Math.PI) * 0.17, g + 0.01]), 0.025);
    s.slab([0.0, 3.95, g], [0.32, 0.5, 0.05], 0.01);
    for (const i of range(4)) s.slab([-0.13 + i * 0.087, 4.24, g], [0.05, 0.08, 0.06], 0.006);
    s.slab([2.1, 4.2, g], [0.5, 2.3, 0.07], 0.02);
    for (const y of [4.95, 4.75, 5.4]) s.tube([[1.8, y - 0.12, g + 0.03], [2.0, y, g + 0.04], [2.34, y + 0.08, g + 0.04]], 0.035);
    s.limb([1.9, 3.2, g + 0.02], [1.9, 4.7, g + 0.02], 0.06, 0.055);
    s.tube([[-1.0, 4.95, g], [-0.6, 5.08, g + 0.01], [-0.2, 4.98, g + 0.01], [0.2, 5.02, g]], 0.03, { squash: [[0, 0, 1], 0.6] });
    s.tube([[-2.1, 4.9, g], [-1.9, 5.3, g + 0.01], [-1.7, 5.45, g + 0.01], [-1.5, 5.0, g]], 0.05, { squash: [[0, 0, 1], 0.5] });
  }, 0.039);
  const relief = (depth: number, men: Man[]) => pressed(s, [0, 0, g], depth, (t) => men.forEach((m) => stand(t, m)), 0.01);
  // the crowd behind
  relief(0.32, [
    [-0.34, 2.0, 0.25, 1.62, 40, { hair: 'balding', handR: [0.16, 1.3, 0.34], fistR: true }],
    [-0.08, 2.0, 0.1, 1.45, 20, {}],
    [-2.2, 1.6, 0.1, 1.75, 40, { hat: 'cap' }],
    [-1.84, 1.55, 0.1, 1.75, 50, {}],
    [1.63, 1.4, 0.1, 1.85, -40, { hat: 'hood', beard: undefined }],
    [2.22, 1.4, 0.1, 1.8, -50, { hat: 'hood' }],
  ]);
  relief(0.52, [
    // the emperor on the top step, hands on his sword
    [-0.98, 1.95, 0.3, 2.42, 62, {
      beard: 'long', hat: 'crown', age: 0.8, head: { yaw: 6, pitch: 4 }, footL: [0.12, 0.07, 0.24], footR: [-0.12, 0.07, -0.1], handR: [0.04, 1.16, 0.44], handL: [0.14, 1.1, 0.44], elbowR: [-1, -0.3, 0], fistL: true, fistR: true,
    }, (t, j) => {
      cope(t, j, 0.1, 0.4, 0.5);
      t.limb([0.1, 1.08, 0.5], [0.1, 0.04, 0.52], 0.036, 0.02, { k: 0, squash: [[1, 0, 0], 0.4] });
      t.limb([0.1, 1.08, 0.5], [0.1, 1.3, 0.5], 0.02, 0.02, { k: 0.004 });
      t.ball([0.1, 1.33, 0.5], 0.036, { k: 0.004 });
      t.limb([0.1, 1.08, 0.36], [0.1, 1.08, 0.64], 0.018, 0.018, { k: 0.004 });
    }],
    // two men heave up the cross
    [0.22, 1.74, 0.42, 1.74, 38, { dress: 'tunic', hem: 0.62, hat: 'hood', beard: 'short', lean: 20, head: { pitch: 16 }, footL: [0.2, 0.07, 0.4], footR: [-0.2, 0.07, -0.2], handR: [-0.02, 0.86, 0.5], handL: [0.16, 0.8, 0.52], fistL: true, fistR: true }],
    [0.76, 1.74, 0.4, 1.86, -48, { dress: 'tunic', hem: 0.5, hat: 'cap', age: 0.7, lean: 14, head: { pitch: 14 }, footL: [0.2, 0.07, 0.24], footR: [-0.16, 0.07, 0.0], handR: [-0.26, 1.3, 0.36], handL: [-0.02, 1.0, 0.5], fistL: true, fistR: true }],
    // left: bearer of the shrine, and his companion
    [-2.06, 0.7, 0.35, 2.55, 34, { hair: 'curly', lean: 6, head: { pitch: 16, yaw: 10 }, handR: [-0.1, 1.05, 0.26], handL: [0.12, 1.08, 0.26] }],
    [-1.5, 0.66, 0.62, 2.78, 66, { hat: 'hood', beard: 'short', head: { yaw: 4 }, handR: [-0.12, 1.16, 0.44], handL: [0.14, 1.16, 0.44], elbowR: [-1, -0.5, 0] }, (t, j) => {
      cope(t, j, 0.08, 0.36, 0.36);
      t.slab([0.02, 1.24, 0.44], [0.34, 0.06, 0.28], 0.025);
      t.slab([0.02, 1.36, 0.44], [0.26, 0.16, 0.18], 0.008);
      t.slab([0.02, 1.46, 0.44], [0.2, 0.06, 0.12], 0.01);
    }],
    // right: man with a hammer, the bishop
    [2.0, 0.72, 0.35, 2.6, -42, { hat: 'hood', beard: undefined, handR: [-0.2, 1.42, 0.3], handL: [0.0, 1.2, 0.32], fistL: true, fistR: true, head: { yaw: -8 } }, (t) => {
      t.limb([-0.1, 1.05, 0.34], [-0.16, 1.88, 0.32], 0.022, 0.022, { k: 0 });
      t.limb([-0.32, 1.86, 0.32], [0.0, 1.9, 0.32], 0.036, 0.036, { k: 0 });
    }],
    [1.4, 0.7, 0.62, 2.62, -68, { hat: 'mitre', hair: 'short', beard: undefined, age: 0.4, head: { yaw: -4, pitch: -14 }, lean: 4, handR: [-0.14, 1.34, 0.42], handL: [0.06, 1.3, 0.46], elbowR: [-1, -0.4, 0] }, (t, j) => { cope(t, j, 0.04, 0.44, 0.62, { folds: 11 }); }],
  ]);
  s.piece(() => {
    // the cross, leaning
    const a: V3 = [0.28, 2.36, g + 0.34], b: V3 = [0.9, 4.6, g + 0.2], u: V3 = [0.267, 0.964, 0], x: V3 = [0.964, -0.267, 0];
    s.slab(lerp(a, b, 0.5), [0.2, 2.34, 0.13], 0.012, { basis: [x, u, [0, 0, 1]] });
    s.slab([0.8, 4.18, g + 0.23], [0.74, 0.17, 0.13], 0.012, { basis: [x, u, [0, 0, 1]] });
    // processional cross
    s.limb([1.52, 2.9, g + 0.1], [1.56, 3.86, g + 0.08], 0.022, 0.022);
    for (const [y, w] of [[3.7, 0.2], [3.58, 0.26]]) s.slab([1.55, y, g + 0.09], [w, 0.05, 0.05], 0.008);
    for (const [y, d] of [[3.7, 0.1], [3.58, 0.13], [3.86, 0]]) for (const f of [-1, 1]) s.ball([1.55 + f * d, y, g + 0.09], 0.036);
  }, 0.034);
  // overthrown idol
  s.piece(() => {
    s.tube([[-1.1, 0.78, g + 0.36], [-0.7, 0.86, g + 0.42], [-0.2, 0.84, g + 0.42], [0.12, 0.76, g + 0.4]], [0.12, 0.16, 0.12, 0.07], { k: 0.03, folds: { n: 7, amp: 0.02 } });
    s.tube([[-0.1, 0.8, g + 0.42], [0.14, 0.98, g + 0.44], [0.26, 0.78, g + 0.44]], [0.05, 0.045, 0.04], { k: 0.02 });
    s.limb([0.24, 0.74, g + 0.42], [0.42, 0.74, g + 0.42], 0.08, 0.08, { k: 0.01 });
    drape(s, [[[-1.1, 1.0, g + 0.3], [-0.8, 1.04, g + 0.4], [-0.45, 0.96, g + 0.42]], [[-1.12, 0.78, g + 0.4], [-0.75, 0.76, g + 0.54], [-0.3, 0.74, g + 0.5]], [[-1.05, 0.6, g + 0.36], [-0.7, 0.52, g + 0.46], [-0.25, 0.56, g + 0.42]]], { folds: 7, amp: 0.04, thick: 0.035 });
  }, 0.039);
}

export default works({
  id: 'karl-grosse', name: 'Relief Kaiser Karl der Große', place: 'Peterskirche, east wall', photo: 'karl-grosse', artist: 'Rudolf Weyr', year: '1906', clear: 2,
  about: 'Relief on the east wall of the Peterskirche showing the legendary founding of the church by Charlemagne, who stands crowned with his sword as monks and builders raise the cross.', ...onPeter(13.5, 2.9, -0.2, 90), build: charlemagne,
});
