// Filter only across surfaces close in normal, pigment and depth. A second
// pass with a wider stride removes low-frequency variation on flat surfaces.
struct Pixel {
  V day, night, albedo, n;
  float z, coverage;
};
float sq(V a) { return dot(a, a); }
V limit(V v) { return {min(4.5f, v.x), min(4.5f, v.y), min(4.5f, v.z)}; }
void denoise(vector<Pixel> &pixels, int w, int h, int stride) {
  vector<Pixel> tmp = pixels;
#pragma omp parallel for num_threads(6)
  for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) {
      int i = y * w + x;
      auto &a = tmp[i];
      if (!a.coverage)
        continue;
      float total = 0;
      V day{}, night{};
      for (int v = -2; v <= 2; v++)
        for (int u = -2; u <= 2; u++) {
          int xx = x + u * stride, yy = y + v * stride;
          if (xx < 0 || xx >= w || yy < 0 || yy >= h)
            continue;
          auto &b = tmp[yy * w + xx];
          if (!b.coverage)
            continue;
          float e = abs(a.z - b.z) / (.021f * stride) + sq(a.n - b.n) * 12 + sq(a.albedo - b.albedo) * 46;
          if (e > 6)
            continue;
          e += (sq(a.day - b.day) + sq(a.night - b.night)) * 5 / (.35f + sq(a.day) + sq(a.night));
          float weight = expf(-e - .245f * (u * u + v * v)) * b.coverage;
          day = day + b.day * weight;
          night = night + b.night * weight;
          total += weight;
        }
      pixels[i].day = day * (1 / total);
      pixels[i].night = night * (1 / total);
    }
}
void render(int index, int w, int spp) {
  pass = index;
  double start = omp_get_wtime();
  bool egg = index < 3, wall = index >= 3 && index < 8, truth = index == 17 || index == 18, rear = index == 19;
  int h = rear ? 512 : egg ? w : wall && index != 3 ? w * 3 / 4 : truth ? w : w / 2;
  vector<Pixel> pixels(w * h);
#pragma omp parallel for schedule(dynamic, 2) num_threads(6)
  for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) {
      int i = y * w + x;
      seed = unsigned(i) * 7919u + 8111;
      Light sum{};
      int hits = 0;
      Pixel &px = pixels[i];
      for (int k = 0; k < spp; k++) {
        float u = (x + (k ? rnd() : .5f)) / w, v = 1 - (y + (k ? rnd() : .5f)) / h;
        V o{0, 1.68, 0}, d;
        if (egg) {
          float s = index == 1 ? 1.13 : .94;
          V out = radial((u - .5f) * tau - pi / 2);
          o = V{2.05f + .815f * (index - 1), .71f + v * 1.2f * s, .42f} + out * .335f;
          d = out * (-1);
        } else if (rear) {
          d = V{(u - .5f) * 8.6f, .92f + v * 1.6f, 4.8f} - o;
        } else if (wall) {
          V target{(u - .5f) * 8.6f, 4.1f * v, 5.6};
          if (index == 4 || index == 5)
            target = {index == 4 ? -4.3f : 4.3f, 4.1f * v, u * 5.6f};
          if (index == 6 || index == 7)
            target = {(u - .5f) * 8.6f, index == 6 ? 0.f : 4.1f, v * 5.6f};
          d = target - o;
        } else if (truth) {
          o = {index == 17 ? -1.5f : .9f, 1.68f, index == 17 ? -3.7f : -2.3f};
          d = V{-.82f + 1.34f * (u - .5f), 1.68f + 1.34f * (v - .5f), 0} - o;
        } else {
          o = {(index - 12) * 1.5f, 1.68f, -2.3f};
          d = V{(u - .5f) * 8.6f, 4.3f * v - .1f, 2.65f} - o;
        }
        float z;
        Light l = trace(o, d, egg ? 1 : rear ? 6 : index == 3 ? 5 : wall ? 2 : truth ? 4 : 3, 0, z);
        if (z > .00001 && (!egg || dot(d, d) * (z - o.z) * (z - o.z) < .125)) {
          if (!hits) {
            px.n = normal;
            px.albedo = albedo;
            px.z = z;
          }
          hits++;
          sum = sum + Light{limit(l.day), limit(l.lamp)};
        } else if (k == 0 && !egg && !wall && !truth) {
          // Outside the occupied vertical band, a central miss is conclusive.
          if (v > .99f)
            break;
        }
      }
      if (hits) {
        px.coverage = float(hits) / spp;
        px.day = (sum.day + sum.lamp * V{.79, .815, .88}) * (1.f / hits);
        px.night = (sum.lamp * V{1.24, 1.17, 1.11} + sum.day * (egg ? .17 : .03)) * (1.f / hits);
      }
    }
  denoise(pixels, w, h, 1);
  denoise(pixels, w, h, 2);
  vector<Byte> day(w * h * 4), night(w * h * 4), depth(w * h * 2);
  for (int i = 0; i < w * h; i++) {
    auto &p = pixels[i];
    if (!p.coverage)
      continue;
    int z = clamp(int(65535 * p.z / 6), 1, 65535);
    depth[2 * i] = z >> 8;
    depth[2 * i + 1] = z & 255;
    auto write = [&](vector<Byte> &buf, V c) {
      auto channel = [](float v) {
        v = max(0.f, v);
        return Byte(255 * powf(sat(v * (1.14f + .21f * v) / (1.f + 1.03f * v + .206f * v * v)), .49f));
      };
      buf[4 * i] = channel(c.x);
      buf[4 * i + 1] = channel(c.y);
      buf[4 * i + 2] = channel(c.z);
      buf[4 * i + 3] = egg || wall ? 255 : round(255 * p.coverage);
    };
    write(day, p.day);
    write(night, p.night);
  }
  string name = to_string(index);
  writeImage("day" + name, day, w, h, false);
  writeImage("night" + name, night, w, h, false);
  if (!wall && !egg && !truth && !rear) {
    FILE *f = fopen(("depth" + name + ".raw").c_str(), "wb");
    fwrite(depth.data(), 1, depth.size(), f);
    fclose(f);
  }
  fprintf(stderr, "%d: %.2fs\n", index, omp_get_wtime() - start);
}
