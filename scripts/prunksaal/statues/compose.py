"""statue on white, centred, for sg.py: compose.py name [y1 of the lowest row used, 0..1] ; marble is darkened a little, so that its outline shows on the white"""
import cv2,numpy as np,sys
sys.path.insert(0,''); P='p/'; L='Statues_in_the_State_Hall_of_the_Austrian_National_Library_0%d.jpg'
W={'bust':'bust.png','laurel':L%4,'lion':L%5,'blessing':L%6,'baton':L%7,'crossed':'Wien-Innenstadt__Hofbibliothek__Statue-1.JPG','wig':'Wien-Innenstadt__Hofbibliothek__Statue-2.JPG','charles':'Statue_Charles_VI_Prunksaal_P_P_Strudel.jpg','charles2':'Nationalbibliothek_(DSC02689).jpg','charles3':'Wien-Innenstadt__Hofbibliothek__Statue_von_Charles_VI.JPG'}
n=sys.argv[1]; box=[float(v) for v in sys.argv[2].split(',')] if len(sys.argv)>2 else [0,0,1,1]
im=cv2.imread(P+W[n]).astype('f4')/255; a=cv2.imread(f'../matte/out/{n}-a.png',0).astype('f4')/255; H,w=a.shape
k=np.zeros_like(a); k[int(box[1]*H):int(box[3]*H),int(box[0]*w):int(box[2]*w)]=1; a=a*k
c,l,st,_=cv2.connectedComponentsWithStats((a>.5).astype('u1')); m=l==1+np.argmax(st[1:,4]); a*=cv2.dilate(m.astype('u1'),np.ones((9,9)))
g=im@np.array([.114,.587,.299],'f4'); s=g[m]; lo,hi=np.quantile(s,[.02,.98]); u=((g-lo)/(hi-lo)).clip(0,1); u=.12+.62*u**1.1; im=im*(u/np.maximum(g,.02))[...,None]
y,x=np.where(m); x0,x1,y0,y1=x.min(),x.max()+1,y.min(),y.max()+1; s=max(x1-x0,y1-y0)/.9; M=np.float32([[1024/s,0,512-(x0+x1)/2*1024/s],[0,1024/s,512-(y0+y1)/2*1024/s]])
o=cv2.warpAffine(im*a[...,None],M,(1024,1024),flags=cv2.INTER_AREA)+(1-cv2.warpAffine(a,M,(1024,1024),flags=cv2.INTER_AREA))[...,None]
cv2.imwrite(f'cut/{n}.png',(o.clip(0,1)*255).astype('u1')); np.save(f'cut/{n}-M.npy',M); print(n,o.shape)
