// g++ -std=c++17 -O3 scripts/walk_sections.cpp -o /tmp/sections
// /tmp/sections rays.bin omit.txt street.bin statues.bin … >contacts
// Input meshes from check_open_shapes.mjs --collect. Stream the triangles
// so a district with hundreds of millions of faces fits in a small job.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <stdexcept>
#include <vector>
using namespace std;
struct P {
  float x, y, z;
};
struct Triangle {
  P p[3];
  unsigned id;
};
struct Probe {
  float x, y, z;
  int next, line;
};
static_assert(sizeof(Triangle) == 40);
int clip(const P* a, int n, P* b, float limit, int side) {
  int m = 0;
  for (int i = 0; i < n; i++) {
    P u = a[i], v = a[(i + 1) % n];
    bool inside = side * (u.y - limit) >= 0;
    if (inside) b[m++] = u;
    if (inside != (side * (v.y - limit) >= 0)) {
      float t = (limit - u.y) / (v.y - u.y);
      b[m++] = {u.x + t * (v.x - u.x), limit, u.z + t * (v.z - u.z)};
    }
  }
  return m;
}
// Squared horizontal distance to a convex, height-clipped polygon. Vertical
// triangles can project onto a point or line, so also check each edge.
float distance2(const P* a, int n, float x, float z) {
  float best = 1e9;
  bool pos = false, neg = false;
  for (int i = 0; i < n; i++) {
    P u = a[i], v = a[(i + 1) % n];
    float dx = v.x - u.x, dz = v.z - u.z, px = x - u.x, pz = z - u.z;
    float cross = dx * pz - dz * px;
    pos |= cross > 0;
    neg |= cross < 0;
    float t = clamp((px * dx + pz * dz) / max(1e-18f, dx * dx + dz * dz), 0.f, 1.f);
    px -= dx * t;
    pz -= dz * t;
    best = min(best, px * px + pz * pz);
  }
  return pos != neg ? 0 : best;
}
FILE* openFile(const char* path) {
  FILE* f = fopen(path, "rb");
  if (!f) throw runtime_error(path);
  return f;
}
int main(int argc, char** argv) {
  if (argc < 4) return 2;
  FILE* f = openFile(argv[1]);
  float a[5];
  if (fread(a, 4, 5, f) != 5) return 2;
  int w = a[0], h = a[1], n = w * h;
  float res = a[2], ox = a[3], oz = a[4];
  vector<unsigned short> floor(n);
  vector<unsigned char> lines(n);
  if (fread(floor.data(), 2, n, f) != size_t(n) || fread(lines.data(), 1, n, f) != size_t(n)) return 2;
  fclose(f);
  vector<int> head(n, -1), body(n, -1);
  vector<Probe> probes;
  vector<array<float, 3>> hits;
  vector<bool> seen;
  for (int i = 0; i < n; i++)
    if (lines[i] & 15) {
      for (int k = 0; k < 4; k++)
        if (lines[i] & (1 << k)) {
          float dx = k == 0 ? 1 : k == 1 ? -1 : 0, dz = k == 2 ? 1 : k == 3 ? -1 : 0;
          float x = ox + (i % w + .5f + dx) * res, z = oz + (i / w + .5f + dz) * res,
                y = (int(floor[i]) - 32768) * .01f;
          int line = hits.size();
          hits.push_back({x, z, float(k)});
          seen.push_back(false);
          for (auto [r, s] :
               {pair{0.f, 0.f}, pair{.4f, 0.f}, pair{.27868268f, .28694244f}, pair{.27868268f, -.28694244f}}) {
            float u = x + r * dx - s * dz, v = z + r * dz + s * dx;
            int j = int((v - oz) / res) * w + int((u - ox) / res);
            if (j < 0 || j >= n) continue;
            probes.push_back({u, y, v, head[j], line});
            head[j] = probes.size() - 1;
          }
        }
    }
  vector<Triangle> chunk(16384);
  vector<bool> omit((argc - 3) * 1000000);
  f = openFile(argv[2]);
  int ignore;
  while (fscanf(f, "%d", &ignore) == 1) omit.at(ignore) = true;
  fclose(f);
  for (int file = 3; file < argc; file++) {
    f = openFile(argv[file]);
    while (size_t count = fread(chunk.data(), sizeof(Triangle), chunk.size(), f))
      for (size_t j = 0; j < count; j++) {
        auto& t = chunk[j];
        int owner = (file - 3) * 1000000 + t.id;
        if (omit.at(owner)) continue;
        auto [p, q, r] = t.p;
        float top = max({p.y, q.y, r.y}), bottom = min({p.y, q.y, r.y});
        float l = min({p.x, q.x, r.x}), right = max({p.x, q.x, r.x}), back = min({p.z, q.z, r.z}),
              front = max({p.z, q.z, r.z});
        int x0 = max(0, int((l - .30f - ox) / res)), x1 = min(w - 1, int((right + .30f - ox) / res));
        int z0 = max(0, int((back - .30f - oz) / res)), z1 = min(h - 1, int((front + .30f - oz) / res));
        auto touch = [&](float x, float z, float y, float radius) {
          if (top < y + .3f || bottom > y + 1.85f || x < l - radius || x > right + radius || z < back - radius ||
              z > front + radius)
            return false;
          P b[6], c[6];
          int m = clip(t.p, 3, b, y + .3f, 1);
          m = clip(b, m, c, y + 1.85f, -1);
          return m && distance2(c, m, x, z) <= radius * radius;
        };
        for (int iz = z0; iz <= z1; iz++)
          for (int ix = x0; ix <= x1; ix++) {
            int i = iz * w + ix;
            if (lines[i] && body[i] < 0 &&
                touch(ox + (ix + .5f) * res, oz + (iz + .5f) * res, (int(floor[i]) - 32768) * .01f, .04f))
              body[i] = owner;
            for (int m = head[i]; m >= 0; m = probes[m].next) {
              auto& s = probes[m];
              if (!seen[s.line] && touch(s.x, s.z, s.y, .30f)) seen[s.line] = true;
            }
          }
      }
    if (ferror(f)) return 2;
    fclose(f);
    fprintf(stderr, "%s complete\n", argv[file]);
  }
  for (size_t i = 0; i < hits.size(); i++)
    if (!seen[i]) printf("missing %.3f %.3f %d\n", hits[i][0], hits[i][1], int(hits[i][2]));
  for (int i = 0; i < n; i++)
    if (body[i] >= 0) printf("inside %.3f %.3f %d\n", ox + (i % w + .5f) * res, oz + (i / w + .5f) * res, body[i]);
}
