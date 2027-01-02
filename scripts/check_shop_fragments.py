"""python -I scripts/check_shop_fragments.py /path/to/basisu [--lamp] [--oblique] [slug ...]

Probe the actual packed rooms through the walking shader at an eye height
of 1.68 m. Count isolated high-contrast fragments at depth discontinuities.
Each flag is a visible pixel with at most two similar neighbours in its
3x3 footprint, in both luminance (32/255) and depth (15 cm). Thin real
edges may score too, so compare fixed views and inspect the masks. This
isolates the captures, excluding runtime blinds and street reflections.
With --oblique, face the centre from 1.5 m out and 1.5 m to either
side (45 degrees). Report each side separately. A second mask identifies
longer serrations where a narrow tongue crosses a depth and colour edge.
Physical tassels and furniture can trigger this too. Inspect both views.
Use --walk for 20 steps between the two sides and signed luminance
change on reprojected hits at matching depths.
Use --coverage to rank 45-degree views on both sides by the share
of rays without a 4 cm depth match or with disagreement exceeding
4 cm between the nearest two samples. Count the union once. Within
holes, outside denotes the subset beyond every source camera.
Use --rims to include shelf undersides. For near displays, set SHOP_DISPLAY
to the output directory of node scripts/probe_shop_display.mjs slug folder.
Set SHOP_VIEWS to an existing directory to inspect the render and mask.
"""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_shop_switch import captures, root, shader


def view(folder, inputs, eye, oblique=False, foreground=None, distance=None, full=False, room=None, coverage=False):
    width, height = 900, 480
    # In facade space the horizontal unit vectors for forward/right
    # are (-s,1) and (1,s), each divided by sqrt(2). Divide by the
    # forward component to intersect the plane. Never trace behind it.
    distance = distance or (1.5 if oblique else .65)
    camera = '' if not oblique else f'''
      float s={eye}/{distance}, forward=1.+s*slope.x;
      if(forward<.05){{result=vec4(0.);return;}}
      slope=vec2(slope.x-s,slope.y*sqrt(1.+s*s))/forward;'''
    frame = f"vec2({room['projection'][0]},{room['projection'][1]})" if room else 'iSize[0].xy'
    frag = '#version 300 es\nprecision highp float; precision highp int;\n' + shader + f"""
    out vec4 result;
    void main(){{
      vec2 slope=(gl_FragCoord.xy-vec2({width/2},{height/2}))/450.;
      {camera}
      vec2 origin=vec2({eye},1.68);
      vec2 at=origin+{distance}*slope;
      vec2 pos=(at-vec2(0.,1.70))/{frame}+vec2(.5,(1.70-iRoom[0].z)/iRoom[0].w);
      slope*=iSize[0].xy/{frame};
      if(at.y<iRoom[0].z||at.y>iRoom[0].z+iRoom[0].w){{result=vec4(0.);return;}}
      if(any(lessThan(pos,vec2(0.)))||any(greaterThan(pos,vec2(1.)))){{result=vec4(0.);return;}}
      float z;
      vec3 c=iWindow(0,pos,slope,0.,0.,{distance},z);
      result=vec4(sqrt(max(c,vec3(0.))),sqrt(max(z,0.)/iSize[0].z));
    }}"""
    if room and room.get('lateral'):
        extent,eye_height,*front=room['lateral']
        uv_height=(eye_height-room['sill'])/room['h']
        for index in ('slot','view'):
            frag=frag.replace(f'iLateral[{index}]',f'vec3({float(extent)},{uv_height},{float(bool(front))})')
    if coverage:
        frag = coverage_shader(frag,distance)
    if full:
        frag = frag.replace(f'iWindow(0,pos,slope,0.,0.,{distance},z)', 'iTraceLayer(1,0,pos,slope,0.,0.,z)')
    if foreground:
        # Pack the production mesh pass into two unused camera layers.
        # room_probe reads bottom-up RGB and square-root axial depth.
        pixels = np.fromfile(foreground,dtype='u1').reshape(height,width,4)[::-1]
        with inputs.open('r+b') as f:
            f.seek(3*1920*1296)
            f.write(np.pad(pixels[:,:,3],((0,0),(0,1920-width))).tobytes())
            f.seek(5*1920*1296+3*1920*1200*3)
            f.write(np.pad(pixels[:,:,:3],((0,0),(0,1920-width),(0,0))).tobytes())
        frag = frag.replace(f'vec3 c=iWindow(0,pos,slope,0.,0.,{distance},z);', """
          ivec2 cell=ivec2(gl_FragCoord.xy);
          z=iRead(cell,3,iSize[0].z);
          vec3 c=texelFetch(iLight,ivec3(cell,6),0).rgb;
          if(z>0.)c*=c;
          else c=iTrace(0,pos,slope,0.,0.,z);
          c=iShelf(c,1,0,pos,slope,z,0.);""")
    raw = subprocess.check_output([folder/'probe', str(width), str(height), inputs], input=frag.encode())
    return np.frombuffer(raw, dtype='u1').reshape(height, width, 4)[::-1].copy()


def coverage_shader(frag, distance):
    """Instrument all 25, 27 or 28 projected depth tests, including cameras the
    production colour loop would have skipped after an early match.
    R = no pinhole can see the hit within 4 cm. G = the two closest
    samples to the hit differ by over 4 cm or there is only one camera.
    B = the ray left every camera. Do not flag a visible foreground
    object just because an unrelated pinhole sees an occluder.
    """
    start = frag.index('  vec4 sum=vec4(0.);',frag.index('vec3 iTraceLayer('))
    end = frag.index('\n}', start)
    frag = frag[:start] + """
      vec2 error=vec2(1e4), samples=vec2(-1.);
      for(int n=0;n<(iFrontal?28:iSides?27:25);n++){
        ivec2 ij=ivec2(n%5,n/5);
        vec2 q=n<25?uv+(a-iK(ij))*(hit/(D+hit)):
          uv+(side-vec2(n==25?-extent:n==26?extent:0.,0.)/size.xy)*(hit/(iSideD+hit));
        if(any(lessThan(q,vec2(0)))||any(greaterThanEqual(q,vec2(1))))continue;
        float z=iRead(iPixel(q,ij),slot,D);
        if(z<=0.)continue;
        float e=abs(z-hit);
        if(e<error.x){error=vec2(e,error.x);samples=vec2(z,samples.x);}
        else if(e<error.y){error.y=e;samples.y=z;}
      }
      return vec3(error.x>.04,abs(samples.x-samples.y)>.04,samples.x<0.);
    """ + frag[end:]
    frag = frag.replace(f'iWindow(0,pos,slope,0.,0.,{distance},z)','iTrace(0,pos,slope,0.,0.,z)')
    return frag.replace('sqrt(max(z,0.)/iSize[0].z)','1.')


def coverage_probe(folder, rooms):
    from PIL import Image
    import gzip
    rows=[]
    for room in rooms:
        slug=room['slug']
        path=root/'public/data/interiors'/slug
        data=folder/'ranges'
        with data.open('wb') as f:
            if (path/'range.webp').exists():
                f.write(Image.open(path/'range.webp').convert('L').tobytes())
            else:
                f.write(gzip.decompress((path/'range.gz').read_bytes()))
            # The GLES runner expects four more layers and five RGB
            # images, but the diagnostic actually reads only layer 0.
            f.seek(5*1920*(1296+1200*3))
            w,h,sill=room['w'],room['h'],room['sill']
            f.write(np.array([w,h,room['d'],(1.68-sill)/h,*room['bounds'],1,0,sill,room['top']-sill],dtype='f4').tobytes())
            f.write(bytes(1152))
        counts=[]
        for eye in (-1.5,1.5):
            result=view(folder,data,eye,True,room=room,coverage=True)
            hole,split,outside,visible=(result>0).transpose(2,0,1)
            if not visible.any():
                raise ValueError(slug+' empty projection')
            flags=hole|split
            counts.append(np.array([visible.sum(),flags.sum(),hole.sum(),outside.sum(),split.sum()]))
            if os.environ.get('SHOP_VIEWS'):
                rgb=np.zeros_like(result[:,:,:3])
                rgb[visible]=[45,45,45]
                rgb[split]=[255,179,44]
                rgb[hole]=[236,39,82]
                rgb[outside]=[69,156,255]
                Image.fromarray(rgb).save(Path(os.environ['SHOP_VIEWS'])/f'{slug}-{eye}.coverage.png')
        area,flagged,holes,rim,split=sum(counts)
        rows.append((100*flagged/area,slug,*(100*c[1]/c[0] for c in counts),100*holes/area,100*rim/area,100*split/area,area))
    print('flagged%\tshop\tleft%\tright%\tholes%\toutside%\tsplit%\tpixels')
    for score,slug,left,right,holes,rim,split,area in sorted(rows,reverse=True):
        print(f'{score:.3f}',slug,*(f'{n:.3f}' for n in (left,right,holes,rim,split)),area,sep='\t')


def fragments(image, depth):
    rgb = image[:, :, :3].astype('f')
    y = rgb @ np.array([.2126, .7152, .0722], dtype='f')
    z = (image[:, :, 3].astype('f') / 255)**2 * depth

    def isolated(field, threshold, depth_only=False):
        windows = np.lib.stride_tricks.sliding_window_view(field, (3, 3))
        same = abs(windows - field[1:-1, 1:-1, None, None]) < threshold
        return (same.sum((2, 3)) <= 3) & ((windows.min((2, 3)) > 0) if depth_only else True)

    return np.pad(isolated(y, 32) & isolated(z, .15, depth_only=True), 1)


def serrations(image, depth):
    y = image[:, :, :3].astype('f') @ np.array([.2126, .7152, .0722], dtype='f')
    z = (image[:, :, 3].astype('f') / 255)**2 * depth
    torn = np.zeros_like(y, dtype=bool)
    for dy, dx in [(0, 3), (3, 0), (0, 6), (6, 0)]:
        def neighbours(field):
            return np.roll(field, (dy, dx), (0, 1)), np.roll(field, (-dy, -dx), (0, 1))
        hi, lo = neighbours(z)
        a, b = neighbours(y)
        torn |= ((np.minimum(hi, lo) > 0) & (z > 0) & (abs(hi-lo) < .10) &
                 (abs(z-(hi+lo)*.5) > .22) & (abs(a-b) < 20) & (abs(y-(a+b)*.5) > 35))
    torn[:6] = torn[-6:] = False
    torn[:, :6] = torn[:, -6:] = False
    return torn


def lower_rims(image, depth):
    """Broken horizontal rims, including the tiny bright and dark streaks
    under boxes that survive a lone-pixel test. Search the lower side of
    the near surface for a depth transition; require disagreement with the
    local linear continuation of that contour, or a luminance overshoot
    between two surfaces. The latter also catches streaks with valid depth.
    """
    y = image[:, :, :3].astype('f') @ np.array([.2126,.7152,.0722],dtype='f')
    z = (image[:, :, 3].astype('f') / 255)**2 * depth
    up, down = np.roll(z,2,0), np.roll(z,-2,0)
    edge = (abs(down-up) > .14) & (np.minimum(up,down) > 0)
    a,b = np.roll(y,2,0), np.roll(y,-2,0)
    streak = (y < np.minimum(a,b)-23) | (y > np.maximum(a,b)+23)
    # Horizontal neighbours on the same surface disagree with this
    # pixel's depth. Suppress isolated verticals and sloping silhouettes.
    left,right = np.roll(z,2,1), np.roll(z,-2,1)
    chip = (abs(left-right)<.075) & (abs(z-(left+right)*.5)>.14)
    mask = edge & (streak | chip)
    mask[:2] = mask[-2:] = False
    mask[:,:2] = mask[:,-2:] = False
    return mask


def display_pass(folder, room, mode=''):
    name=room['slug']
    output=folder/(name+mode)
    if not output.exists():
        output.mkdir()
        # The GLES reader uses Mesa surfaceless EGL. Chromium creates its own
        # context and must not inherit that backend selection.
        env = dict(os.environ, BASISU=str(Path(sys.argv[1]).absolute()))
        for key in ('EGL_PLATFORM', 'LIBGL_ALWAYS_SOFTWARE'):
            env.pop(key, None)
        subprocess.run(['node',root/'scripts/probe_shop_display.mjs',name,output,mode],
                           check=True, cwd=root, stdout=subprocess.DEVNULL,
                           env=env)
    return output


def display_pair(folder, room, light):
    output=display_pass(folder,room,'--switch')
    inputs=captures(folder,room,light,True)
    foreground=output/(room['slug']+'-'+light+'-switch.rgba')
    far=view(folder,inputs,0.,distance=11.5,full=True,room=room)
    near=view(folder,inputs,0.,distance=11.5,foreground=foreground,room=room)
    y,x=np.where((far[:,:,3]>0)&(near[:,:,3]>0))
    if not len(x):
        raise ValueError('Missing display '+room['slug'])
    pair=np.stack([far,near])[:,y.min():y.max()+1,x.min():x.max()+1,:3]
    return pair[:, :pair.shape[1]//8*8, :pair.shape[2]//8*8]


def display_motion(folder,room,light):
    output=display_pass(folder,room,'--motion')
    inputs=captures(folder,room,light,True)
    for d in (1.4,3.,6.):
        frames=[]
        for i in range(-2,3):
            foreground=output/f"{room['slug']}-{light}-pan-{d:g}-{i}.rgba"
            frames.append(view(folder,inputs,i*.25*d/450,distance=d,foreground=foreground,room=room))
        data=np.stack(frames)
        luma=data[:,:,:,:3].astype('f')@np.array([.2126,.7152,.0722],dtype='f')
        moving=np.abs(np.diff(luma,2,axis=0))[:,(data[:,:,:,3]>0).all(axis=0)]
        print(room['slug'],light,d,round(moving.mean(),3),round(np.percentile(moving,99),3),sep='\t',flush=True)
        if not moving.size or moving.mean()>5:
            raise ValueError(f"{room['slug']} unstable at {d} m in {light}")


def walk_audit(folder, inputs, room, light):
    """Twenty equal changes of view direction across the pane, looking
    towards its centre. Track actual first hits between frames. Exclude
    occlusions from luminance statistics, but report how many rays
    survived. The saved frames also show changes of visibility."""
    from PIL import ImageDraw
    slug=room['slug']
    previous=None
    album=Image.new('RGB',(7*264,3*216),'#141414')
    draw=ImageDraw.Draw(album)
    v,u=np.mgrid[0:480,0:900].astype('f')
    u=(u+.5-450)/450
    v=(240-v-.5)/450
    for step in range(21):
        angle=-45+4.5*step
        t=float(np.tan(np.deg2rad(angle)))
        eye=t*1.5
        image=view(folder,inputs,eye,True,room=room)
        depth=(image[:,:,3].astype('f')/255)**2*room['d']
        y=image[:,:,:3].astype('f')@np.array([.2126,.7152,.0722],dtype='f')
        mask=depth>0
        if not mask.any():
            raise ValueError(slug+' invisible at '+str(angle))
        if previous is not None:
            old_t,old_z,old_y=previous
            # Recover the point in the measured shop frame. Its depth
            # lies along the facade normal, not along the eye ray.
            dz=1.5+depth
            den=np.maximum(.01,1+t*u)
            x=eye+dz*(u-t)/den
            h=dz*v*np.sqrt(1+t*t)/den
            dx=x-old_t*1.5
            k=np.maximum(.01,dz-old_t*dx)
            col=np.floor(450+450*(dx+old_t*dz)/k).astype(int)
            row=np.floor(240-450*h*np.sqrt(1+old_t**2)/k).astype(int)
            valid=mask&(row>=0)&(row<480)&(col>=0)&(col<900)
            qq=(row[valid],col[valid])
            seen=(old_z[qq]>0)&(abs(old_z[qq]-depth[valid])<.08)
            error=y[valid][seen]-old_y[qq][seen]
            if not len(error):
                raise ValueError('No matching rays')
            print(slug,light,angle,len(error),round(float(error.mean()),3),
                  round(float(abs(error).mean()),3), round(float(np.percentile(abs(error),95)),3),sep='\t',flush=True)
        previous=t,depth,y
        if os.environ.get('SHOP_VIEWS'):
            name=Path(os.environ['SHOP_VIEWS'])/f'{slug}-{light}-walk'
            im=Image.fromarray(image[:,:,:3])
            im.save(str(name)+f'-{step:02d}.png')
            a,b=np.where(mask)
            crop=im.crop((b.min(),a.min(),b.max()+1,a.max()+1))
            crop.thumbnail((260,190))
            x,y0=(step%7)*264,(step//7)*216
            album.paste(crop,(x+(264-crop.width)//2,y0+20))
            draw.text((x+8,y0+3),f'{angle:+g}°',fill='white')
    if os.environ.get('SHOP_VIEWS'):
        album.save(str(name)+'.png')


def audit(folder, room, light, oblique):
    slug = room['slug']
    foreground = os.environ.get('SHOP_DISPLAY')
    if not foreground and room.get('display'):
        foreground=display_pass(folder,room,'--series' if '--series' in sys.argv else '')
    rear = bool(foreground and (root/'public/data/interiors'/slug/'display/day.ktx2').exists())
    inputs = captures(folder, room, light, rear)
    if '--walk' in sys.argv:
        if rear:
            raise ValueError('Use near display probes for '+slug)
        walk_audit(folder,inputs,room,light)
        return
    if '--series' in sys.argv:
        if not rear:
            raise ValueError('--series requires a foreground capture')
        for distance in (.65,2.,8.):
            for side in (-1,0,1):
                name=f'{slug}-{light}-{distance:g}-{side}'
                data=Path(foreground)/(name+'.rgba')
                image=view(folder,inputs,side*distance,side!=0,data,distance,room=room)
                Image.fromarray(image).save(Path(os.environ['SHOP_VIEWS'])/(name+'.png'))
        return
    count = area = 0
    offset = min(.75, room['w'] * .25)
    for eye in ((-1.5, 1.5) if oblique else (0., offset, -offset)):
        data = Path(foreground)/f'{slug}-{light}-{eye}.rgba' if rear else None
        image = view(folder, inputs, eye, oblique, data, room=room)
        rims = lower_rims(image, room['d'])
        if '--rims' in sys.argv:
            print(slug, light, eye, 'rim pixels', int(rims.sum()))

        mask = fragments(image, room['d'])
        if oblique:
            teeth = serrations(image, room['d'])
            visible = int((image[:, :, 3] > 0).sum())
            if not visible:
                raise ValueError(f'{slug} empty view at {eye}')
            yield round(1e6 * teeth.sum() / visible, 1), slug, eye, teeth.sum(), mask.sum(), visible
        count += mask.sum()
        area += (image[:, :, 3] > 0).sum()
        if os.environ.get('SHOP_VIEWS'):
            file = Path(os.environ['SHOP_VIEWS']) / f'{slug}-{light}-{eye}.png'
            Image.fromarray(image[:, :, :3]).save(file)
            Image.fromarray(image[:, :, 3]).save(file.with_suffix('.depth.png'))
            Image.fromarray(mask).save(file.with_suffix('.mask.png'))
            Image.fromarray(rims).save(file.with_suffix('.rims.png'))
            if oblique:
                Image.fromarray(teeth).save(file.with_suffix('.teeth.png'))
    if not oblique:
        yield round(1e6 * count / area, 1), slug, count, area


if __name__ == '__main__':
    os.environ.update(EGL_PLATFORM='surfaceless', LIBGL_ALWAYS_SOFTWARE='1', LP_NUM_THREADS='4')
    light = 'lamp' if '--lamp' in sys.argv else 'day'
    oblique = '--oblique' in sys.argv
    slugs = [s for s in sys.argv[2:] if s not in ('--lamp', '--oblique', '--rims', '--series', '--coverage', '--walk')]
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        subprocess.run(['cc', root/'scripts/room_probe.c', '-o', folder/'probe', '-lEGL', '-lGLESv2'], check=True)
        shops = json.loads((root/'src/geometry/interiors.json').read_text())
        if '--coverage' in sys.argv:
            coverage_probe(folder,[r for r in shops if not slugs or r['slug'] in slugs])
            sys.exit(0)
        if '--walk' in sys.argv:
            print('shop\tlight\tangle\tmatches\tmean change\tMAE\tp95',flush=True)
        scores = [row for r in shops if not slugs or r['slug'] in slugs for row in audit(folder, r, light, oblique)]
        if '--walk' in sys.argv or '--series' in sys.argv:
            sys.exit(0)
        print('serrated/MP\tshop\teye\tserrated\tfragments\tvisible' if oblique else 'per MP\tshop\tfragments\tvisible pixels')
        for row in sorted(scores, reverse=True):
            print(*row, sep='\t')
