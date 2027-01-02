"""Run from the project root with the path of George Williams's TexturaModern.ttf.
Needs fontTools[woff], numpy, Pillow and Shapely 2. RGB signed distances with corner
pseudo-distances (Chlumský, Improved Corners in Vector Field Textures).
Alpha is *area*, independently integrated for minification, not distance.
"""
import base64
import json
import runpy
import sys
import numpy as np
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.varLib.instancer import instantiateVariableFont

EM, PAD, WIDTH = 52, 5, 1024
FACES = dict(roman='Cinzel', old='EBGaramond', italic='LibreBaskerville-Italic',
             textura=None, fraktur='UnifrakturCook-Bold', sans='Arimo')
CHARS = ''.join(map(chr, range(33, 127))) + 'ÄÖÜäöüß·ÆæŒœ†‡–—ſÁÉÍÓÚáéíóúČčŠšŽžÀÈàèÇç'

class Outline(BasePen):
    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.rings = []

    def _moveTo(self, p):
        self.rings.append([np.array(p)])

    def _lineTo(self, p):
        if np.any(self.rings[-1][-1] != p):
            self.rings[-1].append(np.array(p))

    def _qCurveToOne(self, b, c):
        a = self.rings[-1][-1]
        # Deviation of the chord below 0.015 texels even on large bowls.
        n = int(np.ceil(np.sqrt(np.linalg.norm(a-2*np.array(b)+c)*scale/.06)))+1
        for t in np.linspace(0, 1, n+1)[1:]:
            self._lineTo((1-t)**2*a + 2*t*(1-t)*np.array(b) + t*t*np.array(c))

    def _closePath(self):
        self._lineTo(self.rings[-1][0])

def cross(a, b):
    return a[..., 0]*b[..., 1] - a[..., 1]*b[..., 0]

def field(rings, w, h):
    # Determine sign and area by subpixel scan conversion with nonzero winding.
    a, b = (np.concatenate([r[s] for r in rings]) for s in (slice(None,-1), slice(1,None)))
    d = b-a
    length = np.linalg.norm(d, axis=1)
    t = d/length[:,None]
    def scan(n):
        y = (np.arange(h*n)+.5)/n
        row, k = np.where((a[:,1] > y[:,None]) != (b[:,1] > y[:,None]))
        x = a[k,0] + (y[row]-a[k,1])*d[k,0]/d[k,1]
        hits = np.zeros((h*n, w*n+1), np.int16)
        np.add.at(hits, (row, np.rint(x*n).astype(int)), np.sign(d[k,1]))
        return (np.cumsum(hits[:,:-1], axis=1) != 0).reshape(h,n,w,n).mean((1,3))
    p = np.indices((h,w))[::-1].reshape(2,-1).T+.5
    sign = 2*scan(1).ravel()-1
    dist = np.empty(len(p))
    # Restrict temporary arrays on elaborate blackletter capitals.
    for start in range(0, len(p), 256):
        v = p[start:start+256,None,:] - a
        along = (v*t).sum(2)
        sq = cross(t,v)**2 + np.maximum(0, np.maximum(-along, along-length))**2
        dist[start:start+len(v)] = np.sqrt(sq.min(1))
    dist *= sign
    rgb = np.repeat(dist[:,None], 3, axis=1)
    # Near a corner the two edge continuations and the true distance
    # give the correct median on both sides of the angle. Keep separate
    # corners from overwriting one another at tiny counters.
    nearest = np.full(len(p), 2.4**2)
    for r in rings:
        edges = np.diff(r, axis=0)
        edges /= np.linalg.norm(edges,axis=1)[:,None]
        for i in np.where((edges*np.roll(edges,1,axis=0)).sum(1) < .94)[0]:
            v = p-r[i]
            radius = (v*v).sum(1)
            take = radius < nearest
            u = cross(edges[i-1],v[take])
            z = cross(edges[i],v[take])
            s = np.sign(cross(edges[i-1],edges[i]))
            meet = np.minimum(s*u,s*z)
            # Select contour orientation locally (fonts need not wind alike).
            valid = np.abs(np.abs(meet)-np.abs(dist[take])) < .07
            orient = np.sign(np.sum(np.sign(meet[valid])*sign[take][valid]))
            if not orient:
                continue
            pair = np.stack([u,z],1)*s*orient
            # Reject continuations across a different stroke.
            ok = (np.sign(meet)*orient == sign[take]) & (np.abs(meet) <= np.abs(dist[take])+.08)
            idx = np.where(take)[0][ok]
            # Bound the change where two corners share a cell (serifs).
            delta = pair[ok]-dist[idx,None]
            rgb[idx,:2] += np.clip(delta,-.48,.48)
            # Blue remains the true Euclidean distance for the chisel normal.
            nearest[idx] = radius[idx]
    return np.uint8(np.clip(np.dstack((.5+rgb.reshape(h,w,3)/6,scan(12)))*255+.5,0,255))

# Only poster display type needs sub-texel refinement. Store each contour
# in 1/128 atlas units (at most .006 texel rounding error) with bit 15
# on the last X of each closed ring. Sorted by packed coverage address.
display = dict(sans='!,-./012345789ACDEFGHIJKLMNORSTUVWZabcdefghiklmnoprstuvz·ÄÖßäöü–—',
               italic='JSahnorstu',old='BDGHSabdegiklmnoruü')
contours = {}
cells = []
for face, name in FACES.items():
    font = TTFont('public/fonts/'+name+'.woff2' if name else sys.argv[1])
    if 'fvar' in font:
        font = instantiateVariableFont(font, {'wght': 550})
    scale = EM/font['head'].unitsPerEm
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    for ch in CHARS:
        if ord(ch) not in cmap or (face == 'roman' and ch.islower()):
            continue
        g = glyphs[cmap[ord(ch)]]
        pen = Outline(glyphs)
        g.draw(pen)
        rings = [np.asarray(r,dtype=float)*scale for r in pen.rings if len(r)>2]
        if not rings:
            continue
        points = np.concatenate(rings)
        lo = np.floor(points.min(0)).astype(int)-PAD
        w,h = np.ceil(points.max(0)).astype(int)+PAD-lo
        if ch in display.get(face,''):
            data=[]
            for ring in rings:
                pts=np.rint((ring-lo)*128).astype('<u2')
                pts[-1,0]|=32768
                data.append(pts.tobytes())
            contours[face+ch]=base64.b64encode(b''.join(data)).decode()
        cells.append((face+ch,field([r-lo for r in rings],w,h),[*lo, round(g.width*scale,2)]))
    print(face, len(cells), flush=True)

sheet = np.zeros((4096,WIDTH,4),np.uint8)
metrics = {}
def pack(cells,y):
    x=row=0
    for key,cell,m in sorted(cells,key=lambda c:-len(c[1])):
        h,w = cell.shape[:2]
        if x+w > WIDTH:
            x,y,row=0,y+row,0
        sheet[y:y+h,x:x+w]=cell
        metrics[key]=[x,y,w,h,*m]
        x += w
        row=max(row,h)
    # One black texel all round each reduced glyph. Pack its 4x, 8x, 16x
    # and 32x area averages into the four channels of the same small rectangle.
    # The sampler never uses the GPU's whole-sheet mip chain for those scales.
    x,y,row=0,y+row+2,0
    for key,cell,_ in sorted(cells,key=lambda c:-len(c[1])):
        h,w=cell.shape[:2]
        rw,rh=(w+3)//4+2,(h+3)//4+2
        if x+rw > WIDTH:
            x,y,row=0,y+row,0
        metrics[key].append((y+1)*WIDTH+x+1)
        for k,f in enumerate((4,8,16,32)):
            a=np.pad(cell[:,:,3],((0,(-h)%f),(0,(-w)%f)))
            avg=np.rint(a.reshape(a.shape[0]//f,f,-1,f).mean((1,3)))
            sheet[y+1:y+1+len(avg),x+1:x+1+avg.shape[1],k]=avg
        x+=rw
        row=max(row,rh)
    return (y+row+1)//2*2

# Keep all previous addresses (including the sub-pixel poster contours).
height = pack(cells,0)
def street_letters(height):
    out = []
    for key, paths, advance in runpy.run_path('scripts/street_alphabets.py')['outlines']():
        scale = EM/135
        rings = [np.asarray(r)*scale for r in paths]
        points = np.concatenate(rings)
        lo = np.floor(points.min(0)).astype(int)-PAD
        w,h = np.ceil(points.max(0)).astype(int)+PAD-lo
        out.append((key,field([r-lo for r in rings],w,h),[*lo, round(advance*scale,2)]))
    return pack(out,height+2)
height = street_letters(height)
with open('src/geometry/posterContours.json','w') as f:
    json.dump({metrics[k][7]:v for k,v in contours.items()},f,separators=(',',':'))
# Lossless exact WebP, since transparent pixels also carry distances.
Image.fromarray(sheet[:height]).save('public/data/inscription.webp', format='WEBP', lossless=True, exact=True, quality=100, method=6)
with open('src/geometry/inscription.json','w') as f:
    json.dump(dict(width=WIDTH,height=height,em=EM,cells=metrics),f,default=int,separators=(',',':'))
print(WIDTH,height)
