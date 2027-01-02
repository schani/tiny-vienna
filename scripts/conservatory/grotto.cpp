// Bake the artificial tree and rock walk as a single iso-surface.
// Local X/Z relative to (-52.5,-3.85), Y in terrace coordinates.
// The two paths through the mass are subtracted last. See survey.md.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <vector>
using namespace std;
using F = float;
struct P {
  F x, y, z;
  P operator+(P q) const { return {x + q.x, y + q.y, z + q.z}; }
  P operator-(P q) const { return {x - q.x, y - q.y, z - q.z}; }
  P operator*(F t) const { return {x * t, y * t, z * t}; }
  F len() const { return sqrtf(x * x + y * y + z * z); }
};
F sq(F x) { return x * x; }
F sat(F x) { return clamp(x, 0.f, 1.f); }
F mix(F x, F y, F t) { return x + t * (y - x); }
F soft(F a, F b, F k) {
  return min(a, b) - sq(max(k - fabsf(a - b), 0.f)) * (.25f / k);
}
F cut(F a, F b, F k) { return -soft(-a, b, k); }
F randAt(uint32_t x) {
  x ^= x >> 16;
  x *= 0x7feb352d;
  x ^= x >> 15;
  x *= 0x846ca68b;
  x ^= x >> 16;
  return F(x) * 4.656613e-10f - 1;
}
F noise(F x, F y, F z) {
  int a = floorf(x), b = floorf(y), c = floorf(z);
  auto w = [](F u) { return u * u * (3 - 2 * u); };
  x = w(x - a);
  y = w(y - b);
  z = w(z - c);
  auto row = [&](uint32_t n) { return mix(randAt(n), randAt(n + 1), x); };
  auto plane = [&](int i) {
    uint32_t n = a + b * 317u + i * 57731u;
    return mix(row(n), row(n + 317), y);
  };
  return mix(plane(c), plane(c + 1), z);
}
F box(F x, F y, F z, F a, F b, F c, F r) {
  x = fabsf(x) - a + r;
  y = fabsf(y) - b + r;
  z = fabsf(z) - c + r;
  return min(max({x, y, z}), 0.f) +
         sqrtf(sq(max(0.f, x)) + sq(max(0.f, y)) + sq(max(0.f, z))) - r;
}
F segment(P p, P a, P b, F r, F end) {
  P q = p - a, d = b - a;
  F t = sat((d.x * q.x + d.y * q.y + d.z * q.z) /
            (d.x * d.x + d.y * d.y + d.z * d.z));
  return (q - d * t).len() - mix(r, end, t);
}
struct Sample {
  F distance, bark, seam, grain, wet, exposed;
};
// Bilinear repeat in the same right-handed texture frame as the shader.
unsigned char heights[2][256][256];
unsigned char diffuse[2][256][256][3];
F relief(int n, F u, F v, int channel) {
  F k = n ? 256.f : 256.f / 2.7f;
  u = u * k - .5f;
  v = v * k - .5f;
  int i = floorf(u), j = floorf(v);
  auto row = [&](int y) {
    auto at = [&](int x) {
      return channel < 0 ? heights[n][y & 255][x & 255]
                         : diffuse[n][y & 255][x & 255][channel];
    };
    return mix(at(i), at(i + 1), u - i);
  };
  return mix(row(j), row(j + 1), v - j) / 255.f - .5f;
}
F scan(P p, P normal, int n, int channel = -1) {
  auto weight = [](F x) { return sq(sq(x)); };
  F a = weight(normal.x), b = weight(normal.y), c = weight(normal.z);
  return (a * relief(n, p.z, p.y, channel) + b * relief(n, p.x, p.z, channel) +
          c * relief(n, p.x, p.y, channel)) /
         (a + b + c + 1e-10f);
}
// The raised diagonal bole ends above the root flare. Its grain runs
// across the standing trunk only where it protrudes through the bark.
F leaning(P p) {
  if (p.x > 7) return 0;
  return sat((-p.z - 1.18f) * 3.5f) * sat((p.y - 2.96f) * 3.4f);
}
// The split trunk by the nursery is separate from both bridge mouths.
// A hollow under the bark lip leaves the decayed core visible in 3f.
Sample nursery(P p, bool base) {
  F y = p.y, x = p.x - 10.75f - .067f * (y - 2),
    z = p.z + 1.06f - .052f * (y - 2);
  F r = sqrtf(x * x + z * z), foot = sat((2.13f - y) * .85f);
  F radius = .64f - .043f * y + .17f * foot;
  F d = r - radius;
  if (d > .31f || y > 6.2f) return {1};
  F a = atan2f(z, x), lateral = .78f * x - .626f * z;
  F wave = noise(3 * x, y * .8f, 3 * z);
  F flutes = sinf(a * 7 + wave + y * .18f);
  d -= .026f * wave + .156f * foot * sq(sat(flutes));
  F cap = 5.54f + .36f * noise(x * 5, 1, z * 5);
  d = max({d, .67f - y, y - cap});
  if (base) return {d};
  // Broad plates divide as they follow the grain. The primary crack
  // changes direction at a knot and rejoins the shallower lateral cut.
  F drift = noise(6 * x, y * 1.23f, 6 * z);
  F phase = 37 * a + 3.7f * wave + 1.2f * drift + sinf(a * 9 + y);
  F split = sat((cosf(phase) - .52f) * 2.1f);
  F fork = sat((cosf(phase + 3.7f * drift + .65f) - .64f) * 2.78f);
  F groove = max(split, .74f * fork);
  F grain = scan(p, {x, 0, z}, 1);
  F fibres = noise(34 * lateral, 0, 1);
  F edge = 2.84f + .19f * noise(x * 7, z * 7, 1) + .105f * fibres;
  F exposed = sat((edge - y) * 32) * sat((.49f - fabsf(lateral)) * 14) *
              sat((-.63f * x - .78f * z) * 9);
  // Leave narrow hanging splinters under the torn lip. Open the rot
  // pocket into a deeper cavity below the band of sound heartwood.
  F ends = edge - .38f + .15f * fibres + .074f * noise(56 * lateral, 0, 0);
  F core = sat((ends - y) * 38);
  F gouge = .107f + .19f * core + .038f * fibres + .035f * noise(x * 17, y * 2, z * 17);
  d += mix(.042f * groove, gouge, exposed) - .042f * grain;
  d = max(d, .67f - y);
  F shadow = exposed * (.36f * sat(-fibres) + 1.39f * core);
  return {d, 1, max(1.41f * groove, shadow), grain, foot * .32f, exposed * (1 - .86f * core)};
}
Sample field(P p, bool base = false) {
  if (p.x > 7) return nursery(p, base);
  F x = p.x, y = p.y, z = p.z;
  F side = x < 0 ? -1 : 1, u = x * side - 2.50f;
  // The bank rises in layers. Leave the 18 stair treads clear at both ends.
  F wall = box(x, y - 2.12f, z + 4.75f, 3.52f, 1.74f, 1.24f, .48f);
  F lip = box(x, y - 3.01f, z + 3.95f, 3.07f, .55f, .65f, .39f);
  F rock = soft(wall, lip, .33f);
  rock = soft(rock, box(x, y - 1.48f, z + 4.35f, 3.21f, .95f, .92f, .36f), .4f);
  // The waterfall is fed by the narrow bridge over the path, leaving
  // open sky between its lip and the diagonal log at the other end.
  const F run = x + 2.48f;
  const F arch = box(run, y - 3.38f, z + 2.46f, .73f, .456f, 1.91f, .26f);
  rock = soft(rock, arch, .39f);
  rock = soft(
      rock,
      segment(p, {-2.66f, 3.33f, -2.3f}, {-1.88f, 3.26f, -1.22f}, .45f, .32f),
      .24f);
  // Narrow fin of exposed rock between water and path. The pool side
  // wears to the waterline, the upper edge breaks into stepped shelves.
  F rim = box(x + .52f, y - 1.04f, z + 1.87f, 2.22f,
              .51f + .09f * sinf(1.91f * x), .19f, .12f);
  rock = soft(rock, rim, .12f);
  rock = soft(rock, box(x + .6f, y - .85f, z + 1.69f, 2.13f, .31f, .3f, .12f),
              .14f);
  // A dripstone shelter facing the lower path (right face of node 2).
  F niche = box(x - 1.17f, y - 1.31f, z + 4.23f, .48f, 1.51f, 1.04f, .13f);
  niche = max(niche, y - 2.81f + fabsf(x - 1.17f) * .98f +
                         .22f * max(0.f, -z - 3.74f));
  rock = cut(rock, niche, .08f);
  // The parapets grow out of the ledge and are eroded with it. Their
  // ends turn around the landings without crossing either flight.
  const F lipZ = z + (u < 0 ? 3.02f : 3.33f);
  F parapet = box(fabsf(u) - .858f, y - 4.13f, lipZ, .174f, .63f,
                  u < 0 ? 1.07f : 2.09f, .137f);
  // Tour 6r. A single outcrop on the inside of the switchback.
  F shoulder = box(x, y - 4.14f, z + 3.29f, 1.66f, .83f, .61f, .32f);
  shoulder = max(shoulder, y - 4.93f + .17f * x - .13f * (z + 3.3f));
  rock = soft(soft(rock, parapet, .12f), shoulder, .19f);
  // Baumbrücke, right face. The stone facing wraps around the turn,
  // leaving the two stair heads and the cable chase in the wall clear.
  if (z < -4.61f) {
    F crest = 5.47f + .31f * noise(1.42f * x, 0, 0) +
              .12f * noise(5.1f * x, 0, 1) + .14f * sinf(2.8f * x);
    F bank = box(x, y - 4.48f, z + 5.57f, 3.71f, 1.42f, .34f, .18f);
    bank = max(bank, y - crest + .34f * (z + 5.53f));
    rock = soft(rock, bank, .14f);
  }
  if (z < -1.55f && z > -4.42f && u > -.2f) {
    F turn = box(u - 1.38f, y - 4.21f, z + 3.12f, .64f, .94f, .80f, .51f);
    rock = soft(rock, turn + .08f * (z + 3.12f), .22f);
  }
  const F bole =
      segment(p, {.72f, 3.91f, -4.26f}, {1.91f, 4.02f, -.18f}, 1.01f, 1.08f);
  const F radial = sqrtf(sq(u) + sq(z));
  F root = sat((3.06f - y) * .43f);
  F trunk = max(radial - (1.31f + .24f * root - .033f * max(0.f, y - 3.1f)), .42f - y);
  // Tour 7 left. The standing end is splintered. The opposite stump
  // has lost most of its crown, leaving the view along the vault open.
  F top = side > 0 ? 7.13f : 5.14f;
  if (radial < 2.45f && y > 4.18f)
    top += sat((y - 4.18f) * 2) * (.47f * noise(u * 2 + side, 0, z * 2) +
                                   .32f * noise(u * 9, side, z * 9) +
                                   .15f * noise(u * 17, side, z * 17));
  trunk = max(trunk, y - top);
  if (radial < 2.7f && y < 3.34f) {
    for (int j = 0; j < 7; j++) {
      const F a = 6.283185f * (j + .16f * side) / 7;
      P v{cosf(a), 0, sinf(a)};
      trunk = soft(trunk,
                   segment({u, y, z}, v * 1.06f + P{0, 2.8f, 0},
                           v * (1.93f + .21f * cosf(13 * a)) + P{0, .76f, 0},
                           .15f, .28f),
                   .24f);
    }
  }
  // Keep the back of the diagonal log under the upper walk, lifting
  // continuously towards the mouth rather than slicing the end off.
  F ceiling = 3.736f + .97f * sat((z + 1.43f) * 1.38f);
  trunk = soft(trunk, max(bole, y - ceiling), .25f);
  // Hollow fallen tree between the two mouths, with a broken rim.
  // The photographs show solid bark sides rather than upright rails.
  if (fabsf(x) < 2.4f && y > 2.28f && y < 5.18f) {
    F shell = segment(p, {-1.74f, 4.20f, 0}, {1.74f, 4.21f, 0}, 1.015f, 1.06f);
    F lip =
        4.84f + .046f * sinf(x * 3.31f + z) + .029f * sinf(x * 7.48f + 2 * z);
    shell = max(shell, y - lip);
    trunk = soft(trunk, shell, .15f);
  }
  F mass = soft(trunk, rock, .39f);
  if (mass > .39f)
    return {mass};
  // Deep hollow and two arched doorways through each upper trunk.
  F hollow = max(radial - .995f, 3.77f - y);
  hollow =
      soft(hollow, box(u, y - 4.48f, z + .98f, .754f, 1.65f, 1.1f, .38f), .12f);
  hollow = soft(hollow, box(u + 1.1f, y - 4.61f, z, 1.14f, 1.62f, .765f, .34f),
                .13f);
  hollow = min(hollow, box(x, y - 4.51f, z, 1.69f, .75f, .751f, .135f));
  hollow = min(hollow, box(u, y - 4.91f, z + 2.48f, .738f, 1.15f, 2.56f, .08f));
  hollow = max(hollow, 3.76f - y);
  mass = cut(mass, hollow, .085f);
  F headroom = box(x, y - 1.54f, z + 2.84f, 5.45f, 1.347f, .66f, .27f);
  mass = cut(mass, headroom, .29f);
  if (base || mass > .26f)
    return {mass};
  F bark = sat(.5f + (rock - trunk) * 1.58f);
  F grain = 0, offset = 0, seam = 0, exposed = 0;
  if (mass > -.22f) {
    // The structural normal, before relief, selects the projection planes.
    auto slope = [&](P d) { return (field(p + d, true).distance - mass) * 50; };
    P normal{slope({.02f, 0, 0}), slope({0, .02f, 0}), slope({0, 0, .02f})};
    if (bark < 1)
      grain = scan(p, normal, 0);
    // Reserve the sub-centimetre crags for the sampled normal map.
    // Intersect irregular cleavage planes instead of repeating beds.
    F fold = noise(x * 1.9f, y * 1.7f, z * 2.1f);
    F strata = min(fabsf(3.2f * x + 2.6f * y - 4.1f * z + fold - 13),
                   fabsf(4.4f * x - 3.7f * y + 2.1f * z + 1.7f * fold + 8));
    F crack = sat(1 - 5 * fabsf(sinf(strata)));
    offset = -.15f * grain + .089f * fabsf(fold) + .052f * crack;
    seam = (1 - bark) * crack;
    if (y < 1.76f && z > -2.3f && z < -1.4f)
      offset *= .56f;
    if (bark > 0) {
      // Rotate the willow fibres around the horizontal bole.
      F along = leaning(p);
      P q{x, mix(y, z, along), mix(z, -y, along)};
      P t{normal.x, mix(normal.y, normal.z, along),
          mix(normal.z, -normal.y, along)};
      if (fabsf(x) < 1.63f && z > -1.06f && y > 3.02f) {
        q = {y, x, z};
        t = {normal.y, normal.x, normal.z};
      }
      F wood = scan(q, t, 1);
      // Long furrows in the weathered standing trunk follow the fibres.
      // Bow the furrows around the root flare. Keep the horizontal logs
      // in their measured scan frame.
      F angle = atan2f(z, u);
      F standing = (1 - along) * sat((fabsf(x) - 1.56f) * 4);
      // Split plates follow the flare, with occasional forks. The
      // modulation is periodic across atan2's branch cut.
      F drift = noise(1.8f * u, .63f * y, 1.8f * z);
      F phase = 67 * angle + 4.73f * drift +
                1.77f * sinf(8 * angle + side + .43f * y) +
                .39f * noise(u * 6, y * 1.8f, z * 6);
      F fissure = sat((cosf(phase) - .29f) * 1.41f);
      F fork = sat((cosf(91 * angle + 6 * drift + side) - .46f) * 1.85f);
      F split = ((.036f + .011f * noise(u * 4, y * .77f, z * 4)) * sq(fissure) +
                 .022f * fork * sat(1.2f * drift + .54f)) *
                standing;
      offset =
          mix(offset, -.056f * wood + split - .032f * standing * drift, bark);
      seam += bark * sat(12 * split);
      // Puppenkasten, facing the lower path. A torn sheet curls out
      // above a stepped shelf of orange heartwood. Cut back successively
      // deeper layers so the bottom ends of the fibres hang clear.
      if (y < 3.29f && radial > .96f && z < -.56f && bark > .5f) {
        F dx = side > 0 ? -.39f : .28f;
        F across = u * sqrtf(1 - dx * dx) + z * dx;
        F splinter =
            noise(17 * across, side, 0) + .43f * noise(35 * across, 0, side);
        F edge = fabsf(across + .037f * drift) - (side > 0 ? .47f : .34f);
        F tear = 2.69f + .19f * noise(5 * across, side, 0) + .075f * splinter +
                 .17f * side;
        F gap = sat(-edge * 16) * sat((tear - y) * 30) * sat((y - 1.07f) * 3);
        F ledge = sat((tear - .45f + .24f * splinter - y) * 26);
        F recess = .098f + .095f * ledge + .036f * splinter + .018f * drift;
        offset += gap * (recess - split) -
                  .05f * sat(1 - fabsf(tear - y - .035f) * 6) * sat(-edge * 9);
        exposed = gap * (1 - .71f * ledge);
        seam = mix(seam, .61f * ledge + .26f * sat(splinter), gap);
        // A pair of deep sockets left by broken branchlets.
        for (int i : {-1, 1}) {
          F hole =
              sq((across - i * .146f) * 16) + sq((y - 2.48f - i * .132f) * 12);
          F pit = sat(1.4f - hole) * gap;
          offset += pit * .083f;
          seam = max(seam, pit);
        }
      }
      grain = mix(grain, wood, bark);
    }
    seam = max(seam, sat(-grain * 2.2f));
  }
  F wet = max(sat((1.4f - y) * 2), sat(1.42f - fabsf(x + 1.9f) * 2) *
                                       sat((3.65f - y) * 2) * sat(z + 2.7f));
  mass += offset * mix(.44f, 1.f, sat((3.6f - y) * 3));
  // Preserve a solid bed below the boards. Both openings are continuous
  // over the full height, including where the diagonal log meets them.
  if (fabsf(u) < .692f && z < -1.25f && z > -5.04f)
    mass = max(mass, min(y - 3.765f, .692f - fabsf(u)));
  // The two door arches meet above the inside bend. A pair of box
  // cuts left a hanging spur at eye azimuth -30 degrees (tour 6f).
  // Sweep the shoulder clearance around that bend leaving the
  // broken top open to the glass. Keep the continuous bark rim below.
  if (y > 4.46f && radial < 1.92f) {
    F radialCut = sqrtf(sq(u + .79f) + sq(z + .79f));
    F corner = radialCut - .81f;
    F lower = 4.76f - y + .055f * sinf(x * 6.71f + z * 1.9f);
    mass = cut(mass, max(lower, corner), .116f);
  }
  mass = max({mass, .57f - y, -5.59f - z, fabsf(x) - 4.87f, z - 2.58f});
  // The rock cladding stops at the inside face of the limestone wall.
  if (z < -4.83f && y > 3.76f) mass = max(mass, z + 5.16f);
  return {mass, bark, seam, grain, wet, exposed};
}
struct Vertex {
  P p;
  F r, g, b, bark;
};
vector<Vertex> vertices;
vector<uint32_t> indices;
int vertex(P p) {
  auto h = field(p);
  F lichen = sat((noise(5 * p.x, 4 * p.y, 6 * p.z) +
                  .27f * noise(20 * p.x, 17 * p.y, 22 * p.z) - .22f) *
                 2);
  F drainage = sat((noise(p.x * 13, p.y * .73f, p.z * 13) +
                    .3f * noise(28 * p.x, p.y, 29 * p.z) - .21f) *
                   1.82f);
  F joint = noise(2.44f * p.x, 4.8f * p.y, 2.04f * p.z);
  // A finite difference distinguishes moss-supporting shelves from
  // faces stained only by a narrow run of lime.
  F upward = sat((field(p + P{0, .016f, 0}).distance - h.distance) * 55);
  F green = sat((.61f * h.wet + .93f * lichen + .23f * joint) * upward - .11f);
  F dark = sat(1.44f - fabsf(p.x - 1.17f) * 1.3f) * sat((-p.z - 3.7f) * 1.94f) *
           sat(3.33f - p.y);
  F light = (1 - .66f * h.wet) * (1 - .51f * h.seam) * (1 - .72f * dark) *
            (.96f + .18f * h.grain + .14f * noise(3 * p.x, 2 * p.y, 3 * p.z));
  if (p.x > 7) {
    // The outer plates face the glass. The bottom of each narrow
    // fissure receives little of the diffuse sky above the nursery.
    light *= 1.08f + .21f * h.grain - .47f * sat(h.seam);
  }
  // Sample the scans in the same frames as the displacement. Retain
  // the measured channel ratios. Fine contrast is added in the shader.
  auto gradient = [&](P d) {
    return field(p + d, true).distance - field(p - d, true).distance;
  };
  P n{gradient({.02f, 0, 0}), gradient({0, .02f, 0}), gradient({0, 0, .02f})};
  P q = p, t = n;
  if (leaning(p) > .5f) {
    q = {p.x, p.z, -p.y};
    t = {n.x, n.z, -n.y};
  }
  if (fabsf(p.x) < 1.63f && p.z > -1.06f && p.y > 3.02f) {
    q = {p.y, p.x, p.z};
    t = {n.y, n.x, n.z};
  }
  auto colour = [&](int c) {
    F stone = scan(p, n, 0, c) + .5f;
    F wood = scan(q, t, 1, c) + .5f;
    // Measured mean sRGB is (131,105,80) for Rock Face and (66,54,42)
    // for Willow. The artificial trunk in 6b measures (153,115,87).
    // Apply scalar gains to preserve each scan's channel ratios.
    return mix(stone, wood * 2.29f, h.bark) * 255;
  };
  F r = colour(0), g = colour(1), b = colour(2);
  // Pale weathered plates, interrupted by bark loss and moss on the
  // wet shoulder facing the fall. Keep the exposed fibres warm.
  F grey = (r + g + b) / 3;
  F bleach = .55f * h.bark;
  r = mix(mix(r, grey, bleach), 158, h.exposed);
  g = mix(mix(g, grey, bleach), 110, h.exposed);
  b = mix(mix(b, grey, bleach), 79, h.exposed);
  F weather = sat((3.65f - p.y) * .64f) * sat(.72f + p.z * .18f + h.wet);
  green = max(green,
              h.bark * weather * sat(lichen + .51f * joint + .48f * drainage));
  // Violet-grey artificial stone in the bridge return (6r).
  F stone = (1 - h.bark) * (1 - .64f * sat(2 * joint));
  r = mix(r, grey * 1.12f, .74f * stone);
  g = mix(g, grey * .98f, .74f * stone);
  b = mix(b, grey * 1.04f, .86f * stone);
  F lime = sat(.49f * lichen + .42f * drainage) * (1 - h.bark);
  r = mix(r, 175, lime);
  g = mix(g, 161, lime);
  b = mix(b, 156, lime);
  vertices.push_back({p, mix(r, 78, green) * light, mix(g, 92, green) * light,
                      mix(b, 45, green) * light, h.bark});
  return vertices.size() - 1;
}
// Nonuniform surface nets. Adjacent cells see the very same edges even
// where resolution changes. Only two slices of the scalar field are live.
int main() {
  if (fread(heights, 1, sizeof heights, stdin) != sizeof heights ||
      fread(diffuse, 1, sizeof diffuse, stdin) != sizeof diffuse) {
    fprintf(stderr, "Expected scans.raw on stdin (see scans.sh)\n");
    return 1;
  }
  vector<F> X, Y, Z;
  for (F x = -5; x < 5.08f;) {
    X.push_back(x);
    x += fabsf(x) < 3.93f ? .02f : .052f;
  }
  for (F x = 9.54f; x < 12.f; x += .018f) X.push_back(x);
  for (F y = .16f; y < 8.55f;) {
    Y.push_back(y);
    y += (y > .74f && y < 6.28f) ? .02f : .055f;
  }
  for (F z = -6.15f; z < 2.85f;) {
    Z.push_back(z);
    z += (z > -4.05f && z < 1.53f) ? .02f : .049f;
  }
  const int W = X.size(), H = Y.size(), N = W * H;
  vector<F> val(2 * N, 10);
  vector<int> id(2 * N, -1);
  for (int k = 0; k < (int)Z.size(); k++) {
    int layer = k % 2 * N, other = N - layer;
    for (int j = 0; j < H; j++)
      for (int i = 0; i < W; i++) {
        int n = i + j * W + layer;
        F x = X[i], y = Y[j], z = Z[k];
        // Avoid the entire empty volume above the two arch spans.
        val[n] = x > 7 ? (z < -2.38f || z > .31f ? 1 : nursery({x, y, z}, false).distance) : y > 6.05f && (z < -1.59f || z > 1.59f ||
                               fabsf(fabsf(x) - 2.5f) > 1.55f)
                     ? 1
                     : field({x, y, z}).distance;
        if (!i || !j || !k)
          continue;
        int at[8];
        F d[8];
        int mask = 0;
        for (int t = 0; t < 8; t++) {
          at[t] = n - (t & 1) - (t & 2 ? W : 0) + (t & 4 ? other - layer : 0);
          d[t] = val[at[t]];
          if (d[t] < 0)
            mask |= 1 << t;
        }
        if (!mask || mask == 255)
          continue;
        P p{};
        int count = 0;
        for (int t = 0; t < 8; t++)
          for (int e : {1, 2, 4})
            if (!(e & t) && ((d[t] < 0) != (d[t | e] < 0))) {
              F u = d[t] / (d[t] - d[t | e]);
              p = p + P{mix(x, X[i - 1],
                            t & 1    ? 1
                            : e == 1 ? u
                                     : 0),
                        mix(y, Y[j - 1],
                            t & 2    ? 1
                            : e == 2 ? u
                                     : 0),
                        mix(z, Z[k - 1],
                            t & 4    ? 1
                            : e == 4 ? u
                                     : 0)};
              count++;
            }
        id[n] = vertex(p * (1.f / count));
        for (int e : {1, 2, 4})
          if ((d[7] < 0) != (d[7 ^ e] < 0)) {
            int a = e == 4 ? 1 : e * 2, b = a == 4 ? 1 : a * 2;
            if (d[7] >= 0)
              swap(a, b);
            int A = id[at[a]], B = id[at[b]], C = id[at[a | b]];
            if (A < 0 || B < 0 || C < 0) {
              fprintf(stderr, "open at %f %f %f\n", x, y, z);
              return 2;
            }
            indices.insert(indices.end(),
                           {uint32_t(id[n]), uint32_t(A), uint32_t(C),
                            uint32_t(id[n]), uint32_t(C), uint32_t(B)});
          }
      }
  }
  uint32_t n = vertices.size();
  fwrite(&n, 4, 1, stdout);
  fwrite(vertices.data(), sizeof(Vertex), n, stdout);
  fwrite(indices.data(), 4, indices.size(), stdout);
  fprintf(stderr, "%zu samples, %u vertices, %zu triangles\n",
          X.size() * Y.size() * Z.size(), n, indices.size() / 3);
}
