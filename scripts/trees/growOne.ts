/** A thread of bake.ts: grows one tree and writes it down as the file has it. */
import { parentPort } from 'node:worker_threads';
import { fold, JOINT, LONGEST, POINT, REACH, SHOOT, TAU, THICKEST } from '../../src/geometry/flora/format.ts';
import { grow, type Shoot } from './grow.ts';
import { MODELS } from './species.ts';

export interface One { shoots: Uint8Array; points: Uint8Array; joints: Uint8Array; branches: number[] }
const short = (v: number) => Math.max(-32767, Math.min(32767, Math.round((v / REACH) * 32767)));
const byte = (v: number) => Math.max(-127, Math.min(127, Math.round(v * 127))), share = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));

/** neighbours lie together in the file, which packs better; the page shuffles them again */
const place = ({ at: [x, y, z] }: Shoot) => {
  let k = 0;
  for (let b = 7; b >= 0; b--) for (const q of [y, x, z]) k = k * 2 + ((Math.floor((q + 16) * 4) >> b) & 1);
  return k;
};

parentPort!.on('message', ([m, v]: [number, number]) => {
  const { branches, joints, shoots: loose } = grow(MODELS[m].habit, MODELS[m].seed * 7 + v * 101);
  const shoots = loose.map((q) => [place(q), q] as const).sort((a, b) => a[0] - b[0]).map(([, q]) => q);
  const s = new Uint8Array(shoots.length * SHOOT), sv = new DataView(s.buffer);
  shoots.forEach((q, i) => {
    const o = i * SHOOT, a = fold(q.along), f = fold(q.face);
    q.at.forEach((p, k) => sv.setInt16(o + k * 2, short(p) & ~3, true));
    sv.setUint8(o + 6, share(q.size / 2));
    sv.setUint8(o + 7, (i * 7919) % 251);
    [...a, ...f].forEach((p, k) => sv.setInt8(o + 8 + k, byte(p)));
    q.tau.forEach((p, k) => sv.setInt8(o + 12 + k, byte(p / TAU)));
    sv.setUint8(o + 16, share(q.sky));
    sv.setUint8(o + 17, q.joint);
  });
  const n = branches.reduce((sum, b) => sum + b.sky.length, 0), p = new Uint8Array(n * POINT), pv = new DataView(p.buffer);
  let i = 0;
  for (const b of branches)
    b.sky.forEach((sky, k) => {
      const o = i++ * POINT;
      for (let a = 0; a < 3; a++) pv.setInt16(o + a * 2, short(b.pts[k * 4 + a]), true);
      pv.setUint16(o + 6, Math.min(65535, Math.round((b.pts[k * 4 + 3] / THICKEST) * 65535)), true);
      pv.setUint8(o + 8, share(sky));
      pv.setUint8(o + 9, b.order);
      pv.setUint8(o + 10, b.joint);
    });
  const j = new Uint8Array(joints.length * JOINT), jv = new DataView(j.buffer);
  joints.forEach((q, i) => {
    const o = i * JOINT;
    q.at.forEach((v, k) => jv.setInt16(o + k * 2, short(v), true));
    jv.setUint16(o + 6, Math.round((q.long / LONGEST) * 65535), true);
    jv.setUint16(o + 8, Math.min(65535, Math.round((q.r / THICKEST) * 65535)), true);
    fold(q.way).forEach((v, k) => jv.setInt8(o + 10 + k, byte(v)));
    jv.setUint8(o + 12, q.parent);
    jv.setUint8(o + 13, q.level);
  });
  parentPort!.postMessage({ shoots: s, points: p, joints: j, branches: branches.map((q) => q.sky.length) } satisfies One);
});
