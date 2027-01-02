#!/usr/bin/env node
/**
 * Verifies on-foot shadow-job scheduling, quiet-period coalescing, spatial filtering,
 * non-redoing scissor patches, and bit-for-bit depth-buffer equivalence against full rebuilds.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import {
  MAP_MAX_WAIT_MS,
  MAP_QUIET_MS,
  PATCH_PAD_TEXELS,
  STILL_MAX_WAIT_NEAR_MS,
  STILL_QUIET_MS,
  hasNearbyEvent,
  isMapRefreshDue,
  meshWorldBox,
  planStillUpdate,
  projectBoxToShadow,
  rectsOverlap,
} from '../src/render/shadowPlan.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHADED = 150;

/** Mirrors Stage.aimSun for walking `still` shadows (r = SHADED, tall = 0). */
function makeStillShadowMatrix(cx, cy, cz, sunDir, size) {
  const dir = sunDir.clone().normalize();
  const light = new THREE.DirectionalLight();
  light.shadow.mapSize.setScalar(size);
  light.target.position.set(cx, cy, cz);
  light.target.updateMatrixWorld();
  light.position.copy(light.target.position).addScaledVector(dir, 620);
  light.updateMatrixWorld();
  const c = light.shadow.camera;
  c.near = 50;
  c.far = 1400;
  c.left = c.bottom = -SHADED;
  c.right = c.top = SHADED;
  c.position.copy(light.position);
  c.lookAt(light.target.position);
  c.updateMatrixWorld();
  const pitch = (2 * SHADED) / size;
  const e = c.matrixWorldInverse.elements;
  const snap = (v) => v - Math.round(v / pitch) * pitch;
  c.left += snap(e[12]);
  c.right += snap(e[12]);
  c.bottom += snap(e[13]);
  c.top += snap(e[13]);
  c.updateProjectionMatrix();
  light.shadow.updateMatrices(light);
  return { light, matrix: light.shadow.matrix.clone() };
}

function boxAt(cx, cz, hw, h, hd = hw) {
  return new THREE.Box3(new THREE.Vector3(cx - hw, 0, cz - hd), new THREE.Vector3(cx + hw, h, cz + hd));
}

function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------------- 1. Distant arrival immunity ----------------
{
  const eyeX = 20, eyeZ = -270, size = 4096;
  const { matrix } = makeStillShadowMatrix(eyeX, 17, eyeZ, new THREE.Vector3(0.45, 0.72, 0.52), size);
  const events = [];
  let seq = 0, oldRestarts = 0, newJobs = 0, stillSeq = 0, oldAt = 0;

  for (let i = 0; i < 80; i++) {
    const t = 3000 + i * 300;
    const ang = (i * 2.39996) % (Math.PI * 2);
    const dist = 265 + (i % 10) * 65; // closest corner >= 265 - 40 = 225m > SHADED * 1.42 = 213m
    const bx = eyeX + Math.cos(ang) * dist;
    const bz = eyeZ + Math.sin(ang) * dist;
    const b = boxAt(bx, bz, 28, 26);
    events.push({ seq: ++seq, at: t, box: b, shadowBox: b, removes: true, farVisible: false });

    // Old due(..., 1500) restarted every 1500 ms on any global shape bump
    if (t - oldAt > 1500) { oldRestarts++; oldAt = t + 1000; }

    const plan = planStillUpdate({
      events, latestSeq: seq, stillSeq,
      stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
      directionChanged: false, shadowMatrix: matrix, mapSize: size,
      eyeX, eyeZ, now: t,
    });
    assert.equal(plan.kind, 'clean', `Far arrival #${i} at dist=${dist.toFixed(0)}m must not dirty still`);
    stillSeq = plan.advanceSeq;
    if (plan.kind !== 'clean' && plan.kind !== 'wait') newJobs++;
  }
  assert.equal(newJobs, 0);
  assert.equal(stillSeq, seq);
  console.log(`[PASS] 1. Distant arrival immunity: 80 far sub-squares (265-850m) -> old=${oldRestarts} full restarts, new=${newJobs} jobs`);
}

// ---------------- 2. Quiet-period coalescing + bounded near-house latency ----------------
{
  const eyeX = 20, eyeZ = -270, size = 4096;
  const { matrix } = makeStillShadowMatrix(eyeX, 17, eyeZ, new THREE.Vector3(0.45, 0.72, 0.52), size);
  const events = [];
  let seq = 0, stillSeq = 0;

  // Burst A: 6 sub-squares near the viewer (dist 25..90m) every 150 ms from t=100..850 ms
  for (let i = 0; i < 6; i++) {
    const b = boxAt(eyeX + 35 + i * 8, eyeZ + 20, 14, 24);
    events.push({ seq: ++seq, at: 100 + i * 150, box: b, shadowBox: b, removes: true, farVisible: false });
  }
  // At t=950ms (100ms after last arrival, 850ms after first): still waiting to coalesce
  let plan = planStillUpdate({
    events, latestSeq: seq, stillSeq, stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
    directionChanged: false, shadowMatrix: matrix, mapSize: size, eyeX, eyeZ, now: 950,
  });
  assert.equal(plan.kind, 'wait', 'Must gather mid-burst arrivals during quiet window');

  // At t=1100ms (1000ms after first near arrival): near-house max-wait fires!
  plan = planStillUpdate({
    events, latestSeq: seq, stillSeq, stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
    directionChanged: false, shadowMatrix: matrix, mapSize: size, eyeX, eyeZ, now: 100 + STILL_MAX_WAIT_NEAR_MS,
  });
  assert.equal(plan.kind, 'patch', 'Near burst should coalesce into a single localized patch within 1s');
  stillSeq = plan.targetSeq;

  // Burst B: 4 sub-squares at dist 85..115m arriving t=2000..2450ms
  for (let i = 0; i < 4; i++) {
    const b = boxAt(eyeX - 95, eyeZ - 30 + i * 10, 14, 22);
    events.push({ seq: ++seq, at: 2000 + i * 150, box: b, shadowBox: b, removes: true, farVisible: false });
  }
  // At t=2900ms (450ms after last, 900ms after first): still waiting
  plan = planStillUpdate({
    events, latestSeq: seq, stillSeq, stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
    directionChanged: false, shadowMatrix: matrix, mapSize: size, eyeX, eyeZ, now: 2900,
  });
  assert.equal(plan.kind, 'wait');
  // At t=2950ms (500ms quiet): fires ONE patch for all 4
  plan = planStillUpdate({
    events, latestSeq: seq, stillSeq, stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
    directionChanged: false, shadowMatrix: matrix, mapSize: size, eyeX, eyeZ, now: 2450 + STILL_QUIET_MS,
  });
  assert.equal(plan.kind, 'patch');
  const patchFrac = ((plan.rect[2] - plan.rect[0]) * (plan.rect[3] - plan.rect[1])) / (size * size);
  assert.ok(patchFrac < 0.25, `Localized patch area too large: ${(patchFrac * 100).toFixed(1)}%`);

  // Whole-city 6144 map quiet coalescing
  assert.equal(isMapRefreshDue({ hadCast: '1 0.45,0.72,0.52', wantsCast: '5 0.45,0.72,0.52', dirtySince: 1000, lastArrivalAt: 8000, now: 9000 }), false);
  assert.equal(isMapRefreshDue({ hadCast: '1 0.45,0.72,0.52', wantsCast: '5 0.45,0.72,0.52', dirtySince: 1000, lastArrivalAt: 8000, now: 8000 + MAP_QUIET_MS }), true);
  assert.equal(isMapRefreshDue({ hadCast: '1 0.45,0.72,0.52', wantsCast: '5 0.45,0.72,0.52', dirtySince: 1000, lastArrivalAt: 20500, now: 1000 + MAP_MAX_WAIT_MS }), true);
  // Sun direction change refreshes map immediately
  assert.equal(isMapRefreshDue({ hadCast: '1 0.45,0.72,0.52', wantsCast: '1 0.50,0.70,0.51', dirtySince: 0, lastArrivalAt: 9000, now: 9001 }), true);

  console.log(`[PASS] 2. Quiet-period coalescing: near burst <= ${STILL_MAX_WAIT_NEAR_MS}ms, quiet=${STILL_QUIET_MS}ms (patch=${(patchFrac * 100).toFixed(1)}% map), city6144 quiet=${MAP_QUIET_MS}ms/max=${MAP_MAX_WAIT_MS}ms`);
}

// ---------------- 3. Never redo untouched slices ----------------
{
  const eyeX = 20, eyeZ = -270, size = 4096;
  const { matrix } = makeStillShadowMatrix(eyeX, 17, eyeZ, new THREE.Vector3(0.42, 0.76, 0.49), size);
  const blocks = [];
  for (let gx = -3; gx <= 3; gx++) {
    for (let gz = -3; gz <= 3; gz++) {
      blocks.push(boxAt(eyeX + gx * 45, eyeZ + gz * 45, 18, 24));
    }
  }
  const changed = boxAt(eyeX + 90, eyeZ + 45, 20, 28);
  const evs = [{ seq: 2, at: 0, box: changed, shadowBox: changed, removes: true, farVisible: false }];
  const plan = planStillUpdate({
    events: evs, latestSeq: 2, stillSeq: 1, stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
    directionChanged: false, shadowMatrix: matrix, mapSize: size, eyeX, eyeZ, now: 1000,
  });
  assert.equal(plan.kind, 'patch');
  const tmp = [0, 0, 0, 0];
  let touched = 0;
  for (const b of blocks) {
    if (projectBoxToShadow(matrix, b, size, 2, tmp) && rectsOverlap(tmp, plan.rect)) touched++;
  }
  const savedPct = ((1 - touched / blocks.length) * 100).toFixed(1);
  assert.ok(touched < blocks.length * 0.3, `Expected <30% blocks redone, got ${touched}/${blocks.length}`);
  console.log(`[PASS] 3. Untouched slices skipped: only ${touched}/${blocks.length} blocks redone (${savedPct}% skipped)`);
}

// ---------------- 4. Exact software-rasterized D16 shadow depth equivalence ----------------
function boxTriangles(b) {
  const { min: a, max: c } = b;
  const v = [
    [a.x, a.y, a.z], [c.x, a.y, a.z], [c.x, c.y, a.z], [a.x, c.y, a.z],
    [a.x, a.y, c.z], [c.x, a.y, c.z], [c.x, c.y, c.z], [a.x, c.y, c.z],
  ];
  const idx = [
    0, 2, 1, 0, 3, 2, // -z
    4, 5, 6, 4, 6, 7, // +z
    0, 1, 5, 0, 5, 4, // -y
    3, 7, 6, 3, 6, 2, // +y
    0, 4, 7, 0, 7, 3, // -x
    1, 2, 6, 1, 6, 5, // +x
  ];
  const tris = [];
  for (let i = 0; i < idx.length; i += 3) tris.push([v[idx[i]], v[idx[i + 1]], v[idx[i + 2]]]);
  return tris;
}

function rasterizeScene(depthBuf, size, matrix, items, scissor = null) {
  const [sx0, sy0, sx1, sy1] = scissor ?? [0, 0, size, size];
  const m = matrix.elements;
  const proj = (p) => [
    (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) * size,
    (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) * size,
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ];
  const edge = (ax, ay, bx, by, px, py) => (px - ax) * (by - ay) - (py - ay) * (bx - ax);

  for (const item of items) {
    for (const [p0, p1, p2] of boxTriangles(item.box)) {
      const a = proj(p0), b = proj(p1), c = proj(p2);
      const area = edge(a[0], a[1], b[0], b[1], c[0], c[1]);
      if (Math.abs(area) < 1e-8) continue;
      const inv = 1 / area;
      const minX = Math.max(sx0, Math.floor(Math.min(a[0], b[0], c[0])));
      const maxX = Math.min(sx1 - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const minY = Math.max(sy0, Math.floor(Math.min(a[1], b[1], c[1])));
      const maxY = Math.min(sy1 - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      for (let y = minY; y <= maxY; y++) {
        const py = y + 0.5;
        for (let x = minX; x <= maxX; x++) {
          const px = x + 0.5;
          const w0 = edge(b[0], b[1], c[0], c[1], px, py) * inv;
          const w1 = edge(c[0], c[1], a[0], a[1], px, py) * inv;
          const w2 = 1 - w0 - w1;
          if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          if (z < 0 || z > 1) continue;
          const d16 = Math.round(z * 65535);
          const off = y * size + x;
          if (d16 < depthBuf[off]) depthBuf[off] = d16;
        }
      }
    }
  }
}

{
  const SIZE = 256;
  const sunAngles = [
    new THREE.Vector3(0.75, 0.35, 0.56),  // low morning sun
    new THREE.Vector3(0.30, 0.88, 0.36),  // high summer noon
    new THREE.Vector3(-0.60, 0.55, 0.58), // afternoon
    new THREE.Vector3(-0.82, 0.25, -0.51),// low evening sun
  ];
  const rng = seededRng(1052027);
  let totalTexels = 0, totalPatches = 0, totalFulls = 0, totalSkips = 0;

  for (let sIdx = 0; sIdx < sunAngles.length; sIdx++) {
    const eyeX = 20, eyeZ = -270;
    const { matrix } = makeStillShadowMatrix(eyeX, 17, eyeZ, sunAngles[sIdx], SIZE);
    // Initial 60 stand-in buildings inside SHADED*1.42
    const scene = [];
    for (let i = 0; i < 60; i++) {
      const bx = eyeX + (rng() * 2 - 1) * 185;
      const bz = eyeZ + (rng() * 2 - 1) * 185;
      scene.push({ id: i, box: boxAt(bx, bz, 6 + rng() * 14, 10 + rng() * 30, 6 + rng() * 14) });
    }

    // Initial full render into `still`
    const stillBuf = new Uint16Array(SIZE * SIZE).fill(65535);
    const spareBuf = new Uint16Array(SIZE * SIZE).fill(65535);
    rasterizeScene(stillBuf, SIZE, matrix, scene, null);

    let seq = 0, stillSeq = 0, now = 0;
    const events = [];

    // 20 realistic arrival steps: replacements, additive statues, bursts, and distant squares
    for (let step = 0; step < 20; step++) {
      now += 200;
      const kind = step % 4;
      if (kind === 0) {
        // Replace a stand-in with a different-sized/shaped building (shorter or taller or shifted!)
        const idx = Math.floor(rng() * scene.length);
        const oldBox = scene[idx].box.clone();
        const cx = (oldBox.min.x + oldBox.max.x) * 0.5 + (rng() - 0.5) * 6;
        const cz = (oldBox.min.z + oldBox.max.z) * 0.5 + (rng() - 0.5) * 6;
        const newBox = boxAt(cx, cz, 5 + rng() * 15, 6 + rng() * 38, 5 + rng() * 15);
        scene[idx].box = newBox;
        const uBox = oldBox.clone().union(newBox);
        events.push({ seq: ++seq, at: now, box: uBox, shadowBox: uBox, removes: true, farVisible: false });
      } else if (kind === 1) {
        // Additive statue/extension inside still
        const bx = eyeX + (rng() * 2 - 1) * 130;
        const bz = eyeZ + (rng() * 2 - 1) * 130;
        const b = boxAt(bx, bz, 3 + rng() * 5, 8 + rng() * 20);
        scene.push({ id: 1000 + step, box: b });
        events.push({ seq: ++seq, at: now, box: b, shadowBox: b, removes: false, farVisible: false });
      } else if (kind === 2) {
        // Distant arrival outside SHADED * 1.42 (must skip!)
        const ang = rng() * Math.PI * 2;
        const dist = 260 + rng() * 400;
        const b = boxAt(eyeX + Math.cos(ang) * dist, eyeZ + Math.sin(ang) * dist, 25, 28);
        events.push({ seq: ++seq, at: now, box: b, shadowBox: b, removes: true, farVisible: false });
      } else {
        // Burst of 2 replacements 100ms apart
        for (let k = 0; k < 2; k++) {
          now += 100;
          const idx = Math.floor(rng() * scene.length);
          const oldBox = scene[idx].box.clone();
          const cx = (oldBox.min.x + oldBox.max.x) * 0.5;
          const cz = (oldBox.min.z + oldBox.max.z) * 0.5;
          const newBox = boxAt(cx, cz, 5 + rng() * 12, 8 + rng() * 28);
          scene[idx].box = newBox;
          const uBox = oldBox.clone().union(newBox);
          events.push({ seq: ++seq, at: now, box: uBox, shadowBox: uBox, removes: true, farVisible: false });
        }
      }

      // Advance past quiet period and apply plan
      now += STILL_QUIET_MS + 10;
      const plan = planStillUpdate({
        events, latestSeq: seq, stillSeq,
        stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
        directionChanged: false, shadowMatrix: matrix, mapSize: SIZE,
        eyeX, eyeZ, now,
      });

      if (plan.kind === 'clean') {
        stillSeq = plan.advanceSeq;
        totalSkips++;
      } else if (plan.kind === 'patch') {
        const [rx0, ry0, rx1, ry1] = plan.rect;
        // Clear ONLY patch rect in spareBuf
        for (let y = ry0; y < ry1; y++) {
          spareBuf.fill(65535, y * SIZE + rx0, y * SIZE + rx1);
        }
        // Filter ONLY overlapping casters (exact Stage.overlapsShadowRect logic)
        const tmp = [0, 0, 0, 0];
        const overlapping = scene.filter((it) => projectBoxToShadow(matrix, it.box, SIZE, 2, tmp) && rectsOverlap(tmp, plan.rect));
        rasterizeScene(spareBuf, SIZE, matrix, overlapping, plan.rect);
        // Blit ONLY patch rect from spareBuf -> stillBuf
        for (let y = ry0; y < ry1; y++) {
          stillBuf.set(spareBuf.subarray(y * SIZE + rx0, y * SIZE + rx1), y * SIZE + rx0);
        }
        stillSeq = plan.targetSeq;
        totalPatches++;
      } else if (plan.kind === 'full') {
        stillBuf.fill(65535);
        rasterizeScene(stillBuf, SIZE, matrix, scene, null);
        stillSeq = plan.targetSeq;
        totalFulls++;
      } else {
        assert.fail(`Unexpected wait after quiet period at step ${step}`);
      }
    }

    // Compare final stillBuf against a fresh full rebuild of the final scene!
    const refBuf = new Uint16Array(SIZE * SIZE).fill(65535);
    rasterizeScene(refBuf, SIZE, matrix, scene, null);
    let diffs = 0, maxDiff = 0;
    for (let i = 0; i < refBuf.length; i++) {
      const d = Math.abs(stillBuf[i] - refBuf[i]);
      if (d > 0) { diffs++; if (d > maxDiff) maxDiff = d; }
    }
    assert.equal(diffs, 0, `Sun #${sIdx}: expected 0 differing depth texels, got ${diffs} (maxDiff=${maxDiff})`);
    totalTexels += refBuf.length;
  }
  console.log(`[PASS] 4. Bit-for-bit D16 shadow depth equivalence: 0/${totalTexels} differing texels across 4 sun angles (patches=${totalPatches}, fulls=${totalFulls}, farSkips=${totalSkips})`);
}

// ---------------- 5. Full Graben 105 settle + still + 23.34m walk timeline simulation ----------------
{
  const eyeX = 20, eyeZ = -270, size = 4096;
  const { matrix } = makeStillShadowMatrix(eyeX, 17, eyeZ, new THREE.Vector3(0.45, 0.72, 0.52), size);
  // Realistic 105 Graben arrival stream:
  // - t=0.2..2.6s: 12 local 64m sub-squares (dist 20..180m)
  // - t=2.8..34.0s: 70 distant 64m sub-squares across Vienna (dist 230..900m)
  const arrivals = [];
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const dist = 30 + (i % 4) * 38;
    arrivals.push({ t: 200 + i * 210, b: boxAt(eyeX + Math.cos(ang) * dist, eyeZ + Math.sin(ang) * dist, 22, 24) });
  }
  for (let i = 0; i < 70; i++) {
    const ang = (i * 2.39996) % (Math.PI * 2);
    const dist = 265 + (i % 12) * 55;
    arrivals.push({ t: 2800 + i * 440, b: boxAt(eyeX + Math.cos(ang) * dist, eyeZ + Math.sin(ang) * dist, 26, 26) });
  }

  // Simulate OLD vs NEW at 30 fps (33.3ms/frame) over 36 seconds:
  // 0..28s settle, 28..30s STILL (60f), 30..32s WALK 23.34m (60f)
  const sim = (mode) => {
    let seq = 0, stillSeq = 0, ai = 0, jobLeft = 0, jobSeq = 0;
    let stillAt = 0, mapAt = 0, mapDirtySince = 0, lastMajorAt = 0, mapCasts = 1;
    let stillX = eyeX, stillZ = eyeZ;
    let settleJobFrames = 0, stillPhaseJobFrames = 0, walkPhaseJobFrames = 0;
    let lastJobEndMs = 0;
    const events = [];

    for (let f = 0; f < 960; f++) { // 32s at 30fps
      const t = f * (1000 / 30);
      const phase = t < 28000 ? 'settle' : t < 30000 ? 'still' : 'walk';
      const ex = phase === 'walk' ? eyeX + ((t - 30000) / 2000) * 23.34 : eyeX;
      const ez = eyeZ;
      const stillDist = Math.hypot(ex - stillX, ez - stillZ);

      while (ai < arrivals.length && arrivals[ai].t <= t) {
        const a = arrivals[ai++];
        events.push({ seq: ++seq, at: a.t, box: a.b, shadowBox: a.b, removes: true, farVisible: false });
        lastMajorAt = a.t;
        if (!mapDirtySince) mapDirtySince = a.t;
      }

      // Map 6144
      if (jobLeft === 0 && mapDirtySince > 0) {
        const due = mode === 'old'
          ? (t - mapAt > 8000)
          : isMapRefreshDue({ hadCast: '0 d', wantsCast: `${seq} d`, dirtySince: mapDirtySince, lastArrivalAt: lastMajorAt, now: t });
        if (due) { mapCasts++; mapAt = t; mapDirtySince = 0; }
      }

      // Still job
      if (jobLeft > 0) {
        if (phase === 'settle') settleJobFrames++;
        else if (phase === 'still') stillPhaseJobFrames++;
        else walkPhaseJobFrames++;
        jobLeft--;
        if (jobLeft === 0) {
          stillSeq = jobSeq;
          stillAt = t;
          lastJobEndMs = t;
        }
      } else if (mode === 'old') {
        if ((stillSeq < seq && t - stillAt > 1500) || stillDist > 20) {
          jobLeft = 32; // full 32-slice Graben rebuild
          jobSeq = seq;
          if (stillDist > 20) { stillX = ex; stillZ = ez; }
        }
      } else {
        const plan = planStillUpdate({
          events, latestSeq: seq, stillSeq,
          stillX, stillZ, stillRadius: SHADED, stillDist,
          directionChanged: false, shadowMatrix: matrix, mapSize: size,
          eyeX: ex, eyeZ: ez, now: t,
        });
        if (plan.kind === 'clean') {
          stillSeq = plan.advanceSeq;
        } else if (plan.kind === 'full') {
          jobLeft = 32;
          jobSeq = plan.targetSeq;
          stillX = ex; stillZ = ez;
        } else if (plan.kind === 'patch') {
          const areaFrac = ((plan.rect[2] - plan.rect[0]) * (plan.rect[3] - plan.rect[1])) / (size * size);
          jobLeft = Math.max(2, Math.ceil(32 * areaFrac));
          jobSeq = plan.targetSeq;
        }
      }
    }
    return { settleJobFrames, stillPhaseJobFrames, walkPhaseJobFrames, mapCasts, lastLocalJobEndSec: +(lastJobEndMs / 1000).toFixed(2) };
  };

  const oldRes = sim('old');
  const newRes = sim('new');
  assert.ok(newRes.settleJobFrames < oldRes.settleJobFrames * 0.25, `Expected >75% reduction in settle stillJob frames: ${JSON.stringify({ oldRes, newRes })}`);
  assert.equal(newRes.stillPhaseJobFrames, 0, 'STILL phase must have 0 stillJob frames');
  assert.ok(newRes.walkPhaseJobFrames <= 10, `WALK phase should only trigger at stillDist>20m (~8f), got ${newRes.walkPhaseJobFrames}`);
  assert.ok(newRes.mapCasts <= 2, `Expected <=2 city6144 casts, got ${newRes.mapCasts}`);
  console.log(`[PASS] 5. Graben 105 timeline sim:`);
  console.log(`       OLD: settleJob=${oldRes.settleJobFrames}f, stillJob=${oldRes.stillPhaseJobFrames}f, walkJob=${oldRes.walkPhaseJobFrames}f, city6144=${oldRes.mapCasts}`);
  console.log(`       NEW: settleJob=${newRes.settleJobFrames}f, stillJob=${newRes.stillPhaseJobFrames}f, walkJob=${newRes.walkPhaseJobFrames}f, city6144=${newRes.mapCasts}`);
}

// ---------------- 6. meshWorldBox safety & stage.ts static invariants ----------------
{
  // InstancedMesh bounds must NEVER mutate cached im.boundingBox
  const g = new THREE.BoxGeometry(2, 4, 2);
  g.computeBoundingBox();
  const im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial(), 2);
  im.setMatrixAt(0, new THREE.Matrix4().makeTranslation(10, 0, -20));
  im.setMatrixAt(1, new THREE.Matrix4().makeTranslation(30, 0, -40));
  im.boundingBox = null;
  const out = new THREE.Box3();
  assert.equal(meshWorldBox(im, out), 'ok');
  assert.equal(im.boundingBox, null, 'meshWorldBox must not mutate InstancedMesh.boundingBox');
  assert.equal(out.min.x, 9);
  assert.equal(out.max.x, 31);

  // Zeroed InstancedInterleavedBuffer (as produced by Swarm.bundle before select()) must NOT inject (0,0,0) into bounds
  const zeroBuf = new THREE.InstancedInterleavedBuffer(new Float32Array(2 * 20), 20);
  const imBundled = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial(), 2);
  imBundled.instanceMatrix = new THREE.InterleavedBufferAttribute(zeroBuf, 16, 0);
  assert.equal(meshWorldBox(imBundled, out), 'empty', 'Zeroed bundled InstancedMesh must return empty, never (0,0,0)');

  // Interleaved InstancedMesh with real non-zero matrices must compute exact bounds via stride/offset
  const mat0 = new THREE.Matrix4().makeTranslation(400, 10, -500);
  const mat1 = new THREE.Matrix4().makeTranslation(440, 10, -520);
  zeroBuf.array.set(mat0.elements, 0);
  zeroBuf.array.set(mat1.elements, 20);
  assert.equal(meshWorldBox(imBundled, out), 'ok');
  assert.equal(out.min.x, 399);
  assert.equal(out.max.x, 441);
  assert.equal(out.min.z, -521);
  assert.equal(out.max.z, -499);

  // InstancedMesh whose geometry.boundingBox is initially null must still compute exact bounds
  const gNoBbox = new THREE.BoxGeometry(2, 4, 2);
  gNoBbox.boundingBox = null;
  const imNoBbox = new THREE.InstancedMesh(gNoBbox, new THREE.MeshBasicMaterial(), 1);
  imNoBbox.setMatrixAt(0, new THREE.Matrix4().makeTranslation(300, 0, -400));
  assert.equal(meshWorldBox(imNoBbox, out), 'ok');
  assert.equal(out.min.x, 299);
  assert.equal(out.max.x, 301);

  // Freed CPU array mesh with boundingSphere falls back cleanly without throwing
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', { array: null, itemSize: 3, count: 3 });
  fg.boundingSphere = new THREE.Sphere(new THREE.Vector3(5, 2, -10), 4);
  const fm = new THREE.Mesh(fg, new THREE.MeshBasicMaterial());
  assert.equal(meshWorldBox(fm, out), 'ok');
  assert.equal(out.min.x, 1);
  assert.equal(out.max.x, 9);

  // Nearby event filtering for spotKey & roomState
  const farEv = [{ seq: 2, at: 100, box: boxAt(700, -270, 20, 25), shadowBox: boxAt(700, -270, 20, 25), removes: true, farVisible: false }];
  assert.equal(hasNearbyEvent(farEv, 1, 20, -270, 520, true), false);
  const tallEv = [{ seq: 3, at: 100, box: boxAt(700, -270, 20, 136), shadowBox: boxAt(700, -270, 20, 136), removes: true, farVisible: true }];
  assert.equal(hasNearbyEvent(tallEv, 2, 20, -270, 520, true), true);

  // Stage.ts invariants
  const stageSrc = fs.readFileSync(path.join(ROOT, 'src/render/stage.ts'), 'utf8');
  assert.ok(stageSrc.includes('if (!first || clipBox) renderer.clear = () =>'), 'castShadows must enable scissor on first+clipBox');
  assert.ok(stageSrc.includes('if (first) clear.call(renderer);'), 'castShadows must clear scissored depth on first');
  assert.ok(stageSrc.includes('this.blitShadowRect(job.sun.light, still.light, job.patch)'), 'patch completion must blit only patch rect');
  assert.ok(stageSrc.includes('planStillUpdate('), 'walk() must use planStillUpdate');
  assert.ok(stageSrc.includes('isMapRefreshDue('), 'walk() must use isMapRefreshDue');
  assert.ok(stageSrc.includes('gl.blitFramebuffer(0, 0, size, size, 0, 0, size, size, gl.DEPTH_BUFFER_BIT, gl.NEAREST)'), 'copyShadows must use full-target blit for Apple TBDR GPUs');
  assert.ok(stageSrc.includes('this.cullOccludedScenes(eye)'), 'walk() must horizon-cull occluded distant scenes meshes');
  console.log('[PASS] 6. meshWorldBox safety & stage.ts static invariants');
}

// ---------------- 7. In-flight arrival handling + sun-direction invalidation ----------------
{
  const eyeX = 20, eyeZ = -270, size = 4096;
  const { matrix } = makeStillShadowMatrix(eyeX, 17, eyeZ, new THREE.Vector3(0.45, 0.72, 0.52), size);
  const b1 = boxAt(eyeX + 40, eyeZ + 10, 14, 24);
  const bFar = boxAt(eyeX + 500, eyeZ - 300, 26, 26);
  const b2 = boxAt(eyeX - 60, eyeZ + 25, 12, 22);
  const events = [
    { seq: 1, at: 100, box: b1, shadowBox: b1, removes: true, farVisible: false },
  ];
  // Job 1 starts for seq=1
  const p1 = planStillUpdate({
    events, latestSeq: 1, stillSeq: 0, stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
    directionChanged: false, shadowMatrix: matrix, mapSize: size, eyeX, eyeZ, now: 700,
  });
  assert.equal(p1.kind, 'patch');
  // While job 1 is in flight, a far arrival (seq=2) lands -> after job 1 finishes (stillSeq=1), plan must be 'clean'
  events.push({ seq: 2, at: 750, box: bFar, shadowBox: bFar, removes: true, farVisible: false });
  const afterFar = planStillUpdate({
    events, latestSeq: 2, stillSeq: p1.targetSeq, stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
    directionChanged: false, shadowMatrix: matrix, mapSize: size, eyeX, eyeZ, now: 900,
  });
  assert.equal(afterFar.kind, 'clean');
  assert.equal(afterFar.advanceSeq, 2);

  // If a near arrival (seq=3) lands while job 1 is in flight, follow-up patches ONLY b2 (disjoint from b1!)
  events.push({ seq: 3, at: 800, box: b2, shadowBox: b2, removes: true, farVisible: false });
  const afterNear = planStillUpdate({
    events, latestSeq: 3, stillSeq: 2, stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
    directionChanged: false, shadowMatrix: matrix, mapSize: size, eyeX, eyeZ, now: 1400,
  });
  assert.equal(afterNear.kind, 'patch');
  assert.equal(rectsOverlap(p1.rect, afterNear.rect), false, 'Follow-up patch must not redo finished disjoint region');

  // Sun direction change always triggers immediate full rebuild without waiting
  const sunMoved = planStillUpdate({
    events, latestSeq: 3, stillSeq: 3, stillX: eyeX, stillZ: eyeZ, stillRadius: SHADED, stillDist: 0,
    directionChanged: true, shadowMatrix: matrix, mapSize: size, eyeX, eyeZ, now: 1401,
  });
  assert.equal(sunMoved.kind, 'full');
  console.log('[PASS] 7. In-flight arrivals (0 restarts for far, disjoint patch for near) + immediate sun-change rebuild');
}

console.log('ALL SHADOW JOB CHECKS PASSED');
