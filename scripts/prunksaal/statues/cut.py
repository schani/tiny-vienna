import cv2, numpy as np, sys, os
P='p/Statues_in_the_State_Hall_of_the_Austrian_National_Library_0%d.jpg'
S={4:'laurel',5:'lion',6:'blessing',7:'baton'}
for k,n in S.items():
    im=cv2.imread(P%k); h,w=im.shape[:2]; s=1400/h; im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h,w=im.shape[:2]
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype('f4'); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    chroma=np.hypot(lab[...,1]-128,lab[...,2]-128); L=lab[...,0]
    fg=(chroma<20)&(L>95); sure=(chroma<14)&(L>140); bg=(chroma>38)|(L<38)
    m=np.full((h,w),cv2.GC_PR_BGD,'u1'); m[fg]=cv2.GC_PR_FGD; m[bg]=cv2.GC_BGD
    m[cv2.erode(sure.astype('u1'),np.ones((5,5)))>0]=cv2.GC_FGD
    e=int(.02*w); m[:, :2]=cv2.GC_BGD
    cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    a=((m==1)|(m==3)).astype('u1'); a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5)))
    c,l,st,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(st[1:,4])).astype('u1')
    inv,l,st,_=cv2.connectedComponentsWithStats(1-a)
    for i in range(1,inv):
        if st[i,4]<400: a[l==i]=1
    cv2.imwrite(f'cut/{n}-mask.png',a*255); cv2.imwrite(f'cut/{n}-photo.png',im)
    v=im.copy(); v[a==0]=(v[a==0]*.25+np.array([160,60,0])*.75).astype('u1'); cv2.imwrite(f'cut/{n}-view.jpg',v); print(n,w,h,a.mean())
