import * as T from 'three';
import { Batch, V, offset, pi, tau, random, shape, pigment } from './kit';
const identity = new T.Quaternion();

// Vitrine and the pins along each stick in the house's tour, Futterstation 1,
// right. The suspended pupae vary even along a single stick.
export function nursery(b: Batch, x: number, y: number, z: number) {
  const wax = pigment();
  wax.vertexColors = true;
  wax.roughness = 0.29;
  // The concealed strip below the upper rail illuminates the hanging
  // pupae. The stepped rail shades the glass itself from the light.
  wax.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      vec3 localLight = cameraPosition - vViewPosition*mat3(viewMatrix);
      float lightDistance = max(.2,6.047-localLight.y);
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.64,.28)*(.46/(.16+lightDistance*lightDistance));
    `,
    );
  };
  const strip = pigment();
  strip.emissive.set(0xffca7d);
  strip.emissiveIntensity = 2.84;
  b.put(
    'pupa light',
    () => new T.BoxGeometry(),
    strip,
    new V(x, y + 1.991, z),
    new V(2.23, 0.019, 0.11),
    identity,
    0xffda88,
  );
  const R = random(368),
    glass = pigment();
  glass.transparent = true;
  glass.opacity = 0.038;
  glass.depthWrite = false;
  glass.roughness = 0.09;
  const box = (a: number, h: number, d: number, w: number, l: number, t: number, c: number, pane = false) =>
    b.put(
      pane ? 'glass' : 'frame',
      () => new T.BoxGeometry(),
      pane ? glass : b.solid,
      new V(x + a, y + h, z + d),
      new V(w, l, t),
      identity,
      c,
    );
  box(0, 0.41, 0, 2.32, 0.82, 0.63, 0x58422f);
  box(0, 0.84, 0, 2.41, 0.045, 0.69, 0x513b29);
  box(0, 2.02, 0, 2.36, 0.04, 0.69, 0x392b21);
  box(0, 1.43, -0.314, 2.32, 1.15, 0.019, 0x533f2a);
  for (const s of [-1, 1]) {
    box(s * 1.157, 1.43, 0, 0.005, 1.15, 0.64, 0x9bbec0, true);
    for (const d of [-0.32, 0.32]) box(s * 1.16, 1.43, d, 0.019, 1.15, 0.018, 0x493b2c);
    box(s * 0.579, 1.43, 0.32, 1.157, 1.15, 0.004, 0xb9e4e5, true);
    box(s * 0.581, 1.43, 0, 0.021, 1.15, 0.023, 0x604526);
  }
  // Tour 3r. The original copy is too small to transcribe. Use a
  // short German explanation on the angled plaque beside the case.
  if (typeof document !== 'undefined') {
    const sign = document.createElement('canvas');
    sign.width = 768;
    sign.height = 384;
    const ctx = sign.getContext('2d')!;
    ctx.fillStyle = '#ebe1c9';
    ctx.fillRect(0, 0, 768, 384);
    ctx.strokeStyle = '#596642';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 748, 364);
    ctx.fillStyle = '#365137';
    ctx.font = 'bold 58px Georgia,serif';
    ctx.fillText('Der Puppenkasten', 42, 85);
    ctx.fillStyle = '#352d24';
    ctx.font = '32px system-ui';
    for (const [j, line] of [
      'Ei  ·  Raupe  ·  Puppe  ·  Schmetterling',
      'In der Puppe verwandelt sich die Raupe.',
      'Nach dem Schlüpfen entfaltet der Falter',
      'seine Flügel und lässt sie trocknen.',
    ].entries())
      ctx.fillText(line, 43, 155 + 54 * j);
    const map = new T.CanvasTexture(sign);
    map.colorSpace = T.SRGBColorSpace;
    const centre = new V(x + 0.72, y + 0.71, z + 0.384);
    const q = new T.Quaternion().setFromAxisAngle(new V(1, 0, 0), -0.42);
    b.put('plaque', () => new T.BoxGeometry(), b.solid, centre, new V(0.64, 0.33, 0.036), q, 0x493a2b);
    b.put(
      'pupa legend',
      () => new T.PlaneGeometry(),
      pigment(map),
      centre.clone().add(new V(0, 0, 0.019).applyQuaternion(q)),
      new V(0.61, 0.305, 1),
      q,
      0xffffff,
    );
  }
  for (let i = 0; i < 265; i++)
    b.ball(new V(x + 2.27 * (R() - 0.5), y + 0.87, z + 0.58 * (R() - 0.5)), 0.03, 0.015, 0.026, i % 3 ? 0xbda17d : 0x8a6e50);
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const ry = y + 1.89 - i * 0.187,
        cx = x + s * 0.581;
      b.rod(new V(cx - 0.581, ry, z), new V(cx + 0.581, ry, z), 0.0052, 0xc9ae7c, 1);
      for (let j = 0; j < 19; j++) {
        if (R() < 0.23) continue;
        const p = new V(cx - 0.519 + j * 0.057, ry - 0.004, z),
          type = Math.floor(R() * 3),
          h = 0.03 + R() * 0.024;
        const q = new T.Quaternion().setFromEuler(new T.Euler(0.21 * R(), R() * tau, 0.43 * (R() - 0.5)));
        b.ball(p, 0.003, 0.005, 0.003, 0x3d291c);
        b.put(
          'pupa' + type,
          () => {
            const pts: number[] = [],
              idx: number[] = [],
              rgb: number[] = [];
            const girth =
              type === 0
                ? [0.05, 0.13, 0.21, 0.26, 0.265, 0.26, 0.22, 0.124, 0.02]
                : [0.043, 0.12, 0.15, 0.15, 0.27, 0.215, 0.16, 0.17, 0.061];
            girth.forEach((r, k) => {
              for (let l = 0; l < 10; l++) {
                const a = (l * tau) / 10,
                  rib = r * (l % 2 ? 0.85 : 1);
                pts.push(Math.cos(a) * rib, -k / 8, Math.sin(a) * rib + 0.086 * Math.sin((k * pi) / 4));
                const c =
                  k === 4 && l % 2 === 0
                    ? new T.Color(1.87, 1.54, 0.46)
                    : new T.Color().setScalar(0.54 + 0.4 * Math.sin((pi * k) / 8));
                rgb.push(...c.toArray());
                if (k) {
                  const a = k * 10 + l,
                    b = k * 10 + ((l + 1) % 10);
                  idx.push(a, b, a - 10, b, b - 10, a - 10);
                }
              }
            });
            return shape(pts, idx, [], rgb);
          },
          wax,
          p,
          new V(h, h, h),
          q,
          [0x76b147, 0xb3ca43, 0x836446][type],
          0.61 + R() * 0.6,
        );
      }
    }
}

export function feeding(b: Batch, x: number, y: number, z: number) {
  const base = new V(x, y, z),
    o = new V(x, y + 0.94, z);
  b.rod(base, o, 0.047, 0x4c612c, 1);
  b.put(
    'dish',
    () =>
      new T.LatheGeometry(
        [
          [0, -0.016],
          [0.167, -0.01],
          [0.216, 0.01],
          [0.223, 0.019],
          [0.214, 0.022],
          [0.17, 0],
          [0, 0],
        ].map(([r, h]) => new T.Vector2(r, h)),
        36,
      ),
    b.solid,
    o,
    new V(1, 1, 1),
    identity,
    0x50804c,
  );
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5,
      c = offset(o, a, 0.107, 0);
    const slice = (h: number, r: number, color: number) =>
      b.put(
        'slice',
        () => new T.CylinderGeometry(1, 1, 1, 22),
        b.solid,
        offset(c, 0, 0, h / 2),
        new V(r, h, r),
        identity,
        color,
      );
    slice(0.019, 0.049, 0xc38428);
    slice(0.02, 0.044, 0xf2d590);
    slice(0.021, 0.041, 0xee9a27);
    for (let j = 0; j < 9; j++) b.rod(offset(c, 0, 0, 0.021), offset(c, (j * tau) / 9 + a, 0.04, 0.021), 0.00085, 0xf7cd85);
  }
  // Two browning banana halves curved along the centre.
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const at = (t: number, h: number) => new V(x + s * (0.011 + 0.017 * Math.sin(t * pi)), o.y + h, z + (t - 0.5) * 0.128);
      b.rod(at(i / 6, 0.014), at((i + 1) / 6, 0.014), 0.016, 0xad842f, 1);
      b.rod(at(i / 6, 0.021), at((i + 1) / 6, 0.021), 0.013, i % 4 ? 0xebd397 : 0xae884a, 1);
    }
  return offset(o, 0, 0, 0.021);
}
