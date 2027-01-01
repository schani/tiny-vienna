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
# Two original painted studies. Pack each panel above the vault cover.
# The old 768-wide sheet left little room beside the mural for the wings.
sheet = Image.new('RGB', (1024, 1232), '#493124')
sheet.paste(Image.fromarray(wall))
wings = Image.open('reference/photos/dom-inside/valentine.webp').convert('RGB')
for i in range(2):
    panel = wings.crop((256*i+2,0,256*i+254,512))
    sheet.paste(panel,(514+256*i,4))
# Gryffindor, Stephansdom Wien 5.JPG (CC BY-SA 3.0). The vault cover
# and its inscription, rectified, with lifting rings modelled above it.
plate = Image.open(sys.argv[2]).convert('RGB')
quad = np.float32([[78,335],[288,302],[483,504],[161,575]]) * (plate.width/500)
H = cv2.getPerspectiveTransform(quad, np.float32([[0,0],[246,0],[246,502],[0,502]]))
sheet.paste(Image.fromarray(cv2.warpPerspective(np.asarray(plate),H,(246,502))),(517,650))
sheet.save('public/data/dom-chapel.webp',quality=91)
