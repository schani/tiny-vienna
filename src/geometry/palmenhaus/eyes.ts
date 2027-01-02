import type { Pipeline } from '../../postprocess/pipeline';

/** The calibrated glasshouse exposures already include the lens and
 * daylight correction. Cross-fade the street meter out under the roof.
 * The same call drives the standalone photo rig and walking camera. */
export function glasshouseEyes(
  pipe: Pick<Pipeline, 'setEyes'>,
  night: number,
  inside = 1,
  within = 0,
  exposure = 1,
) {
  const street = exposure * (1 + .35 * night);
  const fixed = 1.08 + .77 * night;
  pipe.setEyes(street + (fixed - street) * inside, Math.max(inside, within), (1 - Math.max(night, within)) * (1 - inside));
}
