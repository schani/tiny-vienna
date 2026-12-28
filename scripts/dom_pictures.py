"""Paintings, inscriptions and stained glass for the inside of the Stephansdom: straightens them out of the photos in reference/photos/dom-inside
and dom-glass (panes of 1340-50 from Austria, The Met, public domain; Friedrich von Schmidt's design for a window of the cathedral, public domain),
writes public/data/dom-pictures.jpg and src/geometry/dom/sheet.ts. The words on the slabs are invented. Needs numpy, Pillow and the Liberation fonts."""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np, os, random
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
def persp(f,q,size):
    m=Image.open(f'{D}reference/photos/dom-inside/{f}.jpg').convert('RGB'); w,h=size
    src=[(0,0),(w,0),(w,h),(0,h)]; A=[];B=[]
    for (x,y),(X,Y) in zip(src,q):
        A+= [[x,y,1,0,0,0,-X*x,-X*y],[0,0,0,x,y,1,-Y*x,-Y*y]]; B+=[X,Y]
    c=np.linalg.solve(np.array(A,float),np.array(B,float))
    return m.transform(size,Image.PERSPECTIVE,list(c),Image.BICUBIC)
def heal(m,polys,seed=1):
    a=np.asarray(m).astype(float); k=Image.new('L',m.size); g=ImageDraw.Draw(k)
    for p in polys: g.polygon(p,fill=255)
    M=np.asarray(k)>0; b=a.copy(); b[M]=a[~M].mean(0)
    for s in (24,12,6,3,1):
        for _ in range(120):
            c=(np.roll(b,s,0)+np.roll(b,-s,0)+np.roll(b,s,1)+np.roll(b,-s,1))/4; b[M]=c[M]
    r=np.random.default_rng(seed); n=Image.fromarray((r.random(M.shape)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2)); n=(np.asarray(n)-127.)*.35
    b[M]+=n[M][:,None]; out=Image.fromarray(b.clip(0,255).astype('uint8'))
    s=k.filter(ImageFilter.GaussianBlur(2)); return Image.composite(out,m,s)
def q(ox,oy,k,p): return [(ox+x/k,oy+y/k) for x,y in p]
P={}
P['katharina']=heal(persp('is2',q(480,900,.969,[(33,40),(345,40),(362,592),(32,599)]),(440,760)),[[(140,755),(140,690),(135,670),(150,650),(205,655),(212,610),(235,585),(258,610),(260,652),(300,640),(330,668),(345,700),(258,700),(262,759)],[(422,759),(420,618),(439,618),(439,759)]])
P['maria']=persp('is2',q(560,470,2.333,[(66,109),(389,95),(415,540),(67,569)]),(240,340))
P['karl']=persp('is5',q(390,680,1.086,[(44,50),(334,50),(345,574),(46,577)]),(420,740))
P['putten']=persp('is5',q(440,370,1.96,[(92,98),(403,98),(403,538),(92,538)]),(260,360))
P['geburt']=heal(persp('is7',q(410,800,.829,[(12,48),(298,48),(318,606),(16,606)]),(440,820)),[[(180,815),(182,780),(172,765),(180,742),(230,745),(222,712),(240,690),(268,712),(256,745),(320,742),(330,765),(318,785),(268,785),(268,819)],[(52,819),(50,722),(74,722),(74,819)],[(430,819),(425,715),(439,715),(439,819)]])
h=persp('hoch',q(500,270,1.8,[(74,49),(381,49),(395,575),(76,577)]),(520,860)); t=persp('hoch',q(540,100,2.88,[(76,80),(383,70),(391,280),(78,289)]),(420,270))
w=np.asarray(persp('hoch2',q(290,520,2.74,[(90,125),(385,125),(368+5,585),(98,585)]),(130,215))).astype(float).mean((0,1)); a=np.asarray(h).astype(float)
g=w/a.mean((0,1)); g=g/ g.mean()*1.35
for n,m in (('stephanus',h),('kroenung',t)): P[n]=Image.fromarray((255*(np.asarray(m)/255*g).clip(0,1)**.92).astype('uint8'))
P['josef']=heal(persp('josef',q(330,680,1.284,[(75,86),(381,76),(396,558),(53,571)]),(460,680)),[[(150,679),(150,590),(170,540),(205,535),(270,590),(270,679)],[(110,679),(110,640),(330,640),(330,679)]])
P['frauen']=heal(persp('frauen',q(430,570,.845,[(97,60),(372,97),(382,500),(50,444)]),(440,620)),[[(170,619),(165,560),(180,495),(230,470),(285,530),(270,619)],[(90,619),(90,560),(170,560),(170,619)],[(270,619),(280,570),(400,560),(420,619)]])
# slabs with writing
F='/usr/share/fonts/liberation/LiberationSerif-'
T=[["D · O · M","","HIC IACET","IOANNES GEORGIVS","WAGNER","CIVIS ET MERCATOR","VIENNENSIS","QVI PIE OBIIT","DIE XVII MARTII","ANNO DOMINI","MDCXLIII","AETATIS SVAE LVIII","","R · I · P"],
["SISTE VIATOR","ET ORA","","MARIA ELISABETHA","NATA DE PRAITTENAW","CONIVX FIDELISSIMA","LIBERORVM IX MATER","HANC VITAM CVM","AETERNA MVTAVIT","A · MDCLXXIX","","MARITVS MOERENS","POSVIT"],
["ANNO · DOMINI","M · CCCC · LXXXI","STARB · DER · ERBAR","VND · WEIS · HERR","HANNS · KIRCHPERGER","BVRGER · ZE · WIENN","AM · SAND · VEITS · TAG","DEM · GOT · GNAD"],
["HIE LIGT BEGRABEN","DER EDL VND VEST","WOLFFGANG","TREY GESELL","DER KAY · MT · RAT","GESTORBEN AM","XII TAG AVGVSTI","IM M·D·XXXVI IAR","DEM GOT GENEDIG","SEY · AMEN"],
["GLORIAE DEI","","HVNC LAPIDEM","CAPITVLVM ECCLESIAE","METROPOLITANAE","RESTAVRARI FECIT","","A · D · MDCCLXVI"],
["VIRO REVERENDISSIMO","PETRO ANTONIO","CANONICO","S · THEOLOGIAE DOCTORI","PER ANNOS XXIIII","HVIVS ECCLESIAE","CONCIONATORI","","AMICI POSVERVNT","MDCCXXXIX"]]
S=[((236,228,212),(38,34,30)),((58,54,52),(214,176,92)),((206,150,130),(88,40,30)),((206,150,130),(74,32,24)),((230,222,206),(120,40,26)),((226,218,200),(40,36,30))]
rnd=random.Random(3); NP=np.random.default_rng(5)
for i,(t,(bg,ink)) in enumerate(zip(T,S)):
    W,H=(300,440) if i!=4 else (420,260)
    n=Image.fromarray((NP.random((H//10,W//10))*255).astype('uint8')).resize((W,H),3); n=(np.asarray(n)-127.)/127
    im=Image.fromarray((np.array(bg)[None,None]*(1+.035*n[...,None])).clip(0,255).astype('uint8')); g=ImageDraw.Draw(im)
    gap=(H-50)/len(t); 
    for j,l in enumerate(t):
        s=int(gap*.80); f=ImageFont.truetype(F+('Bold' if j in(0,3) else 'Regular')+'.ttf',s)
        while g.textlength(l,font=f)>W-44: s-=1; f=ImageFont.truetype(F+('Bold' if j in(0,3) else 'Regular')+'.ttf',s)
        x=(W-g.textlength(l,font=f))/2; y=25+j*gap+(gap-s)/2
        g.text((x+1,y+1),l,font=f,fill=tuple(min(255,int(c*1.12)) for c in bg)); g.text((x,y),l,font=f,fill=ink)
    P[f'slab{i}']=im
# stained glass
G=f'{D}reference/photos/dom-glass/'
def deep(m,k=1.25,g=1.0):
    """colours as with light behind them: fuller, whites a little held back"""
    a=np.asarray(m).astype(float)/255; l=a.mean(2,keepdims=True); a=(l+(a-l)*k).clip(0,1)
    white=(a.min(2,keepdims=True)-.45).clip(0,1); a=a*(1-.62*white)
    return Image.fromarray((a**g*255).astype('uint8'))
CUT={471878:(38,322),471879:(35,319),471880:(38,305),471881:(31,304),471882:(29,304),471931:(34,285),471932:(35,290),471933:(71,255),471934:(66,250),471935:(40,332),471936:(22,306),471937:(23,311),471938:(25,316),471939:(30,328),471940:(16,314),471941:(39,301),471954:(26,311)}
panes=[]
for i,(n,(l,r)) in enumerate(CUT.items()):
    m=Image.open(f'{G}{n}.jpg').convert('RGB'); a=np.asarray(m)[:,l:r].astype(float); rows=np.where(np.median(a.max(2),1)>70)[0]; y0,y1=rows[0]+2,rows[-1]-2
    if n in (471933,471934): y0,y1=int(m.size[1]*.128),int(m.size[1]*.885)
    m=deep(m.crop((l,y0,r,y1)).resize((250,500),Image.LANCZOS))
    # leads between a pane and the next
    g=ImageDraw.Draw(m); g.rectangle((0,0,249,499),outline=(10,9,10),width=4); P[f'glass{i}']=m
S0=Image.open(G+'schmidt.jpg').convert('RGB'); K=S0.size[0]/714
def sch(x0,y0,x1,y1,size,k=1.7,g=1.25): return deep(S0.crop([int(v*K) for v in (x0,y0,x1,y1)]).resize(size,Image.LANCZOS),k,g)
for i,x in enumerate((199.5,273.5,357,430.5)): P[f'light{i}']=sch(x,428,x+64.5,1290,(182,2432))
for n,(x,y,r) in {'blue':(266.5,341,31.5),'red':(346.5,230,26.5),'green':(346.5,172.5,26.5),'leaf':(232.2,389,17.5)}.items(): P['rose_'+n]=sch(x-r,y-r,x+r,y+r,(188,188),1.8,1.1)
# ground of the tracery: small deep pieces in lead
W=H=620; r=np.random.default_rng(11); n=420; q=r.random((n,2))*W; X,Y=np.meshgrid(np.arange(W),np.arange(H)); d=np.stack([np.hypot(X-a,Y-b) for a,b in q]); o=np.argsort(d,0)[:2]; d1,d2=np.take_along_axis(d,o,0)
COL=np.array([(18,52,190),(12,34,140),(26,84,214),(168,12,18),(196,26,16),(120,8,20),(226,150,24),(20,110,66)]); w=np.array([.24,.2,.13,.15,.11,.08,.05,.04]); c=COL[r.choice(8,n,p=w)][o[0]]*(.8+.35*r.random(n)[o[0]])[...,None]
c*=(1-.35*np.asarray(Image.fromarray((r.random((40,40))*255).astype('uint8')).resize((W,H),3))[...,None]/255); c[(d2-d1)<3.4]=(10,9,10); P['ground']=Image.fromarray(c.clip(0,255).astype('uint8'))
# shelves
W=2048; T=6000; x=y=4; row=0; at={}; sheet=Image.new('RGB',(W,T),(12,11,12))
def put(n,x,y):
    m=P[n]; w,h=m.size; b=m.resize((w+8,h+8)); sheet.paste(b,(x-4,y-4)); sheet.paste(m,(x,y)); at[n]=(x,y,w,h)
glass=[n for n in P if n.startswith(('glass','light','rose','ground'))]
for n in sorted([n for n in P if n not in glass],key=lambda n:-P[n].size[1]):
    w,h=P[n].size
    if x+w+4>W: x=4; y+=row+8; row=0
    put(n,x,y); x+=w+8; row=max(row,h)
top=y+row+8
for i in range(4): put(f'light{i}',4+i*190,top)
for i in range(17): put(f'glass{i}',768+(i%4)*258,top+(i//4)*508)
put('ground',1026,top+4*508); 
for i,n in enumerate(('rose_blue','rose_red','rose_green','rose_leaf')): put(n,1656+(i%2)*198,top+4*508+(i//2)*200)
H=top+max(2432,4*508+620)+8; print(H); H=(H+3)//4*4; sheet=sheet.crop((0,0,W,H))
sheet.save(D+'public/data/dom-pictures.jpg',quality=88); print(os.path.getsize(D+'public/data/dom-pictures.jpg'))
lines=[f"  {n}: [{x/W:.5f}, {1-(y+h)/H:.5f}, {(x+w)/W:.5f}, {1-y/H:.5f}]," for n,(x,y,w,h) in at.items()]
open(D+'src/geometry/dom/sheet.ts','w').write('''/** Places of the paintings, inscriptions and panes on public/data/dom-pictures.jpg: left, foot, right and top, from 0 to 1. Where they come from: README, "Stephansdom inside". */
export const SHEET = {
'''+'\n'.join(lines)+'''
} satisfies Record<string, [number, number, number, number]>;
/** height of the whole for a width of 1 */
export const RATIO = ''' + str(H) + ''' / 2048;
export type Sheet = keyof typeof SHEET;
''')
