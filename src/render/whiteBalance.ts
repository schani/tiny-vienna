import { Matrix3, Vector3 } from 'three';

type RGB = readonly [number, number, number];

// Linear sRGB → XYZ (D65) → Bradford cone responses.
const cones = new Matrix3().set(
  0.8951, 0.2664, -0.1614,
  -0.7502, 1.7135, 0.0367,
  0.0389, -0.0685, 1.0296,
).multiply(new Matrix3().set(
  0.4124564, 0.3575761, 0.1804375,
  0.2126729, 0.7151522, 0.0721750,
  0.0193339, 0.1191920, 0.9503041,
));

/** Adapt a fraction of the way from the room's white to daylight at equal luminance. */
export function bradford(white: RGB, degree: number): Matrix3 {
  const source = new Vector3(...white);
  const luminance = source.dot(new Vector3(0.2126729, 0.7151522, 0.0721750));
  const target = new Vector3().setScalar(luminance).applyMatrix3(cones);
  const gain = new Vector3(1, 1, 1).lerp(target.divide(source.applyMatrix3(cones)), degree);
  return cones.clone().invert().multiply(new Matrix3().set(
    gain.x, 0, 0,
    0, gain.y, 0,
    0, 0, gain.z,
  )).multiply(cones);
}
