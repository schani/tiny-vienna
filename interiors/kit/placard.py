"""Draw the lettering on the shop's own packaging and display cards."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path


def placard(path, width, height, lines, paper='#221f1f', ink='#ffe4ae'):
    w, h = round(width*4000), round(height*4000)
    image = Image.new('RGB', (w, h), paper)
    draw = ImageDraw.Draw(image)
    border = max(2, min(w, h)//24)
    draw.rectangle((border, border, w-border, h-border), outline=ink, width=max(1, border//6))
    for i, line in enumerate(lines):
        weight = 'Regular' if i else 'Bold'
        size = round(h*.72/len(lines))
        face = ImageFont.truetype('/usr/share/fonts/noto/NotoSerif-'+weight+'.ttf', size)
        face = face.font_variant(size=int(size*min(1, .85*w/draw.textlength(line, face))))
        draw.text((w/2, h*(i+.5)/len(lines)), line, fill=ink, font=face, anchor='mm')
    image.save(Path(str(path)+'.png'))
