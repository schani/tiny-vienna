/** Site placement and pedestrian step exclusions of the Neue Burg, kept separate so callers need not import the building geometry. */
export const ORIGIN: [number, number] = [-379.86, 72.92];
export const TURN = Math.atan2(0.66628, 0.74571);

/** steps, porches and carriage ramps in world x, z: closed to pedestrians, who walk at street level */
export const NEUE_BURG_STEPS = [
  [[-10, 0], [10, 0], [10, -23.6], [-10, -23.6]],
  [[-70, 37], [70, 37], [70, 43.8], [44, 43.8], [44, 50.2], [37, 50.2], [37, 43.8], [18.5, 43.8], [18.5, 55.4], [10, 55.4], [10, 59], [-10, 59], [-10, 55.4], [-18.5, 55.4], [-18.5, 43.8], [-37, 43.8], [-37, 50.2], [-44, 50.2], [-44, 43.8], [-70, 43.8]],
  ...[-1, 1].map((s) => [[10, -5.4], [17, -6], [25.2, -12], [31.2, -19.6], [34, -28.4], [28, -29], [25.8, -22.4], [21, -16.2], [15.2, -12.4], [10, -11.8]].map(([x, z]) => [s * x, z])),
].map((ring) => ring.map(([x, z]): [number, number] => [ORIGIN[0] + x * Math.cos(TURN) + z * Math.sin(TURN), ORIGIN[1] - x * Math.sin(TURN) + z * Math.cos(TURN)]));
