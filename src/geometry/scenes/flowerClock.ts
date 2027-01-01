import * as THREE from 'three';
import { mark } from '../../render/shading';
import { cushion } from '../flowerbeds';
import { Kit, still } from '../kit';
import { rng } from '../life/kit';
import { groundHeight } from '../terrain';
import { hedge, plantMat } from '../trees';

// FMZK circle on the path in front of the Kursalon. The dial rises away from the path.
// Commons: 20110717 Stadtpark Vienna 2488, and the spring planting photographed in April 2025.
const X = 639.96,
  Z = 232.8,
  radius = 2.32,
  tilt = 0.41;
export const clockClearing = { x: X, z: Z, r: 3.6 };

function hand(size: number, height: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.045, 0.31);
  shape.bezierCurveTo(-0.28, 0.54, 0.28, 0.54, 0.045, 0.31);
  shape.lineTo(0.045, -size * 0.52);
  shape.quadraticCurveTo(0.17, -size * 0.61, 0.06, -size * 0.78);
  shape.lineTo(0, -size);
  shape.lineTo(-0.06, -size * 0.78);
  shape.quadraticCurveTo(-0.17, -size * 0.61, -0.045, -size * 0.52);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: 0.021, bevelThickness: 0.005, bevelSize: 0.006, bevelSegments: 2, curveSegments: 8 });
  g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#edd49a', metalness: 0.42, roughness: 0.39 }));
  m.position.y = height;
  m.castShadow = m.receiveShadow = true;
  return m;
}

function crest() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const pen = c.getContext('2d')!;
  pen.fillStyle = '#a78b6e';
  pen.beginPath();
  pen.moveTo(0, 256);
  pen.lineTo(48, 154);
  pen.quadraticCurveTo(512, -25, 976, 154);
  pen.lineTo(1024, 256);
  pen.fill();
  pen.beginPath();
  pen.arc(512, 122, 121, 0, 2 * Math.PI);
  pen.fill();
  pen.fillStyle = '#312920';
  pen.font = '70px Georgia, serif';
  pen.textAlign = 'center';
  for (const [i, name] of ['UNSERE', 'GÄRTEN'].entries()) {
    pen.save();
    pen.translate(i ? 786 : 238, 177);
    pen.rotate(i ? 0.2 : -0.2);
    pen.fillText(name, 0, 0, 328);
    pen.restore();
  }
  pen.strokeStyle = '#46372a';
  pen.lineWidth = 11;
  pen.beginPath();
  pen.ellipse(512, 113, 49, 84, -0.4, 0, Math.PI * 2);
  pen.stroke();
  pen.beginPath();
  pen.ellipse(525, 108, 18, 38, 0.16, 0, Math.PI * 2);
  pen.fill();
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide });
  mark(m, 'G_CLEAN');
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 0.68), m);
  sign.position.set(0, 0.29, -1.85);
  sign.rotation.x = -tilt;
  sign.castShadow = sign.receiveShadow = true;
  return sign;
}

export function flowerClock() {
  const group = new THREE.Group(),
    dial = new THREE.Group();
  group.name = 'Blumenuhr';
  group.position.set(X, groundHeight(X, Z) + 0.23, Z);
  group.rotation.y = 2.53;
  group.add(dial);
  dial.rotation.x = tilt;
  dial.position.y = radius * Math.sin(tilt) + 0.04;
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const base = new Kit();
  // Tapered bank, with a horizontal foot beneath the entire sloping dial.
  const soil = new THREE.CylinderGeometry(radius, 2.61, 1, 64);
  const p = soil.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < 0) p.setY(i, -0.85);
    else {
      p.setY(i, dial.position.y - Math.sin(tilt) * p.getZ(i));
      p.setZ(i, p.getZ(i) * Math.cos(tilt));
    }
  }
  soil.computeVertexNormals();
  base.add(soil, '#455c2a');
  still(group, base, metal);
  const bed = new Kit()
    .cyl(2.12, 2.14, 0.035, '#674833', 0, 0.005, 0)
    .cyl(1.59, 1.6, 0.038, '#dac199', 0, 0.012, 0)
    .cyl(0.112, 0.118, 0.31, '#987439', 0, 0.17, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    bed.pad(0.066, 0.041, 0.27, 0.009, '#e5c17d', Math.sin(a) * 1.73, 0.089, -Math.cos(a) * 1.73, -a);
  }
  still(dial, bed, metal);
  const minute = hand(1.64, 0.31),
    hour = hand(1.08, 0.25);
  dial.add(crest(), minute, hour);
  // A dense clipped core under the projecting leaves, including the cut ends.
  still(group, new Kit().pad(4.74, .72, .46, .065, '#2d481a', 0, -.06, 2.25), metal);
  const rim = new THREE.Mesh(hedge(4.8, 0.8, 0.54, '#43631d', 821, 152, 0.27), plantMat());
  rim.position.set(0, -0.42, 2.25);
  rim.castShadow = rim.receiveShadow = true;
  group.add(rim);
  const R = rng(147);
  const plants: THREE.Matrix4[] = [];
  const bands: number[] = [];
  for (const [r, n] of [
    [0.41, 15],
    [0.65, 24],
    [0.93, 33],
    [1.23, 45],
    [1.47, 53],
    [1.84, 69],
    [2.025, 74],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        d = r + (R() - 0.5) * 0.072 + (r < 1.5 ? 0.107 * Math.cos(6 * a) : 0);
      if (r > 1.6 && Math.cos(a * 12) > 0.86) continue;
      const s = 0.82 + R() * 0.16;
      plants.push(
        new THREE.Matrix4()
          .makeRotationY(R() * 6.28)
          .scale(new THREE.Vector3(s, s, s))
          .setPosition(d * Math.sin(a), 0.035, -d * Math.cos(a))
      );
      bands.push(r > 1.6 ? (i % 5 === 0 ? 1 : 0) : r < 0.55 || r === 1.23 ? 2 : 3);
    }
  }
  const petals = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.86 });
  mark(petals, 'G_CLEAN');
  const flowers = new THREE.InstancedMesh(cushion(173, '#eee7e2', '#fffdfb', '#ead69e', false), petals, plants.length);
  // Allocate before unify() supplies the shared, read-only white instance tint.
  flowers.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(plants.length * 3), 3);
  flowers.name = 'Blumenuhr · Beet';
  plants.forEach((m, i) => flowers.setMatrixAt(i, m));
  flowers.receiveShadow = true;
  dial.add(flowers);
  let last = '';
  return {
    group,
    hour,
    minute,
    set(time: number, season: string) {
      const minutes = Math.round(time * 60);
      hour.rotation.y = (-minutes * Math.PI) / 360;
      minute.rotation.y = (-(minutes % 60) * Math.PI) / 30;
      if (last === season) return;
      last = season;
      const palette = season === 'spring' ? ['#723684', '#fffbec', '#863d92', '#f4d9fa'] : ['#d52c39', '#ffddd8', '#667a22', '#eee6d7'];
      flowers.visible = season !== 'winter';
      bands.forEach((b, i) => flowers.setColorAt(i, new THREE.Color(palette[b])));
      flowers.instanceColor!.needsUpdate = true;
    },
  };
}
