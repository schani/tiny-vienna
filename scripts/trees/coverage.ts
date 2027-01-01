/** Browser half of check_coverage.mjs. Keep azimuth, elevation and light
 * fixed. Scale the orthographic view so that distance only selects detail. */
import * as T from 'three';
import { Atmosphere } from '../../src/render/atmosphere';
import { Pipeline } from '../../src/postprocess/pipeline';
import { Field } from '../../src/geometry/flora/field';
import { skins, newYear } from '../../src/geometry/flora/materials';
import { fetchFlora } from '../../src/geometry/flora/load';
import { G } from '../../src/render/shading';
import catalogue from '../../src/geometry/flora/models.json';

const foliage: Record<string, string> = {
  lime: 'tilia', maple: 'acer', plane: 'platanus', old: 'platanus', chestnut: 'aesculus', feather: 'sophora', vase: 'elm',
  young: 'prunus', small: 'catalpa', column: 'elm', pine: 'pinus', blackPine: 'pinus', yew: 'taxus', fir: 'picea', clipped: 'tilia', hackberry: 'celtis',
};

async function setup() {
  const renderer = new T.WebGLRenderer({ antialias: false }), camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2800);
  const scene = new T.Scene(), pipe = new Pipeline(renderer);
  pipe.resize(700, 700, 2);
  const sun = new T.DirectionalLight(0xfff3db, 3), sky = new T.HemisphereLight(0xe0edff, 0x948879, 1.65), fill = new T.DirectionalLight('#b9d4f2');
  fill.position.set(340, 260, -300);
  scene.add(sky, sun, fill);
  const air = new Atmosphere(scene, { sun, sky, fill }, { setSun() {}, setLamps() {}, renew() {}, step() {}, busy: false }, pipe, () => {});
  const az = -138 * Math.PI / 180, el = 34 * Math.PI / 180;
  camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(1500);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  air.season = 'summer';
  air.time = 20;
  air.update(0, camera, 8, false, true);
  sun.position.copy(air.light).multiplyScalar(100);
  scene.fog = null;
  G.gWind.value = 0;
  G.gAir.value.set(0, 0, 0);
  const year = newYear(), { leaf, wood } = skins(year);
  // Identify the final visible leaf fragments without confusing the trunk,
  // sky or prepass with foliage. Preserve green in linear HDR.
  for (const mat of [leaf.mat, leaf.cuts, leaf.haze]) {
    mat.fragmentShader = mat.fragmentShader.replace('gl_FragColor = vec4( light, 1.0 );', 'gl_FragColor = vec4( 8., light.g, 8., 1. );');
  }
  const { models, leaves } = catalogue;
  const stands = models.map((m, model) => ({
    model, matrix: new T.Matrix4(), top: m.h + 0.5, reach: m.r * 1.15, scale: 1, clear: m.clear, girth: 1,
    falls: !['pine', 'blackPine', 'yew', 'fir'].includes(m.kind), bark: 0, barkTone: 1, still: true,
  }));
  const field = new Field(stands, models, leaf, wood, year.uBare, year.uTurn);
  models.forEach(({ kind }, i) => {
    const layer = leaves.findIndex((l) => l.name === foliage[kind]);
    if (layer < 0) throw new Error('Missing foliage for ' + kind);
    field.paint(i, new T.Color(1, 1, 1), layer, 0);
  });
  await fetchFlora(renderer, '/data/', (lists) => field.grown(renderer, lists));
  scene.add(field);
  const rt = pipe.sceneTarget, raw = new Uint16Array(rt.height ** 2 * 4), tag = T.DataUtils.toHalfFloat(8);
  const walk = new T.PerspectiveCamera(62, 1, 0.12, 2500);
  return (index: number, distance: number, stage = 0, side = 0) => {
    stands.forEach((_, j) => field.hide(j, index !== j));
    // The walking lens at 12 m spans 14.42 m. Frame tall or wide
    // crowns more loosely so that the reference is never cropped.
    const m = models[index], extent = Math.max(14.43, 1.38 * m.h, 3.2 * m.r);
    // In a 700 CSS pixel frame the closest changes fill the frame with
    // leaves. Keep the projection fixed across the two samples. Only
    // perturb the CPU decision by one part per million.
    const fine = 2 ** 0.6;
    const ppm = stage ? stage * fine / (stage === 6 ? 1 : m.size) : rt.height * 12 / (extent * distance);
    const half = rt.height / (2 * ppm);
    stands[index].scale = 1 + side * 1e-6;
    const eye = stage === 6 ? walk : camera;
    if (eye === walk) {
      // Field uses distance to the nearest edge of the crown on foot.
      // Perturb the culling radius, leaving the camera in exactly the same place.
      const radius = m.r * 1.15, away = rt.height * walk.projectionMatrix.elements[5] / (2 * ppm);
      const vertical = Math.max(0, m.clear - 0.8 - 1.68);
      const d = radius + Math.sqrt(away * away - vertical * vertical);
      walk.position.set(d * Math.sin(az), 1.68, d * Math.cos(az));
      walk.lookAt(0, m.h * 0.55, 0);
      stands[index].reach = radius + side * 1e-5;
      stands[index].scale = 1;
    } else stands[index].reach = m.r * 1.15;
    const w = 2 * Math.min(rt.height / 2, Math.ceil(rt.height * 6 / distance) + 5);
    let area = 0, width = 0, height = 0, green = 0, triangles = 0;
    // A small crown may span only a few pixels. Integrate across subpixel
    // placements at the same resolution, without changing the selected LOD.
    const steps = stage ? 1 : distance >= 400 ? 4 : distance >= 100 ? 2 : 1;
    for (let j = 0; j < steps * steps; j++) {
      const x = ((j % steps + 0.5) / steps - 0.5) / ppm;
      const y = m.h * (stage ? 0.65 : 0.55) * Math.cos(el) + ((Math.floor(j / steps) + 0.5) / steps - 0.5) / ppm;
      Object.assign(camera, { left: x - half, right: x + half, top: y + half, bottom: y - half });
      camera.updateProjectionMatrix();
      rt.scissorTest = true;
      rt.scissor.set((rt.width - w) / 2, (rt.height - w) / 2, w, w);
      renderer.setRenderTarget(rt);
      renderer.render(scene, eye);
      triangles = Math.max(triangles, renderer.info.render.triangles);
      renderer.readRenderTargetPixels(rt, (rt.width - w) / 2, (rt.height - w) / 2, w, w, raw);
      let l = w, b = w, r = -1, t = -1;
      for (let k = 0; k < w * w; k++) {
        if (raw[4 * k] !== tag || raw[4 * k + 2] !== tag) continue;
        area++;
        green += T.DataUtils.fromHalfFloat(raw[4 * k + 1]);
        const u = k % w, v = Math.floor(k / w);
        l = Math.min(l, u); r = Math.max(r, u);
        b = Math.min(b, v); t = Math.max(t, v);
      }
      width += Math.max(0, r - l + 1);
      height += Math.max(0, t - b + 1);
    }
    if (renderer.getContext().getError()) throw new Error('WebGL error on model ' + index);
    const scale = steps * steps * ppm;
    return { distance, ppm, area: area / (scale * ppm), width: width / scale, height: height / scale, green: green / area, triangles };
  };
}
setup().then((measure) => Object.assign(window, { measure })).catch((e) => Object.assign(window, { error: String(e) }));
