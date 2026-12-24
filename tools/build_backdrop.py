# The whole city as seen from any district: ground heights every 30 m, and one block per building.
# python -I build_backdrop.py <pylib> <edi folder> <outdir>
import sys;sys.path.insert(0,sys.argv[1])
import pickle,math,gzip,json,numpy as np
from PIL import Image,ImageDraw
from shapely.geometry import Polygon
ED,OUT=sys.argv[2:4];DT=np.load(ED+'/dtm.npy',mmap_mode='r');DS=np.load(ED+'/dsm.npy',mmap_mode='r')
q=np.asarray(DT[:6090,:8700],'f4')/20;g=q.reshape(406,15,580,15).mean((1,3));h=np.round(g*20).astype('<i2')
d=np.diff(h.astype(int),axis=1,prepend=0).astype('<i2');open(OUT+'/ground.gz','wb').write(gzip.compress(d.tobytes(),9,mtime=0))
c=pickle.load(open(ED+'/city.pkl','rb'));R=[]
for i,gm,ho,t in c['areas']:
    k=t.get('building')
    if not k or k in('no','construction','roof') or len(gm)<4:continue
    P=Polygon(gm)
    if not P.is_valid:P=P.buffer(0)
    A=P.area
    if A<45 or P.is_empty:continue
    mr=P.minimum_rotated_rectangle
    if mr.geom_type!='Polygon':continue
    a,b,e=list(mr.exterior.coords)[:3];l,w=math.dist(a,b),math.dist(b,e);an=math.atan2(b[1]-a[1],b[0]-a[0])
    if l<w:l,w=w,l;an+=math.pi/2
    w*=max(.5,min(1,A/(l*w+.01)))**.5;cc=mr.centroid;x,z=cc.x,cc.y;c0,r0=int((x+7200)/2),int((z+6800)/2);s=max(1,int(min(l,w)/6))
    a1=DS[max(0,r0-s):r0+s+1,max(0,c0-s):c0+s+1];a2=DT[max(0,r0-s):r0+s+1,max(0,c0-s):c0+s+1]
    if a1.size==0:continue
    y=float(np.median(a2))/20;hh=float(np.percentile(a1.astype('f4')-a2,75))/20
    if hh<2:continue
    fl=1 if k in('industrial','warehouse','retail','commercial','supermarket','office','university','hospital') or w>28 else 0
    old=math.hypot(x-2590,z+1490)<2600 or math.hypot(x-3960,z+3760)<1300 or math.hypot(x,z)<1100 or math.hypot(x-1465,z-1270)<1300
    R.append((round(x),round(z),round(y*10),round(min(l,300)*5),round(min(w,200)*5),round(min(hh,80)*10),round((an%math.pi)*1000),fl+2*old))
R=np.array(R,'<i2');R=R[np.lexsort((R[:,0]//300,R[:,1]//300))];open(OUT+'/blocks.gz','wb').write(gzip.compress(R.T.tobytes(),9,mtime=0))
import os;print(h.shape,h.min()/20,h.max()/20,len(R),os.path.getsize(OUT+'/ground.gz')//1024,os.path.getsize(OUT+'/blocks.gz')//1024)
