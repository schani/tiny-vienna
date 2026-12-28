/** Floodlights on masts and roofs round the square: place, what they aim at (cathedral's axes), width of the beam in degrees, brightness, colour. */
export type Flood = [from: [number, number, number], to: [number, number, number], wide: number, bright: number, hue: string];
const WARM = '#ffe2b4', PALE = '#fff1da', COOL = '#dfeaf2';
export const FLOODS: Flood[] = [
  [[-80, 15, -24], [-26, 24, 3], 66, 2.3, WARM], [[-76, 19, 34], [-24, 34, -2], 62, 1.5, PALE],
  [[-34, 9, 70], [-2, 17, 20], 74, 2.0, WARM], [[8, 17, 82], [22, 34, 26], 66, 1.9, PALE], [[70, 14, 66], [36, 26, 24], 70, 1.5, WARM],
  [[-16, 24, 92], [25, 84, 28], 52, 2.2, COOL], [[96, 26, 58], [26, 86, 28], 50, 1.5, COOL],
  [[96, 13, 14], [52, 18, 2], 70, 1.9, WARM], [[84, 15, -40], [50, 20, -10], 68, 1.3, PALE],
  [[-26, 11, -70], [-4, 20, -20], 74, 1.6, PALE], [[24, 15, -76], [26, 30, -26], 66, 1.6, COOL], [[-84, 27, 2], [-20, 56, 0], 46, 1.7, COOL],
];
