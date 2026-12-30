/**
 * Height in the model of a point that is to lie `up` over the street, where the street lies `d` over the foot of the model: what is lower than 0.36 m
 * sinks with a street that lies below the foot, see buildingLift in terrain.ts, but nothing rises with one above it.
 */
export const lay = (d: number, up: number): number => (d + up >= 0.36 || d >= 0 ? d + up : (up - 2.25 * d) / (1 - 6.25 * d));
