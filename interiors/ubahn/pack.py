"""Fifteen pinholes and one signed-distance exit board, sharing one sampler."""
from pathlib import Path
from compress import compress
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt
import numpy as np
import subprocess, sys

d, kind = Path(sys.argv[1]), sys.argv[2]
# Store columns vertically so both dimensions fit a 4096 texture.
out=Image.new('RGBA',(3*1280,5*704+128))
# Re-expose the dim interior for a viewer standing under the strips.
# The soft shoulder preserves the luminaire whites and the print detail.
x=np.arange(256)/255
curve=np.rint(255*1.51*x/(1+1.28*x*x)**.5).astype(int).tolist()
# Project the low silhouettes of shoes, plinths and jambs from all views
# onto one floor mask. A shared distance field keeps contact shading still
# when changing between pinholes, even if another person hides a shoe.
px=(np.arange(1280,dtype='f')+.5)*.005-3.2
py=(1-(np.arange(704,dtype='f')+.5)/704)*2.84
def eye(j):
    return [9.6,3.2,0,-3.2,-9.6][j%5],1.68+(1-j//5)*1.1076

def depths(j):
    a=np.asarray(Image.open(d/f'z{j+9}.png'),dtype='f')/255
    return 10*a/((1.08 if kind=="oper" else 1.25)-a)

ground=np.zeros((1901,601),bool)
for j in range(15):
    x,y=eye(j)
    z=depths(j)
    height=py[:,None]+(py[:,None]-y)*.1*z
    iy,ix=np.nonzero((height>.055)&(height<.158))
    depth=z[iy,ix]
    sx=px[ix]+(px[ix]-x)*.1*depth
    ground[np.minimum(1900,np.rint(depth*50).astype(int)),np.clip(np.rint((6+sx)*50).astype(int),0,600)]=True
distance=distance_transform_edt(~ground)*.02
shade=.42*np.exp(-((distance/.105)**2))+.18*np.exp(-((distance/.29)**2))

def contact(image,j):
    x,y=eye(j)
    row=np.flatnonzero(py<y)
    z=10*(py[row]+.0015)/(y-py[row])
    mask=z<38
    z=z[mask,None]
    row=row[mask]
    xf=px+(px-x)*z*.1
    floor=shade[np.rint(z*50).astype(int),np.clip(np.rint((6+xf)*50).astype(int),0,600)]
    floor*=abs(depths(j)[row]-z)<(.046+.0006*z*z)
    rgb=np.array(image)
    rgb[row]=(rgb[row]*(1-floor[:,:,None])).astype('uint8')
    return Image.fromarray(rgb)

for j in range(15):
    v=Image.open(d/f'lamp{j+9}.png').convert('RGB').point(curve*3).convert('RGBA')
    if v.size != (1280,704): raise ValueError(f'Stale capture in {d}')
    v=contact(v,j)
    v.putalpha(Image.open(d/f'z{j+9}.png'))
    out.paste(v,((j//5)*1280,(j%5)*704))

# The panel is read once at its ray/plane intersection in the shader.
# Keep its ink in the lossless alpha channel like the pinholes' depth.
lines={'oper':[1,2,4],'dom':[1,3],'u2':[2],'u3':[3],'karlsplatz':[1,2,4],
       'volkstheater':[2,3],'museumsquartier':[2],'stubentor':[3],'rathaus':[2]}[kind]
panel=Image.new('RGB',(600,110),'#18191c')
badges=ImageDraw.Draw(panel)
mask=Image.new('L',(2400,440))
ink=ImageDraw.Draw(mask)
font=ImageFont.truetype(subprocess.check_output(['fc-match','-f','%{file}','sans-serif:bold'],text=True),57*4)
for j,line in enumerate(lines):
    x=j*107+9
    badges.rectangle((x,8,x+100,102),fill=['','#e22d42','#974c90','#d46d22','#008165'][line])
    ink.text(((x+51)*4,56*4),'U'+str(line),font=font,fill=255,anchor='mm')
ink.text((588*4,56*4),'↑ Ausgang',font=ImageFont.truetype(font.path,(42 if len(lines)==3 else 54)*4),fill=255,anchor='rm')
def print_board(panel,mask,x):
    w,h=panel.size
    inside=np.asarray(mask)>127
    distance=(distance_transform_edt(inside)-distance_transform_edt(~inside))/4
    alpha=np.clip(128+32*distance.reshape(h,4,w,4).mean((1,3)),1,255).astype('uint8')
    panel.putalpha(Image.fromarray(alpha))
    out.paste(panel,(x,5*704+9))

if kind=='dom':
    # The approach to the U1 platform, before the junction with U3.
    panel.paste('#af1016',(0,0,600,110))
    mask.paste(0,(0,0,2400,440))
    # The white stair and escalator symbols are not in every host font.
    ink.rectangle((380,86,646,352),fill=255)
    ink.line([(410,301),(477,301),(477,237),(544,237),(544,173),(615,173)],fill=0,width=24)
    ink.rectangle((685,86,951,352),fill=255)
    ink.line([(714,295),(759,295),(878,151),(925,151)],fill=0,width=33)
    ink.text((1536,215),'Linie U1 ↑',font=ImageFont.truetype(font.path,221),fill=255,anchor='mm')
print_board(panel,mask,8)
if kind == 'oper':
    for i,color in enumerate(['#853d87','#007844']):
        label=Image.new('L',(416*4,440))
        # Leave the gap between words behind the centre of the door stiles.
        draw=ImageDraw.Draw(label)
        face=ImageFont.truetype(font.path,52*4)
        draw.text(((112 if i else 160)*4,56*4),'Linie',font=face,fill=255,anchor='mm')
        draw.text(((314 if i else 323)*4,56*4),'U'+str(2+2*i)+' ↑',font=face,fill=255,anchor='mm')
        print_board(Image.new('RGB',(416,110),color),label,608+416*i)
# Keep the reference frame in scratch for side-by-side checks.
out.save(d/'reference.webp',quality=92,method=5,exact=True)
compress(Image.open(d/'reference.webp'),Path(sys.argv[3])/kind,d)
