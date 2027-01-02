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
  // Schmerlingplatz, photo reference/landmarks/justizpalast/b7bc1851.jpg.
  // The square is 0.85 m below datum; eleven 15 cm rises lead to the
  // 0.80 m platform and the three five-riser flights start there.
  const angle = 2.296178844979287, c = Math.cos(angle), s = Math.sin(angle);
  const justice = (x, z) => [-916.16 + x * c + z * s, -65.805 - x * s + z * c];
  const paths = [
    ...[-4.02, 0, 4.02].map((x) => ['Justizpalast portico ' + x, 0.71, [justice(x, 8.1), justice(x, 3.34)]]),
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

// These OSM way/node pairs meet the baked landmark stairs. Keep the
// identities so a vanished flight cannot be masked by a new one elsewhere.
const bakedApproaches = [
  '28928257/318007277', '28928258/318007278', '28928259/318007280', '28928260/318007281',
  '28928261/318007283', '29065324/319712307', '91858420/8524702057', '91858420/3555399699',
  '96144851/1114044095', '107740161/1114044138', '107740163/1237716052', '256823928/2624554944',
  '353060498/3588407420', '353060500/3443557034', '564399594/5437938528', '564399596/5437938537',
  '1583639926/3520224256', '9331882/5316582341', '9331892/5316582198', '550448239/5316582205',
  '550448253/5316582362', '1578510187/10847124925', '1578510189/10847124923', '337691243/3447567452',
  '337691245/3447567449', '810158079/7574517261', '810158079/7574517263', '810158079/7574517264',
  '810158079/7574517265', '810158079/7574517266', '810158079/7574517267', '810158079/7574517268',
  '810158079/7574517269', '810158079/7574517270', '810158079/7574517271', '810158079/7574517272',
  '1037407855/9556610688', '1037407856/9556610712', '1037407856/9556610688',
];

// Check the actual floor under public flights and the last two metres
// before doors, at the resolution of steps.bin. An OPEN apron in the
// bake supports street level even where the building footprint is solid.
export function surveyFloors(osm, M, grid, ground, stops, list) {
  const expected = new Set(bakedApproaches);
  let surveyed = 0, approaches = 0, supported = 0, detours = 0, missing = 0;
  for (const [, id, [a, b], , stairs, start, end] of osm) {
    if ((!stairs && !start && !end) || M.edgeDepth(...a) < 0 || M.edgeDepth(...b) < 0) continue;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (stairs) surveyed++;
    if (start || end) approaches++;
    let baked = false, wall = false, gap;
    for (let j = 0, n = Math.max(1, Math.ceil(length / 0.125)); j <= n; j++) {
      const t = j / n;
      if (!stairs && !(start && t * length <= 2) && !(end && (1 - t) * length <= 2)) continue;
      const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      const floor = M.belowAt(x, z);
      if (floor?.kind === 'steps') baked = true;
      if (floor?.kind === 'wall') wall = true;
      if (!floor && !(M.belowFree(x, z, ground(x, z)) ?? grid.canWalk(x, z))) gap ??= [x, z];
    }
    // Other ways use street level or a separate model (e.g. station
    // stairs), tested by stepSurvey and the bidirectional route checks.
    if (!baked) continue;
    expected.delete(id);
    supported++;
    if (list) console.log('Baked approach', id, stairs ? 'flight' : 'door');
    if (!gap) continue;
    // A mapped centreline can run through a rail or escalator. Require
    // both a real wall in the model and a separately documented route.
    if (wall && stops[id]) {
      detours++;
      continue;
    }
    console.error('Missing baked landing', id, gap);
    missing++;
  }
  console.log('Floor survey', surveyed, 'step segments,', approaches, 'door approaches,', supported, 'on baked stairs,', detours, 'documented detours,', missing, 'gaps');
  if (expected.size) console.error('Lost baked approaches', [...expected]);
  return missing + expected.size;
}
