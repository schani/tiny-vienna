"""Bake sign faces from prints.ts. R = signed distance, G = area, B = paper/ink palette."""
import io, json, subprocess
from pathlib import Path
import numpy as np
from scipy.ndimage import distance_transform_edt as edt
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageFont, ImageDraw

signs=json.loads(subprocess.check_output(['node','scripts/stair_ink.mjs']))
font=TTFont('public/fonts/Arimo.woff2')
if 'fvar' in font: font=instantiateVariableFont(font,{'wght':700})
font.flavor=None
buf=io.BytesIO()
font.save(buf)
serif=TTFont('public/fonts/Marcellus-Regular.woff2')
serif.flavor=None
letters=io.BytesIO()
serif.save(letters)
W,H,S=2048,1024,4
sheet=Image.new('RGB',(W,H))
palette=[]
cells={}
x=y=8
row=0
for name,s in sorted(signs.items(),key=lambda a:-a[1]['h']):
    w,h=s['w']*2,s['h']*2
    if x+w+8>W: x,y,row=8,y+row+16,0
    assert y+h+8<=H
    row=max(row,h)
    mask=Image.new('L',(w*S,h*S))
    bg=np.zeros((h,w),'uint8')
    def paint(color,ink):
        pair=[color,ink]
        if pair not in palette: palette.append(pair)
        return palette.index(pair)
    for color,l,t,a,b in s['rects']:
        ink=s['runs'][0][4] if s['runs'] else '#ffffff'
        if name=='domBox' and l: ink='#ffffff'
        bg[t*2:(t+b)*2,l*2:(l+a)*2]=paint(color,ink)
    if name=='ubahn':
        bg[:]=paint('#0757a3','#ffffff')
        d=ImageDraw.Draw(mask)
        unit=2*S
        d.arc((39*unit,52*unit,111*unit,124*unit),0,180,255,18*unit)
        for u in (48,102): d.line((u*unit,28*unit,u*unit,89*unit),255,18*unit)
    for text,l,t,style,color,limit,align in s['runs']:
        assert all(ord(c) in font.getBestCmap() for c in text), text
        size=int(style.split('px')[0].split()[-1])*2*S
        jugend=name in ('damenDoor','herrenDoor','wc','damen','herren')
        face=ImageFont.truetype(io.BytesIO((letters if jugend else buf).getvalue()),size)
        a,b,c,d=face.getbbox(text,anchor='ls')
        tile=Image.new('L',(c-a,d-b))
        ImageDraw.Draw(tile).text((-a,-b),text,anchor='ls',font=face,fill=255)
        width=min(tile.width,int(limit*2*S))
        u=int(l*2*S-width*(.5 if align=='center' else 0))
        v=t*2*S+b
        assert 0<=u and u+width<=mask.width and v>=0 and v+tile.height<=mask.height,(name,text)
        mask.paste(tile.resize((width,tile.height),Image.Resampling.LANCZOS),(u,v))
        if color!=s['runs'][0][4] and not name in ['domBox','karlsplatz','stephansplatz','herrengasse','museumsquartier','volkstheater','stubentor','schottentor','rathaus']:
            bg[v//S-1:]=paint(s['rects'][0][0],color)
    bits=np.asarray(mask)>127
    sdf=(edt(bits)-edt(~bits))/S
    dist=np.clip(128+32*sdf.reshape(h,S,w,S).mean((1,3)),0,255).astype('uint8')
    image=np.dstack((dist,np.asarray(mask.resize((w,h),Image.Resampling.BOX)),bg))
    sheet.paste(Image.fromarray(np.pad(image,((8,8),(8,8),(0,0)),mode='edge')),(x-8,y-8))
    cells[name]=[x/W,1-(y+h)/H,(x+w)/W,1-y/H]
    x+=w+16
sheet.save('src/geometry/stairInk.png',optimize=True)
Path('src/geometry/stairInk.json').write_text(json.dumps(dict(cells=cells,palette=palette,labels={k:[r[0] for r in v["runs"]] for k,v in signs.items()}),separators=(',',':'))+'\n')
print(len(cells),'designs,',len(palette),'ink pairs')
