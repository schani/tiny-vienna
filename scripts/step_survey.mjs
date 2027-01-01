// A mapped line is not necessarily a walking lane. Station entrances
// often have an escalator, rail and staircase in the same OSM way. Match
// against the actual surveyed flights, then test the lanes independently
// in check_stairwells.mjs. Keep the unfiltered OSM count in check_gates.
export function stepSurvey(ways, ss, M, trace, list, ground) {
  const entrances = ss.stairwells.map((s) => ({ name: s.name, ...M.approach(s, ss.pavilions) }));
  const counts = new Map();
  for (const [id, [a, b], indoor] of ways) {
    if (M.edgeDepth(...a) < 0 || M.edgeDepth(...b) < 0) continue;
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = Math.hypot(dx, dz);
    const n = Math.max(1, Math.ceil(len / 0.25));
    const at = (t, side = 0) => [a[0] + dx * t - (dz * side) / len, a[1] + dz * t + (dx * side) / len];

    const row = [...Array(n + 1)].map((_, i) => at(i / n));
    const entrance = entrances.find(
      ({ flights }) =>
        row.filter((p) =>
          flights.some((f) => {
            const [along, across] = f.local(...p);
            return along >= -1 && along <= f.length + 1 && Math.abs(across) <= f.width / 2 + 0.55;
          }),
        ).length >
        n / 2,
    );
    const group = entrance ? 'entrance' : indoor ? 'indoors' : 'outdoors';
    if (!counts.has(group)) counts.set(group, { total: 0, direct: 0, beside: 0, blocked: 0 });
    const count = counts.get(group);
    count.total++;
    const stop = trace(a, b) ?? trace(b, a);
    if (!stop) {
      count.direct++;
      continue;
    }
    const beside = [0.5, -0.5, 1, -1].find((shift) => !trace(at(0, shift), at(1, shift)) && !trace(at(1, shift), at(0, shift)));
    if (beside) count.beside++;
    else count.blocked++;
    if (list) {
      const levels = new Set(row.map((p) => M.belowAt(...p)?.kind ?? 'street'));
      console.log('flight', id, group, entrance?.name ?? '', stop[0], beside ?? 'blocked', [...levels].join('/'));
    }
  }
  for (const [group, count] of counts) console.log('Stair survey', group, count);
  // Keep the walker's position and height through bends and landings.
  // First and last points lie on the approaches, clear of the first riser.
  // Several OSM lines lead over the railings between arches. Follow the
  // surveyed approaches in check_flights.mjs and test the vertical change.
  const burg = (x, z) => [-379.86 + x * 0.74571 + z * 0.66628, 72.92 - x * 0.66628 + z * 0.74571];
  const rathaus = (x, z) => [-871 + x * 0.19219 + z * 0.98136, -514 - x * 0.98136 + z * 0.19219];
  const paths = [
    // Between the handrail and the quay wall. The OSM line itself hits
    // the wall where the last treads turn onto the landing.
    ['Marienbrücke (133677637)', 5.8, [[521.8538, -680.4155], [507.3038, -688.5555]]],
    [
      'Blutgasse 3 (345867064)',
      1,
      [
        [346.84, -164.26],
        [350.06, -168.75],
        [343.28, -173.75],
      ],
    ],
    ...[
      ['garden', 0, 58.8],
      ['west', -40.3, 50],
      ['east', 41.3, 50],
    ].map(([name, x, z]) => ['Neue Burg ' + name, 1.8, [burg(x, z + Math.sign(z) * 1.5), burg(x, z - Math.sign(z) * 5.5)]]),
    ...[-13, 13].map((x) => ['Rathaus park stair ' + x, 0.8, [rathaus(x, 8), rathaus(x, 1.6)]]),
    ['Neue Burg square', 1.8, [burg(0, -27.8), burg(0, -18)]],
    ...[-1, 1].map((side) => [
      'Palmenhaus ' + side,
      2.9,
      [
        [side * 11.5 - 16.95, 28.6],
        [side * 11.5 - 16.95, 20.3],
        [-16.95, 20.3],
        [-16.95, 16],
      ].map(M.toWorld),
    ]),
    ['Tiefer Graben to Hohe Brücke', 8, [M.bridge(2, 13), M.bridge(2, 6.8), M.bridge(21, 6.8)]],
    ['Maria am Gestade west door (1237034863)', 1.2, [M.porchAt(0, 5.5), M.porchAt(0, -0.7)]],
    [
      'Schottengasse (29067238)',
      5,
      [
        [-541.13, -757.58],
        [-534.62, -748.86],
      ],
    ],
    [
      'Mölker Steig (29067252)',
      5.6,
      [
        [-511.77, -731.77],
        [-522.93, -726.17],
      ],
    ],
    [
      'Befreiung der Quelle (26757453, 82204175)',
      0,
      [
        [788.6, 142.95],
        [791.4, 144.1],
        [793.4, 144.37],
        [795.15, 144.05],
        [796.8, 143.25],
        [798.1, 141.7],
        [798.6, 139.7],
        [798.6, 137.55],
        [798, 135.65],
        [796.45, 134.22],
        [794.6, 133.9],
        [792.1, 133.6],
      ],
    ],
    [
      'Hanuschgasse (256823928)', 6.8, [[-161.3, 173.2], [-174.52, 156.7]],
    ],
    [
      'Hanuschgasse drive', 6.8, [[-166.15, 176.8], [-225.9, 102.1]],
    ],
    [
      'Albertina (29065324)',
      8,
      [
        [-114.41, 151.65],
        [-105.45, 175.48],
      ],
    ],
  ];
  let failures = 0;
  for (const [label, rise, path] of paths) {
    if (rise && ground(...path.at(-1)) - ground(...path[0]) < rise) {
      console.error(label, 'missing rise');
      failures++;
    }
    for (const route of [path, [...path].reverse()]) {
      for (let i = 1; i < route.length; i++) {
        const hit = trace(route[i - 1], route[i], i > 1, 0.4);
        if (hit) {
          console.error(label, route[i], hit);
          failures++;
          break;
        }
      }
    }
  }
  console.log(paths.length * 2, 'stair walks,', failures, 'failures');
  return failures;
}
