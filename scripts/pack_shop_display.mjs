// Build via interiors/display.sh altmann. Check via node scripts/pack_shop_display.mjs altmann --check.
// The rear pass uses the same transforms but omits primary visibility.
// Store instanced unit shapes. All measurements below are in metres.
import { build } from 'esbuild';
import { gzipSync, gunzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Matrix3, Matrix4, Vector3 } from 'three';
import { execFileSync } from 'node:child_process';
const slug = process.argv[2];
if (!/^[a-z0-9-]+$/.test(slug ?? '')) throw Error('Expected shop slug');
if (!process.argv.includes('--check') && (!process.env.CAPTURE_DIR || !process.env.TRACE || !process.env.BASISU))
  throw Error('Set CAPTURE_DIR, TRACE and BASISU as for the interior bake');
const bundle = await build({
  entryPoints: ['interiors/' + slug + '/room.ts'],
  platform: 'node',
  bundle: true,
  write: false,
  format: 'esm',
});
const { room } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const runtime = await build({ entryPoints: ['src/render/shopDisplay.ts'], platform: 'node', bundle: true, write: false, format: 'esm' });
const { displayGeometry } = await import('data:text/javascript;base64,' + Buffer.from(runtime.outputFiles[0].contents).toString('base64'));
const model = room('display');
if (!model.things.length || !room('rear').things.some((t) => t.surface.indirectOnly)) throw Error('No foreground geometry');
const out = 'public/data/interiors/' + slug + '/display';
const groups = {},
  images = [],
  shelves = [];
const dir = process.env.CAPTURE_DIR;

const place = (kind, matrix, surface) => {
  let tile = -1;
  if (surface.map) {
    if (!images.includes(surface.map)) images.push(surface.map);
    tile = images.indexOf(surface.map);
  }
  const v = matrix.elements;
  (groups[kind] ??= []).push(
    ...v.slice(0, 3),
    ...v.slice(4, 7),
    ...v.slice(8, 11),
    ...v.slice(12, 15),
    ...surface.color,
    tile,
    surface.metal ?? 0,
  );
};
for (const { geometry: g, surface, places } of model.things) {
  g.computeBoundingBox();
  const size = g.boundingBox.getSize(new Vector3()),
    center = g.boundingBox.getCenter(new Vector3());
  const { x, y, z } = size,
    radius = Math.max(x, z) * 0.5;
  let kind;
  switch (g.type) {
    case 'BoxGeometry':
      kind = 'box';
      break;
    case 'PlaneGeometry':
      kind = surface.clear ? 'glass' : 'paper';
      size.z = 1;
      break;
    case 'CylinderGeometry':
      // Represent the pleats of a paper case in its shader instead of
      // ten extra cylinders. The pinhead-sized garnishes are subpixel.
      if (radius < 0.0045 && y < 0.02) continue;
      kind = radius < 0.025 ? (y > 0.025 ? 'rod' : 'cup') : 'tin';
      break;
    case 'SphereGeometry':
      if (radius < 0.009) continue;
      kind = radius < 0.025 ? 'petal' : radius < 0.08 ? 'lid' : 'mirror';
      break;
    case 'TorusGeometry':
    case 'TubeGeometry': {
      // Follow the actual handle curve with narrow six-sided rods.
      const { path, radius: r } = g.parameters;
      const steps = path ? 6 : r > 0.05 ? 32 : 16;
      const point = (t) => (path ? path.getPointAt(t) : new Vector3(r * Math.cos(2 * Math.PI * t), r * Math.sin(2 * Math.PI * t), 0));
      for (let i = 0; i < steps; i++) {
        const a = point(i / steps),
          b = point((i + 1) / steps),
          delta = b.clone().sub(a);
        const width = 2 * (path ? r : g.parameters.tube);
        const at = new Matrix4()
          .lookAt(a, b, new Vector3(0, 0, 1))
          .multiply(new Matrix4().makeRotationX(Math.PI / 2))
          .scale(new Vector3(width, delta.length() + width * 0.35, width))
          .setPosition(a.lerp(b, 0.5));
        for (const m of places) place('rod', new Matrix4().copy(m).multiply(at), surface);
      }
      continue;
    }
    default:
      throw Error(g.type);
  }
  const local = new Matrix4().makeScale(size.x, size.y, size.z).setPosition(center);
  for (const m of places) place(kind, new Matrix4().copy(m).multiply(local), surface);
}
// Contact masks for both faces of each transparent shelf. Tint the
// underside right up to each actual base, then soften the outer shadow.
// Encode in spare paper tiles. The panes intersect the view ray in GLSL.
const glass = groups.glass ?? [];
delete groups.glass;
for (let i = 0; i < glass.length; i += 17) {
  const [x, y, z] = glass.slice(i + 9, i + 12);
  const w = Math.abs(glass[i]),
    d = Math.abs(glass[i + 5]);
  if (!w || !d) throw Error('Expected horizontal display shelf');
  const file = dir + '/contact' + i + '.pgm';
  shelves.push(x, y, -z, images.length, w, d, 0, 0);
  images.push(file);
  if (process.argv.includes('--check')) continue;
  const W = 472,
    H = 392,
    pixels = Buffer.alloc(W * H);
  for (const kind of ['tin', 'box']) {
    const data = groups[kind] ?? [];
    for (let j = 0; j < data.length; j += 17) {
      const a = data.slice(j, j + 17);
      if (Math.abs(a[10] - 0.5 * a[4] - y) > 0.0008 || a[4] < 0.015) continue;
      const width = Math.hypot(a[0], a[2]),
        depth = Math.hypot(a[6], a[8]);
      const c = a[0] / width,
        s = a[2] / width;
      for (let v = 0; v < H; v++)
        for (let u = 0; u < W; u++) {
          const dx = x + ((u + 0.5) / W - 0.5) * w - a[9],
            dz = z - ((v + 0.5) / H - 0.5) * d - a[11];
          const r =
            kind === 'box'
              ? Math.max(Math.abs(dx * c + dz * s) - width * 0.5, Math.abs(dz * c - dx * s) - depth * 0.5)
              : Math.hypot(dx, dz) - width * 0.5;
          if (r < 0.028) pixels[v * W + u] = Math.max(pixels[v * W + u], Math.round(255 * Math.exp(-Math.max(0, r) / 0.008)));
        }
    }
  }
  writeFileSync(file, Buffer.concat([Buffer.from('P5\n472 392\n255\n'), pixels]));
}
if (images.length > 12) throw Error('Display atlas full');
let triangles = 0;
const points = [];
for (const [kind, records] of Object.entries(groups)) {
  const g = displayGeometry(kind);
  const n = ((records.length / 17) * (g.index?.count ?? g.attributes.position.count)) / 3;
  console.log(kind, records.length / 17, n);
  triangles += n;
  const v = new Vector3(),
    normal = new Vector3(),
    transform = new Matrix4(),
    rotation = new Matrix3();
  for (let i = 0; i < records.length; i += 17) {
    const a = records;
    transform.set(
      a[i],
      a[i + 3],
      a[i + 6],
      a[i + 9],
      a[i + 1],
      a[i + 4],
      a[i + 7],
      a[i + 10],
      a[i + 2],
      a[i + 5],
      a[i + 8],
      a[i + 11],
      0,
      0,
      0,
      1,
    );
    rotation.getNormalMatrix(transform);
    for (let j = 0; j < g.attributes.position.count; j++) {
      v.fromBufferAttribute(g.attributes.position, j);
      normal.fromBufferAttribute(g.attributes.normal, j);
      // Inset face samples slightly to avoid the neighbouring face of
      // the next box in the stack. The face itself stays at its true depth.
      if (kind === 'tin' && Math.abs(normal.y) < 0.01) v.y *= 0.76;
      if (kind === 'box' || kind === 'paper') v.lerp(normal.clone().multiplyScalar(kind === 'box' ? 0.5 : 0), 0.1);
      v.applyMatrix4(transform);
      normal.applyNormalMatrix(rotation);
      points.push(v.x, v.y, v.z, normal.x, normal.y, normal.z);
    }
  }
}
console.log(triangles, 'triangles');
if (triangles > 20000) throw Error('Display exceeds triangle budget');
const bytes = gzipSync(
  JSON.stringify({ groups, shelves }, (_, v) => (typeof v === 'number' ? Math.round(v * 100000) / 100000 : v)),
  { level: 9 },
);
console.log(slug, bytes.length, 'bytes', images, Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.length / 17])));
if (process.argv.includes('--check')) {
  if (gunzipSync(readFileSync(out + '/light.gz')).length !== (8 * points.length) / 6) throw Error('Missing vertex lighting');
  if (!readFileSync(out + '/goods.gz').equals(bytes)) throw Error('Display changed');
} else {
  mkdirSync(out, { recursive: true });
  writeFileSync(out + '/goods.gz', bytes);

  const light = execFileSync(process.env.TRACE, ['display'], {
    cwd: process.env.CAPTURE_DIR,
    input: Buffer.from(new Float32Array(points).buffer),
    maxBuffer: 4e6,
  });
  if (light.length !== (points.length / 6) * 8) throw Error('Lighting size');
  writeFileSync(out + '/light.gz', gzipSync(light, { level: 9 }));

  const png = dir + '/paper.png';
  execFileSync('montage', [...images, '-background', '#cccccc', '-tile', '4x3', '-geometry', '472x392!+4+4', png]);
  execFileSync('magick', [png, '-gravity', 'NorthWest', '-extent', '1920x1200', '-alpha', 'off', '-depth', '8', png]);
  execFileSync(process.env.BASISU, [
    '-max_threads',
    '2',
    '-xuastc_ldr_6x6',
    '-xuastc_arith',
    '-effort',
    '2',
    '-quality',
    '95',
    '-mipmap',
    '-mip_smallest',
    '120',
    '-output_file',
    out + '/paper.ktx2',
    png,
  ]);
}
