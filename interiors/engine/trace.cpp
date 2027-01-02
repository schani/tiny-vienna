#include <algorithm>
#include <cmath>
#include <cstdio>
#include <embree3/rtcore.h>
#include <omp.h>
#include <png.h>
#include <string>
#include <vector>
#include <filesystem>
#include <stdexcept>
#include <array>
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
  V color;
  float rough, metal, clear, ior;
  V glow;
  float map;
};
struct Lamp {
  float kind;
  V pos;
  float r;
  V to;
  float cone;
  V color;
  float lm;
};
struct Vertex {
  V p, n;
  float u, v;
  V c;
};
struct Face {
  unsigned i, j, k;
};
struct Map {
  int w, h;
  vector<unsigned char> bytes;
};
vector<Vertex> verts;
vector<Face> faces;
vector<Mat> mats;
vector<unsigned> material;
vector<Lamp> lights, spots;
vector<Map> maps;
RTCScene scene;
float W, H, D, x0, x1, ay0, ay1, closeEye, lightX0, lightX1;
FILE *in;
template <class T> T readOne() {
  T t;
  if (fread(&t, sizeof(T), 1, in) != 1)
    throw runtime_error("Truncated scene");
  return t;
}
float number() { return readOne<float>(); }
void setup(const char *file = "scene") {
  in = fopen(file, "rb");
  if (!in)
    throw runtime_error("Missing scene");
  W = number();
  H = number();
  D = number();
  x0 = number();
  x1 = number();
  ay0 = number();
  ay1 = number();
  closeEye = number();
  lightX0 = number();
  lightX1 = number();
  int nl = number(), nm = number();
  for (int i = 0; i < nl; i++) {
    Lamp lamp = readOne<Lamp>();
    (lamp.kind == 3 ? spots : lights).push_back(lamp);
  }
  for (int i = 0; i < nm; i++) {
    int w = number(), h = number();
    Map m{w, h, vector<unsigned char>(w * h * 3)};
    if (fread(m.bytes.data(), 3, w * h, in) != w * h)
      throw runtime_error("Bad map");
    maps.push_back(move(m));
  }
  while (int n = number()) {
    int count = number(), instances = number();
    mats.push_back(readOne<Mat>());
    vector<Vertex> v(n);
    vector<Face> f(count);
    if (fread(v.data(), sizeof(Vertex), n, in) != n || fread(f.data(), sizeof(Face), count, in) != count)
      throw runtime_error("Bad mesh");
    while (instances--) {
      auto t = readOne<array<float, 16>>();
      V a{t[0], t[1], t[2]}, b{t[4], t[5], t[6]}, c{t[8], t[9], t[10]}, p{t[12], t[13], t[14]};
      float s = dot(a, cross(b, c)) < 0 ? -1 : 1;
      unsigned off = verts.size();
      for (auto q : v) {
        q.p = p + a * q.p.x + b * q.p.y + c * q.p.z;
        q.n = unit(cross(b, c) * q.n.x + cross(c, a) * q.n.y + cross(a, b) * q.n.z) * s;
        verts.push_back(q);
      }
      for (auto [i, j, k] : f) {
        faces.push_back({i + off, j + off, k + off});
        material.push_back(mats.size() - 1);
      }
    }
  }
  fclose(in);
  auto dev = rtcNewDevice("threads=6");
  scene = rtcNewScene(dev);
  auto g = rtcNewGeometry(dev, RTC_GEOMETRY_TYPE_TRIANGLE);
  rtcSetSharedGeometryBuffer(g, RTC_BUFFER_TYPE_VERTEX, 0, RTC_FORMAT_FLOAT3, verts.data(), 0, sizeof(Vertex),
                             verts.size());
  rtcSetSharedGeometryBuffer(g, RTC_BUFFER_TYPE_INDEX, 0, RTC_FORMAT_UINT3, faces.data(), 0, sizeof(Face),
                             faces.size());
  rtcCommitGeometry(g);
  rtcAttachGeometry(scene, g);
  rtcReleaseGeometry(g);
  rtcCommitScene(scene);
}
#include "retouch.h"
struct Light {
  V sky, lamp;
  Light operator+(Light b) const { return {sky + b.sky, lamp + b.lamp}; }
  Light operator*(V c) const { return {sky * c, lamp * c}; }
};
float sat(float a) { return clamp(a, 0.f, 1.f); }
bool hit(V p, V d, float limit, RTCRayHit &h) {
  RTCIntersectContext ctx;
  rtcInitIntersectContext(&ctx);
  h.ray = {p.x, p.y, p.z, .0001f, d.x, d.y, d.z, 0, limit, ~0u, 0, 0};
  h.hit.geomID = RTC_INVALID_GEOMETRY_ID;
  rtcIntersect1(scene, &ctx, &h);
  return h.hit.geomID != RTC_INVALID_GEOMETRY_ID;
}
float visible(V p, V q, float radius) {
  V d = q - p;
  float len = sqrtf(dot(d, d));
  float tr = 1;
  for (int i = 0; i < 8; i++) {
    RTCRayHit h{};
    if (!hit(p, d, 1 - radius / len, h))
      return tr;
    auto m = mats[material[h.hit.primID]];
    if (dot(m.glow, one) > 0)
      return tr;
    tr *= max(0.f, m.clear);
    if (tr < .02)
      return 0;
    p = p + d * (h.ray.tfar + .0002f);
    d = q - p;
    len = sqrtf(dot(d, d));
    if (len <= radius)
      return tr;
  }
  return tr;
}
// The shop's pendant lights also run in the evening. The aimed track
// lights supplement them during trading hours. Integrate their narrow
// cones separately so a shelf does not flicker between camera samples.
V track(V p, V n, V base) {
  V sum{};
  for (const auto &lamp : spots) {
    V d = lamp.pos - p;
    float d2 = dot(d, d);
    d = unit(d);
    float cosAngle = -dot(d, unit(lamp.to));
    if (cosAngle <= lamp.cone || dot(d,n) <= 0) continue;
    float edge = sat((cosAngle-lamp.cone)/(1-lamp.cone));
    float e = edge*edge * lamp.lm*3 / (2*pi*(1-lamp.cone)*730*(d2+.04f));
    // Four stable samples across the emitter for soft-edged shelf shadows.
    float visibility = 0;
    for (V offset : {X, X*(-1), Z, Z*(-1)})
      visibility += .25f * visible(p+n*.00024f, lamp.pos+offset*(lamp.r*.65f), lamp.r*1.5f+.01f);
    sum = sum + lamp.color * (visibility*dot(d,n)*e);
  }
  return base * sum;
}
// The concourse has long strip lamps. Stratify points on every
// strip instead of randomly picking lamps and tracing high-variance paths
// to the bright diffusers. A diffuse room term supplies reflected light.
bool concourse = false;
thread_local float stripSample;
thread_local float depth;
thread_local bool first;
thread_local V guide, pigment;
Light direct(V p, V n, int bounce) {
  V q{lightX0 + rnd() * (lightX1 - lightX0), ay0 + rnd() * (ay1 - ay0), .001}, l = q - p;
  float r2 = dot(l, l);
  l = unit(l);
  float sky = 1.65 * sat(dot(n, l)) * sat(l.z) * (lightX1 - lightX0) * (ay1 - ay0) / (pi * r2 + .12);
  // Limit the constant fill near edges. Direct sources already cast their own shadows.
  float fill = bounce ? 1.f : .12f + .88f * visible(p, p + unit(n + randomDir()) * .32f, 0);
  Light result{V{.81, .91, 1} * (.042 * fill + min(4.f, sky) * visible(p, q, 0)), V{.034, .029, .023} * fill};
  if (lights.size()) {
    int ns = min(4, int(lights.size()));
    for (int j = 0; j < ns; j++) {
      auto &lamp = lights[min(lights.size() - 1, size_t((j + rnd()) * lights.size() / ns))];
      V t = lamp.pos + randomDir() * lamp.r;
      if (lamp.kind == 2)
        t = t + lamp.to * (2 * rnd() - 1);
      V dir = t - p;
      float rr = dot(dir, dir);
      dir = unit(dir);
      float power = lamp.lm / (4 * pi);
      if (lamp.kind == 1)
        power *= 2 * sat((-dot(dir, unit(lamp.to)) - lamp.cone) * 12) / max(.02f, 1 - lamp.cone);
      float e = sat(dot(n, dir)) * power * lights.size() / ns / (730 * (rr + .04));
      if (e > 0)
        result.lamp = result.lamp + lamp.color * (min(8.f, e) * visible(p, t, lamp.r * 1.5 + .01));
    }
  }
  return result;
}
Light trace(V o, V d, int bounce = 0, int step = 0) {
  RTCRayHit h{};
  if (!hit(o, d, concourse && D>100 ? D+12 : 100, h))
    return {V{.81, .9, 1} * (d.z > 0 ? .66 : .03), {}};
  V p = o + d * h.ray.tfar;
  auto [i, j, k] = faces[h.hit.primID];
  auto &a = verts[i], &b = verts[j], &c = verts[k];
  float u = h.hit.u, v = h.hit.v, w = 1 - u - v;
  V n = unit(a.n * w + b.n * u + c.n * v);
  if (dot(n, d) > 0)
    n = n * (-1);
  auto &m = mats[material[h.hit.primID]];
  // A negative transmission marks opaque geometry drawn at runtime.
  // Skip both faces on direct rays, including rays through display glass.
  if (m.clear < 0 && !bounce)
    return trace(p + d * .00025f, d, bounce, step);
  V base = m.color * (a.c * w + b.c * u + c.c * v);
  if (m.map >= 0) {
    auto &tex = maps[int(m.map)];
    float x = a.u * w + b.u * u + c.u * v, y = a.v * w + b.v * u + c.v * v;
    int at = 3 * ((int(floorf((1 - y) * tex.h)) % tex.h + tex.h) % tex.h * tex.w +
                  (int(floorf(x * tex.w)) % tex.w + tex.w) % tex.w);
    auto t = tex.bytes.data() + at;
    V rgb{t[0] / 255.f, t[1] / 255.f, t[2] / 255.f};
    base = base * rgb * rgb;
  }
  if (!bounce && (!step || m.clear < .75)) {
    depth = -p.z;
    guide = n;
    pigment = base;
  }
  if (concourse) {
    p = p + n * .00024f;
    if (m.clear > 0 && step < 3) {
      // A single, thin display pane. Keep its depth for reprojection.
      Light behind = trace(p - n * .00055f, d, bounce + 1, step + 1);
      if (bounce) return behind;
      // The glass itself is a uniform surface. Guide the denoiser by the
      // goods behind it, so their edges survive the wider filter passes.
      pigment = behind.lamp * 7;
      Light mirror = trace(p, d - n * (2*dot(n,d)), 1, step + 1);
      return {{}, behind.lamp * m.clear + mirror.lamp * (.045f + .035f*powf(1-fabs(dot(n,d)),5))};
    }
    float ao = visible(p, p + unit(n + randomDir()) * .31f, 0);
    V e = V{.104,.101,.097} * (.48f+.52f*ao);
    for (auto &lamp : lights) {
      V t = lamp.pos + lamp.to * stripSample;
      V dir = t - p;
      float d2 = dot(dir,dir);
      if (d2 > 64) continue;
      float k = sat(dot(n,unit(dir))) * lamp.lm / (4*pi*730*(d2+.04f));
      if (k > 0) e = e + lamp.color * (k * visible(p,t,1.5f*lamp.r+.01f));
    }
    // Near-field occlusion over the polished floor. Probe the actual
    // feet, columns and cabinetry, including contacts below a lifted heel.
    if (!bounce && p.y<.003f && n.y>.99f) {
      float free = 0;
      for (int k=0;k<6;k++) {
        V tangent = radial(k*tau/6);
        free += visible(p,p+Y*.16f+tangent*.089f,0);
      }
      e = e * (.22f + .78f*free/6);
    }
    V lit = e * base + m.glow;
    if (!bounce && m.metal > 0) {
      V scatter=randomDir() * m.rough*m.rough;
      if (n.y>.99f) { scatter.x*=.24f; scatter.z*=.24f; }
      V reflected = unit(d - n * (2*dot(n,d)) + scatter);
      V c = trace(p, reflected, 1).lamp;
      // Limit the specular peaks from the luminous diffusers.
      float peak=n.y>.99f?1.52f:1.f;
      lit = lit * (1-m.metal) + V{min(peak,c.x), min(peak,c.y), min(peak,c.z)} * m.metal;
      if (abs(n.y)<.01f && m.rough<.08f) pigment=lit*4;
    }
    return {{}, lit};
  }
  float f0 = powf((m.ior - 1) / (m.ior + 1), 2), f = f0 + (1 - f0) * powf(1 - sat(-dot(n, d)), 5);
  V refl = unit(d - n * (2 * dot(n, d)) + randomDir() * (m.rough * m.rough));
  if (m.clear > 0 && step < 8 && ((first && !bounce && m.clear>.65) || rnd()<m.clear)) {
    if (!(first && !bounce) && rnd() < f)
      return trace(p + n * .0002, refl, bounce + 1, step + 1);
    return trace(p + d * .00025, d, bounce, step + 1) * (one * .9 + base * .1);
  }
  p = p + n * .00024;
  Light result = direct(p,n,bounce);
  result = result * (base * (1 - m.metal)) + Light{{}, m.glow};
  if (bounce < 2 && step < 8) {
    float r = m.metal + (1 - m.metal) * f, prob = clamp(r, .13f, .91f);
    bool spec = rnd() < prob;
    V weight = spec ? (base * m.metal + one * (f * (1 - m.metal))) * (1 / prob)
                    : base * ((1 - m.metal) * .72 / (1 - prob));
    if (dot(weight, one) > .01)
      result = result + trace(p, spec ? refl : unit(n + randomDir()), bounce + 1, step + 1) * weight;
  }
  return result;
}
struct Pixel {
  Light L;
  float z;
  V normal, color;
};
unsigned char channel(float x) {
  return 255 * powf(sat(x * (1.7f * x + .15f) / (x * (1.65f * x + .59f) + .17f)), .47f);
}
// Three scales of guided filtering. Plane distance, rather than a raw
// depth difference, lets a slanting ceiling and the floor gather light.
void denoise(vector<Pixel> &image, int width, int height, int stride, V eye, float x, float y, float w, float h) {
  float left=x-w*.5f, top=y+h*.5f;
  const auto previous = image;
#pragma omp parallel for num_threads(6)
  for (int y = 0; y < height; y++)
    for (int x = 0; x < width; x++) {
      int i = y * width + x;
      if (retouch::base && retouch::mask[i]>22) continue;
      const auto &p = previous[i];
      float sum = 0;
      Light light{};
      const V ray{left + (x+.5f)*w/width-eye.x, top - (y+.5f)*h/height-eye.y, -eye.z};
      for (int v = -2; v <= 2; v++)
        for (int u = -2; u <= 2; u++) {
          int xx = x + u*stride, yy = y + v*stride;
          if (xx < 0 || xx >= width || yy < 0 || yy >= height) continue;
          const auto &q = previous[yy * width + xx];
          V delta = p.color - q.color, dn = p.normal - q.normal;
          V across{(xx-x)*w/width, -(yy-y)*h/height, 0};
          V separation = ray*((q.z-p.z)/eye.z) + across*(1+q.z/eye.z);
          float e = fabs(dot(separation,p.normal))*85 + dot(dn,dn)*12 + dot(delta,delta)*85;
          if (e>6) continue;
          V day = p.L.sky - q.L.sky, lamp = p.L.lamp - q.L.lamp;
          if (stride>1)
            e += 6*(dot(day,day)+dot(lamp,lamp))/(.14f+dot(p.L.sky,p.L.sky)+dot(p.L.lamp,p.L.lamp));
          float w=expf(-e-.32f*(u*u+v*v));
          sum+=w;
          light = light + q.L * (one * w);
        }
      image[i].L = light * (one * (1/sum));
    }
}

void render(int index, int width, int height, int spp, bool reference = false, float lateral = 0, float sillEye = 0) {
  double start = omp_get_wtime();
  vector<Pixel> pixels(width * height);
  float cx = (x0 + x1) * .5, cy = (ay0 + ay1) * .5;
  float dist = index == 0 ? (reference ? .6 : .55) : index == 1 ? 2 : index == 2 ? 5 : 2.4;
  V eye{cx + (index == 3 ? -.63f * (x1 - x0) : 0), 1.68f, dist};
  if (reference) {
    eye.y = 1.7;
    if (index == 0) eye.x += (x1-x0)*(x1-x0>4 ? .23f : -.21f);
  }
  bool capture = index >= 4;
  bool close = index >= 29 && !lateral;
  float spanX=x1-x0, spanY=ay1-ay0;
  if (lateral) {
    // Looking through the centre from the pavement at ±45 degrees.
    eye = {cx + (index==41 ? lateral : index==42 ? -lateral : 0.f), sillEye, 1.5f};
  } else if (close) {
    cx += ((index-29)/11.f-.5f)*spanX;
    cy = closeEye;
    eye = {cx,cy,.62f};
    spanX=width==960 ? 1.152f : 1.8f;
    spanY=height==800 ? .96f : 1.5f;
  } else if (capture) {
    // The five rows cluster around the height of a walking eye. +Y is up.
    const float kx[] = {-1.5, -.5, 0, .5, 1.5}, ky[] = {-1.65, -.39, 0, .39, 1.65};
    int k = index - 4;
    eye = {cx - kx[k % 5] * (x1 - x0), 1.68f - ky[k / 5] * (ay1 - ay0), concourse ? 10.f : D};
  }
  if (retouch::base) retouch::visibility(width,height,eye,cx,cy,spanX,spanY);
#pragma omp parallel for num_threads(6) schedule(dynamic, 2)
  for (int y = 0; y < height; y++)
    for (int x = 0; x < width; x++) {
      int i = y * width + x;
      if (retouch::base && retouch::mask[i]>22) continue;
      seed = i * 8353u + 1321;
      auto &px = pixels[i];
      for (int k = 0; k < spp; k++) {
        float u = (x + (k ? rnd() : .5f)) / width, v = 1 - (y + (k ? rnd() : .5f)) / height;
        if (concourse) {
          stripSample = 2 * (k + .5f) / spp - 1;
          if (spp == 2) {
            u = (x + .25f + .5f*k) / width;
            v = 1 - (y + .25f + .5f*(k ^ (x&1))) / height;
          } else if (spp == 4) {
            u = (x + (k % 2 + .5f) / 2) / width;
            v = 1 - (y + (k / 2 + .5f) / 2) / height;
          }
        }
        V q{cx + (u - .5f) * spanX, cy + (v - .5f) * spanY, 0};
        if (close && (q.x<x0 || q.x>x1 || q.y<ay0 || q.y>ay1)) {
          px.z=D;
          break;
        }
        first = !k;
        depth = D;
        guide = {};
        pigment = {};
        Light s = trace(q, unit(q - eye));
        if (!k) {
          px.z = depth;
          px.normal = guide;
          px.color = pigment;
        }
        auto cap = [](V v) { return V{min(v.x, 6.f), min(v.y, 6.f), min(v.z, 6.f)}; };
        px.L = px.L + Light{cap(s.sky), cap(s.lamp)} * (one * (1.f / spp));
      }
    }
  for (int stride : {1,2,4}) denoise(pixels,width,height,stride,eye,cx,cy,spanX,spanY);
  const float gain = getenv("DAY_GAIN") ? atof(getenv("DAY_GAIN")) : 1.f;
  vector<unsigned char> rgb(width * height * 3), lamps(rgb.size()), z(width * height);
#pragma omp parallel for num_threads(6)
  for (int y = 0; y < height; y++)
    for (int x = 0; x < width; x++) {
      int i = y * width + x;
      if (retouch::base && retouch::mask[i]>8) continue;
      auto &p = pixels[i];
      const auto &light = p.L;
      V c = (light.sky * .80 + light.lamp * .48) * gain;
      if (!spots.empty() && dot(p.normal,p.normal) > 0) {
        V q{cx+((x+.5f)/width-.5f)*spanX, cy+(.5f-(y+.5f)/height)*spanY, 0};
        V point = q + (q-eye)*(p.z/eye.z);
        c = c + track(point, p.normal, p.color);
      }
      V b = (light.sky * .024 + light.lamp) * 1.43;
      lamps[i * 3] = channel(b.x);
      lamps[i * 3 + 1] = channel(b.y);
      lamps[i * 3 + 2] = channel(b.z);
      z[i] = clamp(int(255 * (concourse ? (D>100?1.08f:1.25f)*p.z/(10.f+p.z) : sqrtf(sat(p.z / D))) + .5), 1, 255);
      rgb[i * 3] = channel(c.x);
      rgb[i * 3 + 1] = channel(c.y);
      rgb[i * 3 + 2] = channel(c.z);
    }
  png_image im{};
  im.version = PNG_IMAGE_VERSION;
  im.width = width;
  im.height = height;
  im.format = PNG_FORMAT_RGB;
  string name = to_string(index) + ".png";
  auto save = [&](const string &file, const vector<unsigned char> &data) {
    if (!png_image_write_to_file(&im, file.c_str(), 0, data.data(), 0, nullptr))
      throw runtime_error("Cannot write " + file);
  };
  if (retouch::base) {
    retouch::merge(name,rgb,width,height,false);
    if (capture) {
      retouch::merge("lamp"+name,lamps,width,height,false);
      retouch::merge("z"+name,z,width,height,true);
    }
    im.format = PNG_FORMAT_GRAY;
    save("mask"+name,retouch::mask);
    im.format = PNG_FORMAT_RGB;
  }
  save(name, rgb);
  if (capture || reference) {
    save("lamp" + name, lamps);
    im.format = PNG_FORMAT_GRAY;
    save("z" + name, z);
  }
  fprintf(stderr, "%s %.2fs\n", name.c_str(), omp_get_wtime() - start);
}
// The display and its rear capture see the same lamps, glass, shadows
// and colour bleeding. Two irradiances per vertex, shared indices within
// each instance. The view-dependent highlight is evaluated on the GPU.
void displayLighting() {
  struct Point { V p,n; };
  vector<Point> points;
  Point q;
  while (fread(&q,sizeof(q),1,stdin)==1) points.push_back(q);
  vector<array<unsigned char,8>> light(points.size());
  #pragma omp parallel for schedule(dynamic,64)
  for (size_t i=0;i<points.size();++i) {
    seed = 1731u + i * 8191u;
    V n = unit(points[i].n), p = points[i].p + n*.00045f;
    Light sum{};
    constexpr int samples = 128;
    for(int k=0;k<samples;k++) {
      Light l = direct(p,n,0) + trace(p,unit(n+randomDir()),1,1) * (one * .72f);
      sum = sum + l;
    }
    auto encode=[](float x) { return (unsigned char)roundf(255*sqrtf(sat(x/(4*samples)))); };
    V a=sum.sky*.80f + sum.lamp*.48f, b=(sum.sky*.024f + sum.lamp)*1.43f;
    light[i]={encode(a.x),encode(a.y),encode(a.z),255,encode(b.x),encode(b.y),encode(b.z),255};
  }
  fwrite(light.data(),8,light.size(),stdout);
}
int main(int argc, char **argv) {
  if (retouch::base) { setup("previous.scene"); retouch::prepare(); }
  else setup();
  if (argc == 4 && string(argv[1]) == "sides") {
    const float extent = atof(argv[2]), height = atof(argv[3]);
    if (!(extent > 0 && height > 0)) return 2;
    const int end = getenv("FRONTAL") && string(getenv("FRONTAL"))=="1" ? 43 : 42;
    for (int i=41; i<=end; ++i) render(i,480,448,getenv("SPP") ? atoi(getenv("SPP")) : 40,false,extent,height);
    return 0;
  }
  if (argc > 1 && string(argv[1]) == "display") { displayLighting(); return 0; }
  if (argc > 1 && string(argv[1]) == "concourse") {
    // Five horizontal pinholes on each of the three walking-eye rows.
    concourse = true;
    // Put the central view first so it can be inspected during a bake.
    for (int i=0; i<15; i++) render(9+(7+i)%15, 1280, 704, getenv("SPP") ? atoi(getenv("SPP")) : 2);
    return 0;
  }
  if (argc > 1 && string(argv[1]) == "bake") {
    int spp = getenv("SPP") ? atoi(getenv("SPP")) : 32;
    for (int j = 0; j < (retouch::base ? 25 : 29); j++) {
      int i = (j + 4) % 29;
      string file = to_string(i) + ".png", done = file + ".done";
      if (filesystem::exists(done) && filesystem::exists(file) &&
          (i < 4 || (filesystem::exists("lamp" + file) && filesystem::exists("z" + file))))
        continue;
      // The central camera supplies fine detail to all views.
      if (i == 16) render(i, 1350, 840, max(spp,64));
      else render(i, 480, 384, spp);
      if (auto marker = fopen(done.c_str(), "w"))
        fclose(marker);
    }
  } else if (argc > 1 && (string(argv[1]) == "close" || string(argv[1]) == "detail")) {
    int factor = string(argv[1]) == "detail" ? 2 : 1;
    for (int i = 29; i < 41; i++) {
      string file = to_string(i) + ".png", done = file + ".done";
      if (filesystem::exists(done) && filesystem::exists(file) &&
          filesystem::exists("lamp" + file) && filesystem::exists("z" + file))
        continue;
      render(i, 480*factor, 400*factor, getenv("SPP") ? atoi(getenv("SPP")) : 48);
      if (auto marker = fopen(done.c_str(), "w"))
        fclose(marker);
    }
  } else if (argc > 1 && string(argv[1]) == "reference") {
    for (int i = 0; i < 4; i++)
      render(i, 1350, 840, 64, true);
  } else
    for (int i = 0; i < 4; i++)
      render(i, 800, clamp(int(800 * (ay1 - ay0) / (x1 - x0)), 250, 740), 12);
}
