// The sales room. Patterned cement tiles, gilt joinery and painted panels.
Mat lilac = rgb(0xac8aab), mint = rgb(0xaccaaf), blush = rgb(0xe5b7b9), lavender = rgb(0x8962a2),
    porcelain = rgb(0xfff6e1, .13, .09), gilt = rgb(0xcba257, .6, .12, 1);
Mat papers[] = {mint, blush, cream, lilac, rgb(0xc9d49f), lavender, rgb(0xc38853)};
float repeat(float x) { return x - floorf(x) - .5f; }
V tile(V p) {
  float x = abs(repeat(p.x / .313f)), y = abs(repeat(p.z / .313f));
  if (max(x, y) > .495)
    return dark.c;
  float r = hypotf(x, y), d = x + y;
  if (d > .76f)
    return d > .807f ? (d > .91f ? cream.c : lilac.c * .68f) : wood.c;
  if (d > .708f || max(x, y) > .458f)
    return rgb(0xb47748).c;
  if (d > .682f || max(x, y) > .432f)
    return rgb(0x78737b).c;
  float t = atan2f(y, x);
  if (r < .054f || abs(r - .33f) < .012f)
    return rgb(0xb58049).c;
  if (r < .195f + .107f * cosf(t * 8.f))
    return r < .106f ? lilac.c : rgb(0x918584).c;
  if (hypotf(x - .256f, y - .256f) < .049f)
    return wood.c;
  return cream.c;
}
V paper(V p, V tint) {
  // Cartouche and a pair of cameo medallions on each box.
  float u = repeat(p.x / .17f), v = repeat(p.z / .115f);
  if (max(abs(u), abs(v)) > .412f && max(abs(u), abs(v)) < .433f)
    return gilt.c;
  float r = hypotf((abs(u) - .124f) * 1.34f, v);
  if (r < .134f)
    return r > .105f ? gold.c : choc.c;
  if (abs(u) < .3f && abs(v + .26f) < .033f && sin(517 * p.x) > .05f)
    return wood.c;
  return tint;
}
void label(V p, float scale = 1) {
  box(p, .137 * scale, .158 * scale, .006, white);
  for (float sign : {-1.f, 1.f}) {
    box(p + X * (sign * .063 * scale) - Z * .003, .0015, .147 * scale, .002, gold);
    box(p + Y * (sign * .073 * scale) - Z * .003, .127 * scale, .0015, .002, gold);
  }
  ball(p + Y * (.041 * scale) - Z * .004, .016 * scale, wood, 10, {1, .9, .1});
  for (int i = 0; i < 5; i++) {
    float w = (.066f + rnd() * .042f) * scale;
    for (int k = 0; k < 13; k++)
      box(p + X * ((k - 6) * w / 13) + Y * ((.011 - i * .013) * scale) - Z * .004, w * (.03 + .04 * rnd()),
          (.002 + .004 * rnd()) * scale, .001, dark);
  }
}
void pack(V p, Mat tint) {
  box(p + Y * .020, .166, .04, .108, tint);
  tint.kind = 7;
  box(p + Y * .042, .169, .013, .113, tint);
  box(p + Y * .033 - Z * .054, .166, .002, .002, gilt);
  ball(p + Y * .02 - Z * .055, .012, cream, 10, {1.8, .66, .16});
}
void stack(V p, int n, Mat tint) {
  for (int i = 0; i < n; i++)
    pack(p + Y * (.05 * i) + X * (rnd() * .009), tint);
}
void turned(V p, float height, float radius) {
  vector<pair<float, float>> points = {{0, .94},   {.04, 1},   {.09, .66}, {.13, .81}, {.22, .58}, {.67, .75},
                                       {.77, .94}, {.87, .62}, {.91, .9},  {.97, 1},   {1, 1}};
  for (auto &[y, r] : points) {
    y *= height;
    r *= radius;
  }
  lathe(p, points, wood, 20);
  for (float y : {.06f, .77f, .94f})
    ring(p + Y * (y * height), radius * .94, .005, gilt, 20);
}
void vase(V p, float size = 1) {
  lathe(p,
        {{0, 0},
         {0, .126},
         {.02, .13},
         {.06, .091},
         {.12, .09},
         {.17, .16},
         {.34, .18},
         {.39, .141},
         {.43, .156}},
        porcelain);
  ring(p + Y * .418, .155, .008, gilt);
  for (int i = 0; i < 33; i++) {
    V dir = radial(2.39996 * i);
    float reach = (.15 + .32 * rnd()) * size;
    V stem = p + Y * .33, tip = p + dir * reach + Y * ((.53 + .5 * rnd()) * size);
    rod(stem, tip, .005, rgb(0x4d591e), 5);
    for (int j = 0; j < 3; j++) {
      V n = tip - dir * .11 - Y * (j * .063);
      flower(n, unit(dir + Y), .09, rgb(j % 2 ? 0x33441c : 0x597132), 4);
    }
    for (int j = 0; j < 66; j++) {
      float t = j / 66.f;
      V q = tip + (dir * .19 + Y * .14) * t + randomDir() * (.068 - .04 * t);
      Mat m = rgb(rnd() > .45 ? 0x955a9b : 0xb27dc3);
      m.c = m.c * (.6 + rnd() * .9);
      flower(q, unit(q - tip + randomDir() * .1), .021, m, 5);
    }
  }
}
void sweets(V p) {
  rod(p, p + Y * .62, .012, brass, 12);
  for (int j = 0; j < 3; j++) {
    float r = .187 - .037 * j;
    V q = p + Y * (.095 + j * .204);
    lathe(q, {{0, 0}, {0, r}, {.01, r + .005}, {.021, r + .006}, {.014, r - .01}, {.014, 0}}, porcelain, 44);
    ring(q + Y * .017, r + .005, .003, gilt, 44);
    for (int i = 0; i < 13 - j * 3; i++) {
      V a = q + radial(tau * i / (13 - j * 3)) * (r - .039) + Y * .046;
      ball(a, .033, j % 2 ? pink : blush, 10, {1, .7, 1});
      ball(a + Y * .022, .011, cream, 6);
    }
  }
  ball(p + Y * .638, .027, brass, 12);
}
void parcel(V p, int i) {
  Mat m = i % 2 ? lavender : gold;
  lathe(p, {{0, .057}, {.08, .064}, {.144, .032}, {.187, .076}}, glass, 9);
  for (int j = 0; j < 10; j++) {
    ball(p + Y * (.022 + j * .009) + radial(2.4 * j) * .03, .022, j % 3 ? choc : cream, 8);
    rod(p + radial(j * .628) * .057, p + Y * .147 + radial(j * .628) * .029, .0015, porcelain, 3);
  }
  ring(p + Y * .14, .034, .008, m, 14);
  for (float s : {-1.f, 1.f}) {
    V a = p + Y * .139 - Z * .035;
    rod(a, a + X * (s * .068) + Y * .031, .008, m);
    rod(a, a + X * (s * .038) - Y * .085, .009, m);
  }
}
void roundTable(V p) {
  for (float h : {.085f, .46f, .883f}) {
    V c = p + Y * h;
    lathe(c,
          {{-.067, 0},
           {-.067, .696},
           {-.056, .703},
           {-.047, .694},
           {-.015, .696},
           {-.009, .715},
           {.002, .718},
           {.011, .703},
           {.011, 0}},
          wood, 112);
    for (float y : {-.053f, -.011f, .003f})
      ring(c + Y * y, .709, .004, gilt, 112);
  }
  for (int i = 0; i < 8; i++)
    turned(p + radial(i * pi / 4) * .606, .843, .046);
  for (int i = 0; i < 6; i++)
    for (int k = 0; k < 3; k++) {
      V a = p + X * ((i - 2.5) * .174) + Z * (-.39 + k * .137);
      stack(a + Y * .473, 2 + int(rnd() * 4), papers[(i + k) % 6]);
      stack(a + Y * .899, 1 + int(rnd() * 4), papers[i % 6]);
    }
  for (int i = 0; i < 8; i++)
    parcel(p + Y * .896 + radial(-pi + .35 + i * .34) * .586, i);
  for (int i = 0; i < 7; i++)
    stack(p + Y * .474 + radial(-pi + .51 + i * .35) * .525, 3, papers[(i + 3) % 6]);
  label(p + V{.14, 1.07, -.39});
  sweets(p + V{.145, .9, .206});
}
void counter(V p, float width, int count) {
  box(p + Y * .468, width, .933, .79, dark);
  for (int i = 0; i < count; i++) {
    float w = width / count;
    V a = p + Y * .453 + X * (w * (i - (count - 1) * .5)) - Z * .4;
    box(a, w - .06, .675, .026, wood);
    box(a - Z * .013, w - .098, .626, .018, gilt);
    box(a - Z * .023, w - .114, .605, .009, lilac);
  }
  for (float y : {.05f, .82f, .91f}) {
    box(p + Y * y, width + .043, .042, .862, wood);
    box(p + Y * (y + .013) - Z * .436, width + .038, .004, .013, gilt);
  }
  box(p + Y * .96, width + .06, .052, .87, marble);
}
void shopStand(V p) {
  for (int j = 0; j < 3; j++) {
    V q = p + Y * (j * .26) + Z * (j * .198);
    box(q, 1.64, .067, .371, wood);
    box(q - Z * .187, 1.628, .006, .008, gilt);
    for (float x : {-.739f, .739f})
      turned(q + X * x - Y * .266, .245, .033);
    for (int k = 0; k < 10; k++) {
      V a = q + X * ((k - 4.5) * .159) + Y * .035;
      if (j == 2)
        parcel(a, k);
      else {
        Mat m = j ? choc : papers[(k + 3) % 7];
        for (int l = 0; l < 2 + (k % 3); l++) {
          V b = a + Y * (l * .025);
          box(b, .144, .023, .237, m);
          box(b - Z * .12, .062, .011, .002, cream);
          box(b + Y * .012, .124, .006, .014, gold);
        }
      }
    }
    for (int k = -1; k <= 1; k++)
      label(q + V{float(k) * .565f, .081, -.154}, .74);
  }
}
void island() {
  chandelier({-.64, 2.57, 2.8});
  roundTable({-.385, 0, 2.66});
  counter({-2.97, 0, 2.82}, 2.04, 4);
  shopStand({-3.01, 1.02, 2.55});
  vase({-2.12, .993, 2.86}, 1.04);
  counter({2.5, 0, 2.85}, 2.34, 4);
  vase({2.89, .99, 2.87});
  sweets({1.72, .993, 2.54});
  for (int i = 0; i < 8; i++)
    stack({1.99f + .187f * i, .987, 2.63}, 1 + int(rnd() * 4), papers[i % 6]);
  label({2.64, 1.13, 2.5});
  // The long chocolate souvenir spoon
  V p{2.36, 1, 2.87};
  box(p + Y * .525, .176, 1.02, .069, choc, .027);
  ball(p + Y * 1.03, .127, choc, 32, {1, 1.73, .53});
  for (int k = 0; k < 5; k++)
    for (int i = 0; i < 25; i++) {
      float t = i * tau / 25;
      V a = p + V{.025f * cosf(t), .337f + .119f * k + .061f * sinf(t), -.036f};
      ball(a, .0048, cream, 6);
    }
}
void console(V p) {
  for (float s : {-1.f, 1.f}) {
    V last = p;
    for (int k = 0; k < 39; k++) {
      float a = k * .21, r = .193 * (1 - k / 44.f);
      V q = p + V{s * (.175f + r * sinf(a)), .039f + r * cosf(a), -.04f};
      rod(last, q, .032, cream);
      rod(last - Z * .033, q - Z * .033, .006, leaf);
      last = q;
      if (k % 4 == 0)
        flower(q - Z * .028, Z * (-1), .037, white, 6);
    }
  }
  flower(p - Z * .091, Z * (-1), .132, cream, 12);
  flower(p - Z * .111, Z * (-1), .086, gilt, 10);
}
void sconce(V p) {
  ball(p, .123, gilt, 18, {.58, 1.53, .41});
  rod(p, p - Z * .183, .023, brass);
  lathe(p - Z * .184, {{-.12, 0}, {-.09, .045}, {-.05, .017}, {0, .043}, {.06, .072}, {.069, .01}}, gilt, 20);
  ball(p - Z * .183 + Y * .14, .063, bulb, 16, {1, 1.39, 1});
}
vector<pair<int,int>> rearGoods;
void salon() {
  box({0, -.06, 3}, 9, .12, 6, rgb(0xdddddd, .083, .085, 6));
  box({0, 4.16, 3}, 9, .12, 6, cream);
  for (float s : {-1.f, 1.f}) {
    box({s * 4.02f, 2.03, 2.7}, .044, 4.14, 6, cream);
    for (int j = 0; j < 4; j++) {
      float z = .85 + j * 1.32;
      box({s * 3.98f, 2.28, z}, .055, 2.68, 1.25, gilt);
      box({s * 3.941f, 2.28, z}, .03, 2.59, 1.164, mirror);
      for (float h : {1.39f, 2.62f, 3.27f}) {
        box({s * 3.92f, h, z}, .03, .012, 1.2, brass);
        for (float t : {-.49f, 0.f, .49f}) {
          box({s * 3.92f, 2.28, z + t}, .02, 2.62, .012, gilt);
          flower({s * 3.89f, h, z + t}, X * s, .046, gilt, 8);
        }
      }
      for (float h : {1.15f, 1.58f, 2.03f}) {
        box({s * 3.79f, h, z}, .29, .012, 1.19, glass);
        box({s * 3.647f, h, z}, .013, .016, 1.19, brass);
        for (int i = 0; i < 5; i++) {
          V p{s * 3.798f, h + .006f, z - .465f + i * .225f};
          if ((j + i) % 2 == 0)
            stack(p, 2 + int(3 * rnd()), papers[(i + 2 * j) % 6]);
          else {
            lathe(p, {{0, .052}, {.026, .079}, {.208, .079}, {.239, .064}, {.263, .04}}, glass, 12);
            ball(p + Y * .274, .032, brass);
            for (int k = 0; k < 10; k++)
              ball(p + Y * (.021 + .016 * k) + radial(2.4 * k) * .039, .031, k % 3 ? pink : cream, 6);
          }
        }
      }
      box({s * 3.86f, .49, z}, .32, .98, 1.35, wood);
      box({s * 3.68f, .49, z}, .04, .69, 1.17, lilac);
      box({s * 3.78f, 1, z}, .51, .064, 1.36, marble);
      box({s * 3.83f, 2.36, z - .65f}, .286, 2.74, .097, cream);
      rod({s * 3.644f, 1, z - .65f}, {s * 3.644f, 3.63f, z - .65f}, .013, gilt);
    }
    // Ceiling perimeter relief
    for (int j = 0; j < 5; j++) {
      float y = 3.68 + .084 * j;
      box({s * (3.98f - .043f * j), y, 2.7}, .227, .088, 5.6, j % 2 ? cream : gilt);
      box({0, y, 5.4f - .032f * j}, 8.53, .087, .23, j % 2 ? cream : gilt);
    }
  }
  for (int j = 0; j < 3; j++) {
    float w = 3.4 - .093 * j;
    for (float s : {-1.f, 1.f}) {
      box({w * s, 4.075, 2.55}, .04, .068, 4.02, j == 1 ? gilt : white);
      box({0, 4.075, 2.55f + s * 2.01f}, 2 * w, .062, .045, j == 1 ? gilt : white);
    }
  }
  for (int i = 0; i < 72; i++) {
    V p = V{-.64, 4.071, 2.8} + radial(i * tau / 72) * .796;
    flower(p, Y * (-1), .081, i % 2 ? cream : gilt, 7);
  }
  ring({-.64, 4.06, 2.8}, .925, .022, gilt);
  for (int j = 0; j < 3; j++) {
    float x = -2.76 + j * 2.76;
    box({x, 2.05, 5.667}, 2.76, 4.13, .12, cream);
    box({x, 2.237, 5.53}, 2.34, 2.89, .142, gilt);
    box({x, 2.237, 5.431}, 2.242, 2.79, .066, white);
    box({x, 2.237, 5.389}, 2.19, 2.723, .065, brass);
    box({x, 2.237, 5.348}, 2.123, 2.677, .04, mirror);
    for (float u : {-.914f, -.409f, .409f, .914f}) {
      box({x + u, 2.237, 5.319}, .009, 2.698, .017, gilt);
      for (float y : {1.35f, 2.48f, 3.24f}) {
        box({x, y, 5.318}, 2.12, .009, .018, gilt);
        flower({x + u, y, 5.295}, Z * (-1), .046, gilt, 9);
      }
    }
    console({x, 3.684, 5.21});
    counter({x, 0, 4.937}, 2.715, 4);
    int start = ids.size();
    if (j == 0)
      shopStand({x, 1.037, 4.663});
    if (j == 1) {
      vase({x - .47f, .996, 4.81});
      vase({x + .47f, .996, 4.81}, .86);
      for (int i = 0; i < 10; i++)
        stack({x - .81f + i * .173f, .99, 4.62}, 1 + int(4 * rnd()), papers[i % 6]);
    }
    if (j == 2)
      for (int i = 0; i < 6; i++) {
        V p{x - .93f + .374f * i, .988, 4.716};
        if (i % 3 == 0)
          sweets(p);
        else
          cake(p, i);
      }
    rearGoods.emplace_back(start, ids.size());
  }
  for (float x : {-4.122f, -1.38f, 1.38f, 4.122f}) {
    box({x, 1.88, 5.273}, .364, 3.81, .304, white);
    for (int i = -5; i <= 5; i++)
      rod({x + i * .028f, .81, 5.121}, {x + i * .028f, 3.53, 5.121}, .011, i % 5 == 0 ? gilt : cream);
    for (float y : {.77f, .852f, 3.381f, 3.53f})
      box({x, y, 5.17}, .465, .068, .359, y > .8 ? cream : gold);
    console({x, 3.57, 5.019});
    sconce({x, 2.19, 5.035});
  }
}
