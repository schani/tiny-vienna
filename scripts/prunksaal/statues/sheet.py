"""sheet.py out.jpg name... : clay pictures of rulers under each other"""
import sys,os
from PIL import Image
B=os.path.expanduser('~/.cache/tw-scratch/prunksaal/tmp/'); S=[Image.open(f'{B}s-{n}.jpg') for n in sys.argv[2:]]; s=Image.new('RGB',(S[0].size[0],sum(q.size[1] for q in S))); y=0
for q in S: s.paste(q,(0,y)); y+=q.size[1]
s.save(sys.argv[1])
