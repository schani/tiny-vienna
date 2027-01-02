import * as THREE from 'three';

export const NEAR = 130;
// The eye can be anywhere in a 6 m square, at a height rounded to 1.5 m.
const slack = 6;

/** Physical display pixels, including DPR but excluding supersampling. */
export const streetFocal = (camera: THREE.PerspectiveCamera, height: number) => height * camera.projectionMatrix.elements[5] / 2;

export function switchDistance(error: number, focal: number): number {
  return Math.min(NEAR, Math.max(60, error * focal));
}

export interface StreetEye { x: number; z: number; focal: number }

/** Horizontal distance from the eye to the nearest edge of a box. */
export function boxEdge({ min, max }: THREE.Box3, { x, z }: StreetEye): number {
  return Math.hypot(Math.max(0, min.x - x, x - max.x), Math.max(0, min.z - z, z - max.z));
}

/** Decide at the centre, limiting the offset from the nearest wall for
 * long complexes. A whole eye cell of hysteresis keeps a step reversible. */
export function coarsePiece(box: THREE.Box3, error: number, previous: boolean, eye: StreetEye): boolean {
  const { min, max } = box;
  const edge = boxEdge(box, eye);
  const distance = Math.min(edge + 16, Math.hypot((min.x + max.x) / 2 - eye.x, (min.z + max.z) / 2 - eye.z));
  return distance > switchDistance(error, eye.focal) + (previous ? 0 : slack);
}

/** Distance-based kerb band on foot: 5-strip bevel up to ~30 m, 2-strip
 * kerb while at least a pixel tall, retaining walls kept beyond. */
export function kerbBand(box: THREE.Box3, prevFar: boolean, prevGone: boolean, eye: StreetEye): { far: boolean; gone: boolean } {
  const edge = boxEdge(box, eye);
  const far = edge > Math.max(30, 0.02 * eye.focal) + (prevFar ? 0 : slack);
  const gone = edge > Math.max(NEAR, 0.14 * eye.focal) + (prevGone ? 0 : slack);
  return { far, gone };
}

/** The split between cameras is a plane, not a circle on the ground.
 * Its corners can be much further than 130 m from the eye. Keep ordinary
 * detail out there, but let the close camera draw it up to the split. */
export function cornerReach(camera: THREE.PerspectiveCamera): number {
  const p = camera.projectionMatrix.elements;
  return NEAR * Math.hypot(1, (1 + Math.abs(p[8])) / p[0], (1 + Math.abs(p[9])) / p[5]) + slack;
}

export const closeShape = (d: number, r: number) => d - r < NEAR + slack;
export const beyondPlane = (d: number, dy: number, r: number) => Math.hypot(d, dy) + r > NEAR - slack;

// For a pitched camera a point can be anywhere inside a cone about
// the sight line. Keep the horizontal allowance for its height above
// the pavement, for rounding the heading to 22.5° and for the eye cell.
export function streetCone(camera: THREE.PerspectiveCamera) {
  const p = camera.projectionMatrix.elements;
  const wide = (1 + Math.abs(p[8])) / p[0];
  const diagonal = Math.hypot(wide, (1 + Math.abs(p[9])) / p[5]);
  const side = Math.cos(Math.atan(wide) + Math.PI / 16);
  return (dx: number, dz: number, dy: number, radius: number, fx: number, fz: number) => {
    const d = Math.hypot(dx, dz);
    const margin = radius + slack;
    if (d - radius < 14 || d < (Math.abs(dy) + margin) * diagonal + margin) return true;
    return dx * fx + dz * fz > side * d - 1.3 * margin - wide * Math.abs(dy);
  };
}

/** Same angular test for individual objects and for the cells that contain
 * instances. A cell has no height, so a roof ornament can be high above it. */
export function streetObjects(cone: ReturnType<typeof streetCone>, spot: THREE.Vector3, fx: number, fz: number) {
  return (x: number, z: number, r: number, top?: number) => {
    const dx = x - spot.x, dz = z - spot.z;
    return Math.hypot(dx, dz) - r < 40 + 105 * r && (top === undefined || cone(dx, dz, top - spot.y, r, fx, fz));
  };
}

const spheres = new WeakMap<THREE.BufferGeometry, THREE.Sphere>();
const ball = new THREE.Sphere();
/** does a mesh touch part of a picture? */
export function inRegion(
  layer: { camera: THREE.OrthographicCamera; w: number; h: number },
  region: { x: number; y: number; w: number; h: number },
): (m: THREE.Mesh) => boolean {
  const { camera, w, h } = layer;
  const across = (w / 2) * camera.projectionMatrix.elements[0],
    upright = (h / 2) * camera.projectionMatrix.elements[5];
  return (m) => {
    if (!m.frustumCulled) return true;
    let s = spheres.get(m.geometry);
    if (!s) {
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      spheres.set(m.geometry, (s = m.geometry.boundingSphere!));
    }
    ball.copy(s).applyMatrix4(m.matrixWorld);
    const r = ball.radius;
    ball.center.project(camera);
    const x = ((ball.center.x + 1) / 2) * w,
      y = ((ball.center.y + 1) / 2) * h;
    return (
      x > region.x - r * across &&
      x < region.x + region.w + r * across &&
      y > region.y - r * upright &&
      y < region.y + region.h + r * upright
    );
  };
}
