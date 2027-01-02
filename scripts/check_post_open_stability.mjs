#!/usr/bin/env node
/**
 * Verifies post-open / post-jump on-foot stability:
 * 1. Time-, cloud-, and gaze-varying uniforms (including uHeapsHere, gCoverSky, gBlades)
 *    are excluded from Stage.steadyUniforms, while real lighting uniforms remain included.
 * 2. Async detail arrivals (furnish/adopt/initial split) are filtered spatially by
 *    hasNearbyDetail() instead of global detail.arrived(), and roomState tracks pane
 *    geometry identity + local roomVer rather than city-wide arrival counts.
 * 3. Perceptual sqrt cloudKey quantization in RoomView and Facade keeps worst-case
 *    ACES + sRGB brightness steps <= 1.35 / 255 everywhere while cutting cirrus fade-in
 *    redraws by >= 3.5x.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { hasNearbyDetail, hasNearbyShadowEvent } from '../src/render/shadowPlan.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// 1. Stage.steadyUniforms audit
{
  const stageSrc = read('src/render/stage.ts');
  const m = stageSrc.match(/private readonly steadyUniforms = \(\(\) => \{\s*const \{([\s\S]*?)\.\.\.steady\s*\} = G;/);
  assert.ok(m, 'Stage.steadyUniforms destructuring not found');
  const excluded = new Set([...m[1].matchAll(/\b([a-zA-Z0-9_]+)\s*:/g)].map((x) => x[1]));

  const mustExclude = [
    'gTime', 'gWind', 'gAir', 'gDrift', 'gClouds', 'gVeil',
    'gClose', 'gHaze', 'gCloth', 'gSwimming',
    'uHeapsHere', 'gCoverSky', 'gBlades',
  ];
  for (const name of mustExclude) {
    assert.ok(excluded.has(name), `Dynamic uniform ${name} leaked into Stage.steadyUniforms`);
  }

  const mustKeep = [
    'gSunLight', 'gRoomSun', 'gZenith', 'gHorizon', 'gEarth',
    'gSkyPower', 'gSunMix', 'gOn', 'gLampOn', 'gLampMix', 'gOpen',
    'gSnow', 'gWet', 'gFlood', 'gFreeze', 'gStairLayout',
  ];
  for (const name of mustKeep) {
    assert.ok(!excluded.has(name), `Real light/weather uniform ${name} was wrongly excluded from Stage.steadyUniforms`);
  }
  console.log('PASS [1] Stage.steadyUniforms excludes all 13 dynamic uniforms and preserves all 16 steady light uniforms');
}

// 2. Spatial detail arrival tracking & roomState audit
{
  const stageSrc = read('src/render/stage.ts');
  assert.ok(!/roomState\s*=\s*`[^`]*me\.arrived/.test(stageSrc), 'roomState must not depend on global me.arrived');
  assert.ok(!/detail\.arrived\(\)\s*!==\s*me\.arrived/.test(stageSrc), 'fresh spotChanged must not depend on global detail.arrived()');
  assert.ok(/panes\[i\]\.geometry\.id/.test(stageSrc), 'roomState must hash pane geometry identity');
  assert.ok(/hasNearbyEvent\(this\.shapeEvents, me\.spotSeq, spot\.x, spot\.z, 120, false\)/.test(stageSrc), 'immediate spotVer bump should be limited to < 120 m arrivals');
  assert.ok(/me\.roomDirty && \(spotChanged \|\| frameNow - me\.roomAt > 400\)/.test(stageSrc), 'mid-range and furnish RoomView refreshes should batch with spotChanged / 400 ms');

  const events = [
    { seq: 1, box: new THREE.Box3(new THREE.Vector3(700, 0, 0), new THREE.Vector3(764, 25, 64)) },
    { seq: 2, box: new THREE.Box3(new THREE.Vector3(-500, 0, -500), new THREE.Vector3(-436, 25, -436)) },
  ];
  // Distant arrivals (> 520 m from origin) trigger neither spotChanged nor RoomView
  assert.equal(hasNearbyDetail(events, 0, 0, 0, 520), false, '600-700 m arrivals must not trigger 520 m spotChanged');
  assert.equal(hasNearbyDetail(events, 0, 0, 0, 210), false, '600-700 m arrivals must not trigger 210 m roomVer');

  // Mid-range arrival (320 m) triggers spotChanged (520 m) but NOT RoomView (210 m)
  events.push({ seq: 3, box: new THREE.Box3(new THREE.Vector3(320, 0, 0), new THREE.Vector3(340, 20, 20)) });
  assert.equal(hasNearbyDetail(events, 2, 0, 0, 520), true, '320 m arrival must trigger 520 m spotChanged');
  assert.equal(hasNearbyDetail(events, 2, 0, 0, 210), false, '320 m arrival must not trigger 210 m roomVer');

  // Near arrival (80 m) triggers both spotChanged and RoomView
  events.push({ seq: 4, box: new THREE.Box3(new THREE.Vector3(80, 0, -10), new THREE.Vector3(95, 22, 10)) });
  assert.equal(hasNearbyDetail(events, 3, 0, 0, 520), true, '80 m arrival must trigger 520 m spotChanged');
  assert.equal(hasNearbyDetail(events, 3, 0, 0, 210), true, '80 m arrival must trigger 210 m roomVer');

  // Already-consumed seq returns false
  assert.equal(hasNearbyDetail(events, 4, 0, 0, 520), false, 'Consumed seq must return false');

  // Unbounded (null box) conservatively triggers both
  events.push({ seq: 5, box: null });
  assert.equal(hasNearbyDetail(events, 4, 0, 0, 210), true, 'Unbounded arrival must conservatively trigger');

  console.log('PASS [2] Spatial detail arrival filtering & roomState pane-geometry fingerprinting verified');
}

// 3. Perceptual cloudKey quantization check (RoomView & Facade)
{
  for (const rel of ['src/render/rooms.ts', 'src/render/facade.ts']) {
    const src = read(rel);
    assert.ok(src.includes('Math.sqrt(THREE.MathUtils.clamp(at, 0.04, 1))'), `${rel} must use perceptual sqrt cloudKey`);
    assert.ok(src.includes('Math.round(s * 120)'), `${rel} must use sqrt * 120 quantization`);
  }

  const aces = (x) => {
    const v = x * 0.6;
    return Math.max(0, Math.min(1, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14)));
  };
  const srgb = (l) => (l <= 0.0031308 ? 12.92 * l : 1.055 * Math.pow(l, 1 / 2.4) - 0.055);
  let maxShop = 0, maxCat = 0;
  for (let k = Math.ceil(Math.sqrt(0.04) * 120); k < 120; k++) {
    const c0 = Math.max(0.04, (k / 120) ** 2);
    const c1 = Math.min(1.0, ((k + 1) / 120) ** 2);
    maxShop = Math.max(maxShop, (srgb(aces(0.20 + 0.90 * c1)) - srgb(aces(0.20 + 0.90 * c0))) * 255);
    maxCat = Math.max(maxCat, (srgb(aces(0.25 + 1.30 * c1)) - srgb(aces(0.25 + 1.30 * c0))) * 255);
  }
  assert.ok(maxShop <= 1.35, `Shop max sRGB step too large: ${maxShop.toFixed(2)}`);
  assert.ok(maxCat <= 1.35, `Cathedral max sRGB step too large: ${maxCat.toFixed(2)}`);
  const fadeSqrt = Math.round(Math.sqrt(1.0) * 120) - Math.round(Math.sqrt(0.85) * 120);
  const fadeLin = Math.round(1.0 * 250) - Math.round(0.85 * 250);
  assert.ok(fadeLin / fadeSqrt >= 3.5, `Expected >= 3.5x reduction during cirrus fade-in, got ${(fadeLin / fadeSqrt).toFixed(2)}x`);
  console.log(`PASS [3] Perceptual cloudKey max step shop=${maxShop.toFixed(2)}/255 cat=${maxCat.toFixed(2)}/255, cirrus fade triggers ${fadeLin} -> ${fadeSqrt} (${(fadeLin / fadeSqrt).toFixed(1)}x fewer)`);
}

// 4. Cathedral sun-shadow invalidation when surrounding houses arrive within 360 m
{
  const facadeSrc = read('src/render/facade.ts');
  const stageSrc = read('src/render/stage.ts');
  assert.ok(facadeSrc.includes('this.shadeHouses === houseVer'), 'Facade.castSun must track surrounding house version');
  assert.ok(stageSrc.includes('hasNearbyShadowEvent(this.shapeEvents, me.facadeSeq, facade.center.x, facade.center.z, 360)'), 'Stage.walk must track shadow-casting house arrivals within 360 m of cathedral');

  const shEvents = [
    { seq: 1, at: 0, box: new THREE.Box3(new THREE.Vector3(700, 0, 0), new THREE.Vector3(764, 25, 64)), shadowBox: new THREE.Box3(new THREE.Vector3(700, 0, 0), new THREE.Vector3(764, 25, 64)), removes: false, farVisible: false },
    { seq: 2, at: 0, box: new THREE.Box3(new THREE.Vector3(100, 0, 0), new THREE.Vector3(120, 15, 20)), shadowBox: new THREE.Box3(), removes: false, farVisible: false },
  ];
  assert.equal(hasNearbyShadowEvent(shEvents, 0, 0, 0, 360), false, 'Far (>360 m) or non-shadow arrivals must not invalidate cathedral sun shadow');
  shEvents.push({ seq: 3, at: 0, box: new THREE.Box3(new THREE.Vector3(-240, 0, 10), new THREE.Vector3(-200, 28, 40)), shadowBox: new THREE.Box3(new THREE.Vector3(-240, 0, 10), new THREE.Vector3(-200, 28, 40)), removes: false, farVisible: false });
  assert.equal(hasNearbyShadowEvent(shEvents, 2, 0, 0, 360), true, 'Shadow-casting house arrival within 360 m must invalidate cathedral sun shadow');
  console.log('PASS [4] Cathedral surrounding-house shadow invalidation verified');
}

console.log('ALL POST-OPEN STABILITY CHECKS PASSED');
