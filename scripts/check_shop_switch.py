"""python -I scripts/check_shop_switch.py /path/to/basisu [slug ...]
Render the shipping interior GLSL with the close capture absent and fully
loaded. View from the centre at 1.68 m, half way through its 1.55–2.35 m
crossfade. Compare the window only, before the common glass reflections.
Use 64 rays per 32-device-pixel block.
Add --motion for five quarter-pixel pan samples per window at walking height.
Report the mean absolute second difference in 8-bit luminance. A straight
edge moving at constant velocity has a linear ramp through a pixel. Sparkling
slivers alternate between foreground and background instead. Requires Mesa, EGL/GLES3 and cc.
"""
import gzip
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_shop_colour import unpack, root

shader = (root/'src/render/interiorShader.ts').read_text().split('/* glsl */ `')[1].split('`')[0]
shader = shader.replace('flat varying float vInterior;', 'const float vInterior=1.;')
start, end = map(float, re.search(r'1\.-smoothstep\(([\d.]+),([\d.]+),distance\)', shader[shader.index('vec3 iWindow('):]).groups())
distance = (start+end)/2
focal = 1080/np.tan(np.deg2rad(31))


def lab(linear):
    xyz = linear @ np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/[.9505,1,1.089]
    f = np.where(xyz > .008856, np.cbrt(xyz), 7.787*xyz+16/116)
    return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],axis=-1)


def source(room):
    src=shader
    if room.get('lateral'):
        extent,y,*front=room['lateral']
        for index in ('slot','view'):
            src=src.replace(f'iLateral[{index}]',f"vec3({float(extent)},{(y-room['sill'])/room['h']},{float(bool(front))})")
    return src


def motion(folder, inputs, room, light, slats):
    # Target the gaps beside the green garland at Stephansplatz. Elsewhere
    # sample across the shop, including the edges of both display cases.
    pharmacy = room['slug'] == 'feldapotheke'
    width, height = (160, 160) if pharmacy else (384, 128)
    for dist in (1.4, 3., 6.):
        eye = .96 if pharmacy else 0.
        step = dist/focal
        stride = 1 if pharmacy else max(1, int(min(room['w'], 2*dist)/(step*width)))
        frag = '#version 300 es\nprecision highp float; precision highp int;\n'+source(room)+f"""
        out vec4 result;
        void main(){{
          vec2 frame=vec2({room['projection'][0]},{room['projection'][1]});
          float phase=floor(gl_FragCoord.x/{width}.)*.25;
          vec2 ray=vec2((mod(gl_FragCoord.x,{width}.)-{width/2})*{stride}.+phase,gl_FragCoord.y-{height/2})/{focal};
          vec2 origin=vec2({eye},1.68)+{dist}*ray;
          vec2 pos=(origin-vec2(0.,iRoom[0].z))/frame+vec2(.5,0.);
          vec2 slope=ray*iSize[0].xy/frame;
          float z;
          vec3 c=iWindow(0,pos,slope,0.,0.,{dist},z);
          {slats(dist)}
          result=vec4(sqrt(max(c,vec3(0.))),1.);
        }}"""
        raw=subprocess.check_output([folder/'probe',str(width*5),str(height),inputs],input=frag.encode())
        frames=np.frombuffer(raw,dtype='u1').reshape(height,5,width,4)[...,:3]
        luma=frames @ np.array([.2126,.7152,.0722])
        error=np.abs(np.diff(luma,2,axis=1))
        print(room['slug'],light,dist,round(error.mean(),3),round(np.percentile(error,99),3),sep='\t',flush=True)
        if error.mean()>5:
            raise ValueError(f"{room['slug']} flickers at {dist} m in {light}")
        if pharmacy:
            # Also reject a smooth blank panel. Compare the projected blade
            # centres and joints at the measured depth, across all five frames.
            x=eye+(np.arange(width)+.5-width/2+np.arange(5)[:,None]*.25)*(dist+.723)/focal
            phase=np.abs((x-.155)/.051-np.round((x-.155)/.051))
            clear=(x>.84) & (x<1.08)  # Between the garland and the Nuxe card.
            if luma[:,(phase<.15) & clear].mean()-luma[:,(phase>.45) & clear].mean()<8:
                raise ValueError(f'Missing slat edges at {dist} m in {light}')


def captures(folder, room, light, rear=False):
    w,h = room['w'],room['h']
    sill=room['sill']
    path=root/'public/data/interiors'/room['slug']
    detail=path/'detail'
    if rear:
        path=path/'display'
    cards=gzip.decompress((detail/'cards.gz').read_bytes()) if room.get('cards',False) else bytes(1152+1920*96)
    prints = int(room.get('cards',False))
    if room.get('signs'):
        cards=gzip.decompress((detail/'signs.gz').read_bytes())
        prints = -int((np.frombuffer(cards[:1152],'<f4').reshape(-1,24)[:,7]>0).sum())
    if rear:
        shelves=json.loads(gzip.decompress((path/'goods.gz').read_bytes()))['shelves']
        cards=np.pad(np.array(shelves,dtype='f4'),(0,288-len(shelves))).tobytes()
    inputs=folder/'captures'
    with inputs.open('wb') as f:
        if (path/'range.webp').exists():
            f.write(np.asarray(Image.open(path/'range.webp').convert('L'), dtype=np.uint8).tobytes())
        else:
            f.write(gzip.decompress((path/'range.gz').read_bytes()))
        webp=(detail/'range0.webp').exists()
        if not webp and not rear:
            data=gzip.decompress((detail/'range.gz').read_bytes())
        tile=1920*1200
        for k in range(4):
            if rear:
                if k==0:
                    f.write(Image.open(path.parent/'range.webp').convert('L').tobytes())
                else:
                    f.seek(tile+1920*96,1)
                continue
            if webp:
                f.write(Image.open(detail/f'range{k}.webp').convert('L').tobytes())
            else:
                f.write(data[k*tile:(k+1)*tile])
            if prints<0:
                off=1152+k*1920*94
                f.write(bytes(1920)+cards[off:off+1920*94]+bytes(1920))
            else:
                f.write(cards[1152:] if k==0 else bytes(1920*96))
        f.write(unpack(path/(light+'.ktx2')).tobytes())
        for k in range(4):
            if rear:
                if k==0:
                    f.write(unpack(path.parent/(light+'.ktx2')).tobytes())
                elif k==1:
                    f.write(unpack(path/'paper.ktx2').tobytes())
                else:
                    f.seek(1920*1200*3,1)
                continue
            f.write(unpack(detail/f'{light}{k}.ktx2').tobytes())
        f.write(np.array([w,h,room['d'],(1.68-sill)/h,*room['bounds'],1,prints,sill,room['top']-sill],dtype='f4').tobytes())
        f.write(cards[:1152])
    return inputs


def render(folder, room, light):
    if room.get('display'):
        from check_shop_fragments import display_motion, display_pair
        if '--motion' in sys.argv:
            return display_motion(folder,room,light)
        pair=display_pair(folder,room,light)
        return compare(room,light,np.concatenate(pair,axis=1))
    inputs = captures(folder, room, light)
    w, sill = room['w'], room['sill']

    def screen(d):
        if room['slug'] != 'feldapotheke':
            return ''
        return f'c=iSlatsAt(c,origin,slope,{int(light=="lamp")}.,{1.4142*(d+.723)/focal},z);'
    if '--motion' in sys.argv:
        motion(folder,inputs,room,light,screen)
        return
    step=4*distance/focal
    width=min(960, int(w/step)//8*8)
    bottom=max(sill,1.68-1080*distance/focal)
    height=int((min(room['top'],1.68+1080*distance/focal)-bottom)/step)//8*8
    frag = '#version 300 es\nprecision highp float; precision highp int;\n'+source(room)+f"""
    out vec4 result;
    void main(){{
      vec2 frame=vec2({room['projection'][0]},{room['projection'][1]});
      vec2 offset=(vec2(mod(gl_FragCoord.x,{width}.),gl_FragCoord.y)-vec2({width/2},0.))*{step};
      offset.y+={bottom}-1.70;
      vec2 pos=clamp(vec2(.5,(1.70-iRoom[0].z)/iRoom[0].w)+offset/frame,vec2(.0001),vec2(.9999));
      vec2 slope=(offset+vec2(0.,.02))/{distance}*iSize[0].xy/frame;
      float z;
      vec3 c=gl_FragCoord.x<{width}. ? iTrace(0,pos,slope,0.,0.,z) : iWindow(0,pos,slope,0.,0.,{distance},z);
      vec2 origin=offset+vec2(0.,1.70);
      {screen(distance)}
      c*={1.08 if light=='lamp' else .34};
      vec3 bright=max(vec3(0.),c-.76);
      c+=bright/(1.+bright*4.)-bright;
      result=vec4(sqrt(max(c,vec3(0.))),1.);
    }}"""
    raw=subprocess.check_output([folder/'probe',str(width*2),str(height),inputs],input=frag.encode())
    rgb=np.frombuffer(raw,dtype='u1').reshape(height,width*2,4)[::-1,:,:3]
    compare(room,light,rgb)


def compare(room,light,rgb):
    height,width=rgb.shape[0],rgb.shape[1]//2
    if os.environ.get('SHOP_VIEWS'):
        Image.fromarray(rgb).save(Path(os.environ['SHOP_VIEWS'])/(room['slug']+'-'+light+'.png'))
    pair=np.stack(np.split((rgb/255.)**2,2,axis=1))
    median=np.median(lab(pair),axis=(1,2))
    fields=lab(pair.reshape(2,height//8,8,width//8,8,3).mean((2,4)))
    delta=np.linalg.norm(fields[1]-fields[0],axis=2)
    print(room['slug'],light,round(np.linalg.norm(median[1]-median[0]),3),
          round(np.percentile(delta,95),3),round(delta.mean(),3),delta.size,sep='\t',flush=True)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as temp:
        folder=Path(temp)
        subprocess.run(['cc',root/'scripts/room_probe.c','-o',folder/'probe','-lEGL','-lGLESv2'],check=True)
        os.environ.update(EGL_PLATFORM='surfaceless',LIBGL_ALWAYS_SOFTWARE='1',LP_NUM_THREADS='2')
        slugs=[s for s in sys.argv[2:] if s!='--motion']
        print('shop\tlight\tdistance\tmean acceleration\tp99' if '--motion' in sys.argv else 'shop\tlight\tmedian shift\tp95 blocks\tmean blocks\tblocks')
        for room in json.loads((root/'src/geometry/interiors.json').read_text()):
            if not slugs or room['slug'] in slugs:
                for light in ('day','lamp'):
                    render(folder,room,light)
