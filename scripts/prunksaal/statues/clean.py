import cv2, numpy as np
# outlines to take away, in pixels of the 1000 high contact sheet (x from the picture's left edge)
O={'baton':[[(486,420),(531,420),(531,675),(494,668),(486,560)]],
 'blessing':[[(272,30),(290,30),(290,100),(285,100)],[(395,480),(448,480),(448,585),(372,560),(380,520)],[(166,720),(212,715),(212,790),(166,790)],[(118,300),(140,300),(140,345),(118,360)],[(76,575),(95,575),(95,600),(76,600)]],
 'lion':[[(155,55),(176,55),(178,290),(155,290)],[(163,330),(182,318),(180,640),(163,640)],[(460,410),(486,410),(486,492),(462,492)],[(425,715),(465,700),(465,760),(425,745)]],
 'laurel':[[(20,300),(50,300),(50,352),(20,345)],[(413,835),(450,835),(450,846),(413,846)]]}
for n,ps in O.items():
    m=cv2.imread(f'cut/{n}-mask.png',0); im=cv2.imread(f'cut/{n}-photo.png')
    for p in ps: cv2.fillPoly(m,[np.round(np.array(p)*1.4).astype('i4')],0)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))); c,l,st,_=cv2.connectedComponentsWithStats(m); m=((l==1+np.argmax(st[1:,4]))*255).astype('u1')
    cv2.imwrite(f'cut/{n}-clean.png',m)
    a=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))),(0,0),1.0)[...,None]/255.
    y,x=np.where(m>0); x0,x1,y0,y1=x.min(),x.max()+1,y.min(),y.max()+1; s=int(max(x1-x0,y1-y0)/.9); cx,cy=(x0+x1)/2,(y0+y1)/2
    M=np.float32([[1024/s,0,512-cx*1024/s],[0,1024/s,512-cy*1024/s]])
    comp=(im*a+255*(1-a)).astype('u1'); o=cv2.warpAffine(comp,M,(1024,1024),flags=cv2.INTER_AREA,borderValue=(255,255,255)); cv2.imwrite(f'cut/{n}.png',o)
    np.save(f'cut/{n}-M.npy',M)
