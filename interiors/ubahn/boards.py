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

exits={'u2':'Hohenstaufengasse','u3':'Minoritenplatz','museumsquartier':'Ring','rathaus':'Josefstädter Straße'}
if out.name in exits:
    flight=Image.new('RGB',(1800,165),'#16181a')
    name=exits[out.name]
    ImageDraw.Draw(flight).text((900,80),'↑   '+name,font=font(124),anchor='mm',fill='#f5f4eb')
    flight.save(out/'flight.png')

if out.name=='rathaus':
    case=Image.new('RGB',(900,720),'#e4e2d9')
    text=ImageDraw.Draw(case)
    text.rectangle((0,0,900,92),fill='#943879')
    text.text((26,18),'U2     Rathaus',font=font(48),fill='#f8f4ee')
    for j,name in enumerate(['Schottentor','Schottenring','Taborstraße','Praterstern','Messe-Prater','Krieau','Stadion']):
        y=135+j*77
        text.line((30,y+51,873,y+51),fill='#a1968c',width=3)
        text.text((37,y),name,font=font(33),fill='#24272c')
    case.save(out/'schedule.png')
    display=Image.new('RGB',(864,268),'#171416')
    text=ImageDraw.Draw(display)
    for j,line in enumerate(['U2   Seestadt','U2   Karlsplatz']):
        text.text((24,21+122*j),line,font=font(73),fill='#f3ce43')
    display.save(out/'departure.png')

if out.name=='karlsplatz':
    for image,line,stops,colour in [
        ('fare','U1',['Leopoldau','Stephansplatz','Karlsplatz','Hauptbahnhof','Oberlaa'],'#c93142'),
        ('links','U2',['Seestadt','Schottentor','Volkstheater','Museumsquartier','Karlsplatz'],'#873575'),
        ('poster','U4',['Heiligenstadt','Schwedenplatz','Stadtpark','Karlsplatz','Hütteldorf'],'#12634c')]:
        case=Image.new('RGB',(540,720),'#e7e4da')
        text=ImageDraw.Draw(case)
        text.rectangle((0,0,540,95),fill=colour)
        text.text((26,18),line+'   Wien',font=font(52),fill='#f5f5ef')
        text.line((43,145,43,588),fill=colour,width=14)
        for j,stop in enumerate(stops):
            y=145+j*110
            text.ellipse((29,y-14,57,y+14),fill='#f6f4ef',outline=colour,width=6)
            text.text((76,y),stop,font=font(40),anchor='lm',fill='#282929')
        case.save(out/(image+'.png'))
