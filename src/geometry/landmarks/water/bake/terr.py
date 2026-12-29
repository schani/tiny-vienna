import struct,numpy as np,json
b=open('/home/schani/Work/tiny-vienna/public/data/terrain.bin','rb').read()
x0,z0,step,nx,nz,datum=struct.unpack('6f',b[:24]); nx=int(nx);nz=int(nz)
h=np.frombuffer(b[24:],'<i2').reshape(nz,nx)/1000
def mean(a,ax):
    p=np.pad(a,[(4,4) if i==ax else (0,0) for i in (0,1)],'edge'); c=np.cumsum(np.insert(p,0,0,ax),ax)
    return (np.take(c,range(9,c.shape[ax]),ax)-np.take(c,range(0,c.shape[ax]-9),ax))/9
s=h
for _ in range(3): s=mean(mean(s,1),0)
H=h+2*s
def at(a,x,z): return a[int(round((z-z0)/step)),int(round((x-x0)/step))]
if __name__=='__main__':
    print(x0,z0,step,nx,nz,datum,h.min(),h.max())
    for x,z in [(-3,-1355),(60,-1297),(120,-1225),(200,-1110),(262,-980),(330,-870),(395,-780),(490,-690),(570,-640),(690,-618),(860,-600),(950,-600),(1040,-590),(800,60),(900,-60),(960,-200),(1040,-400),(735,110),(100,-1270),(300,-1000),(700,-640),(900,-620)]: print(x,z,'true %.1f app %.1f'%(at(h,x,z)+datum,at(H,x,z)))
