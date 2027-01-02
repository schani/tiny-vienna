"""Pack day/night radiance and lossless axial depth from a capture directory."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps
import numpy as np
import sys

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)


def web(im, name, quality=93):
    im.save(out / (name + '.webp'), quality=quality, method=4)


def exterior():
    for name in ['plaster', 'granite', 'wood']:
        image = Image.frombytes('RGBA', (1024, 1024), Path(name+'.rgba').read_bytes())
        web(image.convert('RGB').resize((768, 768), Image.Resampling.LANCZOS), name, 91)
    for name in ['street', 'lamps']:
        image = Image.frombytes('RGB', (3584, 1536), Path(name+'.rgb').read_bytes())
        web(image.resize((2240, 960), Image.Resampling.LANCZOS), name, 87)



def lettering(im, i):
    """Project hand-set labels onto visible front faces only."""
    from PIL import ImageDraw, ImageFont
    fonts = Path(__file__).resolve().parents[3] / 'public/fonts'
    depth = np.fromfile(f'depth{i}.raw', '>u2').reshape(1024, 2048)
    image = im.convert('RGBA')
    eye = (i - 12) * 1.5

    def panel(x, y, z, width, height, title, script=False):
        mag = 4.95 / (2.3 + z)
        u = ((eye + (x - eye) * mag) / 8.6 + .5) * 2048
        v = (1 - (1.78 + (y - 1.68) * mag) / 4.3) * 1024
        w, h = round(width*mag*2048/8.6), round(height*mag*1024/4.3)
        left, top = round(u - w/2), round(v - h/2)
        if left < 0 or top < 0 or left+w > 2048 or top+h > 1024:
            return
        visible = np.abs(depth[top:top+h,left:left+w].astype('f')*(6/65535)-z) < .006
        if script:
            canvas = Image.new('RGB', (1280, 300), '#52251b')
            draw = ImageDraw.Draw(canvas)
            draw.text((640,160), title, '#efd7ae', font=ImageFont.truetype(fonts/'PinyonScript-Regular.woff2',265),anchor='mm')
            canvas = canvas.rotate(90, expand=True)
        else:
            canvas = Image.new('RGB', (440,470), '#eee2c5')
            draw = ImageDraw.Draw(canvas)
            draw.rectangle((10,10,430,460),outline='#ad934a',width=6)
            draw.ellipse((180,48,260,135),fill='#742e21',outline='#9c8055',width=6)
            for text,cy,size in [('D E M E L',183,52),(title,282,46),('Kohlmarkt 14',390,33)]:
                draw.text((220,cy),text,'#281716',font=ImageFont.truetype(fonts/'EBGaramond.woff2',size),anchor='mm')
        image.paste(canvas.resize((w,h),Image.Resampling.LANCZOS),(left,top),Image.fromarray(visible.astype('uint8')*255))
    panel(2.36,1.58,2.835,.145,.636,'Demel',True)
    panel(-.245,1.07,2.267,.127,.146,'Pralinen')
    panel(2.64,1.13,2.497,.127,.146,'Zuckerln')
    for row in range(3):
        for k,title in enumerate(['Schokolade','Bonbons','Pralinen']):
            panel(-3.01+(k-1)*.565,1.101+.26*row,2.393+.198*row,.095,.109,title)
    return image


def interior():
    # The high byte in red and low byte in green survive PNG decoding.
    depth = np.zeros((3072, 6144, 3), np.uint8)
    for i in range(9):
        x, y = (i % 3)*2048, (i//3)*1024
        raw = np.fromfile(f'depth{i+8}.raw', np.uint8).reshape(1024, 2048, 2)
        depth[y:y+1024, x:x+2048, :2] = raw
    Image.fromarray(depth).save(out / 'range.webp', lossless=True, method=6, exact=True)
    Image.fromarray(depth[:, :, 0]).resize((768,384)).save(out / 'guide.webp', lossless=True, method=6, exact=True)
    del depth
    for time in ['day','night']:
        def get(i):
            return Image.open(f'{time}{i}.webp')
        eggs = Image.new('RGB', (3840,1280))
        for i in range(3):
            eggs.paste(get(i), (1280*i,0))
        web(eggs, f'eggs-{time}', 95)
        room = Image.new('RGBA', (4608,2816))
        room.paste(get(19), (0,0))
        for i, at in enumerate([(0,0),(2304,0),(0,1152),(1536,1152),(3072,1152)]):
            room.paste(get(i+3), (at[0], at[1]+512))
        web(room, f'room-{time}', 92)
        # Encode row by row to avoid holding two copies of the full atlas.
        for row in range(3):
            band=Image.new('RGBA',(6144,1024))
            for col in range(3):
                i=8+row*3+col
                band.paste(lettering(get(i),i),(2048*col,0))
            web(band, f'counter-{time}-{row}', 94)


if 'exterior' in sys.argv:
    exterior()
else:
    interior()
