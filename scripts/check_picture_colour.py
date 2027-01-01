"""python -I scripts/check_picture_colour.py [basisu] [--proofs]
Compare registered colour fields of paired pictures. A block is 32 device
pixels of the displayed image at its transition distance. Compare linear
light means in D65 Lab. --proofs redraws both small press photos from the
shipped high-resolution crops (requires ImageMagick with WebP).
"""
from pathlib import Path
import subprocess
import re
import sys
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
proofs = root/'src/geometry/proofs.webp'
photos = root/'public/data/prints'
posters = ['holbein','museum']
focal = 1080/np.tan(np.deg2rad(31))


def lab(rgb):
    xyz = rgb @ np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/[.9505,1,1.089]
    f = np.where(xyz > .008856,np.cbrt(xyz),7.787*xyz+16/116)
    return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],axis=-1)


def fields(image, size, registration):
    table = np.arange(256,dtype=np.float32)/255
    table = np.where(table > .04045,((table+.055)/1.055)**2.4,table/12.92)
    channels=[]
    for plane in image.convert('RGB').split():
        linear=table[np.array(plane)]
        plane = Image.fromarray(linear)
        if registration and plane.size != registration:
            plane = plane.resize(registration, Image.Resampling.BOX)
        channels.append(np.array(plane.resize(size, Image.Resampling.BOX)))
    return lab(np.stack(channels,axis=-1))


def compare(name,small,large,screen):
    size = tuple(max(1,round(x/32)) for x in screen)
    # Use identical block boundaries when the proof is an exact mip.
    reg = small.size if large.size == tuple(n*8 for n in small.size) else None
    delta=np.linalg.norm(fields(small,size,reg)-fields(large,size,reg),axis=-1)
    median,p95=np.percentile(delta,[50,95])
    print(name,delta.size,round(median,3),round(p95,3),sep='\t')
    return median<=1.5 and p95<=3


def refresh():
    args=['magick']
    for name in posters:
        args += ['(',photos/(name+'.webp'),'-colorspace','RGB','-filter','Box',
                 '-resize','300x420!','-colorspace','sRGB',')']
    subprocess.run([*args,'+append','-quality','94',proofs],check=True)




def hall_previews(write):
    # Spares a full decode of three large sheets before entering the hall.
    # The shader takes UVs in the same order, measured up from the foot.
    success=True
    for stem,tiles in [('dom', [('dom-icons',200,128), ('dom-chapel',128,154), ('dom-print',256,510)]),
                       ('prunksaal', [('prunksaal/print',256,176)])]:
        file=root/f'public/data/{stem}-preview.webp'
        if write:
            args=['magick']
            for key,w,h in reversed(tiles):
                args += ['(',root/f'public/data/{key}.webp','-colorspace','RGB','-filter','Box',
                         '-resize',f'{w}x{h}!','-colorspace','sRGB',')']
            subprocess.run([*args,'-gravity','West','-append','-define','webp:lossless=true',file],check=True)
        image=Image.open(file)
        y=image.height
        for key,w,h in tiles:
            y-=h
            high=Image.open(root/f'public/data/{key}.webp')
            success &= compare(key,image.crop((0,y,w,y+h)),high,(w*4,h*4))
        assert y==0
    return success


def cathedral():
    # Use exactly the sheet cuts and the 24 x 36 fields of dom_far.py.
    from check_shop_colour import unpack
    sheet=Image.open(root/'public/data/dom-pictures.jpg')
    W,H=sheet.size
    places={n:[float(v) for v in p.split(',')] for n,p in
            re.findall(r'(\w+): \[([\d., ]+)\]', (root/'src/geometry/dom/sheet.ts').read_text())}
    cuts=re.findall(r"\['(\w+)', (choir|aisles), (\d+), (\d+), (\d+), (\d+)\]", (root/'src/render/domDetail.ts').read_text())
    assert len(cuts)>=9
    result=True
    for key in ('choir','aisles'):
        fine=Image.fromarray(unpack(root/f'public/data/dom-{key}.ktx2'))
        for name,source,*rect in cuts:
            if source != key:
                continue
            x,y,w,h=map(int,rect)
            l,b,r,t=places[name]
            small=sheet.crop((round(l*W),round((1-t)*H),round(r*W),round((1-b)*H)))
            result &= compare(name, small, fine.crop((x,y,x+w,y+h)), (24*32,36*32))
    return result


if __name__ == '__main__':
    sys.path.insert(0,str(root/'scripts'))

    if '--proofs' in sys.argv:
        refresh()
    print('picture\tblocks\tmedian Lab\tp95 Lab')
    passing=hall_previews('--previews' in sys.argv)
    proof=Image.open(proofs)
    for i,name in enumerate(posters):
        large=Image.open(photos/(name+'.webp'))
        small=proof.crop((i*300,0,(i+1)*300,420))
        # The press blends from 4 to 8 m. Check the widest face at the
        # centre of the transition, including the actual picture height.
        screen=(1.293*focal/6,2.5*focal/6*(442 if i==0 else 301)/420)
        passing &= compare(name,small,large,screen)
    if len(sys.argv)>1 and not sys.argv[1].startswith('--'):
        passing &= cathedral()
    sys.exit(0 if passing else 1)

