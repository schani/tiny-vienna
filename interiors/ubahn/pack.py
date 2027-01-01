"""Compose the lamp image and square-root depth for each concourse pinhole."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import subprocess, sys
d=Path(sys.argv[1])
kind=sys.argv[2]
if len(sys.argv)==3:
    lines={'oper':[1,2,4],'dom':[1,3],'u2':[2],'u3':[3]}[kind]
    s=Image.new('RGB',(600,110),'#18191c')
    r=ImageDraw.Draw(s)
    font=ImageFont.truetype(subprocess.check_output(['fc-match','-f','%{file}','sans-serif:bold'],text=True),57)
    for j,line in enumerate(lines):
        x=j*107+9
        r.rectangle((x,8,x+100,102),fill=['','#e22d42','#974c90','#d46d22','#008165'][line])
        r.text((x+51,56),'U'+str(line),font=font,fill='#ffffff',anchor='mm')
    r.text((588,56),'↑  Ausgang' if len(lines)<3 else 'Ausgang',font=font,fill='#ffffff',anchor='rm')
    s.save(d/'sign.png')
else:
    out=Image.new('RGBA',(5*320,3*176))
    for j in range(15):
        v=Image.open(d/f'lamp{j+9}.png').convert('RGBA')
        # WebP encodes opacity losslessly. Keep one byte of depth, always nonzero.
        v.putalpha(Image.open(d/f'z{j+9}.png'))
        out.paste(v,((j%5)*320,(j//5)*176))
    out.save(Path(sys.argv[3])/(kind+'.webp'),quality=80,method=5,exact=True)
