import onnxruntime as o,numpy as np,cv2,sys,os,time
P='/home/schani/.cache/tw-scratch/prunksaal/stat/p/'; L='Statues_in_the_State_Hall_of_the_Austrian_National_Library_0%d.jpg'
W={'karll':'karl-left.jpg','karlb':'karl-back.png','karlw':'karl-wing.jpg','karlf':'karl-front.jpg','laurel':L%4,'lion':L%5,'blessing':L%6,'baton':L%7,'crossed':'Wien-Innenstadt__Hofbibliothek__Statue-1.JPG','wig':'Wien-Innenstadt__Hofbibliothek__Statue-2.JPG','charles':'Statue_Charles_VI_Prunksaal_P_P_Strudel.jpg','charles2':'Nationalbibliothek_(DSC02689).jpg','charles3':'Wien-Innenstadt__Hofbibliothek__Statue_von_Charles_VI.JPG'}
s=o.SessionOptions(); s.intra_op_num_threads=5; s.enable_cpu_mem_arena=False; s.enable_mem_pattern=False; s.graph_optimization_level=o.GraphOptimizationLevel.ORT_ENABLE_BASIC; m=o.InferenceSession('birefnet-lite.onnx',s,providers=['CPUExecutionProvider']); I=m.get_inputs()[0]; print(I.shape)
os.makedirs('out',exist_ok=True); T=[]
for n in (sys.argv[1:] or W):
    im=cv2.imread(P+W[n]); assert im is not None,n; t=time.time(); H,w=im.shape[:2]
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)[...,::-1].astype('f4')/255; x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f4')
    y=m.run(None,{I.name:x})[0][0,0]; y=1/(1+np.exp(-y)) if y.min()<-.01 or y.max()>1.01 else y; a=cv2.resize(y,(w,H),interpolation=cv2.INTER_CUBIC).clip(0,1)
    cv2.imwrite(f'out/{n}-a.png',(a*255).astype('u1')); v=(im*a[...,None]+np.array([200,60,200])*(1-a[...,None])).astype('u1'); T.append(cv2.resize(v,(int(w*900/H),900),interpolation=cv2.INTER_AREA)); print(n,im.shape,round(time.time()-t,1),flush=True)
cv2.imwrite('out/all.jpg',np.concatenate(T,1))
