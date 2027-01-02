// Geometry kernel for check_open_shapes.mjs. The input is triangle soup
// in world metres. Work on a bounded number of triangles per pass.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <numeric>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;
constexpr float PI = 3.14159265f;
struct P {
  float x, y, z;
  float operator[](int i) const { return i == 0 ? x : i == 1 ? y : z; }
  P operator+(P q) const { return {x + q.x, y + q.y, z + q.z}; }
  P operator-(P q) const { return {x - q.x, y - q.y, z - q.z}; }
  P operator*(float a) const { return {x * a, y * a, z * a}; }
  float dot(P q) const { return x * q.x + y * q.y + z * q.z; }
  P cross(P q) const { return {y * q.z - z * q.y, z * q.x - x * q.z, x * q.y - y * q.x}; }
  float len() const { return sqrt(dot(*this)); }
  P unit() const { return *this * (1 / max(1e-9f, len())); }
};
ostream &operator<<(ostream &o, P p) { return o << p.x << ' ' << p.y << ' ' << p.z; }
istream &operator>>(istream &i, P &p) { return i >> p.x >> p.y >> p.z; }
struct Tri {
  P v[3];
  uint32_t id;
  P middle() const { return (v[0] + v[1] + v[2]) * (1.f / 3); }
  P normal() const { return (v[1] - v[0]).cross(v[2] - v[0]).unit(); }
};
static_assert(sizeof(Tri) == 40);
struct Box {
  P lo{1e9, 1e9, 1e9}, hi{-1e9, -1e9, -1e9};
  void add(P p) {
    lo = {min(lo.x, p.x), min(lo.y, p.y), min(lo.z, p.z)};
    hi = {max(hi.x, p.x), max(hi.y, p.y), max(hi.z, p.z)};
  }
  bool passes(P p, P inv, float end) const {
    float begin = 0;
    for (int i = 0; i < 3; i++) {
      float a = (lo[i] - p[i]) * inv[i], b = (hi[i] - p[i]) * inv[i];
      begin = max(begin, min(a, b));
      end = min(end, max(a, b));
    }
    return begin <= end;
  }
};
struct Hit {
  float d;
  int tri = -1;
  bool back = false;
};
P inverse(P d) {
  auto f = [](float a) { return fabs(a) < 1e-10f ? 1e10f : 1 / a; };
  return {f(d.x), f(d.y), f(d.z)};
}
struct Tree {
  struct Node {
    Box b;
    int a, z, right = 0;
  };
  vector<Node> nodes;
  vector<int> order;
  vector<Tri> &t;
  int build(int a, int z) {
    int me = nodes.size();
    nodes.push_back({{}, a, z});
    for (int i = a; i < z; i++)
      for (P v : t[order[i]].v)
        nodes[me].b.add(v);
    if (z - a > 10) {
      P w = nodes[me].b.hi - nodes[me].b.lo;
      int k = w.x > w.z ? 0 : 2;
      if (w.y > w[k])
        k = 1;
      int mid = (a + z) / 2;
      nth_element(order.begin() + a, order.begin() + mid, order.begin() + z,
                  [&](int i, int j) { return t[i].middle()[k] < t[j].middle()[k]; });
      build(a, mid);
      int b = build(mid, z);
      nodes[me].right = b;
    }
    return me;
  }
  Tree(vector<Tri> &tris) : order(tris.size()), t(tris) {
    iota(order.begin(), order.end(), 0);
    build(0, t.size());
  }
  void visit(int n, P p, P d, P inv, Hit &hit) const {
    const auto &node = nodes[n];
    if (!node.b.passes(p, inv, hit.d))
      return;
    if (node.right) {
      visit(n + 1, p, d, inv, hit);
      visit(node.right, p, d, inv, hit);
      return;
    }
    for (int i = node.a; i < node.z; i++) {
      const Tri &f = t[order[i]];
      P e = f.v[1] - f.v[0], g = f.v[2] - f.v[0], h = d.cross(g);
      float det = e.dot(h);
      if (fabs(det) < 1.e-10f)
        continue;
      P s = p - f.v[0];
      float u = s.dot(h) / det;
      if (u < 0 || u > 1)
        continue;
      P q = s.cross(e);
      float v = d.dot(q) / det;
      if (v < 0 || v + u > 1)
        continue;
      float r = g.dot(q) / det;
      if (r > .001f && r < hit.d)
        hit = {r, order[i], det < 0};
    }
  }
  Hit ray(P p, P d, float end) const {
    Hit h{end};
    visit(0, p, d, inverse(d), h);
    return h;
  }
};
// Eye heights in the largest connected walking region, at half-metre centres.
struct Walk {
  float a[5];
  vector<uint16_t> grid;
  Walk() {
    ifstream f("walk.bin", ios::binary);
    if (!f.read((char *)a, sizeof(a)))
      throw runtime_error("build walk.bin first");
    grid.resize(int(a[0]) * int(a[1]));
    if (!f.read((char *)grid.data(), grid.size() * sizeof(uint16_t)))
      throw runtime_error("build walk.bin first");
  }
  bool get(P &p) {
    int i = floor((p.x - a[2]) / a[4]), j = floor((p.z - a[3]) / a[4]);
    if (i < 0 || j < 0 || i >= a[0] || j >= a[1])
      return false;
    int h = grid[int(a[0]) * j + i];
    if (!h)
      return false;
    p = {a[2] + (i + .5f) * a[4], 1.68f + (h - 32768) * .01f, a[3] + (j + .5f) * a[4]};
    return true;
  }
};
struct Finding {
  int kind;
  unsigned id;
  int map;
  P eye, p;
  float size, deg, depth;
  bool back;
};
ostream &operator<<(ostream &o, const Finding &r) {
  return o << r.kind << ' ' << r.id << ' ' << r.map << ' ' << r.eye << ' ' << r.p << ' ' << r.size << ' ' << r.deg << ' ' << r.depth
           << ' ' << r.back;
}
istream &operator>>(istream &i, Finding &r) {
  return i >> r.kind >> r.id >> r.map >> r.eye >> r.p >> r.size >> r.deg >> r.depth >> r.back;
}
struct Edge {
  uint64_t a, b;
  int code;
};
uint64_t key(P p) {
  auto r = [](float x) -> uint64_t { return uint64_t(llround(x * 1000)) & 0x3fffff; };
  return r(p.x) | (r(p.z) << 22) | (r(p.y) << 44);
}
constexpr int BATCH = 400000;
struct Probe {
  Walk &w;
  Tree &bv;
  vector<Tri> &tris;
  int layer;
  P a(int e) { return tris[e / 3].v[e % 3]; }
  P b(int e) { return tris[e / 3].v[(e + 1) % 3]; }
  P c(int e) { return tris[e / 3].v[(e + 2) % 3]; }
  // Border tests require a clear line of sight to the plane, two supported
  // flanks and either the interior of the shell or a clear path beyond.
  void test(int kind, int e, P p, P norm, P half, float size, P axis = {}) {
    if (p.y < .28 || size < .067f)
      return;
    Finding best{};
    const int id = tris[e / 3].id;
    auto tryEye = [&](P eye, bool map) {
      P d = p - eye;
      float dist = d.len();
      if (dist < .42)
        return;
      d = d.unit();
      float cosi = -d.dot(norm);
      if ((kind != 2 && cosi < .18f) || (kind == 2 && fabs(d.dot(axis)) > .91f))
        return;
      // Angular width in a 62 degree high walking view. The orthographic
      // camera sees 660/80 metres vertically at maximum zoom.
      float projected = kind == 2 ? size * sqrtf(max(0.f, 1 - powf(axis.dot(d), 2))) : size * sqrtf(cosi);
      float angle = 2 * atanf(projected * .5f / (map ? 6.865f : dist)) * 180 / PI;
      if (angle < max(.18f, best.deg))
        return;
      auto h = bv.ray(eye, d, dist + max(2.f, size * 3));
      if (h.d < dist + .012)
        return;
      if (h.tri >= 0 && !h.back && h.d < dist + max(.15f, size * .3f))
        return;
      if (kind != 2 && h.tri >= 0 && !h.back)
        return;
      if (kind == 2) {
        for (int s : {-1, 1}) {
          P aim = p + half * (1.5f * s) - eye;
          auto side = bv.ray(eye, aim.unit(), aim.len() + .1f);
          if (side.tri < 0 || fabs(side.d - aim.len()) > .1f)
            return;
        }
      } else {
        // Reject isolated cut-outs in flat sheets and open tubes with a
        // modelled bore. A missing cap exposes the reverse of a side face.
        if (h.tri < 0)
          return;
        if (h.d > dist + size * 2.6f)
          return;
      }
      best = {kind, (unsigned)id, (int)map, eye, p, size, angle, h.d - dist, h.back};
    };
    if (layer != 1)
      for (float r : {.65f, 1.4f, 2.6f, 5.f, 10.f, 20.f, 38.f}) {
        if (best.deg > 0 && r > (best.eye - p).len() + 1)
          break;
        for (int j = 0; j < 12; j++) {
          float t = j * PI / 6;
          P eye{p.x + r * cosf(t), 0, p.z + r * sinf(t)};
          if (w.get(eye) && fabs(p.y - eye.y) < r * 8)
            tryEye(eye, false);
        }
      }
    if (layer != 2)
      for (float elevation : {68.f, 45.f, 22.f}) {
        float t = elevation * PI / 180;
        for (int j = 0; j < 8; j++) {
          float phi = j * PI / 4;
          tryEye(p + P{cosf(t) * cosf(phi), sinf(t), cosf(t) * sinf(phi)} * 180, true);
        }
      }
    if (best.deg > 0)
      cout << best << '\n';
  }
  void run() {
    vector<Edge> edges;
    edges.reserve(tris.size() * 3);
    for (unsigned i = 0; i < tris.size(); i++) {
      auto &t = tris[i];
      if (t.normal().len() < .9)
        continue;
      for (int j = 0; j < 3; j++) {
        int e = 3 * i + j;
        auto x = key(a(e)), y = key(b(e));
        if (x != y)
          edges.push_back({min(x, y), max(x, y), e});
      }
    }
    sort(edges.begin(), edges.end(), [](const Edge &x, const Edge &y) { return x.a != y.a ? x.a < y.a : x.b < y.b; });
    unordered_multimap<uint64_t, int> links;
    vector<int> boundary;
    for (size_t i = 0; i < edges.size();) {
      size_t j = i + 1;
      while (j < edges.size() && edges[j].a == edges[i].a && edges[j].b == edges[i].b)
        j++;
      if (j == i + 1) {
        int e = edges[i].code;
        links.emplace(key(a(e)), e);
        boundary.push_back(e);
      }
      i = j;
    }
    vector<bool> used(tris.size() * 3, false);
    unordered_multimap<int64_t, int> bins;
    for (int e : boundary) {
      if (!used[e]) {
        int loop[128], n = 0, k = e;
        while (n < 128 && !used[k]) {
          used[k] = true;
          loop[n++] = k;
          auto it = links.equal_range(key(b(k)));
          if (it.first == it.second || next(it.first) != it.second) {
            k = -1;
            break;
          }
          k = it.first->second;
        }
        if (n >= 4 && k == e)
          rim(loop, n);
      }
      P mid = (a(e) + b(e)) * .5f;
      if ((a(e) - b(e)).len() < .45 || mid.y < .28)
        continue;
      // Index the midpoint of each long edge. Candidate pairs are checked
      // geometrically, so crossing a cell boundary cannot create a joint.
      int x = floor(mid.x), y = floor(mid.y), z = floor(mid.z);
      auto cell = [](int x, int y, int z) -> int64_t { return (int64_t(x) * 8192 + z) * 1024 + y; };
      for (int dx = -1; dx <= 1; dx++)
        for (int dy = -1; dy <= 1; dy++)
          for (int dz = -1; dz <= 1; dz++) {
            auto it = bins.equal_range(cell(x + dx, y + dy, z + dz));
            for (; it.first != it.second; ++it.first)
              joint(e, it.first->second);
          }
      bins.emplace(cell(x, y, z), e);
    }
  }
  void rim(int *loop, int n) {
    P centre{}, normal{}, inside{};
    float perimeter = 0;
    for (int i = 0; i < n; i++) {
      int e = loop[i];
      P v = b(e) - a(e);
      perimeter += v.len();
      centre = centre + (a(e) + b(e)) * (.5f * v.len());
      normal = normal + (a(e) - a(loop[0])).cross(v);
    }
    if (perimeter < .19 || perimeter > 40)
      return;
    centre = centre * (1 / perimeter);
    if (normal.len() < .042f * perimeter * perimeter)
      return;
    normal = normal.unit();
    float depth = 0, lo = 1e6, hi = 0;
    for (int i = 0; i < n; i++) {
      int e = loop[i];
      P delta = a(e) - centre;
      if (fabs(normal.dot(delta)) > .0025f)
        return;
      depth += (c(e) - a(e)).dot(normal);
      lo = min(lo, delta.len());
      hi = max(hi, delta.len());
    }
    if (fabs(depth) < n * .0025 || lo < hi * .37)
      return;
    if (depth > 0)
      normal = normal * (-1);
    test(n >= 6 && lo > .93f * hi ? 0 : 1, loop[0], centre, normal, {}, 2 * lo);
  }
  void joint(int e, int f) {
    P dir = (b(e) - a(e)).unit(), v = b(f) - a(f);
    float len = (b(e) - a(e)).len();
    if (fabs(dir.dot(v.unit())) < .99995)
      return;
    float start = dir.dot(a(f) - a(e)), end = dir.dot(b(f) - a(e));
    float lo = max(0.f, min(start, end)), hi = min(len, max(start, end));
    if (hi - lo < .45)
      return;
    P gap = a(f) - a(e) - dir * start;
    float width = gap.len();
    if (width < .004 || width > min(.24f, (hi - lo) * .14f))
      return;
    if ((c(e) - a(e)).dot(gap) > 0 || (c(f) - a(f)).dot(gap) < 0)
      return;
    P p = a(e) + dir * ((lo + hi) * .5f) + gap * .5f;
    test(2, e, p, {}, gap * .5f, hi - lo, dir);
  }
};
// Test all other chunks along the same ray. Beginning at the opening
// makes the probe insensitive to the length of the orthographic camera arm.
struct Sight {
  Finding row;
  P d, inv;
  float end;
  bool visible = true;
  float interior = 0;
  bool reverse = false;
  // Distance to each of two flanks in four screen-space directions.
  unsigned samples[4] = {0, 0, 0, 0};
  void measure(Tree &tree) {
    const float offsets[] = {.008f, .022f, .05f, .1f, .2f};
    P side = P{0, 1, 0}.cross(d).unit(), up = d.cross(side);
    for (int i = 0; i < 4; i++) {
      P q = (i < 2 ? side : up) * (i % 2 ? 1 : -1);
      for (unsigned k = 0; k < 5; k++) {
        if (samples[i] & (1u << k))
          continue;
        P a = row.p + q * offsets[k] + d * .15f;
        auto hit = tree.ray(a, d * (-1), .30f);
        if (hit.tri >= 0)
          samples[i] |= 1u << k;
      }
    }
  }
  bool finish() {
    if (!visible)
      return false;
    if (!reverse && (row.kind != 2 || interior < 1.99f))
      return false;
    row.depth = interior;
    row.back = reverse;
    if (row.kind != 2)
      return true;
    // Real joints have a return on both sides. Rank by the subtended
    // width of the opening, rather than the length of the building edge.
    float width = 1;
    for (int i : {0, 2}) {
      if (!samples[i] || !samples[i + 1])
        continue;
      const float bound[] = {.008f, .022f, .05f, .1f, .2f};
      width = min(width, bound[__builtin_ctz(samples[i])] + bound[__builtin_ctz(samples[i + 1])]);
    }
    if (width > .31f)
      return false;
    row.deg = 2 * atanf(.5f * width / (row.map ? 6.865f : end)) * 180 / PI;
    return row.deg > .12f;
  }
  Sight(Finding f) : row(f) {
    d = (f.eye - f.p).unit();
    inv = inverse(d);
    end = (f.eye - f.p).len();
    interior = f.back ? f.depth + .002f : min(f.depth, 3.f);
    reverse = f.back;
  }
};
vector<char> layers(string file) {
  ifstream f(file + ".modes", ios::binary);
  return vector<char>((istreambuf_iterator<char>(f)), {});
}
// OPEN_PART slices even the large city layers on a triangle boundary.
// --visible and --classify propagate a compact array between slices. The
// producer and consumer use the same build of this executable.
constexpr long slice = 4000000;
long first() {
  auto n = getenv("OPEN_PART");
  return n ? atol(n) * slice : 0;
}
bool more(ifstream &in) { return in.peek() != EOF && (!getenv("OPEN_PART") || in.tellg() < long(sizeof(Tri)) * (first() + slice)); }
template <class T> void loadState(vector<T> &rows) {
  static_assert(is_trivially_copyable_v<T>);
  if (auto path = getenv("OPEN_READ")) {
    ifstream f(path, ios::binary);
    if (!f.read(reinterpret_cast<char *>(rows.data()), rows.size() * sizeof(T)))
      throw runtime_error("invalid checkpoint");
  }
}
template <class T> bool saveState(const vector<T> &rows) {
  if (auto path = getenv("OPEN_WRITE")) {
    ofstream f(path, ios::binary);
    if (!f.write(reinterpret_cast<const char *>(rows.data()), rows.size() * sizeof(T)))
      throw runtime_error("cannot write checkpoint");
    return true;
  }
  return false;
}
void crossCheck(int argc, char **argv) {
  vector<Sight> q;
  for (Finding r; cin >> r;)
    q.emplace_back(r);
  loadState(q);
  for (int j = 2; j < argc; j++) {
    string file = argv[j];
    auto mode = layers(file);
    ifstream in(file + ".bin", ios::binary);
    if (!in)
      throw runtime_error("missing " + file + ".bin");
    vector<Tri> t;
    in.seekg(first() * sizeof(Tri));
    while (more(in)) {
      t.resize(100000);
      in.read((char *)t.data(), t.size() * sizeof(Tri));
      t.resize(in.gcount() / sizeof(Tri));
      Box b;
      for (auto &r : t)
        for (auto p : r.v)
          b.add(p);
      vector<int> active;
      for (unsigned i = 0; i < q.size(); i++) {
        auto &s = q[i];
        if (!s.visible || (file == "dom" && !s.row.map) || (file == "foot" && s.row.map))
          continue;
        if (b.passes(s.row.p - s.d * s.interior, s.inv, s.end + s.interior))
          active.push_back(i);
      }
      if (active.empty())
        continue;
      auto scan = [&](vector<Tri> &chunk, int only) {
        if (chunk.empty())
          return;
        Tree tree(chunk);
        for (int i : active) {
          auto &s = q[i];
          if (only && only != 2 - s.row.map)
            continue;
          if (tree.ray(s.row.p - s.d * .005f, s.d, s.end).tri >= 0) {
            s.visible = false;
            continue;
          }
          auto h = tree.ray(s.row.p, s.d * (-1), s.interior);
          if (h.tri >= 0) {
            s.interior = h.d;
            s.reverse = h.back;
          }
          if (s.row.kind == 2 && tree.nodes[0].b.passes(s.row.p + s.d * .22f, s.inv * (-1), .44f))
            s.measure(tree);
        }
      };
      if (mode.empty())
        scan(t, 0);
      else {
        vector<Tri> each[3];
        for (auto &f : t)
          each[mode.at(f.id)].push_back(f);
        for (int i = 0; i < 3; i++)
          scan(each[i], i);
      }
    }
    cerr << file << " visible " << count_if(q.begin(), q.end(), [](auto &s) { return s.visible; }) << '/' << q.size() << endl;
  }
  if (saveState(q))
    return;
  for (auto &s : q)
    if (s.finish())
      cout << s.row << '\n';
}
// Rasterise the same world triangles for inspection. The pale blue background
// is an unoccluded ray, terracotta is a back face. The cross marks the probe.
template <int W = 380, int H = 260> struct Shot {
  // A common finite frustum for all layers. A block that straddles the
  // frustum must not contribute far faces beyond neighbouring culled blocks.
  float farZ;
  array<P, 4> planes;
  Finding f;
  P forward, right, up;
  float radius, dist, scale;
  vector<float> depth;
  vector<uint8_t> rgb;
  Shot(Finding r) : f(r), depth(W * H, 1e6), rgb(W == 380 ? W * H * 3 : 0) {
    forward = (r.p - r.eye).unit();
    right = forward.cross({0, 1, 0}).unit();
    up = right.cross(forward);
    dist = (r.p - r.eye).len();
    radius = max(.43f, min(12.f, r.size * 1.04f));
    if (!f.map)
      radius = min(radius, .72f * dist);
    scale = H * .5f / radius;
    farZ = dist + max(3.f, radius * 4);
    int k = 0;
    for (P axis : {right, up}) {
      float a = (k == 0 ? W : H) * .5f / scale;
      for (float sign : {-1.f, 1.f})
        planes[k++] = axis * sign + forward * (f.map ? 0 : a / dist);
    }
    if (rgb.empty())
      return;
    for (int j = 0; j < W * H; j++) {
      rgb[3 * j] = 154;
      rgb[3 * j + 1] = 200;
      rgb[3 * j + 2] = 230;
    }
  }
  bool intersects(const Box &b) const {
    P a = b.lo - f.eye, c = b.hi - f.eye;
    auto maximum = [&](P n) { return n.x * (n.x > 0 ? c.x : a.x) + n.y * (n.y > 0 ? c.y : a.y) + n.z * (n.z > 0 ? c.z : a.z); };
    if (maximum(forward) < .025f || maximum(forward * (-1)) < -farZ)
      return false;
    for (int i = 0; i < 4; ++i)
      if (maximum(planes[i]) < (f.map ? -(i < 2 ? W : H) * .5f / scale : 0.f))
        return false;
    return true;
  }
  void draw(const Tri &t) {
    // Clip long walls and roofs crossing the eye before perspective division.
    float h[3];
    int n = 0;
    for (int j = 0; j < 3; j++) {
      h[j] = (t.v[j] - f.eye).dot(forward) - .025f;
      n += h[j] > 0;
    }
    if (n == 0)
      return;
    if (n == 3)
      return raster(t);
    P clip[4];
    int count = 0;
    for (int j = 0; j < 3; j++) {
      int k = (j + 1) % 3;
      if (h[j] > 0)
        clip[count++] = t.v[j];
      if ((h[j] > 0) != (h[k] > 0))
        clip[count++] = t.v[j] + (t.v[k] - t.v[j]) * (h[j] / (h[j] - h[k]));
    }
    for (int j = 2; j < count; j++)
      raster({{clip[0], clip[j - 1], clip[j]}, t.id});
  }
  void raster(const Tri &t) {
    P xy[3];
    float lo = W, hi = 0, bottom = H, top = 0;
    for (int j = 0; j < 3; j++) {
      P p = t.v[j] - f.eye;
      float z = p.dot(forward);
      if (z <= 0)
        return;
      float k = scale * (f.map ? 1 : dist / z);
      xy[j] = {W * .5f + p.dot(right) * k, H * .5f - p.dot(up) * k, f.map ? z : 1 / z};
      lo = min(lo, xy[j].x);
      hi = max(hi, xy[j].x);
      bottom = min(bottom, xy[j].y);
      top = max(top, xy[j].y);
    }
    if (hi < 0 || lo > W || top < 0 || bottom > H)
      return;
    P a = xy[1] - xy[0], b = xy[2] - xy[0];
    float det = a.x * b.y - a.y * b.x;
    if (fabs(det) < 1e-5f)
      return;
    P n = t.normal();
    bool back = det > 0;
    float light = .58f + .38f * (back ? -1 : 1) * n.dot({.48f, .76f, .42f});
    for (int y = max(0, int(bottom)); y <= min(H - 1, int(top)); y++)
      for (int x = max(0, int(lo)); x <= min(W - 1, int(hi)); x++) {
        float dx = x + .5f - xy[0].x, dy = y + .5f - xy[0].y;
        float u = (dx * b.y - dy * b.x) / det, v = (dy * a.x - dx * a.y) / det;
        if (u < 0 || v < 0 || u + v > 1)
          continue;
        float z = xy[0].z + u * a.z + v * b.z;
        if (!f.map)
          z = 1 / z;
        int i = y * W + x;
        if (z > farZ || z > abs(depth[i]) || (back && z == abs(depth[i])))
          continue;
        depth[i] = back ? -z : z;
        if (rgb.empty())
          continue;
        float shade = light * (1 - .4f * clamp((z - dist) / radius, 0.f, 1.f));
        rgb[i * 3] = int((back ? 255 : 243) * shade);
        rgb[i * 3 + 1] = int((back ? 93 : 226) * shade);
        rgb[i * 3 + 2] = int((back ? 54 : 200) * shade);
      }
  }
  // A blue pixel only counts inside a slit. Require a return on either
  // side at the depth of the target and keep the span below 40 cm.
  // This leaves the sky above a roof, arch or railing out of the score.
  bool slit(int x, int y) const {
    if (f.kind != 2 || abs(depth[y * W + x]) < farZ)
      return false;
    for (int axis : {1, W}) {
      int a = axis == 1 ? x : y, n = axis == 1 ? W : H;
      int limit = min(n, int(ceil(.4f * scale)) + 1);
      int span = 0;
      for (int sign : {-1, 1}) {
        int k = 1;
        for (; k <= limit && a + sign * k >= 0 && a + sign * k < n; k++) {
          float d = abs(depth[y * W + x + axis * sign * k]);
          if (d < farZ) {
            if (abs(d - dist) > .32f)
              return false;
            break;
          }
        }
        if (k > limit || a + sign * k < 0 || a + sign * k >= n) {
          span = 100000;
          break;
        }
        span += k;
      }
      if (span <= limit)
        return true;
    }
    return false;
  }
  void score() const {
    // Integrate dΩ over each pixel using the four corners of its
    // rectangular pyramid. The map uses the controller's equivalent eye.
    double focal = scale * (f.map ? 6.865f : dist), red = 0, gap = 0;
    auto corner = [&](double x, double y) {
      x -= W * .5;
      y -= H * .5;
      return atan2(x * y, focal * sqrt(x * x + y * y + focal * focal));
    };
    for (int y = 0; y < H; ++y)
      for (int x = 0; x < W; ++x) {
        bool back = depth[y * W + x] < 0;
        if (!back && !slit(x, y))
          continue;
        double omega = corner(x, y) - corner(x + 1, y) - corner(x, y + 1) + corner(x + 1, y + 1);
        (back ? red : gap) += omega;
      }
    cout << red << ' ' << gap << '\n';
  }
  void visit(const Tree &tree, int node, const vector<char> &mode) {
    auto &v = tree.nodes[node];
    if (!intersects(v.b))
      return;
    if (v.right) {
      visit(tree, node + 1, mode);
      visit(tree, v.right, mode);
      return;
    }
    for (int j = v.a; j < v.z; j++) {
      auto &t = tree.t[tree.order[j]];
      if (mode.empty() || !mode.at(t.id) || mode[t.id] == 2 - f.map)
        draw(t);
    }
  }
  void finish(unsigned j) {
    for (int y = 2; y < H - 2; y++)
      for (int x = 2; x < W - 2; x++) {
        int i = y * W + x;
        float d = abs(depth[i]);
        if (d > 1e5)
          continue;
        float a = 0;
        for (int offset : {2, -2, W * 2, -W * 2})
          a += clamp((d - abs(depth[i + offset])) * scale * .15f, 0.f, 1.f);
        for (int k = 0; k < 3; k++)
          rgb[3 * i + k] *= (1.f - .135f * a);
      }
    ofstream out("probe-" + to_string(j) + ".ppm", ios::binary);
    out << "P6\n" << W << " " << H << "\n255\n";
    out.write((char *)rgb.data(), rgb.size());
  }
};
template <int W, int H> void render(int argc, char **argv) {
  vector<Shot<W, H>> shots;
  for (Finding r; cin >> r;)
    shots.emplace_back(r);
  if (auto path = getenv("OPEN_READ")) {
    ifstream in(path, ios::binary);
    for (auto &s : shots)
      if (!in.read((char *)s.depth.data(), W * H * sizeof(float)))
        throw runtime_error("short depth checkpoint");
  }
  vector<Tri> t(100000);
  for (int i = 2; i < argc; i++) {
    string file = argv[i];
    auto mode = layers(file);
    ifstream in(file + ".bin", ios::binary);
    if (!in)
      throw runtime_error("missing " + file);
    in.seekg(first() * sizeof(Tri));
    while (more(in)) {
      t.resize(100000);
      in.read((char *)t.data(), t.size() * sizeof(Tri));
      t.resize(in.gcount() / sizeof(Tri));
      if constexpr (W == 380) {
        for (int a = 0; a < (int)t.size(); a += 512) {
          int end = min(a + 512, (int)t.size());
          Box b;
          for (int k = a; k < end; k++)
            for (auto p : t[k].v)
              b.add(p);
          for (auto &s : shots) {
            if ((!s.f.map && file == "dom") || (s.f.map && file == "foot") || !s.intersects(b))
              continue;
            for (int k = a; k < end; k++)
              if (mode.empty() || !mode.at(t[k].id) || mode[t[k].id] == 2 - s.f.map)
                s.draw(t[k]);
          }
        }
        continue;
      }
      Tree tree(t);
      for (auto &s : shots) {
        if ((!s.f.map && file == "dom") || (s.f.map && file == "foot"))
          continue;
        s.visit(tree, 0, mode);
      }
    }
  }
  if (auto path = getenv("OPEN_WRITE")) {
    ofstream out(path, ios::binary);
    for (auto &s : shots)
      if (!out.write((char *)s.depth.data(), W * H * sizeof(float)))
        throw runtime_error("depth checkpoint write failed");
    return;
  }
  for (unsigned i = 0; i < shots.size(); i++) {
    if constexpr (W == 380)
      shots[i].finish(i);
    else
      shots[i].score();
  }
}

// Resolve the actual hit material (a window reveal and its backing can
// belong to different meshes). Measure returns on both sides of a slit.
struct Detail {
  Finding r;
  P dir;
  int face = -1, owners[4] = {-1, -1, -1, -1};
  float distances[4] = {1, 1, 1, 1};
  float behind;
  Detail(Finding f) : r(f), dir((f.p - f.eye).unit()), behind(f.depth + .005f) {}
  void inspect(Tree &tree, int base) {
    if (r.back) {
      auto h = tree.ray(r.p, dir, behind);
      if (h.tri >= 0) {
        face = base + tree.t[h.tri].id;
        behind = h.d;
      }
    }
    if (r.kind != 2)
      return;
    P side = P{0, 1, 0}.cross(dir).unit(), up = dir.cross(side);
    for (int i = 0; i < 4; i++) {
      P axis = (i < 2 ? side : up) * (i % 2 ? 1 : -1);
      for (float step : {.005f, .01f, .015f, .02f, .03f, .05f, .075f, .1f, .15f, .2f}) {
        if (step >= distances[i])
          break;
        auto h = tree.ray(r.p + axis * step - dir * .15f, dir, .3f);
        if (h.tri >= 0) {
          owners[i] = base + tree.t[h.tri].id;
          distances[i] = step;
          break;
        }
      }
    }
  }
  void write() {
    int j = distances[0] + distances[1] <= distances[2] + distances[3] ? 0 : 2;
    cout << r << ' ' << face << ' ' << owners[j] << ' ' << owners[j + 1] << ' ' << distances[j] + distances[j + 1] << '\n';
  }
};
void classify(int argc, char **argv) {
  vector<Detail> details;
  for (Finding f; cin >> f;)
    details.emplace_back(f);
  loadState(details);
  for (int k = 2; k < argc; k++) {
    string name = argv[k];
    if (name == "-")
      continue;
    auto mode = layers(name);
    ifstream in(name + ".bin", ios::binary);
    if (!in)
      throw runtime_error(name);
    vector<Tri> t(100000);
    in.seekg(first() * sizeof(Tri));
    while (more(in)) {
      in.read((char *)t.data(), t.size() * sizeof(Tri));
      int n = in.gcount() / sizeof(Tri);
      vector<Tri> parts[3];
      Box bounds[3];
      for (int i = 0; i < n; i++) {
        int layer = mode.empty() ? 0 : mode.at(t[i].id);
        parts[layer].push_back(t[i]);
        for (P p : t[i].v)
          bounds[layer].add(p);
      }
      for (int layer = 0; layer < 3; layer++) {
        if (parts[layer].empty())
          continue;
        vector<Detail *> active;
        Box b = bounds[layer];
        P pad{.26f, .26f, .26f};
        b.lo = b.lo - pad;
        b.hi = b.hi + pad;
        for (auto &s : details) {
          if (layer && layer != 2 - s.r.map)
            continue;
          if (b.passes(s.r.p, inverse(s.dir), s.r.back ? s.behind : 0))
            active.push_back(&s);
        }
        if (active.empty())
          continue;
        Tree tree(parts[layer]);
        for (auto q : active)
          q->inspect(tree, (k - 2) * 1000000);
      }
    }
    cerr << "classified " << name << endl;
  }
  if (saveState(details))
    return;
  for (auto &s : details)
    s.write();
}

// Rasterise the nearest vertical surface on both sides of each connected
// eye, along both grid axes. Quantise distance to millimetres. A clear
// opening has no intersection, an outward-facing closed shell has four
// exit faces. Keep the owner so unrelated sheets need not form a body.
void inside(int argc, char **argv) {
  Walk map;
  int w = map.a[0], h = map.a[1];
  float ox = map.a[2] + .5f * map.a[4], oz = map.a[3] + .5f * map.a[4], res = map.a[4];
  using Sides = array<uint32_t, 4>;
  vector<Sides> cells(map.grid.size(), Sides{~0u, ~0u, ~0u, ~0u});
  constexpr float reach = 6;
  vector<Tri> tris(100000);
  for (int f = 2; f < argc; f++) {
    string file = argv[f];
    if (file == "-" || file == "dom")
      continue;
    auto modes = layers(file);
    ifstream in(file + ".bin", ios::binary);
    if (!in)
      throw runtime_error("missing " + file);
    while (in.peek() != EOF) {
      in.read((char *)tris.data(), tris.size() * sizeof(Tri));
      int n = in.gcount() / sizeof(Tri);
      for (int k = 0; k < n; ++k) {
        const auto &t = tris[k];
        if (!modes.empty() && modes.at(t.id) == 1)
          continue;
        if (t.id >= 32768)
          throw runtime_error("too many owners");
        P o = t.v[0], a = t.v[1] - o, b = t.v[2] - o;
        float loY = min({o.y, t.v[1].y, t.v[2].y}), hiY = max({o.y, t.v[1].y, t.v[2].y});
        if (loY > 10 || hiY < -12 || hiY - loY < .01f)
          continue;
        for (int j : {0, 2}) {
          int ax = 2 - j;
          float det = a[ax] * b.y - b[ax] * a.y;
          if (abs(det) < 1.e-6f)
            continue;
          float u0 = j ? ox : oz, v0 = j ? oz : ox;
          int first = max(0, int(ceil((min({o[ax], t.v[1][ax], t.v[2][ax]}) - u0) / res)));
          int last = min((j ? w : h) - 1, int(floor((max({o[ax], t.v[1][ax], t.v[2][ax]}) - u0) / res)));
          if (first > last)
            continue;
          int left = max(0, int(ceil((min({o[j], t.v[1][j], t.v[2][j]}) - reach - v0) / res)));
          int right = min((j ? h : w) - 1, int(floor((max({o[j], t.v[1][j], t.v[2][j]}) + reach - v0) / res)));
          for (int u = first; u <= last; u++) {
            float dx = u0 + u * res - o[ax];
            for (int v = left; v <= right; v++) {
              int i = j ? v * w + u : u * w + v;
              if (!map.grid[i])
                continue;
              float y = 1.68f + (map.grid[i] - 32768) * .01f;
              if (y < loY || y > hiY)
                continue;
              float r = (dx * b.y - (y - o.y) * b[ax]) / det, s = ((y - o.y) * a[ax] - dx * a.y) / det;
              if (r < 0 || s < 0 || r + s > 1)
                continue;
              float d = o[j] + a[j] * r + b[j] * s - (v0 + v * res);
              if (abs(d) > reach)
                continue;
              bool back = (j ? det : -det) * d > 0;
              unsigned word = (unsigned(round(abs(d) * 1000)) << 19) | (unsigned(back) << 18) | ((f - 2) << 15) | t.id;
              auto &side = cells[i][j + (d > 0)];
              side = min(side, word);
            }
          }
        }
      }
    }
    cerr << "sliced " << file << '\n';
  }
  for (size_t i = 0; i < cells.size(); i++) {
    if (!map.grid[i])
      continue;
    int back = 0;
    for (auto s : cells[i])
      back += s != ~0u && (s & (1u << 18));
    if (back != 4)
      continue;
    cout << i << ' ' << ox + (i % w) * res << ' ' << oz + (i / w) * res << ' ' << back;
    for (auto s : cells[i])
      cout << ' ' << (s == ~0u ? -1 : int((s >> 15 & 7) * 1000000 + (s & 32767))) << ' ' << int(s >> 19) * ((s & (1u << 18)) ? -1 : 1);
    cout << '\n';
  }
}

// Cut the actual mesh with a horizontal plane. Keep the straight
// segments, including vertices between the four diagnostic directions.
void sections(int argc, char **argv) {
  Walk map;
  struct Slice {
    P centre;
    unsigned key;
  };
  vector<vector<Slice>> selected(8000000 / 1000000 * 32768);
  int sample, id;
  float x, z;
  while (cin >> sample >> id >> x >> z) {
    P p{x, 0, z};
    if (!map.get(p))
      throw runtime_error("disconnected section");
    selected.at(id / 1000000 * 32768 + id % 1000000).push_back({p, unsigned(sample)});
    cout << sample << ' ' << p.y << '\n';
  }
  vector<Tri> tris(100000);
  for (int f = 2; f < argc; ++f) {
    int offset = (f - 2) * 32768;
    if (none_of(selected.begin() + offset, selected.begin() + offset + 32768, [](auto &s) { return !s.empty(); }))
      continue;
    ifstream in(string(argv[f]) + ".bin", ios::binary);
    if (!in)
      throw runtime_error("missing mesh");
    while (in.peek() != EOF) {
      in.read((char *)tris.data(), tris.size() * sizeof(Tri));
      int n = in.gcount() / sizeof(Tri);
      for (int k = 0; k < n; ++k) {
        const Tri &t = tris[k];
        const auto &cuts = selected.at(offset + t.id);
        if (cuts.empty())
          continue;
        Box b;
        for (P v : t.v)
          b.add(v);
        for (auto s : cuts) {
          P p = s.centre;
          if (p.y < b.lo.y || p.y >= b.hi.y || p.x < b.lo.x - 7 || p.x > b.hi.x + 7 || p.z < b.lo.z - 7 || p.z > b.hi.z + 7)
            continue;
          cout << s.key;
          for (int i = 0; i < 3; ++i) {
            P a = t.v[i], c = t.v[(i + 1) % 3];
            if ((a.y > p.y) == (c.y > p.y))
              continue;
            P h = a + (c - a) * ((p.y - a.y) / (c.y - a.y));
            cout << ' ' << h.x << ' ' << h.z;
          }
          cout << '\n';
        }
      }
    }
  }
}

int main(int argc, char **argv) {
  cout.precision(9);
  if (argc < 2)
    return 2;
  if (string(argv[1]) == "--sections") {
    sections(argc, argv);
    return 0;
  }
  if (string(argv[1]) == "--inside") {
    inside(argc, argv);
    return 0;
  }
  if (string(argv[1]) == "--classify") {
    classify(argc, argv);
    return 0;
  }
  if (string(argv[1]) == "--area") {
    render<95, 65>(argc, argv);
    return 0;
  }
  if (string(argv[1]) == "--sheet") {
    render<380, 260>(argc, argv);
    return 0;
  }
  if (string(argv[1]) == "--visible") {
    crossCheck(argc, argv);
    return 0;
  }
  Walk w;
  string file = argv[1];
  ifstream in(file + ".bin", ios::binary);
  if (!in)
    throw runtime_error("missing " + file + ".bin");
  vector<Tri> t(BATCH);
  long count = 0;
  auto mode = layers(file);
  in.seekg(first() * sizeof(Tri));
  while (more(in)) {
    t.resize(BATCH);
    in.read((char *)t.data(), BATCH * sizeof(Tri));
    t.resize(in.gcount() / sizeof(Tri));
    count += t.size();
    auto scan = [&](vector<Tri> &batch, int layer) {
      if (batch.empty())
        return;
      Tree b(batch);
      Probe p{w, b, batch, layer};
      p.run();
    };
    if (file == "statues") {
      vector<Tri> each[3];
      for (auto &f : t)
        each[mode.at(f.id)].push_back(f);
      for (int i = 0; i < 3; i++)
        scan(each[i], i);
    } else
      scan(t, file == "dom" ? 1 : file == "foot" ? 2 : 0);
    if (count % 4000000 == 0)
      cerr << file << " " << count << endl;
  }
  cerr << file << " done " << count << endl;
}
