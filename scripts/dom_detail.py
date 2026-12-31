"""python -I scripts/dom_detail.py <originals folder> <basisu>
Use original Commons files named as in reference/photos/dom-inside/credits.json,
including hoch3.jpg and bwag.jpg (full size) and dom.jpg (1920 px). The small sheet remains the fallback.
Needs Pillow, numpy and OpenCV. Keep the texture rectangles in domDetail.ts in sync.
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
high = Image.new('RGB',(960,1920))
paste(high,(16,8),detail(m))
paste(high,(16,1560),detail(crop('hoch3',[(377,271),(529,269),(532,376),(378,378)],(512,336),960)))
encode(high,'choir')

# The same perspective cuts as in dom_pictures.py, before the reduction to web size.
aisles = Image.new('RGB',(2304,2400))
fallback = Image.open(root/'public/data/dom-pictures.jpg')
def side(name,x,y,f,points,w,h,u,v,foot=None):
    m = crop(name,[(x+i/f,y+j/f) for i,j in points],(w,h))
    if foot:
        # Retain the existing retouch behind the tabernacles, fading to it only
        # where the foreground furniture hides the painting in both photographs.
        base = fallback.crop(foot).resize((w,h), Image.Resampling.BICUBIC)
        ramp = np.clip((np.arange(h)/h-.68)/.07,0,1)
        mask = Image.fromarray(np.uint8(255*ramp[:,None])).resize((w,h))
        m = Image.composite(base,m,mask)
    paste(aisles,(u,v),detail(m))
side('is2',480,900,.969,[(33,40),(345,40),(362,592),(32,599)],588,1020,8,8,(980, 4, 1420, 764))
side('is5',390,680,1.086,[(44,50),(334,50),(345,574),(46,577)],660,1160,612,8)
side('is7',410,800,.829,[(12,48),(298,48),(318,606),(16,606)],644,1200,1288,8,(532, 4, 972, 824))
side('is2',560,470,2.333,[(66,109),(389,95),(415,540),(67,569)],272,384,1952,8)
side('is5',440,370,1.96,[(92,98),(403,98),(403,538),(92,538)],392,544,8,1044)
side('josef',330,680,1.284,[(75,86),(381,76),(396,558),(53,571)],640,944,420,1192,(4, 872, 464, 1552))
side('frauen',430,570,.845,[(97,60),(372,97),(382,500),(50,444)],816,1152,1080,1232,(472, 872, 912, 1492))
encode(aisles,'aisles')
