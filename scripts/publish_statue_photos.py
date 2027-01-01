"""Encodes each work's card photo with ImageMagick to public/photos/statues and writes its credit line."""
import glob, json, os, subprocess

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ref = os.path.join(root, "reference/photos")
out = os.path.join(root, "public/photos/statues")
os.makedirs(out, exist_ok=True)
meta = {}
for path in [os.path.join(ref, "meta.json"), *sorted(glob.glob(os.path.join(ref, "added-*.json")))]:
    data = json.load(open(path, encoding="utf-8"))
    for key, photos in (data.items() if isinstance(data, dict) else []):
        meta.setdefault(key, []).extend(photos if isinstance(photos, list) else [photos])
# works made with the whole district carry their credits beside the photos
for path in sorted(glob.glob(os.path.join(ref, "*", "meta.json"))):
    key, data = os.path.basename(os.path.dirname(path)), json.load(open(path, encoding="utf-8"))
    meta.setdefault(key, data if isinstance(data, list) else [data])
# card photo number where photo 0 is not the clearest view
CARD = {"pestsaeule": 14, "herakles-stier": 1, "herakles-loewe": 1, "operngasse-relief": 1, "alban-berg": 2, "stock-im-eisen": 5}
# Keep these references and credits, but no tour stop uses the pictures.
UNUSED = {"coch", "lessing-judenplatz", "monumental-break", "uni-littrow", "uni-wagnerjauregg"}
credits = {}
for key, photos in meta.items():
    n = CARD.get(key, 0)
    src = os.path.join(ref, key, f"{n}.jpg")
    if not photos or not os.path.exists(src):
        continue
    own = [p for p in photos if str(p.get("file", "")).endswith((f"{key}/{n}.jpg", f"/{n}.jpg")) or p.get("file") == f"{n}.jpg" or p.get("n") == n]
    if n and not own:
        print("no credit for card photo, skipped:", key)
        continue
    p = (own or photos)[-1 if own else 0]
    licence = p.get("license") or p.get("licence")
    if not licence:
        print("no licence, skipped:", key)
        continue
    if key not in UNUSED:
        # .inspector-photo img uses object-fit: contain in 286 x 210 CSS pixels at most, at DPR 2.
        subprocess.run(["magick", src, "-auto-orient", "-resize", "572x420>", "-strip",
                        "-quality", "92", "-define", "webp:method=6", os.path.join(out, key + ".webp")], check=True)
    credits[key] = {"artist": p.get("artist") or p.get("author") or "Wikimedia Commons", "license": licence, "page": p.get("page") or ""}
json.dump(credits, open(os.path.join(out, "credits.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(credits), "photos")
