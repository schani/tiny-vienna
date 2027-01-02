"""Print the central network and machine fascias before tracing."""
import json
from pathlib import Path
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

out = Path(sys.argv[1])
face = subprocess.check_output(['fc-match','-f','%{file}','sans-serif:bold'],text=True)
def font(size):
    return ImageFont.truetype(face,size)

board=Image.new('RGB',(1200,800),'#eeeae4')
draw=ImageDraw.Draw(board)
draw.rectangle((0,0,1200,117),fill='#24262a')
draw.text((42,58),'U-Bahn    Innere Stadt',anchor='lm',font=font(66),fill='#fafafa')
points={}
for f in json.loads(Path('scripts/raw_ogd/raw_UBAHNHALTOGD.json').read_text())['features']:
    x,y=f['geometry']['coordinates']
    points[f['properties']['HTXT']]=(round(535+24600*(x-16.367)),round(473-31000*(y-48.208)))
routes=[
    ['Karlsplatz','Stephansplatz','Schwedenplatz'],
    ['Karlsplatz','Museumsquartier','Volkstheater','Rathaus','Schottentor','Schottenring'],
    ['Volkstheater','Herrengasse','Stephansplatz','Stubentor'],
    ['Schottenring','Schwedenplatz','Stadtpark','Karlsplatz'],
]
for i,(route,color) in enumerate(zip(routes,['#c71e39','#8f4c92','#e77721','#008366'])):
    draw.line([points[s] for s in route],color,16,joint='curve')
    draw.rectangle((28,190+i*116,134,287+i*116),fill=color)
    draw.text((81,237+i*116),'U'+str(i+1),anchor='mm',font=font(55),fill='white')
for name,(x,y) in points.items():
    draw.ellipse((x-12,y-12,x+12,y+12),fill='white',outline='#262629',width=6)
    below=name in ['Karlsplatz','Volkstheater','Stephansplatz','Stadtpark','Museumsquartier']
    draw.text((x,y+(34 if below else -34)),name,font=font(24),anchor='mm',fill='#151519',stroke_width=3,stroke_fill='#eeeae4')
board.save(out/'network.png')
ticket=Image.new('RGB',(600,154),'#a51e2d')
ink=ImageDraw.Draw(ticket)
ink.text((300,43),'Fahrscheine',font=font(74),anchor='mm',fill='#fffafa')
ink.text((300,116),'Tickets',font=font(51),anchor='mm',fill='#fffafa')
screen=Image.new('RGB',(640,480),'#b1cbda')
menu=ImageDraw.Draw(screen)
menu.rectangle((0,0,640,94),fill='#1d3454')
menu.text((25,45),'Wiener Linien',font=font(52),anchor='lm',fill='white')
for j,label in enumerate(['1 Fahrt WIEN','24 Stunden WIEN','7 Tage WIEN']):
    y=j*112+116
    menu.rectangle((18,y,622,y+91),fill='#f4f3e9')
    menu.text((38,y+45),label,font=font(40),anchor='lm',fill='#23364c')
screen.save(out/'screen.png')
ticket.save(out/'tickets.png')

if out.name in ['u2','u3']:
    flight=Image.new('RGB',(1800,165),'#16181a')
    name='Hohenstaufengasse' if out.name=='u2' else 'Minoritenplatz'
    ImageDraw.Draw(flight).text((900,80),'↑   '+name,font=font(124),anchor='mm',fill='#f5f4eb')
    flight.save(out/'flight.png')
