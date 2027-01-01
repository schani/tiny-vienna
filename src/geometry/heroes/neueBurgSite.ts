/** Site placement and pedestrian step exclusions of the Neue Burg, kept separate so callers need not import the building geometry. */
export const ORIGIN: [number, number] = [-379.86, 72.92];
export const TURN = Math.atan2(0.66628, 0.74571);

/** Carriage drives on Heldenplatz. In each section the first point is the wall
 * toward the front steps, the second the wall toward the colonnade. The ends
 * turn away from each other. See scripts/check_forecourts.py and the 2025
 * aerial survey, not a constant-width offset from the OSM path. */
type XZ = [number, number];
const west: [XZ, XZ][] = [
  [[10, -14.1], [10, -5.8]],
  [[14.36, -14.53], [16.82, -6]],
  [[18.38, -15.52], [22.81, -8]],
  [[21.2, -18.09], [27.71, -11.74]],
  [[22.62, -21.41], [31.4, -16.77]],
  [[22.82, -24.41], [33.2, -22.4]],
  [[21.83, -27.38], [34.48, -26.51]],
  [[19.48, -29.18], [38.21, -29.18]],
];
const east: [XZ, XZ][] = [
  [[10, -14.1], [10, -5.8]],
  [[14.39, -14.33], [16.84, -5.9]],
  [[18.47, -15.35], [22.85, -7.91]],
  [[21.51, -17.84], [27.91, -11.51]],
  [[23.25, -21.25], [31.65, -16.62]],
  [[23.5, -24.59], [33.96, -22.15]],
  [[22.07, -27.57], [35.32, -26.05]],
  [[19.48, -29.18], [38.21, -29.18]],
];

export const RAMPS = [-1, 1].map((side) => {
  const stations = side < 0 ? west : east;
  const sections = Array.from({ length: 43 }, (_, i) => {
    const j = Math.min(6, Math.floor(i / 6)), t = i / 6 - j;
    const point = (edge: number) => {
      const xy = (axis: number) => {
        const at = (k: number) => stations[Math.max(0, Math.min(7, k))][edge][axis];
        const a = at(j), b = at(j + 1), m = (b - at(j - 1)) / 2, n = (at(j + 2) - a) / 2;
        return a + t * (m + t * (3 * (b - a) - 2 * m - n + t * (m + n - 2 * (b - a))));
      };
      return [side * xy(0), xy(1)] as XZ;
    };
    return [point(0), point(1)];
  });
  return { side, sections };
});

// Heldenplatz centre line, independently of the two carriage drives.
export const SQUARE_FOOT = -26.3;
/** Steps, porches and carriage ramps in world x, z, closed to pedestrians at street level. */
export const NEUE_BURG_STEPS = [
  [[-10, 0], [10, 0], [10, SQUARE_FOOT - 0.15], [-10, SQUARE_FOOT - 0.15]],
  [[-70, 37], [70, 37], [70, 43.8], [44, 43.8], [44, 50.2], [37, 50.2], [37, 43.8], [18.5, 43.8], [18.5, 55.4], [10, 55.4], [10, 59], [-10, 59], [-10, 55.4], [-18.5, 55.4], [-18.5, 43.8], [-37, 43.8], [-37, 50.2], [-44, 50.2], [-44, 43.8], [-70, 43.8]],
  ...RAMPS.map(({ sections }) => [...sections.map(([a]) => a), ...sections.map(([, b]) => b).reverse()]),
].map((ring) => ring.map(([x, z]): [number, number] => [ORIGIN[0] + x * Math.cos(TURN) + z * Math.sin(TURN), ORIGIN[1] - x * Math.sin(TURN) + z * Math.cos(TURN)]));
