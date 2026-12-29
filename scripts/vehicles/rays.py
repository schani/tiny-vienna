"""Rays against triangles, on four threads (rays.c, compiled at the first use)."""
import ctypes, os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.expanduser('~/.cache/tw-scratch/vehicle-rays.so')
if not os.path.exists(LIB) or os.path.getmtime(LIB) < os.path.getmtime(HERE + '/rays.c'):
    subprocess.run(['gcc', '-O3', '-march=native', '-shared', '-fPIC', '-fopenmp', HERE + '/rays.c', '-o', LIB, '-lm'], check=True)
L = ctypes.CDLL(LIB)
fp, ip, up = (np.ctypeslib.ndpointer(t, flags='C') for t in ('f4', 'i4', 'u1'))
L.rt_build.argtypes = [fp, ctypes.c_int, up]
L.rt_closest.argtypes = [fp, fp, ctypes.c_int, ctypes.c_int, fp, ip]
L.rt_ao.argtypes = [fp, fp, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_float, fp]
f4 = lambda a: np.ascontiguousarray(a, 'f4')
_held = None


def build(P, F, solid=None):
    """`solid`: bits per triangle, of which each question below names those that stop a ray"""
    global _held
    _held = np.ascontiguousarray(np.ones(len(F)) if solid is None else solid, 'u1'); L.rt_build(f4(P[F].reshape(-1, 9)), len(F), _held)


def closest(o, d, mask=1):
    o, d = f4(o), f4(d); t = np.zeros(len(o), 'f4'); i = np.zeros(len(o), 'i4'); L.rt_closest(o, d, len(o), mask, t, i); return t, i


def openness(p, n, mask=1, rays=128, far=3.):
    """how much of the sky above and the road below reaches each point"""
    r = np.zeros(len(p), 'f4'); L.rt_ao(f4(p), f4(n), len(p), mask, rays, far, r); return r
