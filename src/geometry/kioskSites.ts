import type { Pt2 } from '../types';

export type Trade = 'grill' | 'doner' | 'flowers' | 'waffles' | 'loaf' | 'gift' | 'press';
// The silver and red Graben stand and the pale counter on the Ring are in
// reference/streets/{seilergasse/furn-1,kaerntner-strasse/furn-9}. Others
// without a close view use the trade in shops.json and a related fit-out.
export const fronts: Record<string, [Trade, string, string]> = {
  w326510989: ['grill', 'ccccbe', 'f3de9f'],
  w473355377: ['grill', '494f44', 'edd8ac'],
  w534722718: ['grill', '803427', 'fff0cf'],
  w330596995: ['grill', '374354', 'e8cc9d'],
  w393966934: ['grill', 'e6e1d8', '932729'],
  w689001170: ['grill', '43342c', 'ffcf7a'],
  w351409451: ['doner', '853418', 'ffdca2'],
  w351265513: ['waffles', '6d2627', 'ffe6b1'],
  w462196757: ['press', '36454a', 'd3d7be'],
  w537251665: ['grill', '123c2b', 'ffca2b'],
  w1140381276: ['grill', '184f42', 'efdfb7'],
  w1140381277: ['loaf', '5c241f', 'efd3a3'],
  w1140381278: ['flowers', '334d3f', 'f2dfc7'],
  w1140381279: ['flowers', '58664b', 'e7d5cc'],
  w1184653263: ['doner', '7f2516', 'ffc06e'],
  w1184653264: ['grill', '4a3934', 'fff3d6'],
  w1201803761: ['grill', 'ae231e', 'fff1cd'],
  w1201803762: ['grill', '11372d', 'f2c456'],
  w1414449504: ['gift', '27404b', 'ede3c4'],
  w1429933399: ['gift', '635245', 'eae2ce'],
};
// The street dataset also has seven stands outside the building inventory.
// OSM ways from scripts/raw_osm_wide.xml, relative to their centre and
// street-facing yaw in streetscape.json. The first side is the serving side.
// Cut one chord for the hatch on the round stand on the Ring.
export const outlying: Record<number, [string, Pt2[]]> = {
  171.61: ['w326510989', [[-1.564, 2.39], [1.305, 2.476], [2.886, 0.111], [1.476, -2.378], [-1.288, -2.523], [-2.814, -0.112]]],
  554.26: ['w473355377', [[1.054, 2.051], [-0.761, 1.284], [-2.422, -0.005], [-0.67, -1.422], [1.193, -1.966], [1.608, 0.067]]],
  364.07: ['w534722718', [[-1.662, 1.097], [1.335, 1.502], [1.75, 0.96], [1.951, 0.363], [1.954, -0.273], [1.744, -0.878], [1.361, -1.385], [0.84, -1.739], [0.233, -1.912], [-0.404, -1.883], [-0.99, -1.667], [-1.481, -1.268], [-1.824, -0.721], [-1.968, -0.104], [-1.914, 0.52]]],
  484.39: ['w330596995', [[1.53, 1.078], [-1.386, 1.255], [-1.525, -1.092], [1.381, -1.264]]],
  340.14: ['w393966934', [[1.702, 1.595], [-1.631, 1.656], [-1.705, -1.586], [1.65, -1.649]]],
  786.96: ['w351409451', [[0.675, 2.613], [-1.874, 1.933], [-0.675, -2.613], [1.88, -1.946]]],
  806.5: ['w689001170', [[2.006, 1.162], [-1.738, 1.527], [-2.006, -1.162], [1.738, -1.527]]],
};
