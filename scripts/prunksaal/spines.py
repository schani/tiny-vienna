"""Cuts the backs of books out of photographs of the shelves of the State Hall and lays them on one sheet, 32 across and 8 down,
with their gilding in its alpha; writes public/data/prunksaal/spines.webp and src/geometry/prunksaal/spines.json.
  python scripts/prunksaal/spines.py <directory of the photographs, 3840 wide> [picture to look at]
Photographs: "Prunksaal Hofbibliothek Wien Bücherregal stitched 1.jpg", "... 3.jpg", "... 6.jpg", Commons, CC BY-SA 3.0. Needs OpenCV and Pillow."""
import json, os, sys
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
NAME = 'Prunksaal_Hofbibliothek_Wien_Bücherregal_stitched_%d.jpg'
ACROSS, DOWN, W, H = 32, 8, 64, 512
# a row of books: its lower left, lower right, upper right and upper left corner, on the picture as wide as it says (and that far to the right)
WIDE = {1: (1000, 0), 3: (800, 0), 6: (800, 800)}
# the lamps over the shelves are of different warmth
WHITE = {1: (1.0, 1.0, 1.02), 3: (0.95, 1.0, 1.10), 6: (0.80, 1.0, 1.40)}
ROWS = {
    '1r4': [(100, 655), (735, 680), (732, 590), (108, 570)], '1r5': [(92, 780), (735, 805), (733, 703), (100, 693)],
    '1r6': [(78, 935), (745, 948), (740, 845), (88, 842)], '1r7': [(62, 1100), (752, 1110), (748, 973), (72, 975)],
    '1r8': [(48, 1282), (755, 1293), (750, 1132), (55, 1142)], '1r9': [(35, 1488), (762, 1505), (758, 1332), (42, 1336)],
    '3r6': [(105, 878), (612, 880), (612, 803), (110, 790)], '3r7': [(95, 998), (620, 1003), (615, 916), (100, 896)],
    '3r8': [(85, 1142), (626, 1147), (620, 1043), (92, 1028)], '3r9': [(72, 1308), (632, 1311), (628, 1188), (82, 1181)],
    '3r10': [(65, 1510), (455, 1515), (455, 1376), (72, 1368)], '3r11': [(58, 1748), (640, 1752), (638, 1568), (63, 1546)],
    '6r10': [(1147, 1270), (1525, 1245), (1525, 1150), (1148, 1166)], '6r11': [(1145, 1415), (1525, 1402), (1525, 1288), (1147, 1310)],
    '6r12': [(1145, 1580), (1522, 1583), (1522, 1443), (1148, 1453)], '6r13': [(1165, 1758), (1425, 1775), (1428, 1638), (1165, 1620)],
    '6r14': [(1145, 1970), (1455, 1998), (1455, 1853), (1152, 1820)],
}
# which of the books found in a row, set by set: volumes of one work stand together
SETS = {
    '1r4': [[2, 3, 4, 5, 6, 7], [40, 41, 42, 43, 44, 45]],
    '1r5': [[2, 3, 4], [6, 7, 8, 9], [11, 12, 13], [15, 16], [19, 20, 21, 22], [23, 24, 25, 26], [28, 29, 30, 31, 32], [33, 34, 35, 36, 37]],
    '1r6': [[6, 7, 8, 9, 10], [11], [12, 13], [14], [18, 19], [20, 21, 22, 23, 24], [26], [27], [28, 29, 30, 31, 32], [33], [34]],
    '1r7': [[0], [2, 3, 4], [5], [9, 10, 11], [12], [13, 14], [15], [16], [17, 18], [19, 20], [21], [22], [23], [24], [25, 26, 27], [28], [30, 31], [32]],
    '1r8': [[1, 2, 3, 4], [5, 6], [7, 8], [9], [11, 12], [13], [14, 15, 16, 17, 18, 19, 20], [22], [23, 24], [25, 26, 27], [28, 29], [30], [31], [33], [34]],
    '1r9': [[3, 4, 5, 6, 7, 8, 9], [10], [12, 13], [14], [15, 16, 17, 18], [19, 20], [21], [22], [23], [27], [28, 29], [31]],
    '3r6': [[5, 6], [7, 8, 9], [10, 11, 12, 13, 14, 15, 16], [22, 23, 24, 25, 26, 27]],
    '3r7': [[6], [7], [10, 11, 12], [13, 14, 15, 16], [20, 21], [23, 24], [25]],
    '3r8': [[0, 1], [6], [7], [8], [16, 17], [18, 19, 20], [22, 23]],
    '3r9': [[2, 3, 4, 5, 6, 7, 8], [10, 11, 12, 13, 14, 15], [16, 17, 18], [19], [20, 21, 22], [23, 24]],
    '3r10': [[3, 4, 5, 6, 7, 8], [9, 10, 11, 12, 13, 14], [15], [17]],
    '3r11': [[0, 1, 2, 3, 4], [6, 7, 8, 9, 10, 11, 12, 13]],
    '6r10': [[12], [15, 16, 17, 18], [28, 29]], '6r11': [[16, 17]],
    '6r12': [[2, 5], [12, 13], [14, 15], [16, 17], [19, 20]], '6r13': [[2], [6, 7, 8], [11, 12]],
    '6r14': [[0, 1, 2, 3], [5, 6, 7, 8, 9]],
}

def linear(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def coded(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - 0.055)
def light(c): return c @ np.array([0.2126, 0.7152, 0.0722])

def gaps(row):
    """dark lines over most of the height"""
    g = cv2.cvtColor(row, cv2.COLOR_BGR2LAB)[..., 0].astype(float)
    b = g[int(H * .45):int(H * .95)]
    p = np.convolve(np.percentile(b / np.maximum(cv2.blur(b, (61, 1)), 8), 60, axis=0), [.25, .5, .25], 'same')
    cuts = [x for x in range(3, row.shape[1] - 3) if p[x] == p[max(0, x - 7):x + 8].min() and p[x] < .72 and min(p[max(0, x - 14):x].max(), p[x + 1:x + 15].max()) - p[x] > .16]
    return [c for i, c in enumerate(cuts) if i == 0 or c - cuts[i - 1] > 12]

def spine(row, a, b, white):
    s = linear(row[:, a:b, ::-1].astype(np.float32) / 255) * np.array(white, np.float32)
    l = light(s)
    # its own edges: the dark of the gap does not belong to it
    p = np.median(l[int(H * .3):int(H * .95)], 0); on = np.where(p > 0.42 * np.percentile(p, 80))[0]
    s = s[:, on[0]:on[-1] + 1]; l = light(s)
    n = s.shape[1]; q = np.median(l[:, int(n * .2):max(int(n * .8), int(n * .2) + 1)], 1); level = np.median(q[H // 2:])
    lit = cv2.blur((q > 0.33 * level).astype(np.float32).reshape(-1, 1), (1, 9))[:, 0]
    top = 0
    while top < H * .45 and lit[top] < .6: top += 1
    # the board they stand on is a hand's breadth lighter or darker than their feet
    s = s[top + 2:H - 16]
    size = (s.shape[1] / (H - top), H - top)
    s = cv2.resize(s, (W, H), interpolation=cv2.INTER_AREA if s.shape[1] > W else cv2.INTER_CUBIC).clip(1e-4)
    # colour is noisier than light in the dark rows
    l = light(s)[..., None]; s = (l * cv2.GaussianBlur(s, (0, 0), 3.2) / cv2.GaussianBlur(l, (0, 0), 3.2)[..., None]).astype(np.float32).clip(1e-4) * 0.75 + s * 0.25
    # the shade of its roundness comes from the hall's own light; so does what falls off toward head or foot
    l = light(s); across = cv2.GaussianBlur(np.median(l, 0).reshape(1, -1), (0, 0), 3)[0]
    s /= ((across / np.percentile(across, 75)) ** 0.75).clip(0.25, 1.6)[None, :, None]
    along = cv2.GaussianBlur(np.median(light(s), 1).reshape(-1, 1), (0, 0), 120)[:, 0]
    s /= ((along / along.mean()) ** 0.7)[:, None, None]
    return s, size

def main():
    src, look = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None
    sheet = np.zeros((DOWN * H, ACROSS * W, 4), np.float32); spines = []; k = no = 0
    for photo in (1, 3, 6):
        im = cv2.imread(os.path.join(src, NAME % photo)); wide, off = WIDE[photo]; f = im.shape[1] / wide
        for name, q in ROWS.items():
            if not name.startswith(str(photo)): continue
            c = np.float32([((x - off) * f, y * f) for x, y in q])
            w = (np.linalg.norm(c[1] - c[0]) + np.linalg.norm(c[2] - c[3])) / 2; h = (np.linalg.norm(c[3] - c[0]) + np.linalg.norm(c[2] - c[1])) / 2
            n = int(w / h * H); m = cv2.getPerspectiveTransform(c, np.float32([[0, H], [n, H], [n, 0], [0, 0]]))
            row = cv2.warpPerspective(im, m, (n, H), flags=cv2.INTER_CUBIC); row = cv2.bilateralFilter(row, 5, 14, 2); cuts = gaps(row)
            for books in SETS[name]:
                got = [spine(row, cuts[i], cuts[i + 1], WHITE[photo]) for i in books if i + 1 < len(cuts)]
                level = np.median([np.median(light(s)) for s, _ in got]); gain = (0.085 / level) ** 0.72
                for s, (ratio, high) in got:
                    if k >= ACROSS * DOWN: break
                    s = s * gain; l = light(s); leather = np.median(l)
                    # gold: lighter than the leather and yellower than vellum or paper
                    yellow = (s[..., 0] + s[..., 1]) / 2 / (s[..., 2] + 0.02)
                    gold = np.clip((l / leather - 1.35) / 0.9, 0, 1) * np.clip((yellow - 1.1) / 0.5, 0, 1) * (1 if leather < 0.2 else 0)
                    x, y = (k % ACROSS) * W, (k // ACROSS) * H
                    tint = l[..., None] * np.array([1.38, 0.98, 0.42]) * 1.25; g = 0.6 * gold[..., None]
                    sheet[y:y + H, x:x + W, :3] = coded((s * (1 - g) + tint * g).clip(0, 1)); sheet[y:y + H, x:x + W, 3] = gold
                    spines.append({'wide': round(float(ratio), 4), 'set': no, 'color': [round(float(v), 4) for v in np.median(s.reshape(-1, 3), 0)]}); k += 1
                no += 1
    print(k, 'spines in', no, 'sets')
    px = (sheet.clip(0, 1) * 255 + .5).astype(np.uint8)
    out = os.path.join(ROOT, 'public/data/prunksaal/spines.webp'); os.makedirs(os.path.dirname(out), exist_ok=True)
    # what lies under no gold must keep its colour
    Image.fromarray(px, 'RGBA').save(out, quality=88, method=4, exact=True); print(round(os.path.getsize(out) / 1e6, 2), 'MB')
    json.dump({'across': ACROSS, 'down': DOWN, 'spines': spines}, open(os.path.join(ROOT, 'src/geometry/prunksaal/spines.json'), 'w'), separators=(',', ':'))
    if look: a = px[..., 3:]; Image.fromarray(np.concatenate([px[:2 * H, :, :3], np.repeat(a[:H], 3, 2)], 0)).save(look)

main()
