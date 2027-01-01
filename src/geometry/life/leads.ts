import * as THREE from 'three';
import { P, POSE } from './bodyMesh';
import { jointsOf } from './citizens';
import { SKELETONS } from './figures';
import type { Walker } from './walker';

// The cord is thinner than a pixel on the map. One dynamic mesh for all
// the dogs in a street view, drawn only while both ends are visible.
const SEGMENTS = 8;
export function makeLeads(group: THREE.Group, capacity: number) {
  const geometry = new THREE.BufferGeometry();
  const vertices = new THREE.BufferAttribute(new Float32Array(capacity * (SEGMENTS+1) * 9), 3).setUsage(THREE.DynamicDrawUsage);
  const index: number[] = [];
  for (let i = 0; i < capacity; i++) for (let k = 0; k < SEGMENTS; k++) {
    const o = (i * (SEGMENTS+1) + k) * 3;
    for (let j = 0; j < 3; j++) {
      const a = o+j, b = o+(j+1)%3;
      index.push(a, b, a+3, b, b+3, a+3);
    }
  }
  geometry.setAttribute('position', vertices);
  geometry.setIndex(index);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: 0x513927, side: THREE.DoubleSide }));
  mesh.name = 'dog leads';
  mesh.castShadow = true;
  mesh.frustumCulled = mesh.visible = false;
  group.add(mesh);
  let count = 0;
  const from = new THREE.Vector3(), to = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  function connect(w: Walker, x: number, y: number, z: number) {
    if (w.here < .1) return;
    const {p,look} = w.mesh, o = w.slot * POSE;
    const j = jointsOf(look[w.slot*8+2] >>> 24), body = SKELETONS[w.kind];
    // Follow the left arm as in bArm, whose bend stays in the sagittal
    // plane in the lead pose. Use the actual shoulder and wrist of the scan.
    const sx = j?.shoulder[0] ?? body.shoulderX, sy = j?.shoulder[1] ?? body.shoulder;
    const elbow = j?.elbow ?? body.elbow, hand = j?.wrist ?? body.wrist;
    const upper = sy - elbow, lower = elbow - hand + .09;
    const u = p[o+P.LA], f = u + p[o+P.LE];
    const twist = .16 * THREE.MathUtils.clamp(p[o+P.LZ] - p[o+P.RZ], -1, 1);
    const lean = p[o+P.LEAN], hip = body.hip;
    const side = -sx - .055 * (upper + lower) + .04;
    const height = sy - Math.cos(u)*upper - Math.cos(f)*lower;
    const forward = (j?.shoulder[2] ?? 0) + Math.sin(u)*upper + Math.sin(f)*lower;
    const dx = side + forward*twist + p[o+P.SWAY], dz = forward - side*twist + (height-hip)*lean;
    const s = p[o+P.SIN], c = p[o+P.COS];
    from.set(w.x + (dx*c + dz*s)*w.size, p[o+P.Y] + (height-forward*lean-p[o+P.DROP])*w.size, w.z + (dz*c - dx*s)*w.size);
    to.set(x,y,z);
    const length = from.distanceTo(to);
    const sag = Math.min(.26, Math.max(0, 1.3-length)*.45);
    a.subVectors(to,from).normalize();
    b.set(-a.z,0,a.x).normalize().multiplyScalar(.007*w.here);
    a.crossVectors(a,b);
    for (let k=0; k<=SEGMENTS; k++) {
      const t=k/SEGMENTS;
      for (let j=0; j<3; j++) {
        const d = j===0 ? 1 : -.5, e = j===0 ? 0 : j===1 ? .866 : -.866;
        vertices.setXYZ((count*(SEGMENTS+1)+k)*3+j,
          from.x + (x-from.x)*t + d*a.x + e*b.x,
          from.y + (y-from.y)*t - sag*4*t*(1-t) + d*a.y,
          from.z + (z-from.z)*t + d*a.z + e*b.z);
      }
    }
    count++;
  }
  function send() {
    mesh.visible = count > 0;
    if (!count) return;
    geometry.setDrawRange(0,count*SEGMENTS*18);
    vertices.clearUpdateRanges();
    vertices.addUpdateRange(0,count*(SEGMENTS+1)*9);
    vertices.needsUpdate = true;
    count = 0;
  }
  return {connect,send};
}
