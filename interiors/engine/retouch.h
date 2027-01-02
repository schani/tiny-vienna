// Incremental shop bakes. Compare the two sets of instances, including
// texture bytes, before tracing a visibility mask through glass and mirrors.
// The old scene is needed for deletions and the new one for additions.
#include <cstring>
#include <string_view>
#include <unordered_set>
namespace retouch {
using Key = size_t;
struct Layer {
  RTCScene accel{};
  vector<Vertex> vertices;
  vector<Face> triangles;
  vector<unsigned> materials;
  vector<Mat> surfaces;
  vector<Key> textures, keys;
  unordered_set<Key> all;
  vector<unsigned char> dirty;
  bool any = false;

  void classify() {
    auto id = [](const void *data, size_t n) {
      return hash<string_view>{}(string_view(static_cast<const char *>(data), n));
    };
    for (auto &m : maps)
      textures.push_back(id(m.bytes.data(), m.bytes.size()) ^ (Key(m.w) << 32) ^ m.h);
    vector<Key> codes;
    for (auto m : mats) {
      auto texture = m.map < 0 ? 0 : textures.at(int(m.map));
      m.map = -1;
      codes.push_back(id(&m, sizeof m) ^ texture);
    }
    for (int i = 0; i < int(faces.size()); ++i) {
      auto [a, b, c] = faces[i];
      array<Vertex, 3> corners{verts[a], verts[b], verts[c]};
      Key key = id(corners.data(), sizeof corners) ^ codes[material[i]];
      keys.push_back(key);
      all.insert(key);
    }
  }
  void compare(const Layer &other) {
    for (Key key : keys) {
      dirty.push_back(!other.all.contains(key));
      any |= dirty.back();
    }
  }
};
Layer before, after;
const char *base = getenv("RETOUCH_BASE");
vector<unsigned char> mask;

// Intersect the original triangle IDs. Transmission follows the same thin
// panes as trace(), with one specular bounce at smooth visible surfaces.
bool changed(const Layer &layer, V p, V d, bool reflected = false) {
  for (int step = 0; step <= 8; ++step) {
    RTCIntersectContext ctx;
    rtcInitIntersectContext(&ctx);
    RTCRayHit hit{};
    hit.ray = {p.x, p.y, p.z, .0001f, d.x, d.y, d.z, 0, 100, ~0u, 0, 0};
    hit.hit.geomID = RTC_INVALID_GEOMETRY_ID;
    rtcIntersect1(layer.accel, &ctx, &hit);
    if (hit.hit.geomID == RTC_INVALID_GEOMETRY_ID)
      return false;
    unsigned i = hit.hit.primID;
    if (layer.dirty[i])
      return true;
    const auto &m = layer.surfaces[layer.materials[i]];
    p = p + d * hit.ray.tfar;
    if (!reflected && m.clear >= 0 && (m.rough < .22f || m.metal > .45f)) {
      auto [a, b, c] = layer.triangles[i];
      float u = hit.hit.u, v = hit.hit.v;
      V n = unit(layer.vertices[a].n * (1 - u - v) + layer.vertices[b].n * u + layer.vertices[c].n * v);
      if (dot(n, d) > 0)
        n = n * (-1);
      if (changed(layer, p + n * .00024f, d - n * (2 * dot(n, d)), true))
        return true;
    }
    if (m.clear == 0)
      return false;
    p = p + d * .00025f;
  }
  return false;
}

void prepare() {
  before.classify();
  before.accel = scene;
  before.vertices.swap(verts);
  before.triangles.swap(faces);
  before.materials.swap(material);
  before.surfaces.swap(mats);
  maps.clear();
  auto oldLights = move(lights), oldSpots = move(spots);
  lights.clear();
  spots.clear();
  auto parameters = [] { return array{W, H, D, x0, x1, ay0, ay1, closeEye, lightX0, lightX1}; };
  auto cameras = parameters();
  setup();
  auto same = [](const auto &a, const auto &b) {
    return a.size() == b.size() && (a.empty() || !memcmp(a.data(), b.data(), a.size() * sizeof(Lamp)));
  };
  if (parameters() != cameras || !same(oldLights, lights) || !same(oldSpots, spots))
    throw runtime_error("Cameras or lighting changed. Run a full bake.");
  after.classify();
  before.compare(after);
  after.compare(before);
  for (auto *layer : {&before, &after}) {
    layer->keys.clear();
    layer->all.clear();
    layer->all.rehash(0);
  }
}

// Distance in the Chebyshev metric. Three 5x5 filters at strides 1,2,4
// need 14 extra pixels beyond the outermost pixel written to the bake.
void visibility(int w, int h, V eye, float cx, float cy, float sx, float sy) {
  mask.assign(w * h, 255);
  after.accel = scene;
  after.vertices.swap(verts);
  after.triangles.swap(faces);
  after.materials.swap(material);
  after.surfaces.swap(mats);
#pragma omp parallel for num_threads(6) schedule(dynamic, 4)
  for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) {
      // detail.py uses only the bottom strip of the 480x400 camera.
      // Leave room for its Lanczos kernel and the feathered mask.
      if (w == 480 && h == 400 && (x < 72 || x > 407 || y < 316))
        continue;
      V p{cx + ((x + .5f) / w - .5f) * sx, cy + (.5f - (y + .5f) / h) * sy, 0};
      if (p.x < x0 || p.x > x1 || p.y < ay0 || p.y > ay1)
        continue;
      V d = unit(p - eye);
      if ((before.any && changed(before, p, d)) || (after.any && changed(after, p, d)))
        mask[y * w + x] = 0;
    }
  after.vertices.swap(verts);
  after.triangles.swap(faces);
  after.materials.swap(material);
  after.surfaces.swap(mats);
  for (int s : {1, -1})
    for (int i = s > 0 ? 0 : w * h - 1; i >= 0 && i < w * h; i += s) {
      auto relax = [&](int j) { mask[i] = min<int>(mask[i], 1 + mask[j]); };
      bool left = s > 0 ? i % w > 0 : i % w < w - 1;
      if (left)
        relax(i - s);
      if (i - s * w < 0 || i - s * w >= w * h)
        continue;
      relax(i - s * w);
      if (left)
        relax(i - s * w - s);
      if (s > 0 ? i % w < w - 1 : i % w > 0)
        relax(i - s * w + s);
    }
}

void merge(string file, vector<unsigned char> &pixels, int w, int h, bool depth) {
  png_image im{};
  im.version = PNG_IMAGE_VERSION;
  string path = string(base) + "/" + file;
  if (!png_image_begin_read_from_file(&im, path.c_str()) || im.width != w || im.height != h)
    throw runtime_error("Missing or incompatible base capture: " + path);
  im.format = depth ? PNG_FORMAT_GRAY : PNG_FORMAT_RGB;
  vector<unsigned char> old(pixels.size());
  if (!png_image_finish_read(&im, nullptr, old.data(), 0, nullptr))
    throw runtime_error("Bad capture: " + path);
  for (int i = 0; i < w * h; i++) {
    if (mask[i] <= 3)
      continue;
    int channels = depth ? 1 : 3;
    int weight = depth ? 6 : min(6, mask[i] - 3);
    for (int j = i * channels; j < (i + 1) * channels; j++)
      pixels[j] = (old[j] * weight + pixels[j] * (6 - weight) + 3) / 6;
  }
}
} // namespace retouch
