"""Rebuild the west chapel mural from Wien - Stephansdom, Kreuzkapelle (2).JPG.
C.Stadler/Bwag, CC BY-SA 4.0 (adaptation under the same licence).
Run python scripts/dom_chapel.py Kreuzkapelle.JPG Stephansdom_Wien_5.JPG.
"""
import sys
import cv2
import numpy as np
from PIL import Image

cv2.setNumThreads(1)
# West wall in the photograph, in coordinates of the 500 px Commons preview.
photo = Image.open(sys.argv[1]).convert('RGB')
points = np.float32([[132, 29], [374, 29], [374, 614], [132, 614]]) * (photo.width / 500)
size = (512, 1232)
H = cv2.getPerspectiveTransform(points, np.float32([[0, 0], [512, 0], [512, 1232], [0, 1232]]))
wall = cv2.warpPerspective(np.asarray(photo), H, size, flags=cv2.INTER_AREA)
# The dark timber, corpus, pendants and tabernacle project in front of
# the fresco in the model. Extend bordering colours underneath them.
mask = np.zeros(wall.shape[:2], np.uint8)
for l,t,r,b in [(237,338,265,614),(176,374,321,405),(219,397,277,447),
                (232,439,270,507),(214,574,291,614),(148,29,152,426),
                (136,404,163,438),(163,29,166,506),(152,485,179,518)]:
    cv2.rectangle(mask, (round((l-132)*512/242), round((t-29)*1232/585)),
                  (round((r-132)*512/242), round((b-29)*1232/585)), 255, -1)
mask = cv2.dilate(mask, np.ones((9,9), np.uint8))
wall = cv2.inpaint(wall, mask, 12, cv2.INPAINT_NS)
blur = cv2.GaussianBlur(wall,(61,61),14)
wall[mask > 0] = blur[mask > 0]
# Small painted wing studies, drawn here. They are not photographic
# reproductions. Leave the other half of the strip for the vault plate.
from PIL import ImageDraw
sheet = Image.new('RGB', (768, 1232), '#493124')
sheet.paste(Image.fromarray(wall))
for n in range(2):
    panel = Image.new('RGB', (120, 300), '#584839')
    d = ImageDraw.Draw(panel)
    gold, light, dark = '#c89946', '#efce80', '#392721'
    red, blue = (('#772b1f','#465b5b') if n else ('#454238','#9b432e'))
    d.polygon([(0,267),(120,267),(120,300),(0,300)],'#8e7254')
    d.ellipse((25,21,91,87),gold,light,2)
    d.ellipse((29,25,87,83),outline='#8a5b25',width=1)
    d.polygon([(35,76),(75,76),(93,115),(101,269),(83,266),(70,280),(28,276),(13,264),(22,117)],blue,dark)
    d.polygon([(34,79),(68,69),(81,78),(63,113),(58,248),(27,251),(15,263),(26,104)],red,gold,2)
    d.polygon([(72,79),(91,105),(105,258),(82,244),(74,140),(61,114)],red,gold,2)
    for x in (29,39,49,67,86):
        d.polygon([(x,141),(x-5,245),(x+3,241)],dark)
    d.polygon([(45,42),(72,44),(75,58),(81,63),(75,65),(72,75),(57,75),(47,67)],'#c88a55',dark)
    d.polygon([(44,51),(52,69),(72,73),(66,84),(48,75)],'#764731')
    d.line((64,55,71,56),dark,2)
    d.polygon([(38,53),(32,32),(45,7),(77,25),(75,45)],'#946636',light,2)
    d.line((45,8,58,25,61,47),gold,3)
    d.polygon([(26,101),(42,98),(71,123),(64,138),(31,133)],red,gold,2)
    d.ellipse((64,119,80,133),'#cb936b',dark)
    if n:
        d.line((78,45,78,259),gold,3)
        d.ellipse((74,31,95,54),outline=light,width=3)
        panel = panel.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    else:
        d.polygon([(65,116),(77,86),(90,93),(78,122)],'#b89769',gold,2)
    sheet.paste(panel,(516,4+308*n))
# Gryffindor, Stephansdom Wien 5.JPG (CC BY-SA 3.0). The vault cover
# and its inscription, rectified, with lifting rings modelled above it.
plate = Image.open(sys.argv[2]).convert('RGB')
quad = np.float32([[78,335],[288,302],[483,504],[161,575]]) * (plate.width/500)
H = cv2.getPerspectiveTransform(quad, np.float32([[0,0],[246,0],[246,502],[0,502]]))
sheet.paste(Image.fromarray(cv2.warpPerspective(np.asarray(plate),H,(246,502))),(517,650))
sheet.save('public/data/dom-chapel.webp',quality=91)
