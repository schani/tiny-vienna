/** origin and turn of each church as placed in viennaChurches.ts, then of its front within it: x, z, turn */
const CHURCH = {
  peter: [[-2.42, -370.22, -49.1]],
  franz: [[341.75, -10.68, -130.5], [0.5, 27.9, 0]],
  malteser: [[87.54, 121.39, -105.7], [-0.3, 11.75, 0]],
  anna: [[147.79, 183.46, -20.6]],
  minorit: [[-460, -380, -112.2]],
  annaPorch: [[147.79, 183.46, -20.6], [-12, 7.6, 0]],
  annaSide: [[147.79, 183.46, -20.6], [13.2, 10.75, -4.95]],
  ursula: [[262.29, 182.53, 155.5], [0, 13.9, 0]],
  luther: [[-103.25, -56.56, 58.3], [-11.6, 0.65, 0]],
  reform: [[-94, -90, 55.6], [1.25, 11.6, 0]],
  augustin: [[-170, 45, 105.5], [-29.9, 6.5, 0]],
  hof: [[-110, -535, -112.2], [-1.6, 15.7, -6]],
};
/** place in the axes of a church's front: +z outward, ry in degrees */
export const inChurch = (church: keyof typeof CHURCH, x: number, y: number, z: number, ry = 0) => {
  let turn = ry;
  for (const [X, Z, t] of [...CHURCH[church]].reverse()) {
    const [c, s] = [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)];
    [x, z] = [X + x * c + z * s, Z - x * s + z * c];
    turn += t;
  }
  return { x: +x.toFixed(3), z: +z.toFixed(3), y, facing: (((180 - turn) % 360) + 360) % 360 };
};
/** the same on a wall from a to b seen from outside: x along it, z outward */
export const onWall = (a: [number, number], b: [number, number]) => (x: number, y: number, z: number, ry = 0) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), [c, s] = [(b[0] - a[0]) / l, (a[1] - b[1]) / l];
  const turn = (Math.atan2(s, c) * 180) / Math.PI + ry;
  return { x: +(a[0] + x * c + z * s).toFixed(3), z: +(a[1] - x * s + z * c).toFixed(3), y, facing: (((180 - turn) % 360) + 360) % 360 };
};
