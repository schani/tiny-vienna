// node scripts/check_daylight.mjs (Node 22.18+). No renderer or city assets.
// Ratio of shaded to sunlit horizontal illuminance on the same unobstructed
// diffuse material, before local occlusion, reflected light and camera response.
// IES clear sky, eq. 2-17: https://www.osti.gov/servlets/purl/5761122#page=17
import assert from 'node:assert/strict';
import { height, lookAt, sunAt } from '../src/render/sky.ts';

const luminance = ({ r, g, b }) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
function ratio(season, clock, rain = 0) {
  const direction = sunAt(season, clock);
  const look = lookAt(height(direction), { rain, snow: 0, fog: 0 });
  const beam = luminance(look.sun) * look.sunPower * Math.max(0, direction.y);
  const sky = luminance(look.skyLight) * look.skyPower;
  return sky / (beam + sky);
}

for (const [view, season, clock, min, max] of [
  ['Volksgarten roses', 'summer', 10.17, 0.16, 0.21],
  ['Graben', 'summer', 13.7, 0.14, 0.19],
  ['Burggarten', 'summer', 15, 0.15, 0.20],
  ['Stephansplatz', 'winter', 12.9, 0.35, 0.43],
  ['Evening', 'summer', 19, 0.36, 0.45],
]) {
  const value = ratio(season, clock);
  assert.ok(value >= min && value <= max, `${view} open shade ${value} outside ${min}–${max}`);
  assert.ok(ratio(season, clock, 1) > 0.95, `${view} sun under closed cover`);
  console.log(view, (100 * value).toFixed(1) + '%');
}
assert.equal(ratio('summer', 23), 1);

// Evaluate the actual canvas stamps at fixed world coordinates. A peer behind
// a building may see less sky again. Here we isolate only the canopy term.
import { readFileSync } from 'node:fs';
import { paintCanopy } from '../src/render/canopy.ts';
const { trees } = JSON.parse(readFileSync(new URL('../public/data/innere-stadt.json', import.meta.url)));
const stops = [];
const sites = [
  ['Roses', -693, -256, 0.11, 0.16],
  ['Stadtpark', 640, 140, 0.055, 0.1],
  ['Graben paving', 20, -270, 0.16, 0.17],
  ['Stephansplatz paving', 229, -219, 0.16, 0.17],
].map(([name, x, z, min, max]) => ({ name, x, z, min, max, transmission: 1 }));
let count = 0;
paintCanopy({
  save() {}, restore() {},
  createRadialGradient(_x, _y, _r, _a, _b, end) {
    this.end = end;
    return { addColorStop(t, colour) { stops.push([t, Number(colour.split(',').pop().slice(0, -1))]); } };
  },
  setTransform(scale, _b, _c, _d, x, z) { Object.assign(this, { scale, x, z }); },
  fillRect() {
    count++;
    assert.ok(Number.isFinite(this.x + this.z + this.scale + this.globalAlpha));
    assert.equal(this.globalCompositeOperation, 'destination-out');
    for (const site of sites) {
      const t = Math.hypot(site.x - this.x, site.z - this.z) / (this.scale * this.end);
      if (t >= 1) continue;
      const i = stops.findIndex(([at]) => at > t);
      const [a, u] = stops[i - 1], [b, v] = stops[i];
      site.transmission *= 1 - this.globalAlpha * (u + (v - u) * (t - a) / (b - a));
    }
  },
}, trees, 0, 0);
assert.equal(count, trees.length);
for (const { name, transmission, min, max } of sites) {
  const shaded = ratio('summer', name === 'Roses' ? 10.17 : 15) * transmission;
  assert.ok(shaded > min && shaded < max, `${name} canopy shade/open sun ${shaded}`);
  console.log(name, (100 * shaded).toFixed(1) + '%');
}

// A window contributes once, through a local light, even after the markers
// have been transformed into world coordinates for packing.
const { Group, Mesh, PlaneGeometry } = await import('three');
const { cityLamps, displayLights } = await import('../src/render/lamps.ts');
const shop = new Group();
shop.position.set(10, 2, -5);
const marker = new Mesh(new PlaneGeometry(3, 1.3));
marker.name = 'shop-glow';
marker.rotateX(-Math.PI / 2);
marker.position.set(0, 0.07, 0.8);
shop.add(marker);
const lamps = cityLamps(new Group(), null, [shop], () => 0);
assert.equal(lamps.length, 1);
assert.equal(shop.children.length, 0);
assert.ok(Math.abs(lamps[0].z + 4.2) < 1e-5);
assert.ok(Math.abs(lamps[0].y - 3.77) < 1e-5);
assert.ok(lamps[0].reach < 9);

// An independently modelled display has no marker. Its two triangles
// emit once, including when the pane is rotated and the room is baked.
const { Float32BufferAttribute } = await import('three');
const pane = new Mesh(new PlaneGeometry(2, 1.2).toNonIndexed());
pane.rotateY(Math.PI / 2);
pane.geometry.setAttribute('aRoom', new Float32BufferAttribute([2, 1.2, 0, 1], 4));
pane.geometry.setAttribute('aShop', new Float32BufferAttribute([1, -70, 0.3, 0], 4));
shop.add(pane);
pane.geometry.setAttribute('aBld', new Float32BufferAttribute([3], 1));
const displays = () => displayLights(shop, i => i * 1.5, () => 0);
const light = displays();
assert.equal(light.length, 1);
assert.equal(light[0].down, true);
assert.ok(Math.abs(light[0].power - 2.16) < 1e-5);
assert.ok(Math.abs(light[0].y - 5.42) < 1e-5);
assert.ok(Math.abs(light[0].x - 11.65) < 1e-5 && Math.abs(light[0].z + 5) < 1e-5);
pane.geometry.attributes.aRoom.setZ(0, 8388608);
assert.equal(displays().length, 0);
pane.geometry.attributes.aRoom.setZ(0, 0);
pane.geometry.setAttribute('aFoot', new Float32BufferAttribute([0, 0], 2));
assert.equal(displays().length, 0);
