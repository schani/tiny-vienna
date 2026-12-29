# quick start: laser rasters memory-mapped, own folder for photo tiles that the project lacks
import sys,os
sys.path.insert(0,'/home/schani/Work/tiny-vienna/scripts'); os.chdir('/home/schani/Work/tiny-vienna/scripts')
import numpy as np
import build_roofs as roofs
from roof_survey import Survey as S0, HERE
W=os.path.expanduser('~/.cache/tw-scratch/water')
class Survey(S0):
    @staticmethod
    def mosaic(kind,res):
        p=f'{W}/{kind}.npy'
        if not os.path.exists(p): np.save(p,S0.mosaic(kind,res))
        return np.load(p,mmap_mode='r')
    @staticmethod
    def tile_path(tx,ty):
        a=os.path.join(HERE,'ortho_tiles',f'20_{ty}_{tx}.jpeg'); return a if os.path.exists(a) else f'{W}/ortho/20_{ty}_{tx}.jpeg'
s=Survey(roofs.to_local)
