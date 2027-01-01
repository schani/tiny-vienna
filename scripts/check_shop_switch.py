"""python -I scripts/check_shop_switch.py /path/to/basisu [slug ...]
Render the shipping interior GLSL with the close capture absent and fully
loaded. View from the centre at 1.68 m, half way through its 1.55–2.35 m
crossfade. Compare the window only, before the common glass reflections.
Use 64 rays per 32-device-pixel block. Requires Mesa, EGL/GLES3 and cc.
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


def render(folder, room, light):
    w,h = room['w'],room['h']
    sill=room['sill']
    path=root/'public/data/interiors'/room['slug']
    detail=path/'detail'
    cards=gzip.decompress((detail/'cards.gz').read_bytes()) if room.get('cards',False) else bytes(1152+1920*96)
    inputs=folder/'captures'
    with inputs.open('wb') as f:
        f.write(gzip.decompress((path/'range.gz').read_bytes()))
        data=gzip.decompress((detail/'range.gz').read_bytes())
        tile=1920*1200
        for k in range(4):
            f.write(data[k*tile:(k+1)*tile])
            f.write(cards[1152:] if k==0 else bytes(1920*96))
        f.write(unpack(path/(light+'.ktx2')).tobytes())
        for k in range(4):
            f.write(unpack(detail/f'{light}{k}.ktx2').tobytes())
        f.write(np.array([w,h,room['d'],(1.68-sill)/h,*room['bounds'],1,int(room.get('cards',False)),sill,room['top']-sill],dtype='f4').tobytes())
        f.write(cards[:1152])
    step=4*distance/focal
    width=min(960, int(w/step)//8*8)
    bottom=max(sill,1.68-1080*distance/focal)
    height=int((min(room['top'],1.68+1080*distance/focal)-bottom)/step)//8*8
    frag = '#version 300 es\nprecision highp float; precision highp int;\n'+shader+f"""
    out vec4 result;
    void main(){{
      vec2 frame=vec2({room['projection'][0]},{room['projection'][1]});
      vec2 offset=(vec2(mod(gl_FragCoord.x,{width}.),gl_FragCoord.y)-vec2({width/2},0.))*{step};
      offset.y+={bottom}-1.70;
      vec2 pos=clamp(vec2(.5,(1.70-iRoom[0].z)/iRoom[0].w)+offset/frame,vec2(.0001),vec2(.9999));
      vec2 slope=(offset+vec2(0.,.02))/{distance}*iSize[0].xy/frame;
      float z;
      vec3 c=gl_FragCoord.x<{width}. ? iTrace(0,pos,slope,0.,0.,z) : iWindow(0,pos,slope,0.,0.,{distance},z);
      c*={1.08 if light=='lamp' else .34};
      vec3 bright=max(vec3(0.),c-.76);
      c+=bright/(1.+bright*4.)-bright;
      result=vec4(sqrt(max(c,vec3(0.))),1.);
    }}"""
    raw=subprocess.check_output([folder/'probe',str(width*2),str(height),inputs],input=frag.encode())
    rgb=np.frombuffer(raw,dtype='u1').reshape(height,width*2,4)[::-1,:,:3]
    if os.environ.get('SHOP_VIEWS'):
        Image.fromarray(rgb).save(Path(os.environ['SHOP_VIEWS'])/(room['slug']+'-'+light+'.png'))
    pair=np.stack(np.split((rgb/255.)**2,2,axis=1))
    median=np.median(lab(pair),axis=(1,2))
    fields=lab(pair.reshape(2,height//8,8,width//8,8,3).mean((2,4)))
    delta=np.linalg.norm(fields[1]-fields[0],axis=2)
    print(room['slug'],light,round(np.linalg.norm(median[1]-median[0]),3),
          round(np.percentile(delta,95),3),round(delta.mean(),3),delta.size,sep='\t',flush=True)


with tempfile.TemporaryDirectory() as temp:
    folder=Path(temp)
    subprocess.run(['cc',root/'scripts/room_probe.c','-o',folder/'probe','-lEGL','-lGLESv2'],check=True)
    os.environ.update(EGL_PLATFORM='surfaceless',LIBGL_ALWAYS_SOFTWARE='1',LP_NUM_THREADS='2')
    print('shop\tlight\tmedian shift\tp95 blocks\tmean blocks\tblocks')
    for room in json.loads((root/'src/geometry/interiors.json').read_text()):
        if len(sys.argv)<=2 or room['slug'] in sys.argv[2:]:
            for light in ('day','lamp'):
                render(folder,room,light)
