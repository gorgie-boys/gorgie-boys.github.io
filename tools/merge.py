# survey tiles -> one 2 m grid of ground (dtm) and tops (dsm) in game metres, decimetre-ish int16 (5 cm steps)
import sys;sys.path.insert(0,sys.argv[1])
import numpy as np,math,glob,os
from pyproj import Transformer
from PIL import Image
la0,lo0=55.9385,-3.2335;kx=111320*math.cos(math.radians(la0));kz=110574
X0,X1,Z0,Z1=-7200,10200,-6800,5400;S=2
nx=(X1-X0)//S;nz=(Z1-Z0)//S
T=Transformer.from_crs(4326,27700,always_xy=True)
# survey position of each cell: exact on a 200 m lattice, straight lines between
gx=np.arange(X0,X1+201,200.);gz=np.arange(Z0,Z1+201,200.);GX,GZ=np.meshgrid(gx,gz);E,N=T.transform(lo0+GX/kx,la0-GZ/kz)
def lat(A,x,z):
    u=(x-X0)/200;v=(z-Z0)/200;i=np.minimum(u.astype(int),len(gx)-2);j=np.minimum(v.astype(int),len(gz)-2);f=u-i;g=v-j
    return (A[j,i]*(1-f)+A[j,i+1]*f)*(1-g)+(A[j+1,i]*(1-f)+A[j+1,i+1]*f)*g
def merc():
    z=13;D={}
    for p in glob.glob('dem/*.png'):
        x,y=map(int,os.path.basename(p)[:-4].split('-'));a=np.asarray(Image.open(p).convert('RGB')).astype('f4');D[x,y]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    xs=sorted({k[0] for k in D});ys=sorted({k[1] for k in D});return np.block([[D[x,y] for x in xs] for y in ys]),xs[0],ys[0]
M,mx,my=merc()
def samp(A,u,v):
    i=np.clip(np.floor(u).astype(int),0,A.shape[1]-2);j=np.clip(np.floor(v).astype(int),0,A.shape[0]-2);f=np.clip(u-i,0,1);g=np.clip(v-j,0,1)
    a,b,c,d=A[j,i],A[j,i+1],A[j+1,i],A[j+1,i+1];bad=(a<-900)|(b<-900)|(c<-900)|(d<-900)
    r=(a*(1-f)+b*f)*(1-g)+(c*(1-f)+d*f)*g;return np.where(bad,np.nan,r)
for k in('dtm','dsm'):
    Q=[]
    for p in sorted(glob.glob(f'lid/*_{k}.npz'),key=lambda p:'NT27' not in p):
        q=np.load(p);Q.append((q['a'],float(q['e']),float(q['n']),float(q['s'])))
    O=np.lib.format.open_memmap(f'{k}.npy','w+','i2',(nz,nx));miss=0
    for r in range(0,nz,500):
        z=Z0+(np.arange(r,min(nz,r+500))+.5)*S;x=X0+(np.arange(nx)+.5)*S;X,Z=np.meshgrid(x,z);e=lat(E,X,Z);n=lat(N,X,Z);o=np.full(X.shape,np.nan,'f4')
        for A,e0,n0,s in Q:
            u=(e-e0)/s-.5;v=(n0-n)/s-.5;h,w=A.shape;m=np.isnan(o)&(u>-.5)&(v>-.5)&(u<w-.5)&(v<h-.5)
            if m.any():o[m]=samp(A,u[m],v[m])
        m=np.isnan(o)
        if m.any():
            lo=lo0+X[m]/kx;la=np.radians(la0-Z[m]/kz);nn=2**13;u=((lo+180)/360*nn-mx)*256-.5;v=((1-np.log(np.tan(la)+1/np.cos(la))/np.pi)/2*nn-my)*256-.5;b=samp(M,u,v);b=np.where(np.isnan(b),0,b);o[m]=np.maximum(b,-1);miss+=int(m.sum())
        O[r:r+o.shape[0]]=np.round(o*20)
    print(k,O.shape,'filled from coarse',round(miss/nx/nz,3))
D=np.load('dtm.npy',mmap_mode='r');h=lambda x,z:D[int((z-Z0)/S),int((x-X0)/S)]/20
print('tynecastle',h(66,-51),'easter rd',h((-3.1656-lo0)*kx,-(55.9617-la0)*kz),'seat',max(h((-3.1616-lo0)*kx+a,-(55.94407-la0)*kz+b) for a in range(-20,21,2) for b in range(-20,21,2)),'castle',h((-3.2003-lo0)*kx,-(55.9487-la0)*kz))
