/**
 * Vienna clear aerosol optical depth 0.116 at 560 nm, divided by the
 * well-mixed daytime scale height (4.5–5 km), plus ~11/Mm molecular.
 * Horvath et al., doi:10.1029/2001JD001472, table 2 and figures 6–7.
 * The orthographic map uses a virtual camera and its own depth cue.
 * Fade back to the precipitation model as the weather closes in.
 */
export function opticalDepth(density: string, distance: string): string {
  return `( ${density} < 0.00055 ? ${density} * ${density} * ${distance} * ${distance} :
    mix( 0.0000354 * max( ${distance}, 0.0 ), ${density} * ${density} * ${distance} * ${distance},
         smoothstep( 0.00055, 0.00175, ${density} ) ) )`;
}
