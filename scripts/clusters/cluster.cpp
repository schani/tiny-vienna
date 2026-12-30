/**
 * Turns a mesh into clusters of about a hundred triangles at every fineness, from the whole down to the last scratch, so that a view can
 * be drawn with triangles of about one pixel wherever one stands; after Brian Karis, "Nanite: A Deep Dive", 2021, on Arseny Kapoulkine's
 * meshoptimizer and its clusterlod.h.
 *
 *   cluster stl  in.stl out.twg front=0..3 up=xyz|-y.. [keep=0.00012] [low=0 high=1 (part of the height that stays)] [mirror=1]
 *                  [back=0.1 (cuts off what lies less than this share of the height from the rear)]
 *   cluster raw  in.raw out.twg [keep=0.0005]   raw: u32 corners, u32 indices, then per corner 6 floats and 4 bytes, then the indices
 *
 * Built within a copy of https://github.com/zeux/meshoptimizer (1.3) as `mo`:
 *   clang++ -O3 -march=native -std=c++17 -Imo/src -Imo/demo cluster.cpp mo/src/*.cpp -lpthread -o cluster
 *
 * What comes out (little endian):
 *   'TWG1', u32 bytes, f32 step, u32 groups, u32 pages, u32 triangles of the finest shape, f32 lo[3], f32 hi[3]
 *   groups  f32 centre[3], radius, error; u32 page           a group is the finer shape of what is drawn when `error` is too small to see
 *   pages   u32 part, at, bytes, corners, indices, clusters, first group, groups
 *   needs   u32 start in the list for each page and its end, the list: pages that must be there before
 * and, in files of some megabytes called .0.bin, .1.bin and so on,
 *   page    u32 bytes of corners, u32 bytes of indices, both as meshoptimizer codes them, clusters, first cluster of each group
 *   corner  i32 place[3] in steps, i16 octahedral normal[2], u8 colour[4]
 *   cluster f32 centre[3], radius; i32 finer group or -1; u32 first index, number of indices
 * pack.mjs beside this file then packs the pages, and only that goes to the page.
 * Pages run from coarse to fine; whatever a group refines lies in the same or an earlier page.
 */
#include "meshoptimizer.h"
#define CLUSTERLOD_IMPLEMENTATION
// small things that stand alone may vanish where they are smaller than what one sees
#define meshopt_SimplifySparse (meshopt_SimplifySparse | meshopt_SimplifyPrune)
#include "clusterlod.h"
#undef meshopt_SimplifySparse

#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <map>
#include <string>
#include <thread>

using std::vector;
typedef unsigned int uint;
struct V { float p[3], n[3], c[4]; };
struct Mesh { vector<V> v; vector<uint> i; };

static float dot(const float* a, const float* b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
static void cross(const float* a, const float* b, float* o) { o[0] = a[1] * b[2] - a[2] * b[1]; o[1] = a[2] * b[0] - a[0] * b[2]; o[2] = a[0] * b[1] - a[1] * b[0]; }
template <class F> static void parallel(size_t n, F f) {
	uint k = std::max(1u, std::min(6u, std::thread::hardware_concurrency()));
	vector<std::thread> t;
	for (uint w = 0; w < k; w++) t.emplace_back([=] { f(n * w / k, n * (w + 1) / k); });
	for (auto& x : t) x.join();
}

static void normals(Mesh& m) {
	for (V& v : m.v) v.n[0] = v.n[1] = v.n[2] = 0;
	for (size_t t = 0; t < m.i.size(); t += 3) {
		V* q[3] = {&m.v[m.i[t]], &m.v[m.i[t + 1]], &m.v[m.i[t + 2]]};
		float a[3], b[3], n[3];
		for (int k = 0; k < 3; k++) a[k] = q[1]->p[k] - q[0]->p[k], b[k] = q[2]->p[k] - q[0]->p[k];
		cross(a, b, n);
		for (int j = 0; j < 3; j++) for (int k = 0; k < 3; k++) q[j]->n[k] += n[k];
	}
	for (V& v : m.v) { float l = sqrtf(dot(v.n, v.n)); for (int k = 0; k < 3; k++) v.n[k] = l > 0 ? v.n[k] / l : (k == 1); }
}

// ---------------------------------------------------------------- how much of the sky each point of a scan sees

struct Tree {
	struct Node { float lo[3], hi[3]; int a, n; };
	vector<Node> nodes;
	vector<uint> order;
	const Mesh& m;
	Tree(const Mesh& mesh) : m(mesh) {
		size_t n = m.i.size() / 3;
		order.resize(n);
		vector<float> mid(n * 3);
		for (size_t t = 0; t < n; t++) { order[t] = uint(t); for (int k = 0; k < 3; k++) mid[t * 3 + k] = (m.v[m.i[t * 3]].p[k] + m.v[m.i[t * 3 + 1]].p[k] + m.v[m.i[t * 3 + 2]].p[k]) / 3; }
		nodes.reserve(n);
		nodes.push_back({});
		struct Job { int node; size_t a, b; };
		vector<Job> todo{{0, 0, n}};
		while (!todo.empty()) {
			Job j = todo.back();
			todo.pop_back();
			Node q;
			for (int k = 0; k < 3; k++) q.lo[k] = 1e9f, q.hi[k] = -1e9f;
			for (size_t t = j.a; t < j.b; t++) for (int c = 0; c < 3; c++) for (int k = 0; k < 3; k++) { float x = m.v[m.i[order[t] * 3 + c]].p[k]; q.lo[k] = std::min(q.lo[k], x); q.hi[k] = std::max(q.hi[k], x); }
			if (j.b - j.a <= 6) { q.a = int(j.a); q.n = int(j.b - j.a); nodes[j.node] = q; continue; }
			int ax = 0;
			for (int k = 1; k < 3; k++) if (q.hi[k] - q.lo[k] > q.hi[ax] - q.lo[ax]) ax = k;
			size_t h = (j.a + j.b) / 2;
			std::nth_element(order.begin() + j.a, order.begin() + h, order.begin() + j.b, [&](uint x, uint y) { return mid[x * 3 + ax] < mid[y * 3 + ax]; });
			q.a = int(nodes.size()); q.n = 0;
			nodes[j.node] = q;
			nodes.push_back({}); nodes.push_back({});
			todo.push_back({q.a, j.a, h}); todo.push_back({q.a + 1, h, j.b});
		}
	}
	bool hit(const float* o, const float* d, float far) const {
		float inv[3] = {1 / d[0], 1 / d[1], 1 / d[2]};
		int stack[64], s = 0;
		stack[s++] = 0;
		while (s) {
			const Node& q = nodes[stack[--s]];
			float lo = 0, hi = far;
			for (int k = 0; k < 3; k++) { float a = (q.lo[k] - o[k]) * inv[k], b = (q.hi[k] - o[k]) * inv[k]; lo = std::max(lo, std::min(a, b)); hi = std::min(hi, std::max(a, b)); }
			if (lo > hi) continue;
			if (!q.n) { stack[s++] = q.a; stack[s++] = q.a + 1; continue; }
			for (int t = q.a; t < q.a + q.n; t++) {
				const float* a = m.v[m.i[order[t] * 3]].p; const float* b = m.v[m.i[order[t] * 3 + 1]].p; const float* c = m.v[m.i[order[t] * 3 + 2]].p;
				float u[3], v[3], w[3], p[3], r[3];
				for (int k = 0; k < 3; k++) u[k] = b[k] - a[k], v[k] = c[k] - a[k], w[k] = o[k] - a[k];
				cross(d, v, p);
				float det = dot(u, p);
				if (fabsf(det) < 1e-14f) continue;
				float x = dot(w, p) / det;
				if (x < 0 || x > 1) continue;
				cross(w, u, r);
				float y = dot(d, r) / det;
				if (y < 0 || x + y > 1) continue;
				float z = dot(v, r) / det;
				if (z > 1e-5f && z < far) return true;
			}
		}
		return false;
	}
};

/** colour of a scan: red the small hollows and ridges (0.5: flat), green the large ones, blue how open to the sky */
static void relief(Mesh& m) {
	size_t n = m.v.size();
	vector<uint> from(n + 1), next(m.i.size() * 2);
	for (uint i : m.i) from[i + 1] += 2;
	for (size_t i = 0; i < n; i++) from[i + 1] += from[i];
	vector<uint> at(from.begin(), from.end() - 1);
	for (size_t t = 0; t < m.i.size(); t += 3) for (int k = 0; k < 3; k++) { uint a = m.i[t + k]; next[at[a]++] = m.i[t + (k + 1) % 3]; next[at[a]++] = m.i[t + (k + 2) % 3]; }
	double edge = 0;
	for (size_t t = 0; t < m.i.size(); t += 3) { const float *a = m.v[m.i[t]].p, *b = m.v[m.i[t + 1]].p; edge += sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2])); }
	edge /= m.i.size() / 3;
	vector<float> p(n * 3), q(n * 3);
	for (size_t i = 0; i < n; i++) for (int k = 0; k < 3; k++) p[i * 3 + k] = m.v[i].p[k];
	// rounds of smoothing that reach about 4 and 14 thousandths of the height
	int fine = std::max(3, int(pow(0.004 / edge, 2))), wide = std::min(260, int(pow(0.014 / edge, 2)));
	for (int r = 1; r <= wide; r++) {
		parallel(n, [&](size_t a, size_t b) { for (size_t i = a; i < b; i++) { float s[3] = {0, 0, 0}; uint c = from[i + 1] - from[i]; for (uint e = from[i]; e < from[i + 1]; e++) for (int k = 0; k < 3; k++) s[k] += p[next[e] * 3 + k]; for (int k = 0; k < 3; k++) q[i * 3 + k] = c ? 0.4f * p[i * 3 + k] + 0.6f * s[k] / c : p[i * 3 + k]; } });
		p.swap(q);
		if (r != fine && r != wide) continue;
		float scale = r == fine ? 0.0011f : 0.004f;
		for (size_t i = 0; i < n; i++) { float d[3]; for (int k = 0; k < 3; k++) d[k] = m.v[i].p[k] - p[i * 3 + k]; m.v[i].c[r == fine ? 0 : 1] = std::min(1.f, std::max(0.f, 0.5f + 0.5f * dot(d, m.v[i].n) / scale)); }
	}
	Tree tree(m);
	const int RAYS = 40;
	parallel(n, [&](size_t a, size_t b) {
		for (size_t i = a; i < b; i++) {
			V& v = m.v[i];
			float t[3], s[3], up[3] = {fabsf(v.n[1]) < 0.9f ? 0.f : 1.f, fabsf(v.n[1]) < 0.9f ? 1.f : 0.f, 0};
			cross(up, v.n, t);
			float l = sqrtf(dot(t, t));
			for (float& x : t) x /= l;
			cross(v.n, t, s);
			float turn = float((i * 2654435761u) % 65536) / 65536 * 6.2832f, sum = 0;
			float o[3];
			for (int k = 0; k < 3; k++) o[k] = v.p[k] + v.n[k] * 0.0006f;
			for (int r = 0; r < RAYS; r++) {
				float u = (r + 0.5f) / RAYS, w = turn + r * 2.399963f, sr = sqrtf(u), z = sqrtf(1 - u), d[3];
				for (int k = 0; k < 3; k++) d[k] = t[k] * cosf(w) * sr + s[k] * sinf(w) * sr + v.n[k] * z;
				sum += !tree.hit(o, d, 0.3f);
			}
			v.c[2] = sum / RAYS;
			v.c[3] = 0;
		}
	});
}

// ---------------------------------------------------------------- reading

static bool stl(const char* path, Mesh& m, std::map<std::string, std::string>& o) {
	FILE* f = fopen(path, "rb");
	if (!f) return false;
	uint n = 0;
	fseek(f, 80, SEEK_SET);
	if (fread(&n, 4, 1, f) != 1) return false;
	vector<uint8_t> b(size_t(n) * 50);
	if (fread(b.data(), 50, n, f) != n) return false;
	fclose(f);
	vector<float> p(size_t(n) * 9);
	for (size_t t = 0; t < n; t++) memcpy(&p[t * 9], &b[t * 50 + 12], 36);
	b = {};
	vector<uint> remap(size_t(n) * 3), idx(size_t(n) * 3);
	size_t k = meshopt_generateVertexRemap(remap.data(), nullptr, idx.size(), p.data(), idx.size(), 12);
	meshopt_remapIndexBuffer(idx.data(), nullptr, idx.size(), remap.data());
	vector<float> q(k * 3);
	meshopt_remapVertexBuffer(q.data(), p.data(), idx.size(), 12, remap.data());
	p = {};
	// upright: y; the front looks toward +z
	std::string up = o.count("up") ? o["up"] : "z";
	int front = o.count("front") ? atoi(o["front"].c_str()) : 0;
	bool flip = o.count("mirror");
	float lo[3] = {1e9f, 1e9f, 1e9f}, hi[3] = {-1e9f, -1e9f, -1e9f};
	m.v.resize(k);
	for (size_t i = 0; i < k; i++) {
		float x = q[i * 3], y = q[i * 3 + 1], z = q[i * 3 + 2];
		float r[3];
		if (up == "y") r[0] = x, r[1] = y, r[2] = z;
		else if (up == "-y") r[0] = -x, r[1] = -y, r[2] = z;
		else if (up == "z") r[0] = x, r[1] = z, r[2] = -y;
		else if (up == "-z") r[0] = x, r[1] = -z, r[2] = y;
		else if (up == "x") r[0] = -y, r[1] = x, r[2] = z;
		else r[0] = y, r[1] = -x, r[2] = z;
		double a = front * 3.14159265358979 / 180;
		float X = float(r[0] * cos(a) + r[2] * sin(a)), Z = float(-r[0] * sin(a) + r[2] * cos(a));
		m.v[i].p[0] = flip ? -X : X; m.v[i].p[1] = r[1]; m.v[i].p[2] = Z;
		for (int c = 0; c < 3; c++) lo[c] = std::min(lo[c], m.v[i].p[c]), hi[c] = std::max(hi[c], m.v[i].p[c]);
	}
	if (flip) for (size_t t = 0; t < idx.size(); t += 3) std::swap(idx[t + 1], idx[t + 2]);
	float low = o.count("low") ? atof(o["low"].c_str()) : 0, high = o.count("high") ? atof(o["high"].c_str()) : 1;
	float y0 = lo[1] + (hi[1] - lo[1]) * low, y1 = lo[1] + (hi[1] - lo[1]) * high, s = 1 / (y1 - y0), z0 = lo[2] + (hi[1] - lo[1]) * (o.count("back") ? atof(o["back"].c_str()) : -1);
	// what lies outside the kept part goes; the rest stands on the ground, one unit tall, in the middle of its foot
	vector<uint> keep;
	float a[2] = {1e9f, 1e9f}, e[2] = {-1e9f, -1e9f};
	for (size_t t = 0; t < idx.size(); t += 3) {
		float y = (m.v[idx[t]].p[1] + m.v[idx[t + 1]].p[1] + m.v[idx[t + 2]].p[1]) / 3, z = std::max(std::max(m.v[idx[t]].p[2], m.v[idx[t + 1]].p[2]), m.v[idx[t + 2]].p[2]);
		if (y < y0 || y > y1 || z < z0) continue;
		keep.insert(keep.end(), {idx[t], idx[t + 1], idx[t + 2]});
		for (int c = 0; c < 3; c++) { const float* w = m.v[idx[t + c]].p; a[0] = std::min(a[0], w[0]); e[0] = std::max(e[0], w[0]); a[1] = std::min(a[1], w[2]); e[1] = std::max(e[1], w[2]); }
	}
	for (V& v : m.v) { v.p[0] = (v.p[0] - (a[0] + e[0]) / 2) * s; v.p[1] = std::min(1.f, std::max(0.f, (v.p[1] - y0) * s)); v.p[2] = (v.p[2] - (a[1] + e[1]) / 2) * s; }
	m.i.swap(keep);
	float err = o.count("keep") ? atof(o["keep"].c_str()) : 0.00012f, got = 0;
	size_t before = m.i.size() / 3;
	m.i.resize(meshopt_simplify(m.i.data(), m.i.data(), m.i.size(), m.v[0].p, m.v.size(), sizeof(V), 3000, err, meshopt_SimplifyErrorAbsolute | meshopt_SimplifyRegularizeLight, &got));
	vector<V> used(m.v.size());
	used.resize(meshopt_optimizeVertexFetch(used.data(), m.i.data(), m.i.size(), m.v.data(), m.v.size(), sizeof(V)));
	m.v.swap(used);
	fprintf(stderr, "%s: %zu triangles, kept %zu\n", path, before, m.i.size() / 3);
	normals(m);
	relief(m);
	return true;
}
static bool raw(const char* path, Mesh& m, float keep) {
	FILE* f = fopen(path, "rb");
	uint n[2];
	if (!f || fread(n, 4, 2, f) != 2) return false;
	struct R { float p[6]; uint8_t c[4]; };
	vector<R> r(n[0]);
	m.i.resize(n[1]);
	if (fread(r.data(), sizeof(R), n[0], f) != n[0] || fread(m.i.data(), 4, n[1], f) != n[1]) return false;
	fclose(f);
	m.v.resize(n[0]);
	for (uint i = 0; i < n[0]; i++) { memcpy(m.v[i].p, r[i].p, 24); for (int k = 0; k < 4; k++) m.v[i].c[k] = r[i].c[k] / 255.f; }
	if (keep > 0) {
		const float w[7] = {0.02f, 0.02f, 0.02f, 0.02f, 0.02f, 0.02f, 1};
		float got = 0;
		size_t before = m.i.size() / 3;
		m.i.resize(meshopt_simplifyWithAttributes(m.i.data(), m.i.data(), m.i.size(), m.v[0].p, m.v.size(), sizeof(V), m.v[0].n, sizeof(V), w, 7, nullptr, 0, keep, meshopt_SimplifyErrorAbsolute, &got));
		vector<V> used(m.v.size());
		used.resize(meshopt_optimizeVertexFetch(used.data(), m.i.data(), m.i.size(), m.v.data(), m.v.size(), sizeof(V)));
		m.v.swap(used);
		fprintf(stderr, "%s: %zu triangles, kept %zu, corners %zu\n", path, before, m.i.size() / 3, m.v.size());
	}
	return true;
}

// ---------------------------------------------------------------- writing

struct Corner { int32_t p[3]; int16_t n[2]; uint8_t c[4]; };
struct Cluster { float b[4]; int32_t finer; uint first, count; };
struct Group { float b[4], error; int depth; vector<Cluster> clusters; vector<vector<uint>> idx; };
static Corner pack(const V& v, float step) {
	Corner c;
	for (int k = 0; k < 3; k++) c.p[k] = int32_t(lrintf(v.p[k] / step));
	float l = fabsf(v.n[0]) + fabsf(v.n[1]) + fabsf(v.n[2]) + 1e-20f, x = v.n[0] / l, y = v.n[1] / l;
	if (v.n[2] < 0) { float a = (1 - fabsf(y)) * (x < 0 ? -1 : 1); y = (1 - fabsf(x)) * (y < 0 ? -1 : 1); x = a; }
	// eleven bits are enough and pack better
	c.n[0] = int16_t(lrintf(x * 2032) * 16); c.n[1] = int16_t(lrintf(y * 2032) * 16);
	for (int k = 0; k < 4; k++) c.c[k] = uint8_t(lrintf(std::min(1.f, std::max(0.f, v.c[k])) * 255));
	return c;
}
template <class T> static void put(vector<uint8_t>& o, const T* v, size_t n = 1) { o.insert(o.end(), (const uint8_t*)v, (const uint8_t*)(v + n)); }

int main(int argc, char** argv) {
	if (argc < 4) return 1;
	std::map<std::string, std::string> o;
	for (int i = 4; i < argc; i++) { std::string s = argv[i]; size_t e = s.find('='); o[s.substr(0, e)] = e == std::string::npos ? "1" : s.substr(e + 1); }
	Mesh m;
	bool scan = !strcmp(argv[1], "stl");
	if (!(scan ? stl(argv[2], m, o) : raw(argv[2], m, o.count("keep") ? atof(o["keep"].c_str()) : 0))) { fprintf(stderr, "cannot read %s\n", argv[2]); return 1; }
	const float step = scan ? 1.f / 32768 : 1.f / 8192;

	clodConfig cfg = clodDefaultConfig(124);
	cfg.partition_sort = true;
	// a wall of the church has the same few corners over many metres
	cfg.simplify_preserve_folds = true;
	// what a church is made of has sharp edges everywhere; that they turn soft matters only near by
	const float wn = scan ? 0.5f : 0.1f, wc = scan ? 0.2f : 0.05f;
	const float w[7] = {wn, wn, wn, wc, wc, wc, scan ? 0.f : 1.f};
	clodMesh cm = {};
	cm.indices = m.i.data(); cm.index_count = m.i.size(); cm.vertex_count = m.v.size();
	cm.vertex_positions = m.v[0].p; cm.vertex_positions_stride = sizeof(V);
	cm.vertex_attributes = m.v[0].n; cm.vertex_attributes_stride = sizeof(V);
	cm.attribute_weights = w; cm.attribute_count = 7;
	cm.attribute_protect_mask = scan ? 0 : 1 << 6;
	vector<Group> groups;
	clodBuild(cfg, cm, [&](clodGroup g, const clodCluster* c, size_t n) {
		Group q;
		memcpy(q.b, g.simplified.center, 12); q.b[3] = g.simplified.radius; q.error = g.simplified.error; q.depth = g.depth;
		for (size_t i = 0; i < n; i++) {
			Cluster k;
			memcpy(k.b, c[i].bounds.center, 12); k.b[3] = c[i].bounds.radius; k.finer = c[i].refined;
			q.clusters.push_back(k);
			q.idx.emplace_back(c[i].indices, c[i].indices + c[i].index_count);
		}
		groups.push_back(std::move(q));
		return int(groups.size()) - 1;
	});

	// coarse to fine, neighbours together
	vector<float> mids(groups.size() * 3);
	for (size_t i = 0; i < groups.size(); i++) memcpy(&mids[i * 3], groups[i].clusters[0].b, 12);
	vector<uint> near(groups.size()), order(groups.size()), rank(groups.size());
	meshopt_spatialSortRemap(near.data(), mids.data(), groups.size(), 12);
	for (size_t i = 0; i < order.size(); i++) order[i] = uint(i);
	std::sort(order.begin(), order.end(), [&](uint a, uint b) { return groups[a].depth != groups[b].depth ? groups[a].depth > groups[b].depth : near[a] < near[b]; });
	for (size_t i = 0; i < order.size(); i++) rank[order[i]] = uint(i);

	struct Page { uint part, at, bytes, corners, indices, clusters, first, groups; };
	const size_t PART = 12u << 20;
	vector<size_t> starts_{0};
	vector<Page> pages;
	vector<uint8_t> body;
	vector<uint> pageOf(groups.size());
	size_t clusters = 0, corners = 0;
	for (size_t g = 0; g < order.size();) {
		Page p = {};
		p.first = uint(g);
		std::map<uint, uint> known;
		vector<Corner> vs;
		vector<uint> is, starts;
		vector<Cluster> cs;
		while (g < order.size()) {
			Group& q = groups[order[g]];
			size_t tris = 0;
			for (auto& i : q.idx) tris += i.size() / 3;
			if (g > p.first && (is.size() / 3 + tris > 7000 || q.depth != groups[order[p.first]].depth && is.size() / 3 > 2500)) break;
			starts.push_back(uint(cs.size()));
			for (size_t c = 0; c < q.clusters.size(); c++) {
				Cluster k = q.clusters[c];
				k.finer = k.finer < 0 ? -1 : int(rank[k.finer]);
				k.first = uint(is.size()); k.count = uint(q.idx[c].size());
				for (uint i : q.idx[c]) { auto r = known.emplace(i, uint(vs.size())); if (r.second) vs.push_back(pack(m.v[i], step)); is.push_back(r.first->second); }
				cs.push_back(k);
			}
			pageOf[g++] = uint(pages.size());
			p.groups++;
		}
		size_t from = body.size();
		if (from - starts_.back() > PART) starts_.push_back(from);
		p.part = uint(starts_.size() - 1);
		p.at = uint(from - starts_.back()); p.corners = uint(vs.size()); p.indices = uint(is.size()); p.clusters = uint(cs.size());
		vector<uint8_t> a(meshopt_encodeVertexBufferBound(vs.size(), sizeof(Corner))), b(meshopt_encodeIndexBufferBound(is.size(), vs.size()));
		a.resize(meshopt_encodeVertexBufferLevel(a.data(), a.size(), vs.data(), vs.size(), sizeof(Corner), 3, 1));
		b.resize(meshopt_encodeIndexBuffer(b.data(), b.size(), is.data(), is.size()));
		// decoders want to know where the data really ends
		const uint real[2] = { uint(a.size()), uint(b.size()) };
		while (a.size() % 4) a.push_back(0);
		while (b.size() % 4) b.push_back(0);
		uint n[2] = {uint(a.size()), uint(b.size())};
		put(body, real, 2); put(body, a.data(), a.size()); put(body, b.data(), b.size()); put(body, cs.data(), cs.size()); put(body, starts.data(), starts.size());
		p.bytes = uint(body.size() - from);
		clusters += cs.size(); corners += vs.size();
		pages.push_back(p);
	}
	// a page can be drawn when the coarser ones that its groups refine are there
	vector<vector<uint>> needs(pages.size());
	for (size_t i = 0; i < order.size(); i++) for (const Cluster& c : groups[order[i]].clusters) if (c.finer >= 0 && pageOf[rank[c.finer]] != pageOf[i]) needs[pageOf[rank[c.finer]]].push_back(pageOf[i]);
	vector<uint> list, firsts;
	for (auto& v : needs) { std::sort(v.begin(), v.end()); v.erase(std::unique(v.begin(), v.end()), v.end()); firsts.push_back(uint(list.size())); list.insert(list.end(), v.begin(), v.end()); }
	firsts.push_back(uint(list.size()));
	vector<uint8_t> head;
	float lo[3] = {1e9f, 1e9f, 1e9f}, hi[3] = {-1e9f, -1e9f, -1e9f};
	for (uint i : m.i) for (int k = 0; k < 3; k++) lo[k] = std::min(lo[k], m.v[i].p[k]), hi[k] = std::max(hi[k], m.v[i].p[k]);
	uint bytes, n[3] = {uint(groups.size()), uint(pages.size()), uint(m.i.size() / 3)};
	bytes = 4 + 4 + 4 + 12 + 24 + uint(groups.size() * 24 + pages.size() * 32 + firsts.size() * 4 + list.size() * 4);
	put(head, "TWG1", 4); put(head, &bytes); put(head, &step); put(head, n, 3); put(head, lo, 3); put(head, hi, 3);
	for (size_t i = 0; i < order.size(); i++) { Group& q = groups[order[i]]; float e = std::min(q.error, 1e30f); put(head, q.b, 4); put(head, &e); put(head, &pageOf[i]); }
	put(head, pages.data(), pages.size());
	put(head, firsts.data(), firsts.size());
	put(head, list.data(), list.size());
	auto save = [](const std::string& name, const uint8_t* d, size_t n) { FILE* f = fopen(name.c_str(), "wb"); bool ok = f && fwrite(d, 1, n, f) == n; if (f) fclose(f); return ok; };
	if (!save(argv[3], head.data(), head.size())) return 1;
	std::string base = argv[3];
	base = base.substr(0, base.rfind('.'));
	// each page lies whole in one part
	for (size_t p = 0; p < pages.size();) { size_t e = p; while (e < pages.size() && pages[e].part == pages[p].part) e++; if (!save(base + "." + std::to_string(pages[p].part) + ".bin", body.data() + starts_[pages[p].part], (e < pages.size() ? starts_[pages[e].part] : body.size()) - starts_[pages[p].part])) return 1; p = e; }
	int deep = 0;
	for (Group& g : groups) deep = std::max(deep, g.depth);
	size_t roots = 0;
	for (Group& g : groups) if (g.error > 1e20f) for (auto& i : g.idx) roots += i.size() / 3;
	fprintf(stderr, "%s: %u triangles, %zu groups, %zu clusters, %zu corners, %zu pages, %d levels, coarsest %zu triangles, %.1f MB\n", argv[3], n[2], groups.size(), clusters, corners, pages.size(), deep + 1, roots, (head.size() + body.size()) / 1e6);
}
