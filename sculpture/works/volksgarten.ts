import { add, cross, mul, norm, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { pose } from './saints.ts';

type P2 = Array<[number, number]>;
const circle = (r: number, n = 56): P2 => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return [Math.sin(a) * r, Math.cos(a) * r]; });
/** pointed leaf from p along d, its face toward n, w wide, bent by `curl` toward n */
function blade(s: Sculpt, p: V3, d0: V3, n0: V3, l: number, w: number, curl = 0.2, m?: string) {
  const d = norm(d0), x = norm(cross(d, n0)), n = cross(x, d);
  s.sheet([[0, 0.35], [0.35, 1], [0.7, 0.75], [1, 0.12]].map(([t, b]) => [-1, 0, 1].map((q) => add(p, add(mul(d, t * l), add(mul(x, (q * b * w) / 2), mul(n, curl * l * t * t - Math.abs(q) * 0.15 * w)))))), 0.02, { m, k: 0.004 });
}

function tritonNymphe(s: Sculpt) {
  const B = '#6f9483', dk = '#58756a', st = '#b9b1a0';
  s.nearTris = 120000;
  s.farTris = 14000;
  s.headFocus = 2;
  // basin with its sloping inner wall, water, sedum and grass round it, posts with a chain
  s.lathe([[5.32, 0], [5.3, 0.36], [5.26, 0.42], [5.0, 0.42], [4.94, 0.38], [4.6, 0.02]], st, 64);
  s.water(circle(4.86), 0.17);
  s.lathe([[7.3, 0.0], [7.28, 0.05], [6.1, 0.07]], '#6f8f3c', 48);
  s.lathe([[6.12, 0.0], [6.06, 0.15], [5.4, 0.17], [5.3, 0.1]], '#8a4a42', 48);
  const N = 26;
  const post = (i: number): V3 => { const a = (i / N) * 2 * Math.PI; return [Math.sin(a) * 7.22, 0, Math.cos(a) * 7.22]; };
  s.nearOnly(() => {
    for (let i = 0; i < N; i++) {
      const p = post(i), q = post(i + 1);
      s.lathe([[0.022, 0], [0.022, 0.62], [0, 0.65]], '#3f4648', 6, p[0], p[2]);
      for (let k = 0; k < 8; k++) {
        const t = (k + 0.5) / 8, y = 0.58 - 0.17 * 4 * t * (1 - t), sl = Math.atan(-0.17 * 4 * (1 - 2 * t) / 1.74) * 180 / Math.PI;
        s.at({ pos: [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t], ry: ((i + 0.5) / N) * 360 }, () => s.block([0, 0, 0], [0.21, 0.02, 0.02], '#3f4648', { rz: -sl }));
      }
    }
    for (let i = 0; i < 260; i++) { const a = i * 2.39996, r = 5.42 + 0.62 * ((i * 0.618) % 1); s.block([Math.sin(a) * r, 0.17, Math.cos(a) * r], [0.2, 0.08, 0.16], ['#8f4b40', '#6f3a3a', '#a0653f', '#7d7a3a'][i % 4], { ry: i * 47 }); }
    // water lilies
    for (let c = 0; c < 6; c++) {
      const a0 = 0.5 + c * 1.07, R = 3.6 + 0.5 * Math.sin(c * 2.1);
      for (let i = 0; i < 20; i++) {
        const a = i * 2.39996, r = 0.21 * Math.sqrt(i + 0.3), h = 0.183 + (i % 5) * 0.006;
        const x = Math.sin(a0) * R + Math.sin(a) * r, z = Math.cos(a0) * R + Math.cos(a) * r;
        if (Math.hypot(x, z) > 4.6) continue;
        s.lathe([[0.15, h], [0, h + 0.008]], ['#6f8f45', '#5f8040', '#86984f', '#8a6a4a'][i % 4], 7, x, z);
        if (i % 9 === 4) s.at({ pos: [x, h + 0.02, z] }, () => s.lathe([[0.03, 0], [0.075, 0.05], [0.03, 0.06], [0, 0.02]], '#f3ecec', 8));
      }
    }
  });
  // rock grown over with ivy and honeysuckle
  s.piece(() => {
    s.ell([0, 0.72, 0], [1.58, 1.12, 1.58], { m: '#4f6b30', k: 0.1 });
    for (let i = 0; i < 150; i++) {
      const a = i * 2.39996, y = 0.12 + 1.62 * ((i + 0.5) / 150), r = 1.6 * Math.sqrt(Math.max(0, 1 - ((y - 0.72) / 1.16) ** 2));
      s.ell([Math.sin(a) * r, y, Math.cos(a) * r], [0.17, 0.12, 0.17], { m: ['#4c6a33', '#43602c', '#577638'][i % 3], k: 0.12 });
    }
  }, 0.075);
  s.nearOnly(() => {
    for (let i = 0; i < 1900; i++) {
      const a = i * 2.39996, t = (i + 0.5) / 1900, y = 0.14 + 1.74 * t, r = 1.7 * Math.sqrt(Math.max(0.02, 1 - ((y - 0.72) / 1.2) ** 2)) + 0.05 * Math.sin(i * 7.3);
      s.at({ pos: [Math.sin(a) * r, y, Math.cos(a) * r], ry: (a * 180) / Math.PI, rx: -10 - 60 * t }, () => s.block([0, 0, 0.02], [0.09, 0.1, 0.012], ['#6f9140', '#587a34', '#83a54b', '#4c6b2f', '#93ad58'][i % 5], { rz: i * 71, rx: 25 * Math.sin(i * 3.1) }));
      if (i % 7 === 0 && t > 0.2 && t < 0.92) s.at({ pos: [Math.sin(a) * r, y, Math.cos(a) * r] }, () => s.block([Math.sin(a) * 0.05, 0.02, Math.cos(a) * 0.05], [0.06, 0.06, 0.06], i % 14 ? '#efe2a4' : '#f4eecb', { ry: i * 33, rz: 40 }));
    }
  });

  s.tone = B;
  s.at({ pos: [-0.1, 1.86, 0.05], scale: 1.04 }, () => {
    // the triton: bare torso on two scaly tails, spouting, her wrist in his right hand
    s.piece(() => {
      const j = pose(s, [0, 0, 0], [-0.06, 1, -0.05], [0, 0, 1], 1, {
        dress: 'nude', muscle: 1.5, girth: 1.12, hair: 'curly', beard: 'long', age: 0.5, headScale: 1.1, twist: -6, side: -3, head: { yaw: -40, pitch: 0, tilt: -4 }, shout: true, tone: dk,
        handR: [-0.4, 0.46, 0.32], elbowR: [-0.5, -1, 0.1], holdR: [-0.3, 0.6, -0.4],
        handL: [0.5, 0.84, 0.0], elbowL: [1, 0.2, -0.5], palmL: { palm: [-0.3, -0.1, -1], dir: [-0.6, 0.5, 0.6], curl: 0.3 },
        footL: [0.3, -0.55, 0.35], footR: [-0.3, -0.55, 0.35], kneeL: [0.5, 0, 1], kneeR: [-0.5, 0, 1],
      });
      const x = norm(cross(j.headUp, j.look));
      const H = (a: number, b: number, c: number): V3 => add(j.head, add(mul(x, a), add(mul(j.headUp, b), mul(j.look, c))));
      // wreath of water plants
      for (let i = 0; i < 26; i++) {
        const a = i * 0.7, r = 0.1, u: V3 = add(mul(x, Math.sin(a)), mul(j.look, Math.cos(a)));
        blade(s, H(Math.sin(a) * r, 0.08 + 0.02 * (i % 3), Math.cos(a) * r), add(u, mul(j.headUp, 0.1 - (i % 3) * 0.4)), j.headUp, 0.1 + 0.03 * (i % 3), 0.085, -0.45, B);
      }
      // leaf belt and tails
      for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832; blade(s, [Math.sin(a) * 0.17, 0.03, Math.cos(a) * 0.15], [Math.sin(a), -0.8, Math.cos(a)], [Math.sin(a), 0.6, Math.cos(a)], 0.2, 0.13, -0.15, B); }
      for (const q of [-1, 1]) {
        const c: V3[] = [[q * 0.1, -0.02, 0], [q * 0.27, -0.03, 0.27], [q * 0.5, -0.1, 0.3], [q * 0.68, -0.2, 0.05], [q * 0.6, -0.2, -0.3], [q * 0.35, -0.05, -0.45]];
        s.tube(c, [0.17, 0.165, 0.14, 0.11, 0.08, 0.05], { k: 0.03, m: B });
        c.slice(0, 4).forEach((p, k) => { for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.35, r = [0.17, 0.165, 0.14, 0.11][k]; s.ell(add(p, [Math.sin(a) * r * 0.8, Math.cos(a) * r, 0.06 * (i % 2)]), [0.035, 0.02, 0.04], { k: 0.008, m: B }); } });
        for (const f of [-1, 1]) blade(s, [q * 0.35, -0.03, -0.45], [-q * 0.7 + f * 0.4, 0.5, -0.4], [0, 0.3, -1], 0.3, 0.16, 0.2, B);
      }
    }, 0.0175);
    // the nymph flung back over his shoulder
    s.piece(() => {
      const n = pose(s, [0.33, 0.72, -0.02], [-0.66, 0.76, -0.1], [0.55, 0.35, 0.78], 0.95, {
        female: true, dress: 'nude', hair: 'long', shout: true, headScale: 1.04, lean: -8, head: { pitch: -48, yaw: 6, tilt: -8 }, tone: '#78a593', locks: { wave: 0.03, ends: -0.25 },
        handR: [-0.42, 0.45, 0.34], elbowR: [-1, 0.2, 0.3], palmR: { palm: [0.2, -0.5, 1], dir: [-0.5, -0.9, 0.3], spread: 0.8, curl: 0.2 },
        handL: [0.5, 0.92, 0.14], elbowL: [0.7, 0.7, -0.5], palmL: { palm: [-0.4, -0.3, -1], dir: [-0.1, -1, 0.3], curl: 0.4 },
        footR: [0.34, 0.24, 0.1], kneeR: [0.7, 0.3, 0.9], footL: [0.6, -0.06, -0.06], kneeL: [0.8, 0, 0.7],
      });
      // hair falling behind his head
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4, r = 0.012 + 0.014 * (i % 4), o: V3 = [Math.sin(a) * r, 0, Math.cos(a) * r];
        s.tube([add(n.head, add([-0.03, -0.01, -0.07], o)), add(n.head, add([-0.07, -0.15, -0.08], o)), add(n.head, add([-0.08, -0.3, -0.05], mul(o, 1.5))), add(n.head, add([-0.13, -0.42 - 0.05 * (i % 3), -0.02], mul(o, 2.4)))], [0.03, 0.026, 0.022, 0.008], { m: dk, k: 0.006 });
      }
      // cloth sliding off her hips down his back
      drape(s, [
        [n.W(-0.12, 0.98, -0.14), n.W(0.05, 1.0, -0.17), n.W(0.2, 0.98, -0.08), n.W(0.21, 0.93, 0.04)],
        [[0.3, 0.45, -0.3], [0.44, 0.45, -0.32], [0.62, 0.48, -0.2], [0.7, 0.45, 0.0]],
        [[0.22, -0.1, -0.42], [0.42, -0.12, -0.45], [0.66, -0.1, -0.3], [0.78, -0.14, -0.06]],
      ], { folds: 9, amp: 0.035, thick: 0.03, top: 0.5, m: dk });
    }, 0.0165);
  });
}

export default works({
  id: 'triton-nymphe',
  name: 'Triton- und Nymphenbrunnen',
  place: 'Volksgarten',
  artist: 'Viktor Tilgner',
  year: '1880',
  about: 'A triton carries off a nymph and spouts water into the round basin. The bronze group sits on a rock overgrown with climbing plants.',
  x: -605,
  z: -152.6,
  facing: 25,
  photo: 'triton-nymphe',
  clear: 7.5,
  jets: [
    { from: [-0.28, 2.5, 0.28], v: [-2.3, 1.2, 2.6], n: 18 },
    { from: [0.35, 2.0, -0.5], v: [2.0, 0.9, -2.2], n: 14 },
  ],
  build: tritonNymphe,
});
