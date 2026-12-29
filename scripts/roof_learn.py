"""
Boosted trees that tell chimneys and dormers from everything else among the candidates of roof_pieces.py and roof_look.py.
`build_roofs.py learn` learns them from scripts/roof_labels.json, points set by eye on the 2025 orthophoto, into roof_trees.json;
40 of the labelled roofs are kept out of it and only counted.
"""
import json
import os
from multiprocessing import get_context

import numpy as np
import shapely

import outline
from roof_look import around, of_row, prepare, study, tall, twins
from roof_pieces import CHIMNEY, DORMER, outline_of

HERE = os.path.dirname(os.path.abspath(__file__))
LABELS, TREES = os.path.join(HERE, "roof_labels.json"), os.path.join(HERE, "roof_trees.json")
LARGEST = {CHIMNEY: 14, DORMER: 22}  # square metres
NEAR = 1.3  # metres between a label and the box it belongs to
FOLDS, SEEDS = 10, 3

BINS = 32


def grow(x, cuts, g, h, rows, feats, depth, least):
    """[feature, threshold, left, right] or a leaf value; the split with the best gain"""
    total_g, total_h = g[rows].sum(), h[rows].sum()
    leaf = float(-total_g / (total_h + 2.0))
    if depth == 0 or len(rows) < 2 * least:
        return leaf
    at = (x[np.ix_(rows, feats)] + np.arange(len(feats)) * BINS).ravel()
    size = len(feats) * BINS
    count = lambda w: np.bincount(at, None if w is None else np.repeat(w[rows], len(feats)), size).reshape(-1, BINS).cumsum(1)
    n, cg, ch = count(None), count(g), count(h)
    gain = cg**2 / (ch + 2) + (total_g - cg) ** 2 / (total_h - ch + 2) - total_g**2 / (total_h + 2)
    gain[(n < least) | (len(rows) - n < least)] = -1
    f, k = np.unravel_index(int(np.argmax(gain)), gain.shape)
    if gain[f, k] < 1e-3:
        return leaf
    low = x[rows, feats[f]] <= k
    sides = [grow(x, cuts, g, h, rows[m], feats, depth - 1, least) for m in (low, ~low)]
    return [int(feats[f]), float(cuts[feats[f]][k]), *sides]


def run(tree, x):
    if not isinstance(tree, list):
        return np.full(len(x), tree)
    low = x[:, tree[0]] <= tree[1]
    out = np.empty(len(x))
    out[low], out[~low] = run(tree[2], x[low]), run(tree[3], x[~low])
    return out


def fit(x, y, weight=None, rounds=150, depth=3, rate=0.08, least=6, seed=0):
    rng = np.random.default_rng(seed)
    weight = np.ones(len(y)) if weight is None else weight
    cuts = np.quantile(x, np.arange(1, BINS) / BINS, axis=0).T
    binned = np.stack([np.searchsorted(c, v) for c, v in zip(cuts, x.T)], 1).astype(np.int32)
    trees, score = [], np.full(len(y), -1.0)
    for _ in range(rounds):
        p = 1 / (1 + np.exp(-score))
        rows, feats = np.nonzero(rng.random(len(y)) < 0.7)[0], np.nonzero(rng.random(x.shape[1]) < 0.3)[0]
        tree = grow(binned, cuts, weight * (p - y), weight * p * (1 - p), rows, feats, depth, least)
        trees.append(tree)
        score += rate * run(tree, x)
    return trees


def judge(trees, x, rate=0.08):
    return 1 / (1 + np.exp(1.0 - rate * sum(run(t, x) for t in trees)))


# --- chimneys and dormers ---


def views(f, basis):
    """the two sets of features that are averaged: the box alone, and with the patches and the row"""
    n = f["patch"].shape[1] // len(basis)
    seen = [(f["patch"][:, c * n : (c + 1) * n] - mean) @ axes for c, (mean, axes) in enumerate(basis)]
    return [f["own"], np.hstack([f["own"], f["sun"], *seen, f["alike"]]).astype("f4")]


def main_axes(patches, keep=(24, 14, 10)):
    """[(mean, main axes)] of the light, height and tint of the patches"""
    out = []
    for e, k in zip(np.split(patches.astype(float), len(keep), 1), keep):
        out.append((e.mean(0), np.linalg.eigh(np.cov(e.T))[1][:, ::-1][:, :k]))
    return out


def score(trees, x):
    """how sure the trees are of a chimney and of a dormer"""
    return np.stack([np.mean([judge(t, x) for t in trees[c]], 0) for c in (CHIMNEY, DORMER)], 1)


def with_others(pieces, x, first, f):
    """a second look that knows what the first made of the neighbours"""
    spans = list(zip(f["cuts"][:-1], f["cuts"][1:]))
    with get_context("fork").Pool(outline.WORKERS) as pool:
        near = pool.starmap(around, [(pieces[a:b], first[a:b]) for a, b in spans], 1)
    return np.hstack([x, first, np.vstack(near), of_row(first, f["links"])]).astype("f4")


def best(pieces, scores):
    """[(piece, kind)] the surest of those that overlap"""
    top, kind, (shapes, a, b) = scores.max(1), scores.argmax(1), twins(pieces)
    rivals = [[] for _ in pieces]
    for i, j in zip(a, b):
        if shapes[i].intersection(shapes[j]).area > 0.25 * min(shapes[i].area, shapes[j].area):
            rivals[i].append(j)
    out, dead = [], np.zeros(len(pieces), bool)
    for i in np.argsort(-top):
        if top[i] < 0.5:
            break
        if not dead[i]:
            out.append((pieces[i], int(kind[i])))
            dead[rivals[i]] = True
    return out


def settle(recs, found):
    """[(piece, CHIMNEY or DORMER)] on all buildings"""
    prepare(recs)
    with open(TREES, encoding="utf-8") as file:
        known = json.load(file)
    basis = [[np.array(e) for e in b] for b in known["basis"]]
    pieces, total = [], []
    # some hundred buildings at a time: the patches of a whole city take gigabytes
    asked = [i for i, r in enumerate(recs) if not r["hero"]]
    for a in range(0, len(asked), 600):
        some, f = study(found, set(asked[a : a + 600]))
        if not some:
            continue
        pieces += some
        total.append(sum(score(second, with_others(some, x, score(first, x), f)) / len(known["trees"]) for x, (first, second) in zip(views(f, basis), known["trees"])))
        print("roof pieces:", a + 600, "of", len(asked), "buildings,", len(pieces), "candidates", flush=True)
    total = np.concatenate(total)
    out = [(p, kind) for p, kind in best(pieces, total) if p["l"] * p["w"] < LARGEST[kind]]
    for p, kind in out:
        if kind == CHIMNEY and "photo" in p:
            p["h"] = float(np.clip(tall(p), p["h"], 4))
    return out


# --- learning ---


def labels(recs, final):
    """{record: {"C", "D", "U": shapes}} of the labelled roofs, chimneys, dormers and what the eye could not settle"""
    at = {r["key"]: i for i, r in enumerate(recs)}
    with open(LABELS, encoding="utf-8") as file:
        roofs = [r for r in json.load(file) if r["final"] == final and r["key"] in at]
    shape = lambda c: shapely.Point(c) if len(c) == 2 else shapely.LineString([c[:2], c[2:]])
    return {at[r["key"]]: {"at": r["at"], **{k: [shape(c) for c in r[k]] for k in "CDU"}} for r in roofs}


def answers(pieces, known):
    """1 yes, 0 no, -1 not to be asked, for chimneys and dormers"""
    out = np.zeros((len(pieces), 2), int)
    for y, p in zip(out, pieces):
        box, e = outline_of(p), known[p["rec"]]
        far = {k: min((box.distance(s) for s in e[k]), default=9) for k in "CDU"}
        for c, k in ((CHIMNEY, "C"), (DORMER, "D")):
            y[c] = 1 if far[k] < 0.5 and p["l"] * p["w"] < LARGEST[c] else -1 if far[k] < NEAR or far["U"] < NEAR else 0
    return out


def fit_one(job):
    x, y, seed = job
    return fit(x[y >= 0], y[y >= 0], seed=seed)


def fit_both(pool, x, y):
    done = pool.map(fit_one, [(x, y[:, c], seed) for c in (CHIMNEY, DORMER) for seed in range(SEEDS)], 1)
    return [done[:SEEDS], done[SEEDS:]]


def learn(recs, found):
    """writes the trees; prints how they do on roofs they were not shown"""
    prepare(recs)
    known = labels(recs, False)
    pieces, f = study(found, set(known))
    y, basis = answers(pieces, known), main_axes(f["patch"])
    order = {k: n for n, k in enumerate(np.random.default_rng(1).permutation(sorted(known)))}
    fold = np.array([order[p["rec"]] % FOLDS for p in pieces])
    trees, total = [], 0

    def unseen(pool, x):
        out = np.zeros((len(x), 2))
        for k in range(FOLDS):
            out[fold == k] = score(fit_both(pool, x[fold != k], y[fold != k]), x[fold == k])
        return out

    for x in views(f, basis):
        with get_context("fork").Pool(outline.WORKERS) as pool:
            first = unseen(pool, x)
        again = with_others(pieces, x, first, f)
        with get_context("fork").Pool(outline.WORKERS) as pool:
            total = total + unseen(pool, again) / 2
            trees.append([fit_both(pool, x, y), fit_both(pool, again, y)])
    print("unseen roofs of the", len(known), "to learn from:", rate([{**p, "kind": k} for p, k in best(pieces, total)], recs, False))
    short = lambda e: [short(v) for v in e] if isinstance(e, list) else float(f"{e:.6g}") if isinstance(e, float) else e
    with open(TREES, "w", encoding="utf-8") as file:
        json.dump({"basis": [[short(m.tolist()), short(a.tolist())] for m, a in basis], "trees": short(trees)}, file, separators=(",", ":"))


def rate(pieces, recs, final=True):
    """share of the labelled chimneys and dormers found, and share of the drawn ones that are neither labelled nor in doubt"""
    out = {}
    known = labels(recs, final)
    at = shapely.points([(p["x"], p["z"]) for p in pieces])
    on = {i: np.nonzero(shapely.contains(recs[i]["shape"].buffer(0.5), at))[0] for i in known}
    for name, kind, k in (("chimneys", CHIMNEY, "C"), ("dormers", DORMER, "D")):
        found = total = right = wrong = 0
        for i, e in known.items():
            mine = [outline_of(p) for p in (pieces[n] for n in on[i]) if p["kind"] == kind and max(abs(p["x"] - e["at"][0]), abs(p["z"] - e["at"][1])) < 24]
            touch = lambda box, k: any(box.distance(s) < NEAR for s in e[k])
            total += len(e[k])
            found += sum(any(b.distance(s) < NEAR for b in mine) for s in e[k])
            right += sum(touch(b, k) for b in mine)
            wrong += sum(not touch(b, k) and not touch(b, "U") for b in mine)
        out[name] = f"{found} of {total} found, {wrong} of {right + wrong} false"
    return out
