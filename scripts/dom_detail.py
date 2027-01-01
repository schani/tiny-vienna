"""python -I scripts/dom_detail.py <originals folder> <basisu>
Use original Commons files named as in reference/photos/dom-inside/credits.json,
including sun.jpg and joseph.jpg (Commons 1920 px), hoch3.jpg and bwag.jpg (full size) and dom.jpg (1920 px). The small sheet remains the fallback.
Run dom_far.py afterwards, it gives the small sheet the same colours. Needs Pillow, numpy and OpenCV. Keep the texture rectangles in domDetail.ts in sync.
"""
from pathlib import Path
import sys, subprocess, tempfile
import numpy as np
import cv2
from PIL import Image, ImageOps, ImageFilter, ImageEnhance

cv2.setNumThreads(2)
root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])

def crop(name, corners, size, ref=1280):
    m = ImageOps.exif_transpose(Image.open(source/(name+'.jpg'))).convert('RGB')
    w,h = size
    transform = cv2.getPerspectiveTransform(np.float32(corners)*(m.width/ref), np.float32([[0,0],[w,0],[w,h],[0,h]]))
    return Image.fromarray(cv2.warpPerspective(np.asarray(m), transform, size, flags=cv2.INTER_CUBIC))

def detail(m):
    return m.filter(ImageFilter.UnsharpMask(radius=1.45, percent=72, threshold=4))

def paste(sheet, xy, m):
    x,y = xy
    sheet.paste(Image.fromarray(np.pad(np.asarray(m), ((6,6),(6,6),(0,0)), mode='edge')), (x-6,y-6))

def encode(sheet, name):
    with tempfile.TemporaryDirectory() as d:
        f = Path(d)/'art.png'
        sheet.save(f)
        subprocess.run([sys.argv[2], '-max_threads','4','-xuastc_ldr_6x6','-xuastc_arith','-effort','3','-quality','94','-mipmap','-srgb','-mip_srgb','-output_file',str(root/'public/data'/('dom-'+name+'.ktx2')),str(f)],check=True)

# Photographs from two positions. Register the better-lit exposure to the finer one
# with local optical flow. Keep fine edges in the original and reject large residuals.
size = (928,1536)
fine = crop('hoch3', [(343,536),(573,534),(591,952),(342,958)], size, 960)
light = crop('bwag', [(705,1143),(1200,1143),(1210,2037),(705,2044)], size, 1920)
def gray(m):
    return cv2.createCLAHE(2.0,(16,16)).apply(cv2.cvtColor(np.asarray(m), cv2.COLOR_RGB2GRAY))
flow = cv2.calcOpticalFlowFarneback(gray(fine),gray(light),None,.5,5,39,5,7,1.5,0)
grid = np.indices(size[::-1],dtype=np.float32)[::-1].transpose(1,2,0)
other = cv2.remap(np.asarray(light),grid+flow,None,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
a,b = np.float32(fine), np.float32(other)
# Match local illumination before comparing edges.
blur = lambda p: cv2.GaussianBlur(p,(0,0),6)
diff = b-blur(b)-(a-blur(a))
weight = .60*np.clip(1-blur(np.abs(diff).mean(axis=2))/19,0,1)
m = Image.fromarray(np.clip(a+diff*weight[:,:,None]+.28*(blur(b)-blur(a)),0,255).astype('uint8'))
m = ImageEnhance.Contrast(m).enhance(1.16)
m = ImageEnhance.Color(m).enhance(1.16)
# The statue's banner obscures the raised arm. Zairon's photograph from
# further left sees the arm, torso and shoulder behind it. Register just this
# strip by the hands, the two heads and the elbow, matching the darker exposure.
other = crop('dom', [(683,1691),(851,1691),(851,2091),(683,2091)], (260,620),1920)
patch = cv2.GaussianBlur(np.float32(other),(0,0),1.4)
patch = np.minimum(255,patch*[1.69,2.4,1.85]+[40,12,0])
mask = np.zeros((620,260),np.uint8)
cv2.fillPoly(mask,[np.int32([(43,110),(90,110),(94,181),(70,220),(87,304),
                           (76,367),(21,439),(0,453),(0,381),(17,290),(30,215)])],255)
# Along the extreme left both photos have a shaft. Continue the shadows
# beside it only in the overlap, clear of faces.
overlap = np.zeros_like(mask)
cv2.fillPoly(overlap,[np.int32([(0,211),(37,218),(39,315),(66,390),(60,429),
                                (0,478)])],255)
part = np.array(m)[912:1532,:260].copy()
w = cv2.GaussianBlur(mask,(0,0),6)[:,:,None]/255
part = part*(1-w)+patch*w
shade = cv2.GaussianBlur(overlap,(0,0),9)[:,:,None]/255
shadow = np.float32(part[485:595,25:95])
part = np.uint8(part*(1-shade)+cv2.resize(shadow,(260,620))*shade)
m.paste(Image.fromarray(part),(0,912))
# The photograph cuts into the frame at the lower corners.
m = m.crop((15,0,912,1519)).resize(size,Image.Resampling.LANCZOS)
# The source is already lit by the sanctuary lamps. Use the folds of
# the white cloth and grey clouds as neutral references. Remove the
# reddish veil in the shadows and leave headroom to light the paint again.
def pigment(m):
    rgb = np.float32(m)
    for channel, levels in enumerate([
        [0, 62, 102, 154, 215, 255],
        [0, 40, 60, 94, 155, 226],
        [0, 30, 46, 70, 114, 184],
    ]):
        rgb[:,:,channel] = np.interp(rgb[:,:,channel], levels, [5, 20, 36, 65, 108, 166])
    lab = cv2.cvtColor(rgb/255, cv2.COLOR_RGB2LAB)
    lab[:,:,1:] *= .78
    return Image.fromarray(np.uint8(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)*255))

high = Image.new('RGB',(960,1920))
paste(high,(16,8),detail(pigment(m)))
# The second photograph resolves the upper panel better and has no
# violet flare. Register the first to it for detail in the shadows.
size = (512,336)
crown = crop('bwag',[(789,544),(1125,541),(1128,787),(789,789)],size,1920)
second = crop('hoch3',[(1186,859),(1662,851),(1671,1182),(1191,1189)],size,3024)
flow = cv2.calcOpticalFlowFarneback(gray(crown),gray(second),None,.5,4,25,4,5,1.1,0)
grid = np.indices(size[::-1],dtype=np.float32)[::-1].transpose(1,2,0)
registered = cv2.remap(np.asarray(second),grid+flow,None,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
luma = np.float32(cv2.cvtColor(registered,cv2.COLOR_RGB2GRAY))
relief = luma - cv2.GaussianBlur(luma,(0,0),2)
panel = np.float32(crown)*[.85,.96,1.09] + .29*relief[:,:,None]
paste(high,(16,1560),detail(Image.fromarray(np.uint8(np.clip(panel,0,255)))))
encode(high,'choir')

# Rectify before retouching. The photographs include the actual gilded
# frames and altar furniture in front of the panels. Continue adjacent
# paint across those occlusions only, retaining the original grain.
aisles = Image.new('RGB',(2304,2400))
def side(name,x,y,f,points,w,h,u,v,trim,repairs=()):
    m = crop(name,[(x+i/f,y+j/f) for i,j in points],(w,h))
    if name == 'is7':
        # The photographed arch has lower shoulders than our frame. Move
        # the crop just at the two steps, leaving the figures untouched.
        yy, xx = np.indices((h,w), dtype=np.float32)
        edge = np.clip((abs(xx-w/2)-125)/115,0,1)
        step = np.clip(1-abs(yy-302)/175,0,1)
        m = Image.fromarray(cv2.remap(np.asarray(m), xx - 12*edge*step,
                                      yy + 80*edge*step, cv2.INTER_CUBIC))
    foot = np.array(m)[-300:].copy()
    for polygon,dx,dy in repairs:
        # Coordinates in the bottom 300 pixels. Feather the join, never
        # the interior of a patch. Samples always come from the original.
        mask = np.zeros((300,w),np.uint8)
        cv2.fillPoly(mask,[np.int32(polygon)],255)
        alpha = cv2.GaussianBlur(mask,(0,0),4)[:,:,None]/255
        patch = np.array(m.crop((dx,h-300+dy,w+dx,h+dy)))
        foot = np.uint8(foot*(1-alpha)+patch*alpha)
    m.paste(Image.fromarray(foot),(0,h-300))
    l,t,r,b = trim
    m = m.crop((l,t,w-r,h-b)).resize((w,h),Image.Resampling.LANCZOS)
    paste(aisles,(u,v),detail(m))
side('is2',480,900,.969,[(33,40),(345,40),(362,592),(32,599)],588,1020,8,8,(18,23,28,17),[
    ([(165,190),(265,198),(266,270),(174,294)],-93,-49),
    ([(295,191),(397,192),(404,263),(293,294)],5,-70),
    ([(226,144),(314,106),(336,302),(228,300)],89,-106)])
side('is5',390,680,1.086,[(44,50),(334,50),(345,574),(46,577)],660,1160,612,8,(20,23,18,20))
side('is7',410,800,.829,[(12,48),(298,48),(318,606),(16,606)],644,1200,1288,8,(27,40,22,107),[
    ([(79,162),(122,162),(123,219),(79,219)],58,-3),
    ([(316,108),(395,101),(448,214),(334,216)],82,-1),
    ([(302,112),(399,181),(443,220),(320,221)],-134,-19)])
side('is2',560,470,2.333,[(66,109),(389,95),(415,540),(67,569)],272,384,1952,8,(10,11,12,11))
side('is5',440,370,1.96,[(92,98),(403,98),(403,538),(92,538)],392,544,8,1044,(16,12,13,18))
side('josef',330,680,1.284,[(75,86),(381,76),(396,558),(53,571)],640,944,420,1192,(10,15,17,32),[
    ([(214,170),(299,85),(329,95),(391,158),(381,190),(409,225),(370,290),(248,290)],4,-193),
    ([(492,224),(538,224),(549,289),(491,288)],46,-6)])
side('frauen',430,570,.845,[(97,60),(372,97),(382,500),(50,444)],816,1152,1080,1232,(22,10,76,73),[
    ([(283,259),(329,197),(308,148),(433,43),(556,151),(493,258)],-12,-246),
    ([(0,203),(46,213),(54,273),(0,260)],151,-20),
    ([(49,141),(80,139),(101,265),(44,269)],90,48)])
# Register the two close views to the earlier, more evenly lit photographs.
# Use the latter at the veiled cross at the foot and near the furniture.
fine = Image.new('RGB',(2400,2688))
fine.paste(aisles.crop((0,0,2304,1184)))
fine.paste(aisles.crop((0,1040,410,1620)),(0,1040))
fine.paste(aisles.crop((1280,1184,1940,1216)),(1280,1184))

def register(name, points, old, size, xy):
    w,h = size
    base = aisles.crop(old).resize(size, Image.Resampling.LANCZOS)
    close = crop(name, points, size, 480)
    flow = cv2.calcOpticalFlowFarneback(gray(base),gray(close),None,.5,5,53,5,7,1.5,0)
    grid = np.indices((h,w),dtype=np.float32)[::-1].transpose(1,2,0)
    other = cv2.remap(np.asarray(close),grid+flow,None,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    a,b = np.float32(base), np.float32(other)
    # Match low frequencies to the reference to suppress uneven glare.
    diff = b-blur(b)-(a-blur(a))
    weight = np.clip(1-blur(np.abs(diff).mean(axis=2))/28,0,1)
    x,y = grid[:,:,0]/w, grid[:,:,1]/h
    edge = np.clip(np.minimum.reduce([x,1-x,y,.76-y])/.065,0,1)
    delta = .85*diff + .12*(blur(b)-blur(a))
    rgb = np.clip(a + (edge * weight)[:,:,None]*delta,0,255)
    paste(fine,xy,Image.fromarray(np.uint8(rgb)))

register('joseph',[(126,176),(351,157),(364,518),(115,528)],(420,1192,1060,2136),(896,1320),(420,1232))
register('sun',[(109,71),(357,102),(400,481),(101,463)],(1080,1232,1896,2384),(1032,1440),(1336,1232))
encode(fine,'aisles')
