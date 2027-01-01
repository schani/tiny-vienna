import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, instanced, type Xf } from './kit';
import { createLetterAtlas, letterMaterial, measure, type Setting } from './shopLetters';

// The mapped guideposts on and near the Ring are bicycle signs. At
// Parkring / Wollzeile the pointer is for MA48 facility M48_0003. Three
// unclassified posts by the Hofburg get pedestrian destinations.
// Coordinates in the city's ground plane, east and south in metres.
type Goal = [string, number, number];
const opera: Goal = ['Oper', -67, 440],
  urania: Goal = ['Urania', 993, -577];
const ring: Goal[] = [
  opera,
  urania,
  ['Schottentor', -627, -799],
  ['Schwedenplatz', 571, -641],
  ['Museumsquartier', -625, 366],
  ['Stadtpark', 641, 230],
  ['Karlsplatz', 94, 571],
  ['Rathausplatz', -806, -287],
  ['Schottengasse', -534, -650],
  ['Stubentor', 754, -114],
];
const walk: Goal[] = [
  ['Albertina', -137, 168],
  ['Michaelerplatz', -245, -224],
  ['Stephansdom', 247, -238],
  ['Heldenplatz', -437, 34],
];
// Prefer the actual destinations and route distances where the survey
// recorded them. Else use a rounded straight-line distance to the named site.
export function directions(x: number, z: number) {
  const here = (a: number, b: number) => Math.hypot(x - a, z - b) < 0.35;
  const wc = here(801.58, -79.26),
    bike = !wc && !here(-157.05, 11.99) && !here(-219.88, -133.55) && !here(-233.57, -184.86);
  function sign([name, tx, tz]: Goal, route?: number) {
    const d = Math.hypot(tx - x, tz - z);
    const m = route ?? Math.round(d / (d < 300 ? 10 : 50)) * (d < 300 ? 10 : 50);
    return {
      name,
      tx,
      tz,
      bike,
      yaw: Math.atan2(z - tz, tx - x),
      distance: !bike ? '' : m < 1000 ? m + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km',
    };
  }
  if (wc) return [sign(['WC', 774, -88])];
  if (here(-295.65, 504.49)) return [sign(['Operngasse', -202, 539], 100)];
  if (here(-280.54, 500.41) || here(-398.11, 460.31)) return [sign(['Museumstraße', -648, 412], x < -350 ? 250 : undefined)];
  if (here(-398.27, 461.3)) return [sign(['Getreidemarkt', -412, 540], 80)];
  if (here(913.79, -298.5)) return [sign(['Marxergasse', 1064, -298], 150)];
  if (here(920.23, -313.19)) return [sign(urania, 280), sign(opera, 1500)];
  if (here(804.79, -132.37)) return [sign(urania, 490), sign(opera, 1300)];
  if (here(560.08, -13.53) || here(586.5, -50.38)) return [sign(opera), sign(urania)];
  const d = ([, a, b]: Goal) => Math.hypot(x - a, z - b);
  const list = (bike ? ring : walk).filter((t) => d(t) > 90).sort((a, b) => d(a) - d(b));
  const first = sign(list[0]);
  const other = list.find((t) => Math.cos(sign(t).yaw - first.yaw) < 0.1);
  return other ? [first, sign(other)] : [first];
}

// Stadt Wien MA 46, wien.gv.at/verkehr/radwege-beschilderung. White keyline,
// green enamel, separate compartment for a cycle and an amber distance.
function plate(bike: boolean) {
  const white = '#f4f3eb',
    k = new Kit().pad(1.04, 0.321, 0.031, 0.022, white);
  for (const s of [-1, 1]) {
    const z = s * 0.022;
    k.pad(1.006, 0.285, 0.006, 0.014, bike ? '#006045' : '#234164', 0, 0, s * 0.017);
    k.box(0.089, 0.039, 0.004, white, 0.359, 0, z);
    const head = new THREE.Shape([new THREE.Vector2(0.394, -0.068), new THREE.Vector2(0.474, 0), new THREE.Vector2(0.394, 0.068)]);
    k.add(new THREE.ExtrudeGeometry(head, { depth: 0.004, bevelEnabled: false }), white, 0, 0, z - 0.002);
    if (!bike) continue;
    k.box(0.009, 0.288, 0.004, white, -0.258, 0, z);
    for (const x of [-0.436, -0.323]) k.ring(0.037, 0.005, white, x, 0.031, z, Math.PI / 2);
    const frame = [
      [-0.436, 0.031],
      [-0.377, 0.031],
      [-0.405, 0.103],
      [-0.436, 0.031],
      [-0.401, 0.092],
      [-0.347, 0.092],
      [-0.377, 0.031],
      [-0.347, 0.092],
      [-0.323, 0.031],
      [-0.353, 0.116],
      [-0.329, 0.116],
    ];
    frame.slice(1).forEach(([x, y], i) => k.bar([frame[i][0], frame[i][1], z], [x, y, z], 0.005, white));
    k.box(0.032, 0.006, 0.005, white, -0.405, 0.104, z);
  }
  return k;
}

export function guideposts(group: THREE.Group, sites: Xf[], body: THREE.Material) {
  if (!sites.length) return;
  const panels: Xf[][] = [[], []],
    labels: { text: string; at: Xf; cx: number; base: number; width: number; size: number; amber: boolean }[] = [];
  const poles: Xf[][] = [[], []];
  for (const [x, y, z] of sites) {
    const signs = directions(x, z);
    poles[signs.length - 1].push([x, y, z, 0]);
    signs.forEach(({ bike, name, distance, yaw }, i) => {
      const at: Xf = [x, y + 2.43 + 0.36 * i, z, yaw];
      panels[+bike].push(at);
      labels.push({ text: name, at, cx: bike ? 0.026 : -0.076, base: -0.044, width: bike ? 0.532 : 0.73, size: 0.131, amber: false });
      if (distance) labels.push({ text: distance, at, cx: -0.38, base: -0.109, width: 0.197, size: 0.094, amber: true });
    });
  }
  poles.forEach((list, i) => {
    // Seat the plate on the post. A through-post would obscure the
    // middle of both faces of the lower sign.
    const post = new Kit().cyl(0.035, 0.039, 2.27, '#747879', 0, 1.135);
    if (i) post.cyl(0.035, 0.035, 0.04, '#747879', 0, 2.61);
    instanced(group, post, body, list, true, 'info');
  });
  panels.forEach((list, i) => instanced(group, plate(!!i), body, list, true, 'info'));
  const setting: Setting = { face: 'bold' };
  const atlas = createLetterAtlas(labels.map(({ text }) => ({ text, setting })));
  const quads: THREE.BufferGeometry[] = [];
  for (const {
    text,
    at: [x, y, z, yaw],
    cx,
    base,
    width,
    size,
    amber,
  } of labels) {
    const m = measure(text, setting),
      sx = Math.min(size * 0.79, width / (m.left + m.right));
    const c = new THREE.Color(amber ? '#ffac24' : '#fffef5').toArray();
    for (const side of [-1, 1])
      for (const { rect, x0, x1, y0, y1 } of atlas.letters(text, setting)) {
        const g = new THREE.PlaneGeometry((x1 - x0) * sx, (y1 - y0) * size);
        const uv = g.getAttribute('uv');
        for (let k = 0; k < 4; k++) uv.setXY(k, uv.getX(k) ? rect.u1 : rect.u0, uv.getY(k) ? rect.v1 : rect.v0);
        g.setAttribute('color', new THREE.Float32BufferAttribute([...c, ...c, ...c, ...c], 3));
        // Rotate each setting about its own centre on the reverse face.
        quads.push(
          g
            .translate(((x0 + x1 - m.right + m.left) * sx) / 2, base + ((y0 + y1) * size) / 2, 0.024)
            .rotateY(side < 0 ? Math.PI : 0)
            .translate(cx, 0, 0)
            .rotateY(yaw)
            .translate(x, y, z),
        );
      }
  }
  const ink = new THREE.Mesh(mergeGeometries(quads), letterMaterial(atlas.texture, '#000000', 0.03));
  ink.name = 'info';
  ink.receiveShadow = true;
  group.add(ink);
}
