"""Sculpt in levelled oblique crops, then integrate measured slopes in both cameras."""
from pathlib import Path
import os
import cv2 as cv
import numpy as np
from scipy.spatial.transform import Rotation
from common import normal, unit, render, clip
import config as cfg
from antaeus_clay import Clay
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import fast_simplification as fs
def largest(v,f):
    g=coo_matrix((np.ones(f.size,'u1'),(f.ravel(),np.roll(f,1,axis=1).ravel())),(len(v),len(v)))
    num,lab=connected_components(g,directed=False)
    sizes=np.bincount(lab)
    for i in np.argsort(sizes)[::-1][:10]:
        q=v[lab==i]
        print('part',sizes[i],q.min(0),q.max(0))
    ids=lab==np.argmax(sizes)
    return v[ids],(np.cumsum(ids)-1)[f[ids[f[:,0]]]].astype('i')
def picture(v,f,light,az=0,orig=False,ang=0):
    rot=Rotation.from_euler('y',az,degrees=True).as_matrix()
    if orig:rot=Rotation.from_euler('z',ang,degrees=True).as_matrix()@rot
    p=(v-[245,245,0])@rot.T+([250,250,0] if az else rot@[245-250,245-250,0]+[250,250,0])
    n=normal(v*[1,-1,1],f)*[1,-1,1]
    o=render(p,f,n@rot.T,n@rot.T,500,500);d=o[:,:,0]
    n=unit(o[:,:,1:4]);mask=d>-500
    ambient=np.ones_like(d)
    for step in (4,11,24,48):
        for a in np.arange(0,6):
            sh=np.roll(d,(int(step*np.sin(a)),int(step*np.cos(a))),(0,1))
            ambient-=np.clip((sh-d)/step-.15,0,1)*.022
    # Local ambient occlusion from the depth horizon along each azimuth.
    occ=0.
    for theta in np.arange(10)*np.pi/5:
        line=np.zeros_like(d)
        for step in (3,6,10,15,23,32,49):
            a,b=np.cos(theta),np.sin(theta)
            elev=(np.roll(d,(-round(b*step),-round(a*step)),(0,1))-d)/step
            line=np.maximum(line,clip((a*n[:,:,0]+b*n[:,:,1]+n[:,:,2]*elev-.09)/np.sqrt(1+elev**2)))
        occ+=line/10
    ambient=clip(ambient*(1-1.02*occ))
    # Visibility in the directional sun
    sun=unit(np.array(light)@rot.T)
    t=unit(np.cross([0,1,0],sun));R=np.array([t,np.cross(sun,t),sun])
    o2=render((p-[250,250,0])@R.T+[250,250,0],f,p,p,500,500)
    y,x=np.mgrid[:500,:500];ray=np.stack([x-250,y-250,d],2)@R.T+[250,250,0]
    z=cv.remap(o2[:,:,0],ray[:,:,:2].astype('f'),None,cv.INTER_LINEAR)
    lit=clip(1-(z-ray[:,:,2]-2)/6)
    col=ambient*(.64+.095*n[:,:,2]-.10*n[:,:,1])+.30*lit*clip(n@sun)
    im=np.clip(col*250,0,255).astype('u1');im[~mask]=72
    return im,mask,d
def evaluate(v,f,name,ang):
    # Sun from upper left in the camera, transformed to levelled head coordinates
    light=Rotation.from_euler('z',-ang,degrees=True).apply([-.36,-.83,.46])
    print('sun',light)
    target=cv.imread('s'+name+'flat.jpg',0)
    q,mask,d=picture(v,f,light)
    Y,X=np.mgrid[:500,:500]
    valid=mask&(((X-250)/104)**2+((Y-265)/110)**2<1)
    def ncc(x,y):return np.corrcoef(x[valid],y[valid])[0,1]
    print('ncc',ncc(target,q),'depth',d[250,250])
    cv.imwrite(name+'-flat.jpg',np.hstack([target,q]))
    rows=[cv.imread('s'+name+'.jpg',0),picture(v,f,light,orig=True,ang=ang)[0]]
    rows.extend(picture(v,f,light,az)[0] for az in (-45,45))
    cv.imwrite(name+'-sheet.jpg',np.vstack([np.hstack([p[53:428,49:442] for p in rows[k:k+2]]) for k in (0,2)]))

from scipy.fft import dctn,idctn
def blur(a,r):return cv.GaussianBlur(a,(0,0),r)
def integrate(x,y,s):
    x=(x+np.roll(x,-1,1))*.5;y=(y+np.roll(y,-1,0))*.5
    q=np.roll(x,1,1)-x+np.roll(y,1,0)-y
    eig=2-2*np.cos(np.pi*np.arange(len(x))/len(x))
    return idctn(dctn(q,norm='ortho')/(s*s+eig[:,None]+eig[None,:]),norm='ortho')
def carve(v,f,name,ang):
    artist.adjust(v,name)
    mat=cv.getRotationMatrix2D((250,250),ang,1)
    src=cv.imread('s'+name+'.png',0)
    grey=cv.warpAffine(cv.resize(src,(500,500),interpolation=cv.INTER_AREA),mat,(500,500)).astype('f')/255
    q=np.load('../pilot/side'+name+'-face-normal.npy')
    q=cv.warpAffine(cv.resize(q,(500,500)),mat,(500,500))*[1,-1,1]
    q[:,:,:2]=q[:,:,:2]@mat[:,:2].T
    n=normal(v*[1,-1,1],f)*[1,-1,1]
    sample=lambda im:np.concatenate([cv.remap(im,t[:,:2].astype('f').reshape(-1,1,2),None,cv.INTER_LINEAR)[:,0] for t in np.array_split(v,22)])
    r=render(v,f,n,n,500,500)
    surface=unit(r[:,:,1:4])
    mask=clip((surface[:,:,2]-.10)*2.3)*(r[:,:,0]>-300)
    # Use separate head-normal estimates only for the differential, rather than
    # flattening the model against the depth map at occlusion boundaries.
    def slope(x):return -x[:,:,:2]/np.maximum(.28,x[:,:,2:])
    grad=np.clip(slope(q)-slope(surface),-1.6,1.6)*mask[:,:,None]
    change=integrate(grad[:,:,0],grad[:,:,1],.092)
    light=Rotation.from_euler('z',-ang,degrees=True).apply([-.36,-.83,.46])
    sun=unit(light)
    # Shape from shading on the native monochrome measurements, band limited
    # by the size of a lock. Use irradiance to constrain the tangent in sun.
    u=grey-blur(grey,6)
    delta=blur(u,1.05)
    t=np.gradient(blur(grey,1.2))
    dx=-delta*sun[0]+.58*t[1];dy=-delta*sun[1]+.58*t[0]
    corr=integrate(dx*mask,dy*mask,.17)
    depth=sample(cv.dilate(r[:,:,0],np.ones((3,3),'u1')))
    weight=clip(1-np.maximum(0,depth-v[:,2]-1)/16)*clip((n[:,2]-.423)*3.8)
    # A 500 px sampling at the face, about 1.8 mm.
    height=blur(.88*change+5.3*corr+6.4*delta,.86)
    offset=sample(height)*weight
    # Keep occlusion contours smooth under the photographic refinement.
    v[:,2]+=np.clip(offset,-7,7)
    R=Rotation.from_euler('xyz',np.load(name+'-fit.npy')[:3],degrees=True).as_matrix()
    pose=np.load(name+'-fit.npy')
    p=(v-[250,250,0])@R.T*pose[3]+[pose[4],pose[5],0]
    ref=cv.imread('p'+name+'flat.jpg',0).astype('f')/255.
    obs=render(p,f,n@R.T,n@R.T,500,500)
    def read(a):return np.concatenate([cv.remap(a,t[:,:2].astype('f').reshape(-1,1,2),None,cv.INTER_LINEAR)[:,0] for t in np.array_split(p,22)])
    occ=read(cv.dilate(obs[:,:,0],np.ones((3,3),'u1')))
    k=clip(1-np.maximum(0,occ-p[:,2]-1)/14)*clip(((n@R.T)[:,2]-.423)*3.8)
    d=blur(ref,.8)-blur(ref,6)
    h=integrate(d*.6,d*.7,.16)
    other=read(blur(4*h+4*d,1))*k*(1-.62*weight)
    v+=R[2]*np.clip(other,-4.,4.)[:,None]
    return v

from scipy.sparse import diags
def solve(v,f,name,ang):
    sun=unit(Rotation.from_euler('z',-ang,degrees=True).apply([-.36,-.83,.46]))
    target=cv.imread('s'+name+'flat.jpg',0).astype('f')/255.
    Y,X=np.mgrid[:500,:500]
    area=((X-250)/104)**2+((Y-265)/110)**2<1
    rows=f.ravel()
    adjacency=coo_matrix((np.ones(f.size,'f'),(rows,np.roll(f,1,axis=1).ravel())),shape=(len(v),len(v))).tocsr()
    avg=diags(1/np.maximum(1,adjacency@np.ones(len(v))))@adjacency
    sample=lambda im:np.concatenate([cv.remap(im,t[:,:2].astype('f').reshape(-1,1,2),None,cv.INTER_LINEAR)[:,0] for t in np.array_split(v,8)])
    base=v[:,2].copy()
    support=clip((1.68-((v[:,0]-250)/112)**2-((v[:,1]-265)/116)**2)*1.2)
    for i,radius in enumerate([9,6,4,3,2,1.6,1.35,1.1]+[1]*16):
        image,mask,d=picture(v,f,sun)
        image=image.astype('f')/255
        ok=area&mask
        print('correlation',i,np.corrcoef(image[ok],target[ok])[0,1],flush=True)
        if np.corrcoef(image[ok],target[ok])[0,1]>.80:break
        n=normal(v*[1,-1,1],f)*[1,-1,1]
        o=render(v,f,n,n,500,500)
        nn=unit(o[:,:,1:4])
        select=clip((nn[:,:,2]-.13)*2.2)*mask
        # Rescale a luminance residual to compensate for exposure, removing
        # low frequencies that are ambiguous with albedo and indirect light.
        photo=(target-target[ok].mean())*(image[ok].std()/target[ok].std())+image[ok].mean()
        diff=(photo-image)*select
        diff=blur(diff,.9)-.84*blur(diff,25)
        ambient=np.array([0,-.105,.10])
        light=ambient+sun*clip((nn@sun+.04)*3)[:,:,None]*.32
        jac=(nn*(nn*light).sum(2)[:,:,None]-light)*nn[:,:,2:]
        grad=jac[:,:,:2]*(diff*select/(.045+(jac[:,:,:2]**2).sum(2)))[:,:,None]
        update=integrate(grad[:,:,0],grad[:,:,1],.061)
        z=sample(cv.dilate(d,np.ones((3,3),'u1')))
        weight=clip(1-np.maximum(0,z-v[:,2]-1.5)/12)*clip((n[:,2]-.423)*3.8)
        height=blur(update*1.65+diff*2.3,radius*.62)
        offset=sample(height)*weight
        for j in range(2):offset=.55*offset+.45*(avg@offset)
        step=v[:,2]-base+np.clip(offset,-2.6,2.6)*support
        step=.91*step+.09*(avg@step)
        v[:,2]=base+np.clip(step,-11.,11.)
    return v
def weld(v,f,name):
    import ctypes as ct
    from skimage.measure import marching_cubes
    from scipy.ndimage import gaussian_filter
    step = .91 if name=='H' else 1.
    start = v.min(0)-7.031
    p = np.ascontiguousarray((v-start)/step,'f')
    f = np.ascontiguousarray(f,'i')
    vol = np.zeros(tuple(np.ceil(p.max(0)+9).astype(int)), dtype='i1')
    ct.CDLL('./draw.so').fill(*vol.shape,ct.c_void_p(p.ctypes.data),ct.c_void_p(f.ctypes.data),len(f),ct.c_void_p(vol.ctypes.data))
    # In this sampling two millimetres is about a cell. Suppress thin sheets
    # with a 3.4-cell minimum slab width and round the exposed edges again.
    density=gaussian_filter(vol,1.45,output=np.float32)
    del vol
    density-=.46
    np.maximum(density,0,out=density)
    gaussian_filter(density,.78,output=density)
    v,f,_,_=marching_cubes(density,.22,allow_degenerate=False)
    del density
    v,f=largest(v*step+start,f.astype('i'))
    return fs.simplify(v.copy(),f.copy(),target_count=56000,agg=5.6)


def polish(v,f,name,ang):
    # Extend the visible displacement smoothly down whole view rays. Its
    # depth derivative stays below 0.36 so layers cannot swap order.
    sun=unit(Rotation.from_euler('z',-ang,degrees=True).apply([-.36,-.83,.46]))
    target=cv.imread('s'+name+'flat.jpg',0).astype('f')/255.
    y,x=np.mgrid[:500,:500]
    area=((x-250)/104)**2+((y-265)/110)**2<1
    support=clip((1.76-((x-250)/111)**2-((y-265)/114)**2)*1.25)
    sample=lambda im:cv.remap(im,v[:,:2].astype('f').reshape(-1,1,2),None,cv.INTER_LINEAR)[:,0]
    base=v[:,2].copy()
    _,_,z=picture(v,f,sun)
    depth=sample(blur(cv.dilate(z,np.ones((9,9),'u1')),1.1))
    taper=clip(1-np.maximum(0,depth-base-9)/48)
    field=np.zeros_like(z)
    for i in range(24):
        image,mask,d=picture(v,f,sun)
        image=image.astype('f')/255
        ok=area&mask
        score=np.corrcoef(image[ok],target[ok])[0,1]
        print('welded fit',i,score,flush=True)
        if score>.775:break
        n=normal(v*[1,-1,1],f)*[1,-1,1]
        nn=unit(render(v,f,n,n,500,500)[:,:,1:4])
        visibility=clip((nn[:,:,2]-.423)*4)*mask
        ref=(target-target[ok].mean())*(image[ok].std()/target[ok].std())+image[ok].mean()
        diff=blur((ref-image)*visibility,1.25)
        light=np.array([0,-.105,.10])+sun*clip((nn@sun+.04)*3)[:,:,None]*.32
        jac=(nn*(nn*light).sum(2)[:,:,None]-light)*nn[:,:,2:]
        grad=jac[:,:,:2]*(diff*visibility/(.05+(jac[:,:,:2]**2).sum(2)))[:,:,None]
        update=integrate(grad[:,:,0],grad[:,:,1],.051)
        shift=blur((1.65*update+2.8*diff)*support,2.15)
        field=blur(np.clip(field+np.clip(shift,-2.2,2.2),-14,14),.54)
        v[:,2]=base+sample(field)*taper
    return v

from importlib import import_module

artist = import_module(cfg.clay)
Path("heads").mkdir(exist_ok=True)
for i, key in enumerate(('p','s')):
    im = cv.imread('data/'+cfg.photos[i][0])
    scale = len(im)/cfg.height
    for name, box, ang, *_ in cfg.separate_heads:
        x,y,w = cfg.secondary['side'+name+'-face'] if i else box
        x,y,w = [round(a*scale) for a in (x,y,w)]
        c = im[y:y+w,x:x+w]
        prefix = 'heads/'+key+name
        cv.imwrite(prefix+'.png', c)
        cv.imwrite(prefix+'.jpg',cv.resize(c,(500,500)))
        q = cv.imread(prefix+'.jpg')
        mat = cv.getRotationMatrix2D((250,250),ang,1)
        cv.imwrite(prefix+'flat.jpg',cv.warpAffine(q,mat,(500,500)))
    del im

os.chdir("heads")
Path("draw.so").write_bytes(Path("../draw.so").read_bytes())
for name, _, ang, *_ in cfg.separate_heads:
    np.save(name+'-fit.npy', artist.poses[name])
    m = Clay(1.0 if name=='A' else .91)
    artist.models[name](m)
    v,f = m.mesh()
    del m
    v,f = largest(v,f)
    v = carve(v.astype('f').astype(float),f,name,ang)
    v,f = fs.simplify(v.copy(),f.copy(),target_count=48000,agg=6)
    v = solve(v,f,name,ang)
    v,f = weld(v,f,name)
    v = polish(v,f,name,ang)
    np.savez('shaded'+name+'.npz',v=v,f=f)
    evaluate(v,f,name,ang)
