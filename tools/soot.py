# One picture of dirt and weathering for every surface: the marks of a weathered rock (rock_2, Poly Haven, CC0), given the same tones and the
# same strength at every size as the sandstone wall it replaces (large_sandstone_blocks, Poly Haven, CC0), but with no blocks to be seen in it.
# python -I tools/soot.py <folder with numpy and PIL> <game folder>
import sys,glob;sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image
g=sys.argv[2]
def load(n):return np.asarray(Image.open(glob.glob(f'{g}/tex/{n}_c.*')[0]).convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float64)
A=load('large_sandstone_blocks');B=load('rock_2');N=1024
f=np.fft.fftfreq(N)*N;R=np.hypot(*np.meshgrid(f,f)).astype(int);R=np.minimum(R,N//2)
def rad(P):
    s=np.bincount(R.ravel(),P.ravel())/np.maximum(1,np.bincount(R.ravel()));return s
out=np.zeros_like(A)
for c in range(3):
    # the three channels mostly alike, as in the wall it stands in for, with a little of their own
    src=.80*B[...,1]+.20*np.roll(B[...,c],(137*c,211*c),(0,1))
    # a cap on the deepest pits, so there are no black holes
    lo,hi=np.percentile(src,[3,99.7]);src=np.clip(src,lo,hi)
    a=np.fft.fft2(A[...,c]-A[...,c].mean());b=np.fft.fft2(src-src.mean())
    pa=rad(np.abs(a)**2);pb=rad(np.abs(b)**2);k=np.sqrt(pa/np.maximum(pb,1e-9));k=np.convolve(np.r_[k[:3][::-1],k,k[-3:]],np.ones(7)/7,'same')[3:-3]
    q=np.fft.ifft2(b*k[R]).real
    for _ in range(3):  # tones of the old picture, then its strength at every size again
        o=np.argsort(q.ravel());t=np.sort(A[...,c].ravel());h=np.empty(N*N);h[o]=t;h=h.reshape(N,N)
        d=np.fft.fft2(h-h.mean());pd=rad(np.abs(d)**2);kk=np.sqrt(pa/np.maximum(pd,1e-9));q=np.fft.ifft2(d*kk[R]).real
    out[...,c]=h
im=Image.fromarray(np.clip(out,0,255).round().astype(np.uint8))
im.save(f'{g}/pix/soot.webp',quality=82,method=6);im.resize((512,512),Image.LANCZOS).save(f'{g}/pix/m/soot.webp',quality=80,method=6)
for s in(1,8,32):
    z=lambda X:np.asarray(Image.fromarray(X.clip(0,255).astype(np.uint8)).resize((N//s,N//s),Image.BOX)).astype(float)
    print(s,'old',z(A).mean((0,1)).round(1),z(A).std((0,1)).round(1),'new',z(out).mean((0,1)).round(1),z(out).std((0,1)).round(1))
