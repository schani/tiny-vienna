"""python -I scripts/check_shop_lamps.py /path/to/basisu [--pack] [slug ...]

Regenerate the emissive volume from the room meshes. Check its addresses,
the 13:00 exposure of lamps against adjacent surfaces and the unchanged
night and non-emitting colours on the central pinhole of every capture.
--pack refreshes the unused tail of range.webp without tracing a room.
"""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_shop_switch import root, shader, unpack
from pack_interior_depth import encode_exact

probe = '#version 300 es\nprecision highp float; precision highp int;\n' + shader + """
out vec4 result;
void main(){
  ivec2 pixel=ivec2(gl_FragCoord.xy);
  vec2 pos=gl_FragCoord.xy/vec2(1350.,840.);
  vec3 size=iSize[0].xyz;
  float z=iRead(pixel+ivec2(270,168),0,size.z);
  vec2 slope=(pos-vec2(.5,iSize[0].w))*size.xy/size.z;
  ivec2 sampleAt=ivec2(270+pixel.x,1007-pixel.y);
  vec3 c=texelFetch(iLight,ivec3(sampleAt,0),0).rgb;
  c*=c;
  vec3 day=iPaneRadiance(c,0,pos,slope,z,0.);
  vec3 lamp=texelFetch(iLight,ivec3(sampleAt,2),0).rgb;
  lamp*=lamp;
  vec3 night=iPaneRadiance(lamp,0,pos,slope,z,1.);
  vec3 old=lamp*1.08;
  vec3 b=max(vec3(0.),old-.76);
  old+=b/(1.+b*4.)-b;
  vec4 bounds=iBounds[0];
  vec2 uv=(pos+slope*z/size.xy-bounds.xy)/(bounds.zw-bounds.xy);
  vec3 point=vec3(uv,z/size.z);
  bool source=iLampCell(0,ivec3(point*vec3(256.,128.,256.)))>0.;
  bool changed=any(greaterThan(abs(night-old),vec3(.00001)))||
      (iLampWeight(0,point)==0.&&any(greaterThan(abs(day-c*.34),vec3(.00001))));
  vec3 weights=vec3(.2126,.7152,.0722);
  result=vec4(dot(day,weights),dot(c,weights),source?1.:0.,changed?1.:0.);
}
"""


def measure(folder, room, pack):
    slug = room['slug']
    base = root/'public/data/interiors'/slug
    path = base/'range.webp'
    depth = np.array(Image.open(path).convert('L'))
    source = 'diglas' if slug.startswith('diglas-') else slug
    mask = np.fromfile(folder/(source+'.bin'), 'u1').reshape(48,1536)
    if not np.array_equal(depth[1248:,384:], mask):
        if not pack:
            raise ValueError(slug+' has a stale lamp volume')
        depth[1248:,384:] = mask
        path.write_bytes(encode_exact(depth))
    inputs = folder/'captures'
    with inputs.open('wb') as f:
        f.write(depth.tobytes())
        f.seek(5*1920*1296)
        for phase in ['day','lamp']:
            f.write(unpack(base/(phase+'.ktx2')).tobytes())
        f.seek(3*1920*1200*3,1)
        f.write(np.array([room['w'],room['h'],room['d'],(1.68-room['sill'])/room['h'],
                          *room['bounds'],1,0,room['sill'],room['top']-room['sill']],dtype='f4').tobytes())
        f.write(bytes(288*4))
    raw=subprocess.check_output([folder/'probe','1350','840',inputs],input=probe.encode())
    day,original,lit,changed=np.frombuffer(raw,'u1').reshape(840,1350,4).transpose(2,0,1)
    if changed.any():
        raise ValueError(slug+' changed night or non-emitting surfaces')
    # Use the upper quartile in a band around each visible lamp as a
    # conservative surrounding brightness, excluding the light itself.
    source=(lit>0)&(original>128)
    def spread(radius):
        return np.asarray(Image.fromarray(source).filter(ImageFilter.MaxFilter(2*radius+1)))
    adjacent=spread(6)&~spread(1)&(lit==0)&(original>0)
    if not source.any() or not adjacent.any():
        raise ValueError(slug+" has no measurable lamp or surrounding surface")
    wall=np.percentile(day[adjacent],75)
    ratio=np.median(day[source])/max(1,wall)
    print(slug,int(source.sum()),round(ratio,2),flush=True)
    return ratio>=1.5


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('basisu', help='absolute path to the Basis Universal decoder')
    parser.add_argument('shops',nargs='*')
    parser.add_argument('--pack',action='store_true')
    opt=parser.parse_intermixed_args()
    rooms=json.loads((root/'src/geometry/interiors.json').read_text())
    if opt.shops:
        rooms=[r for r in rooms if r['slug'] in opt.shops]
        if {r['slug'] for r in rooms}!=set(opt.shops):
            parser.error('Unknown shop')
    os.environ.update(EGL_PLATFORM='surfaceless',LIBGL_ALWAYS_SOFTWARE='1',LP_NUM_THREADS='2')
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp)
        subprocess.run(['node','scripts/shop_emitters.mjs',folder,*opt.shops],cwd=root,check=True)
        subprocess.run(['cc',root/'scripts/room_probe.c','-o',folder/'probe','-lEGL','-lGLESv2'],check=True)
        failed=[r['slug'] for r in rooms if not measure(folder,r,opt.pack)]
        if failed:
            raise SystemExit('Lamp contrast below 1.5 in '+', '.join(failed))


if __name__=='__main__':
    main()
