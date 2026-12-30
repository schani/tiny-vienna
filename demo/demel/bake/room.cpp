// Offline renderer. Metres, Y up, Z into the shop. All geometry is generated here.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <embree3/rtcore.h>
#include <omp.h>
#include <png.h>
#include <string>
#include <vector>
#include <webp/encode.h>
using namespace mitsuba;
using namespace std;
constexpr float pi = 3.14159265f, tau = 2 * pi;
struct V {
  float x, y, z;
  V operator+(V v) const { return {x + v.x, y + v.y, z + v.z}; }
  V operator-(V v) const { return {x - v.x, y - v.y, z - v.z}; }
  V operator*(V v) const { return {x * v.x, y * v.y, z * v.z}; }
  V operator*(float s) const { return {x * s, y * s, z * s}; }
};
float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
V unit(V v) { return v * (1.f / sqrtf(max(1e-18f, dot(v, v)))); }
V Y{0, 1, 0}, X{1, 0, 0}, Z{0, 0, 1}, one{1, 1, 1};
V radial(float t) { return {cosf(t), 0, sinf(t)}; }
thread_local unsigned seed = 773;
float rnd() {
  seed = 1664525 * seed + 1013904223;
  return (seed >> 8) * (1.f / 16777216);
}
V randomDir() {
  float y = 2 * rnd() - 1;
  return radial(tau * rnd()) * sqrtf(1 - y * y) + Y * y;
}
struct Mat {
  V c;
  float spec = .04, rough = .24;
  int kind = 0;
};
Mat rgb(unsigned n, float spec = .04, float rough = .24, int kind = 0) {
  V c{float(n >> 16), float(n >> 8 & 255), float(n & 255)};
  return {c * c * (1.f / 65025), spec, rough, kind};
}
Mat gold = rgb(0xd19843, .58, .19, 1), leaf = rgb(0xf0b855, .48, .17, 1), brass = rgb(0xc18944, .86, .09, 1),
    wood = rgb(0x69301c, .085, .09, 2), dark = rgb(0x401f19, .08, .13, 2), cream = rgb(0xe8d6ae),
    white = rgb(0xfff6db), mirror = rgb(0xfaf5ed, .94, .004, 1), bulb = rgb(0xffdea3, 0, 0, 3),
    marble = rgb(0xe4d6bd, .08, .09, 4), glass = rgb(0xe7fcff, .08, .008, 5);
struct Tri {
  unsigned a, b, c;
};
vector<V> points, normals;
vector<Tri> ids;
vector<Mat> mats;
void tri(int a, int b, int c, Mat m) {
  ids.push_back({unsigned(a), unsigned(b), unsigned(c)});
  mats.push_back(m);
}
void point(V p, V n) {
  points.push_back(p);
  normals.push_back(n);
}
void quad(V a, V b, V c, V d, Mat m) {
  int i = points.size();
  V n = unit(cross(b - a, d - a));
  for (V p : {a, b, c, d})
    point(p, n);
  tri(i, i + 1, i + 2, m);
  tri(i, i + 2, i + 3, m);
}
void box(V o, float w, float h, float d, Mat m, float bevel = .003) {
  V size{w * .5f, h * .5f, d * .5f};
  float r = min({bevel, w * .25f, h * .25f, d * .25f});
  for (V a : {X, Y, Z})
    for (float s : {-1.f, 1.f}) {
      V b{a.z, a.x, a.y}, c = cross(a, b), n = a * s;
      V center = o + n * size, u = b * (size - one * r), v = c * (size - one * r);
      quad(center - u - v, center + u - v, center + u + v, center - u + v, m);
      for (float t : {-1.f, 1.f}) {
        V k = b * t * r;
        quad(center + u * t - v, center + u * t + v, center + u * t + v + k - n * r,
             center + u * t - v + k - n * r, m);
      }
    }
}
void joinRing(int first, int n, Mat m) {
  for (int i = 0; i < n; i++) {
    int a = first + i, b = first + (i + 1) % n;
    tri(a, b, b + n, m);
    tri(a, b + n, a + n, m);
  }
}
void ball(V o, float r, Mat m, int n = 8, V scale = {1, 1, 1}) {
  int k = points.size();
  for (int j = 0; j <= n / 2; j++) {
    float a = pi * (2.f * j / n - .5f);
    for (int i = 0; i < n; i++) {
      V v = Y * sinf(a) + radial(i * tau / n) * cosf(a);
      point(o + v * scale * r, unit(v * V{1 / scale.x, 1 / scale.y, 1 / scale.z}));
    }
    if (j)
      joinRing(k + (j - 1) * n, n, m);
  }
}
void rod(V a, V b, float r, Mat m, int n = 8) {
  V z = unit(b - a), x = unit(cross(z, abs(z.y) > .9 ? X : Y)), y = cross(z, x);
  int k = points.size();
  for (V p : {a, b})
    for (int i = 0; i < n; i++) {
      float t = tau * i / n;
      V d = x * cosf(t) + y * sinf(t);
      point(p + d * r, d);
    }
  joinRing(k, n, m);
}
void lathe(V o, vector<pair<float, float>> profile, Mat m, int n = 72) {
  for (unsigned j = 1; j < profile.size(); j++) {
    auto [a, r] = profile[j - 1];
    auto [b, s] = profile[j];
    int k = points.size();
    for (int h : {0, 1})
      for (int i = 0; i < n; i++) {
        V v = radial(tau * i / n);
        point(o + v * (h ? s : r) + Y * (h ? b : a), unit(v * (b - a) + Y * (r - s)));
      }
    joinRing(k, n, m);
  }
}
void ring(V o, float r, float w, Mat m, int n = 80) {
  for (int i = 0; i < n; i++)
    rod(o + radial(i * tau / n) * r, o + radial((i + 1) * tau / n) * r, w, m, 6);
}
void flower(V p, V normal, float r, Mat petal, int n = 7) {
  V u = unit(cross(normal, abs(normal.y) > .95 ? X : Y)), v = cross(u, normal);
  float a = tau * rnd();
  for (int i = 0; i < n; i++) {
    float t = a + tau * i / n;
    V dir = u * cosf(t) + v * sinf(t), side = cross(dir, normal);
    V q = p + dir * r * .61f + normal * (r * .19f);
    quad(p, q - side * (r * .36f), q + dir * (r * .48f) + normal * (r * .24f), q + side * (r * .36f), petal);
  }
  ball(p + normal * (r * .22f), r * .26f, leaf, 6);
}
Mat blue = rgb(0x316792), red = rgb(0xc91625), yellow = rgb(0xffbd36), pink = rgb(0xff8e91),
    green = rgb(0x789436), choc = rgb(0x4c1d11, .105, .047);
void egg(float x, float s, Mat icing, bool center) {
  V base{x, .71, .42};
  auto profile = vector<pair<float, float>>{
      {0, 0},       {0, .222},    {.01, .224}, {.04, .224},  {.045, .219}, {.05, .224},
      {.087, .224}, {.098, .207}, {.11, .2},   {.135, .155}, {.16, .126},  {.2, .108},
      {.245, .102}, {.31, .111},  {.35, .129}, {.41, .18},   {.49, .224},  {.55, .24},
      {.62, .25},   {.68, .257},  {.694, .26}, {.7, 0}};
  for (auto &[y, r] : profile) {
    y *= s;
    r *= s;
  }
  lathe(base, profile, gold, 120);
  for (float h : {.012f, .049f, .094f, .174f, .319f, .682f, .697f})
    ring(base + Y * h * s, (h > .6 ? .258 : h > .15 ? .12 : .222) * s, .004, leaf);
  for (int i = 0; i < 160; i++)
    ball(base + (Y * .687 + radial(tau * i / 160) * .26) * s, .005, leaf, 6);
  for (int k = 0; k < 16; k++) {
    float a = k * tau / 16;
    flower(base + (Y * .606 + radial(a) * .251) * s, radial(a), .021 * s, leaf, 5);
    for (int j = 0; j < 16; j++) {
      float t = float(j) / 16, h = .588 - .042 * sin(pi * t);
      ball(base + (Y * h + radial(a + tau * t / 16) * (.245 + .2 * (h - .55))) * s, .0045 * s, leaf, 6);
    }
    for (float y : {.13f, .22f, .29f})
      flower(base + (Y * y + radial(a) * (y < .15 ? .161 : .108)) * s, radial(a), .014 * s, leaf, 5);
  }
  V c = base + Y * (.77 * s);
  auto shell = [&](float a, float y) {
    return c + (Y * (.43 * y) + radial(a) * (.244 * sqrtf(1 - y * y) * (1 - .19 * y))) * s;
  };
  vector<pair<float, float>> curve;
  for (int i = -10; i <= 60; i++) {
    float y = sinf(pi * i / 120);
    curve.push_back({y * .43 * s, .244 * s * sqrtf(1 - y * y) * (1 - .19 * y)});
  }
  lathe(c, curve, icing, 120);
  if (!center) {
    for (int i = 0; i < 1050; i++) {
      float a = 2.4 * i, y = -.16 + 1.158 * i / 1050 + .009 * rnd();
      V normal = unit(radial(a) * sqrtf(1 - y * y) + Y * y), u = radial(a + pi / 2), v = cross(u, normal),
        p = shell(a, y);
      Mat tint = icing;
      tint.c = tint.c * (.75 + rnd() * .4);
      float r = .015 * s * (.8 + .4 * rnd());
      V last = p + normal * r * .8;
      for (int j = 1; j <= 13; j++) {
        float f = j / 13.f, t = f * 10 + a;
        V q = p + (u * cosf(t) + v * sinf(t)) * r * f + normal * (r * (.8 - .58 * f));
        rod(last, q, .004 * s, tint, 5);
        last = q;
      }
    }
    for (int i = 0; i < 30; i++) {
      float a = i * 2.4, y = .95 * rnd();
      V n = unit(radial(a) * sqrtf(1 - y * y) + Y * y);
      flower(shell(a, y) + n * .015, n, .022 * s, i % 3 ? (i % 2 ? white : blue) : center ? red : yellow);
    }
  } else {
    for (int k = -2; k <= 2; k++) {
      V last = shell(-pi / 2, 0);
      for (int i = 1; i <= 36; i++) {
        float t = i / 36.f, y = t * (.88 - .18 * abs(k));
        V q = shell(-pi / 2 + k * .32 * t + .04 * sin(t * 8 + k), y);
        rod(last, q, .0029, green, 5);
        last = q;
      }
      flower(last, unit(last - c), .023, blue, 8);
    }
  }
}
void display() {
  egg(-.815, .94, yellow, false);
  egg(0, 1.13, choc, true);
  egg(.815, .94, red, false);
  for (int i = 0; i < 11; i++) {
    V p{-1.16f + i * .231f, .722f, .12f + rnd() * .05f};
    Mat m = i % 3 == 0 ? blue : i % 3 == 1 ? pink : yellow;
    float r = .066 + .026 * rnd();
    ball(p, r, m, 20, {1, .71, 1});
    for (int j = 0; j < 64; j++) {
      V n = randomDir();
      n.y = abs(n.y);
      flower(p + n * V{1, .71, 1} * r, n, .015, j % 5 ? m : white, 5);
    }
  }
  for (int i = 0; i < 13; i++) {
    float x = -1.15 + i * .185, y = 2.055 + .275 * sin(i * 2.5);
    if (abs(x) < .32)
      y = 2.28 + .075 * sin(i * 7);
    V p{x, y, .38f + rnd() * .08f};
    rod(p, {x, 3.5f, p.z}, .0006, cream, 4);
    for (int k = 0; k < 30; k++) {
      V a = radial(rnd() * tau);
      rod(p + a * .053, p + radial(tau * rnd()) * .052 + Y * (rnd() * .02), .0016, cream, 4);
    }
    ball(p + Y * .036, .034, white, 14, {1.15, .8, .87});
    ball(p + Y * .068 + X * .014, .019, white, 12);
    ball(p + Y * .072 + X * .021 - Z * .016, .003, dark);
    ball(p + Y * .066 + X * .032, .006, yellow);
    for (int k = 0; k < 10; k++)
      rod(p - X * .025 + Y * .042,
          p - X * (.04 + rnd() * .03) + Y * (.066 + rnd() * .047) + Z * (rnd() * .03 - .015), .004,
          i % 2 ? pink : blue, 5);
  }
}
void chandelier(V p) {
  rod(p, p + Y * 1.3, .017, brass, 16);
  for (int i = 0; i < 12; i++)
    ball(p + Y * (i * .065), .064f - .025f * sin(i * 1.3), brass, 20, {1, .72, 1});
  for (int i = 0; i < 14; i++) {
    V a = radial(tau * i / 14);
    float r = i % 2 ? .54 : .39, y = i % 2 ? .05 : .32;
    V last = p;
    for (int j = 1; j <= 32; j++) {
      float t = j / 32.f;
      V q = p + a * (r * sinf(t * pi / 2)) + Y * (t * y - .16 * sin(pi * t));
      rod(last, q, .012, brass);
      last = q;
      if (j % 6 == 0) {
        ball(q, .021, brass);
        rod(q, q - Y * .08, .002, brass);
        ball(q - Y * .085, .016, glass, 8, {1, 2.4, 1});
      }
    }
    ball(last, .06, gold, 16, {1, .47, 1});
    ball(last + Y * .113, .102, bulb, 28);
  }
  ball(p - Y * .134, .079, brass, 24);
  ball(p - Y * .241, .048, glass, 12, {1, 1.6, 1});
}
void cake(V p, int i) {
  float r = .115 + .03 * rnd();
  Mat top = i % 3 == 0 ? choc : i % 3 == 1 ? pink : cream;
  lathe(p, {{0, 0}, {0, r + .03}, {.009, r + .03}, {.012, 0}}, white, 40);
  lathe(p, {{.012, r}, {.109, r}, {.116, r - .006}, {.116, 0}}, top, 48);
  ring(p + Y * .018, r, .005, cream, 48);
  for (int j = 0; j < 15; j++) {
    V q = p + Y * .12 + radial(j * tau / 15) * (r - .018);
    ball(q, .013, white, 8);
    ball(q + Y * .013, .009, i % 2 ? red : choc, 8);
  }
}
void island() {
  chandelier({-.27, 2.45, 2.62});
  box({.12, .48, 2.68}, 3.34, .96, .83, wood);
  box({.12, .95, 2.68}, 3.46, .09, .96, marble);
  for (int i = -2; i <= 2; i++) {
    float x = i * .65 + .12;
    box({x, .49, 2.25}, .605, .705, .04, brass);
    box({x, .49, 2.23}, .592, .69, .045, dark);
    box({x, .49, 2.21}, .528, .619, .04, wood);
  }
  for (float x : {-1.56f, .12f, 1.8f})
    for (float z : {2.27f, 3.04f})
      rod({x, .97, z}, {x, 1.52, z}, .013, brass);
  for (float y : {1.24f, 1.5f}) {
    box({.12, y, 2.65}, 3.39, .009, .79, glass);
    box({.12, y, 2.247}, 3.42, .018, .024, brass);
  }
  for (int i = 0; i < 10; i++)
    for (int j = 0; j < 2; j++)
      cake({-1.35f + .325f * i, 1.f + .25f * j, 2.48f + .05f * rnd()}, i + j * 2);
  for (int i = 0; i < 4; i++)
    box({1.48f, 1.56f + i * .11f, 2.64}, .37, .105, .35, i % 2 ? pink : cream);
}
void salon() {
  box({0, -.06, 2.5}, 6, .12, 6, marble);
  box({0, 3.86, 2.5}, 6, .12, 6, cream);
  box({0, 1.9, 5.12}, 6, 4, .1, cream);
  for (int j = -3; j <= 3; j++)
    for (int k = 0; k < 6; k++) {
      float x = j * .83, z = (k + .5) * .83;
      box({x, 3.782f, z}, .836, .05, .84, wood);
      box({x, 3.742f, z}, .754, .047, .754, gold);
      box({x, 3.713f, z}, .718, .067, .718, dark);
      box({x, 3.682f, z}, .618, .055, .618, wood);
      ball({x, 3.649f, z}, .072, brass, 12, {1, .25, 1});
    }
  for (int j = -2; j <= 2; j++) {
    float x = j * 1.05;
    box({x, 1.85, 5.035}, 1.04, 3.5, .1, wood);
    box({x, 1.98, 4.96}, .96, 2.76, .09, brass);
    box({x, 1.98, 4.90}, .915, 2.7, .05, mirror);
    for (float y : {.52f, 3.41f, 3.51f})
      box({x, y, 4.89}, 1.05, .081, .3, wood);
    for (float a : {-.505f, .505f}) {
      box({x + a, 1.93, 4.87}, .046, 2.95, .187, dark);
      box({x + a, 1.93, 4.77}, .012, 2.95, .03, gold);
    }
  }
  for (float s : {-1.f, 1.f}) {
    box({s * 2.62f, 1.9, 2.5}, .14, 4, 5.4, cream);
    for (int i = 0; i < 5; i++) {
      float z = i + .5;
      box({s * 2.535f, 1.87, z}, .068, 3.21, .998, dark);
      box({s * 2.487f, 1.94, z}, .032, 2.24, .98, mirror);
      box({s * 2.31f, .39, z}, .48, .78, 1, wood);
      for (float h : {.72f, .8f, 3.08f, 3.19f, 3.3f}) {
        box({s * 2.29f, h, z}, .56, .08, 1, wood);
        box({s * 2.01f, h, z}, .018, .016, 1, gold);
      }
      for (float a : {-.48f, .48f}) {
        box({s * 2.08f, 1.9, z + a}, .11, 2.23, .055, wood);
        box({s * 2.014f, 1.9, z + a}, .029, 2.23, .011, brass);
      }
      for (int j = 0; j < 6; j++) {
        float y = .86 + .36 * j;
        box({s * 2.28f, y, z}, .411, .011, .95, glass);
        box({s * 2.07f, y, z}, .02, .021, .95, brass);
        Mat colors[] = {cream, pink, choc, red, rgb(0x98b7ad), rgb(0xaa879b), rgb(0xbb7934)};
        for (int k = 0; k < 4; k++) {
          Mat tint = colors[int(rnd() * 7)];
          float h = .08 + .16 * rnd(), u = z - .34 + .227 * k;
          box({s * 2.27f, y + h * .5f, u}, .247, h, .205, tint);
          box({s * 2.27f, y + h, u}, .258, .027, .21, tint);
          box({s * 2.14f, y + h * .47f, u}, .006, h * .5, .084, cream);
          box({s * 2.134f, y + h * .49f, u}, .006, .012, .065, gold);
        }
      }
    }
    // Folded silk tied back just behind the display
    for (int j = 0; j < 100; j++)
      for (int k = 0; k < 16; k++) {
        auto p = [&](int a, int b) {
          float u = a * .01f, v = b / 16.f, w = .08 + .73 * powf(abs(v - .14f), 1.18);
          return V{s * (1.34f - u * w), .64f + 2.62f * v,
                   .87f + .06f * cosf(46 * u + v) + .015f * sinf(95 * u)};
        };
        quad(p(j, k), p(j + 1, k), p(j + 1, k + 1), p(j, k + 1), k == 2 ? red : cream);
      }
  }
}
RTCDevice device;
RTCScene scenes[4];
int offset[4]{};
void build() {
  device = rtcNewDevice("threads=5");
  for (auto &scene : scenes)
    scene = rtcNewScene(device);
  for (int i = 1; i <= 3; i++) {
    offset[i] = ids.size();
    (i == 1 ? display : i == 2 ? salon : island)();
    fprintf(stderr, "part %d: %zu triangles\n", i, ids.size() - offset[i]);
  }
  for (int i = 1; i <= 3; i++) {
    RTCGeometry g = rtcNewGeometry(device, RTC_GEOMETRY_TYPE_TRIANGLE);
    rtcSetSharedGeometryBuffer(g, RTC_BUFFER_TYPE_VERTEX, 0, RTC_FORMAT_FLOAT3, points.data(), 0, sizeof(V),
                               points.size());
    rtcSetSharedGeometryBuffer(g, RTC_BUFFER_TYPE_INDEX, 0, RTC_FORMAT_UINT3, ids.data(),
                               offset[i] * sizeof(Tri), sizeof(Tri),
                               (i == 3 ? ids.size() : offset[i + 1]) - offset[i]);
    rtcCommitGeometry(g);
    rtcAttachGeometryByID(scenes[0], g, i);
    rtcAttachGeometryByID(scenes[i], g, i);
    rtcReleaseGeometry(g);
  }
  for (auto scene : scenes)
    rtcCommitScene(scene);
}
struct Light {
  V day, lamp;
  Light operator+(Light b) const { return {day + b.day, lamp + b.lamp}; }
  Light operator*(V f) const { return {day * f, lamp * f}; }
};
V warm{1, .63, .32}, sky{.83, .92, 1};
float sat(float x) { return min(1.f, max(x, 0.f)); }
bool visible(V p, V d) {
  RTCIntersectContext c;
  rtcInitIntersectContext(&c);
  RTCRay ray{p.x, p.y, p.z, .00015f, d.x, d.y, d.z, 0, .999f, ~0u, 0, 0};
  rtcOccluded1(scenes[0], &c, &ray);
  return ray.tfar > 0;
}
Light trace(V o, V d, int scene, int bounce, float &depth) {
  RTCIntersectContext context;
  rtcInitIntersectContext(&context);
  RTCRayHit h{};
  h.ray = {o.x, o.y, o.z, .00012f, d.x, d.y, d.z, 0, 100, ~0u, 0, 0};
  h.hit.geomID = RTC_INVALID_GEOMETRY_ID;
  rtcIntersect1(scenes[scene], &context, &h);
  if (h.hit.geomID == RTC_INVALID_GEOMETRY_ID) {
    depth = 0;
    if (scene)
      return {};
    V q = o + d * (-o.z / min(d.z, -.01f));
    float window = abs(q.x) < 1.35 && q.y > .62 && q.y < 3.2;
    V r = o + d * (-10 / min(d.z, -.01f));
    float facade = (fmodf(abs(r.x), 2.7f) < 1.52 && fmodf(abs(r.y + 20), 3.8f) < 2.4) ? .14 : 1.2;
    return {sky * (window ? (r.y > 11 ? 4.f : facade) : .042f), warm * (window ? .12f : .045f)};
  }
  V p = o + d * h.ray.tfar;
  depth = p.z;
  int index = offset[h.hit.geomID] + h.hit.primID;
  auto [a, b, c] = ids[index];
  Mat m = mats[index];
  V n = unit(normals[a] * (1 - h.hit.u - h.hit.v) + normals[b] * h.hit.u + normals[c] * h.hit.v);
  if (dot(n, d) > 0)
    n = n * (-1);
  V eye = unit(d) * (-1), r = n * (2 * dot(n, eye)) - eye;
  float dummy;
  if (m.kind == 3)
    return {{}, warm * (9 + 8 * dot(n, eye))};
  if (m.kind == 2)
    m.c = m.c * (.86 + .1 * sin(643 * p.y + 5 * sin(p.x * 9 + p.z * 6)) +
                 .075 * sin(193 * p.y + p.z * 17 + p.x * 23));
  if (m.kind == 4)
    m.c =
        m.c *
        (1 - .3 * pow(abs(sin(p.x * 9 + p.z * 4 + sin(11 * p.z + p.x * 4) + .18 * sin(p.x * 40 + p.z * 19))),
                      18));
  V base = m.c * (m.kind == 1 ? 1 - m.spec : m.kind == 5 ? .01 : 1);
  Light L{base * (.033f / (1 + p.z)), base * V{.105, .052, .028}};
  auto light = [&](V source, V color, bool outside, float radius) {
    V l = source - p;
    float d2 = dot(l, l);
    l = unit(l);
    float cosi = dot(n, l);
    if (cosi <= 0)
      return;
    float rough = m.rough * m.rough + radius * radius / (d2 + .1);
    float shine = powf(sat(dot(l, r)), min(2000.f, 2 / rough)) * m.spec / rough;
    V f = (base * cosi + (m.kind == 1 ? m.c : one) * shine) * color * (1 / (.12 + d2));
    if (visible(p, source - p)) {
      if (outside)
        L.day = L.day + f;
      else
        L.lamp = L.lamp + f;
    }
  };
  light({(rnd() - .5f) * 2.6f, .69f + 2.52f * rnd(), -.7f}, sky * 2.55, true, .71);
  light(V{-.27, 2.69, 2.62} + randomDir() * .32, warm * 1.8, false, .42);
  if (p.z < 1.75)
    light({rnd() * 2.2f - 1.1f, 2.97, .12}, warm * 2.3, false, .27);
  else
    light({(p.x > 0 ? 1.63f : -1.63f), 3.46f, p.z + .44f * (rnd() - .5f)}, warm * .58, false, .17);
  if (bounce < 3 && (bounce == 0 || m.spec > .3 || m.kind == 5)) {
    float fres = m.spec + (1 - m.spec) * powf(1 - sat(dot(eye, n)), 5);
    V dir = unit(r + randomDir() * m.rough);
    if (dot(n, dir) > 0)
      L = L + trace(p, dir, 0, bounce + 1, dummy) * ((m.kind == 1 ? m.c : one) * fres);
    if (m.kind == 5)
      L = L + trace(p, eye * (-1), 0, bounce + 1, dummy) * (m.c * (1 - fres));
  }
  if (!bounce && m.kind != 5)
    L = L + trace(p, unit(n + randomDir()), 0, 1, dummy) * (base * .63);
  return L;
}
using Byte = unsigned char;
void writeImage(string path, vector<Byte> &buf, int w, int h, bool gray) {
  if (gray) {
    png_image im{};
    im.version = PNG_IMAGE_VERSION;
    im.width = w;
    im.height = h;
    im.format = PNG_FORMAT_GRAY;
    png_image_write_to_file(&im, (path + ".png").c_str(), 0, buf.data(), 0, nullptr);
  } else {
    Byte *out;
    size_t bytes = WebPEncodeRGBA(buf.data(), w, h, w * 4, 92, &out);
    FILE *f = fopen((path + ".webp").c_str(), "wb");
    fwrite(out, 1, bytes, f);
    fclose(f);
    WebPFree(out);
  }
}
void render(int index, int size, int spp) {
  double start = omp_get_wtime();
  bool fg = index < 25;
  int w = size, h = fg ? size * 9 / 16 : size * 3 / 4;
  int scene = fg ? 1 : index == 30 ? 3 : 2;
  vector<Byte> day(w * h * 4), night(w * h * 4), depth(w * h);
#pragma omp parallel for schedule(dynamic, 2) num_threads(6)
  for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) {
      int i = y * w + x;
      seed = 7919 * i + 8111;
      Light sum{};
      float z = 0;
      int hits = 0;
      for (int k = 0; k < spp; k++) {
        float u = (x + (k ? rnd() : .5f)) / w, v = 1 - (y + (k ? rnd() : .5f)) / h;
        V o{0, 1.64, 0}, d{};
        if (fg) {
          d = {(index % 5 - 2) * .72f, (index / 5 - 2) * .48f, 1};
          o = V{(u - .5f) * 3.6f, .545f + 2.025f * v, .42} - d * .42;
        } else {
          V target{(u - .5f) * 5, 3.8f * v, 5};
          if (index == 26 || index == 27)
            target = {index == 26 ? -2.5f : 2.5f, 3.8f * v, u * 5};
          if (index == 28 || index == 29)
            target = {(u - .5f) * 5, index == 28 ? 0.f : 3.8f, v * 5};
          if (index == 30)
            target = {(u - .5f) * 5, 3.8f * v, 2.6};
          d = target - o;
        }
        float t;
        Light sample = trace(o, d, scene, 0, t);
        if (t > 0) {
          hits++;
          z += t;
          sum = sum + sample;
        }
      }
      if (hits) {
        depth[i] = clamp(int(255 * z / hits / (fg ? .84f : 5.6f)), 1, 255);
        auto store = [&](vector<Byte> &buf, V c) {
          auto channel = [&](float a) {
            a = max(a / hits, 0.f);
            return Byte(255 * powf(sat(a * (1 + a * .12) / (1 + a)), .485));
          };
          buf[4 * i] = channel(c.x);
          buf[4 * i + 1] = channel(c.y);
          buf[4 * i + 2] = channel(c.z);
          buf[4 * i + 3] = 255 * hits / spp;
        };
        store(day, sum.day + sum.lamp * V{.63, .68, .76});
        store(night, sum.lamp * V{1.13, 1.1, 1.08} + sum.day * .015);
      }
    }
  string name = to_string(index);
  writeImage("day" + name, day, w, h, false);
  writeImage("night" + name, night, w, h, false);
  writeImage("depth" + name, depth, w, h, true);
  fprintf(stderr, "%d: %.2fs\n", index, omp_get_wtime() - start);
}
int main(int argc, char **argv) {
  if (argc != 5)
    return 1;
  build();
  for (int i = atoi(argv[1]); i <= atoi(argv[2]); i++)
    render(i, atoi(argv[3]), atoi(argv[4]));
}
