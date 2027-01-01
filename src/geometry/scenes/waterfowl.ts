import * as THREE from 'three';
import { G } from '../../render/shading';
import type { Pt2 } from '../../types';
import { LifeMesh, lifeView } from '../life/kit';
import { duckGeometry } from '../life/figures';
import { dryBank } from '../landmarks/stadtpark-teich/ground';
import plan from '../landmarks/stadtpark-teich/plan.json';
import { liftOf } from '../landmarks/water/height';
import { waterAt } from '../landmarks/water/plan';

// Open patches between the reeds, the island and the six fountain jets.
// Mallard and Mandarin duck in the Stadtpark bird list (Max Haertinger,
// birdingplaces.eu/de/birdingplaces/austria/stadtpark-wien, January 2025).
const runs = [
  [730, 150, 4.8, 3.2],
  [734, 159, 4.7, 2.2],
  [747, 164, 5.2, 2.1],
  [759, 154, 4.2, 3.7],
  [763, 141, 3.4, 4.6],
  [744, 140, 5.2, 3.1],
  [735, 133, 3.5, 2.9],
  [752, 132, 2.9, 3.6],
  [774, 111, 2.3, 3.1],
  [760, 94, 4.7, 4.1],
  [754.8, 106, 1.9, 3.1],
];
const bank = [123, 125, 131];
const plumage = [
  ['#866641', '#74553b', '#5f4936', '#b57738', '#88694a'],
  ['#b0aba1', '#155536', '#665f53', '#d9ad32', '#e3ddd1'],
  ['#d5af78', '#76452d', '#38433b', '#cb4931', '#c07639'],
  ['#e0b54f', '#ceaa5d', '#694924', '#594136', '#dcbb6d'],
].map((row) => row.map((c) => new THREE.Color(c)));

export function waterfowl(group: THREE.Group) {
  const ring = plan.ring as Pt2[],
    outer = dryBank(ring);
  const lift = liftOf(plan.axis as Pt2[], plan.edge as Pt2[][], 0.2);
  const level = waterAt({ axis: plan.axis as Pt2[], level: plan.level });
  const flock = new THREE.Group();
  group.add(flock);
  flock.visible = false;
  const shapes = [false, true].map((mandarin) => {
    const make = (joint: 'body' | 'head') => new LifeMesh(duckGeometry(joint, mandarin), mandarin ? 2 : 16, 'Stadtpark ' + joint);
    const body = make('body'),
      head = make('head');
    flock.add(body.mesh, head.mesh);
    return { body, head };
  });
  const birds = Array.from({ length: runs.length + bank.length + 4 }, (_, i) => {
    const land = bank[i - runs.length],
      young = i - runs.length - bank.length;
    const kind = young >= 0 ? 3 : i === 4 || i === 8 ? 2 : i % 2;
    const { body, head } = shapes[Number(kind === 2)];
    const [a, b, c, d, e] = plumage[kind];
    const tone = 0.89 + 0.17 * Math.sin(3.81 * i);
    const id = body.alloc();
    for (const m of [body, head]) {
      if (m === head) m.alloc();
      m.colors(id, a.clone().multiplyScalar(tone), b, c, d, e);
    }
    return {
      body,
      head,
      id,
      land,
      young,
      phase: i * 2.4,
      angle: i * 2.4,
      scale: (kind === 3 ? 0.39 : kind === 2 ? 0.82 : kind === 1 ? 1.05 : 0.98) + 0.032 * Math.sin(5 * i),
    };
  });
  for (const { head, body } of shapes) {
    head.commitColors();
    body.commitColors();
  }
  const bodyMatrix = new THREE.Matrix4(),
    neck = new THREE.Matrix4(),
    turn = new THREE.Matrix4();
  let spring = false,
    frozen = false,
    time = 0;
  return {
    season(s: string) {
      spring = s === 'spring';
      frozen = s === 'winter';
    },
    update(dt: number, { x, z, zoom }: { x: number; z: number; zoom: number }) {
      G.gSwimming.value = 0;
      flock.visible = !frozen && zoom >= 2 && Math.hypot(x - 751, z - 126) < 125 && lifeView.inside(751, 126, 53);
      if (!flock.visible) return;
      time += dt;
      for (const [i, bird] of birds.entries()) {
        const { body, head, id, land, young, scale, phase } = bird;
        const chick = young >= 0;
        if (chick && !spring) {
          body.hide(id);
          head.hide(id);
          continue;
        }
        let px: number, pz: number, y: number, yaw: number;
        const beat = time * (0.39 + 0.06 * Math.sin(i)) + phase;
        const dip = land === undefined && !chick && i !== 0 ? THREE.MathUtils.smoothstep(Math.sin(beat), 0.83, 0.992) : 0;
        const groom = chick ? 0 : THREE.MathUtils.smoothstep(Math.cos(beat * 0.69 + phase), 0.79, 0.97) * (1 - dip);
        if (land !== undefined) {
          const [a, b] = ring[land],
            [u, v] = outer[land];
          px = a + (u - a) * 0.31;
          pz = b + (v - b) * 0.31;
          y = THREE.MathUtils.lerp(level(a, b) + 0.07, 0.2, 0.31) + 0.008;
          yaw = Math.atan2(a - u, b - v) + 0.87 * Math.sin(i);
        } else {
          const [cx, cz, rx, rz] = runs[chick ? 0 : i];
          const speed = (0.29 + 0.065 * Math.cos(chick ? 0 : i * 4.3)) / Math.sqrt(rx * rz);
          const angle = chick ? birds[0].angle - (1.04 + 0.34 * young) / rx : bird.angle;
          const side = chick ? 0.24 * (young % 2 ? 1 : -1) + 0.073 * Math.sin(beat * 3) : 0;
          const vx = -(rx + side) * Math.sin(angle),
            vz = (rz + side) * Math.cos(angle);
          px = cx + (rx + side) * Math.cos(angle);
          pz = cz + (rz + side) * Math.sin(angle);
          yaw = Math.atan2(vx, vz);
          y = level(px, pz) + 0.006 * Math.sin(2.6 * time + phase);
          const rate = speed * (1 - 0.94 * Math.max(groom, dip)) * (0.84 + 0.16 * Math.cos(beat * 2));
          if (!chick) bird.angle += dt * rate;
          if (lifeView.inside(px, pz, 2)) {
            const j = 4 * G.gSwimming.value++,
              w = G.gWakes.value;
            w[j] = px;
            w[j + 1] = pz;
            w[j + 2] = vx * rate * scale;
            w[j + 3] = vz * rate * scale;
          }
        }
        body.posePitch(id, px, y, pz, yaw, 0.042 * Math.sin(beat * 4) + dip * 1.03, scale);
        const o = id * 16;
        body.m[o + 13] = y + lift(px, y, pz);
        // Pivot at the breast, keeping the neck seated as the bill
        // disappears into the water or reaches back into the scapulars.
        bodyMatrix.fromArray(body.m, o);
        neck.makeTranslation(0, 0.126, 0.15);
        neck.multiply(turn.makeRotationY(0.23 * Math.sin(beat * 2.7) + groom * 2.53));
        neck.multiply(turn.makeRotationX(0.095 * Math.cos(beat * 3.1) + dip * 0.66 + groom * (0.61 + 0.15 * Math.sin(beat * 12))));
        neck.multiply(turn.makeTranslation(0, -0.126, -0.15));
        bodyMatrix.multiply(neck).toArray(head.m, o);
      }
      for (const { head, body } of shapes) {
        body.commit();
        head.commit();
      }
    },
  };
}
