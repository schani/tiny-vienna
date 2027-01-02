import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Written } from './heroes/epitaphs';
import { typeRun } from './inscription';
import { note } from '../render/recipes';

// Vienna's 1862 system used rectangular plates in the first district.
// The reproductions vary. Use the photographed border, spelling and ink
// only at a matching corner in the street survey. The street is verified,
// the fitted corner is an approximation (scripts/build_street_signs.py).
// https://www.wien.gv.at/kultur/geschichte-strassennamen
// Commons filenames below, beside the matching survey point.
export const historic = [
  { x: 343, z: -76, name: 'Franziskanerplatz', rows: ['I. Stadt.', 'Franziskaner-', 'Platz.'], red: true, source: 'Franziskanerplatz_01.jpg' },
  { x: 62, z: -588, name: 'Jordangasse', rows: ['I. Stadt.', 'Jordan-', 'Gaſſe.'], red: true, source: 'Wien_Innere_Stadt_Jordangasse_967.jpg' },
  { x: 220, z: -84, name: 'Rauhensteingasse', rows: ['I. Stadt.', 'Rauhenſtein', 'Gaſſe.'], red: true, source: 'Rauhensteingasse_z01.JPG' },
  { x: 23, z: -403, name: 'Petersplatz', rows: ['I. Innere Stadt', 'Peters-', 'Platz'], red: false, source: 'Petersplatz_z00.JPG' },
  { x: -539, z: -674, name: 'Mölker Steig', rows: ['I. Stadt.', 'Mölker', 'Steig.'], red: false, source: 'Mölker_Steig_01.JPG' },
  { x: -526, z: -788, name: 'Schottengasse', rows: ['I. Stadt.', 'Schotten', 'Gasse.'], red: false, source: 'Schottengasse_01.JPG' },
];
export const plateHistory = (x: number, z: number, name: string) => historic.find((h) => h.name === name && Math.hypot(h.x - x, h.z - z) < 4);

// Fit the casting to measured proportions, independent of the natural
// advance. The common lettering builder applies the atlas's cap/em ratio.
function row(at: THREE.Matrix4, text: string, cast: boolean, width: number, cap: number, y: number, ink: string): Written {
  const face = cast ? 'cast' : 'enamel';
  const { span, em } = typeRun(text, face);
  return {
    at: at
      .clone()
      .multiply(new THREE.Matrix4().makeTranslation(0, y, 0))
      .scale(new THREE.Vector3((width * em) / span, cap * 1.35, 1)),
    lines: [text],
    face,
    relief: cast ? 'raised' : 'paint',
    gilded: cast && ink === '#77797d',
    ink,
    stone: '#efeee9',
    w: (2 * span) / em,
    h: 1 / (0.86 * 0.84),
    x: 0,
    y: 0,
    z: -0.002,
  };
}

export function castLines(plate: (typeof historic)[number], at: THREE.Matrix4): Written[] {
  const i = historic.indexOf(plate);
  const width = [
    [0.27, 0.617, 0.2],
    [0.31, 0.576, 0.24],
    [0.29, 0.624, 0.24],
    [0.53, 0.46, 0.21],
    [0.31, 0.49, 0.26],
    [0.32, 0.565, 0.26],
  ][i];
  const ink = i === 0 ? '#951d26' : i >= 4 ? '#77797d' : '#201f1c';
  return plate.rows.map((text, j) => row(at, text, true, width[j], [0.068, 0.146, 0.072][j], [0.145, 0.005, -0.135][j], ink));
}

// First district. The notched rule is visible on Graben (furn-1.jpg),
// Am_Gestade_01.JPG, Donnergasse_01.JPG, Christinengasse_01.JPG,
// Coburgbastei_01.JPG, Dominikanerbastei_01.JPG and Drachengasse_01.JPG.
// Albertinaplatz_01.jpg has a straight rule. Both this plate and
// Dr.-Karl-Lueger-Platz_01.jpg have the following two-line setting.
export function blueRows(x: number, z: number, name: string) {
  if (name === 'Albertinaplatz' && Math.hypot(x + 101, z - 197) < 4) return ['1., Albertina-', 'platz'];
  if (name === 'Dr.-Karl-Lueger-Platz' && Math.hypot(x - 748, z + 177) < 4) return ['1., Dr.-Karl-Lueger-', 'Platz'];
  return ['1., ' + name];
}

export function blueVariant(x: number, z: number, name: string, rows: string[]) {
  if (rows[0] === '1., Albertina-') return 7;
  if (name === 'Donnergasse' || name === 'Dominikanerbastei') return 9;
  if (['Am Gestade', 'Christinengasse', 'Dr.-Karl-Lueger-Platz', 'Graben'].includes(name)) return 8;
  return 8 + (Math.abs(Math.round(x * 17 + z * 31)) % 2);
}

export function blueLines(rows: string[], at: THREE.Matrix4) {
  const cap = rows.length === 1 ? 0.088 : 0.073;
  const lengths = rows.map((text) => typeRun(text, 'enamel').span);
  const natural = (cap * 1.35) / typeRun(rows[0], 'enamel').em;
  const unit =
    rows[0] === '1., Albertina-'
      ? 0.75 / lengths[0]
      : rows[0] === '1., Graben'
        ? 0.46 / lengths[0]
        : Math.min(0.79 / Math.max(...lengths), natural);
  return rows.map((text, j) => row(at, text, false, lengths[j] * unit, cap, rows.length === 1 ? 0 : (0.5 - j) * 0.11, '#d3e5ff'));
}

// A shallow pressed shell. The glyph corners follow the same crown.
export function crown(x: number, y: number, w = 0.92, h = 0.303) {
  return 0.016 + 0.003 * (1 - ((2 * x) / w) ** 2) * (1 - ((2 * y) / h) ** 2);
}

// Variants 0–5 follow the photographs above. 7 is the straight rule
// (Albertinaplatz_01.jpg), 8 and 9 the common notched pattern.
export function plateShape(style: number, variant: number, distant = false) {
  const old = style > 0,
    w = old ? 0.68 : 0.92,
    h = old ? 0.412 : 0.303;
  if (distant) {
    // Keep the rule and colour at every scale, even on the twelve-triangle shell.
    const box = new THREE.BoxGeometry(w, h, 0.03).translate(0, 0, 0.001);
    const { normal, uv } = box.attributes;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 12 * variant + (normal.getZ(i) > 0.9 ? uv.getX(i) : 6));
    return box;
  }
  const pieces: THREE.BufferGeometry[] = [];
  const face = new THREE.PlaneGeometry(w, h, 8, 6);
  const p = face.attributes.position,
    uv = face.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    let y = p.getY(i);
    if (old && Math.abs(Math.abs(y) - h / 3) < 0.0001) y = Math.sign(y) * (h / 2 - 0.046);
    const x = p.getX(i) * (old && Math.abs(y) > h * 0.49 ? 1 - 0.092 / w : 1);
    p.setXYZ(i, x, y, crown(x, y, w, h));
    uv.setXY(i, style * 2 + x / w + 0.5, y / h + 0.5);
  }
  face.computeVertexNormals();
  pieces.push(face.toNonIndexed());
  const rim = new THREE.Shape();
  const a = w / 2,
    b = h / 2,
    c = old ? 0.046 : 0.003;
  rim.moveTo(-a + c, -b);
  for (const [x, y] of [
    [a - c, -b],
    [a, -b + c],
    [a, b - c],
    [a - c, b],
    [-a + c, b],
    [-a, b - c],
    [-a, -b + c],
  ])
    rim.lineTo(x, y);
  rim.closePath();
  const shell = new THREE.ExtrudeGeometry(rim, { depth: 0.0278, bevelSegments: 2, bevelSize: 0.002, bevelThickness: 0.002 }).translate(
    0,
    0,
    -0.014,
  );
  for (let i = 0; i < shell.attributes.uv.count; i++) shell.attributes.uv.setXY(i, 6 + style, 0);
  pieces.push(shell);
  const inset = old ? (variant >= 4 ? 0.008 : 0.011) : variant === 9 ? 0.015 : 0.019;
  const sx = a - inset,
    sy = b - inset;
  const screws = old
    ? [
        [sx, 0],
        [-sx, 0],
      ]
    : [
        [sx, sy],
        [-sx, sy],
        [sx, -sy],
        [-sx, -sy],
      ];
  if (old && variant !== 3) screws.push([0, sy], [0, -sy]);
  for (const [x, y] of screws) {
    // A rustication joint or a boss can hold one corner clear of the
    // wall. Continue each fastening behind the shell across the 100 mm
    // maximum reveal tested in check_signs.mjs. Both ends are buried.
    const shank = new THREE.CylinderGeometry(0.004, 0.004, 0.104, 6, 1, true).rotateX(Math.PI / 2);
    for (let i = 0; i < shank.attributes.uv.count; i++) shank.attributes.uv.setXY(i, 7, 0);
    pieces.push(shank.translate(x, y, -0.066).toNonIndexed());
    const screw = new THREE.SphereGeometry(0.007, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.46);
    const q = screw.attributes.position;
    for (let i = 0; i < q.count; i++) screw.attributes.uv.setXY(i, 10 + q.getX(i) / 0.007, q.getY(i) / 0.007);
    pieces.push(screw.translate(x, y, crown(x, y, w, h) - 0.0002).toNonIndexed());
  }
  const geometry = mergeGeometries(pieces);
  // One material for the entire set. Each 12-unit UV strip contains
  // the enamel, edge and screw coordinates for one pattern.
  const coords = geometry.attributes.uv;
  for (let i = 0; i < coords.count; i++) coords.setX(i, coords.getX(i) + 12 * variant);
  return geometry;
}

// Graben, reference/streets/items/street-sign/furn-1.jpg. Integrate
// the thin enamel line over the pixel before it shrinks below a pixel.
export function enamel(m: THREE.MeshStandardMaterial) {
  note(m, 'enamel');
  m.defines = { ...m.defines, USE_UV: '' };
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      /* glsl */ `
    {
      vec3 blue = vec3(.006,.011,.032), paper = vec3(.85,.836,.78);
      vec3 wine = vec3(.26,.009,.014), iron = vec3(.021,.019,.018);
      vec3 world = cameraPosition-vViewPosition*mat3(viewMatrix);
      vec2 at = vec2(dot(world.xz,vec2(.87,.58)),world.y);
      vec4 grit = texture(gGrain,at*2.4)-.5;
      vec2 footprint = max(fwidth(vUv),vec2(.00001));
      float pattern = floor((vUv.x+.01)/12.);
      vec2 local = vUv-vec2(pattern*12.,0.);
      if (pattern >= 7.) {
        blue = pattern == 9. ? vec3(.004,.01,.044) : pattern == 7. ? vec3(.023,.042,.116) : vec3(.002,.019,.109);
        paper = vec3(.65,.79,1.);
      } else if (pattern >= 4.) iron = vec3(.139,.154,.178);
      if (pattern == 1.) { paper *= vec3(.85,.73,.58); wine = vec3(.24,.067,.047); }
      if (pattern == 2. || pattern == 5.) paper *= .8;
      vec3 pigment;
      if (local.x >= 9.) {
        vec2 d = local-vec2(10.,0.);
        float slot = abs(dot(d,vec2(.47,.883)));
        pigment = mix(vec3(.18,.17,.15),vec3(.04),clamp(.5+(.12-slot)/length(footprint),0.,1.)*(1.-smoothstep(.5,.84,length(d))));
      } else if (local.x >= 5.5) {
        pigment = local.x > 7.5 ? wine : local.x > 6.5 ? iron : blue;
      } else {
        bool old = local.x > 1.5;
        vec2 dims = old ? vec2(680.,412.) : vec2(920.,303.);
        vec2 u = vec2(mod(local.x,2.),local.y);
        vec2 corner = min(u,1.-u)*dims;
        float edge = min(corner.x,corner.y);
        float px = max(footprint.x*dims.x,footprint.y*dims.y);
        vec2 screw;
        if (old) {
          edge = min(edge,(corner.x+corner.y-46.)*.7071);
          float rim = pattern >= 4. ? 16. : pattern == 3. ? 19. : 22.;
          pigment = mix(paper,local.x > 3.5 ? wine : iron,clamp(.5+(rim-edge)/px,0.,1.));
          float inset = pattern >= 4. ? 8. : 11.;
          screw = (u-.5)*dims - (corner.x<corner.y || pattern==3. ? vec2(sign(u.x-.5)*(340.-inset),0.) : vec2(0.,sign(u.y-.5)*(206.-inset)));
        } else {
          vec2 q = corner-24.;
          float dist = max(q.x,q.y) > 35. ? abs(min(q.x,q.y)) :
            min(q.x,q.y) < 0. ? length(vec2(min(q.x,q.y),max(q.x,q.y)-35.)) : abs(length(q)-35.);
          if (pattern==7.) dist = abs(edge-20.);
          float ink = clamp(.5+(2.3-dist)/px,0.,1.)-clamp(.5+(-2.3-dist)/px,0.,1.);
          pigment = mix(blue,paper,ink);
          screw = (corner-(pattern==9. ? 15. : 19.))*sign(.5-u);
        }
        float wear = 1.-smoothstep(1.,6.,px);
        float chips = smoothstep(.11,.35,grit.g+.4*grit.r)*(1.-smoothstep(6.,11.,length(screw)));
        float run = (1.-smoothstep(.4,2.7,abs(screw.x+grit.r*2.)))*smoothstep(3.,9.,-screw.y)*(1.-smoothstep(9.,36.,-screw.y));
        float fleck = smoothstep(.17,.4,grit.b+.53*grit.g)*(1.-smoothstep(1.,7.,edge));
        float tarnish = pattern==5. || pattern==7. ? 1.-smoothstep(0.,70.,u.y*dims.y) : 0.;
        pigment = mix(pigment,vec3(.18,.064,.029),wear*(.57*chips+.32*run+.8*fleck));
        pigment *= 1.-tarnish*(.21+.38*grit.r);
      }
      diffuseColor.rgb *= pigment*(1.+.065*grit.g);
    }
    `,
    );
  };
  return m;
}
