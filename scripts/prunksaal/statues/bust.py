"""bust.py name [share dx] : head and shoulders of the statue on white, filling the picture -> cut/<name>-h.png and its place -> cut/<name>-h-M.npy (photo -> picture)"""
import cv2,numpy as np,sys,re
s=open('compose.py').read(); W=eval(re.search(r"W=(\{.*?\})\nn=",s,re.S).group(1),{'L':'Statues_in_the_State_Hall_of_the_Austrian_National_Library_0%d.jpg'})
for a in sys.argv[1:]:
    p=a.split(','); n=p[0]; share=float(p[1]) if len(p)>1 else .225; off=float(p[2]) if len(p)>2 else 0
    im=cv2.imread('p/'+W[n]).astype('f4')/255; al=cv2.imread(f'../matte/out/{n}-a.png',0).astype('f4')/255
    if al.shape!=im.shape[:2]: al=cv2.resize(al,(im.shape[1],im.shape[0]))
    c,l,st,_=cv2.connectedComponentsWithStats((al>.5).astype('u1')); m=l==1+np.argmax(st[1:,4]); al*=cv2.dilate(m.astype('u1'),np.ones((9,9)))
    y,x=np.where(m); y0,y1=y.min(),y.max(); h=y1-y0; t=y<y0+.12*h; cx=np.median(x[t])+off*h; Y1=y0+share*h; X0,X1=cx-.155*h,cx+.155*h
    k=np.zeros_like(al); k[:int(Y1),max(0,int(X0)):int(X1)]=1; al=al*k; c,l,st,_=cv2.connectedComponentsWithStats((al>.5).astype('u1')); m=l==1+np.argmax(st[1:,4]); al*=cv2.dilate(m.astype('u1'),np.ones((9,9)))
    g=im@np.array([.114,.587,.299],'f4'); lo,hi=np.quantile(g[m],[.02,.98]); u=((g-lo)/(hi-lo)).clip(0,1); u=.12+.62*u**1.1; im=im*(u/np.maximum(g,.02))[...,None]
    y,x=np.where(m); q=max(x.max()-x.min(),y.max()-y.min())/.9; M=np.float32([[1024/q,0,512-(x.min()+x.max())/2*1024/q],[0,1024/q,512-(y.min()+y.max())/2*1024/q]])
    f=cv2.INTER_AREA if q>1024 else cv2.INTER_CUBIC; o=cv2.warpAffine(im*al[...,None],M,(1024,1024),flags=f)+(1-cv2.warpAffine(al,M,(1024,1024),flags=f))[...,None]
    cv2.imwrite(f'cut/{n}-h.png',(o.clip(0,1)*255).astype('u1')); np.save(f'cut/{n}-h-M.npy',M); print(n,im.shape,'side in the photo',round(q))
