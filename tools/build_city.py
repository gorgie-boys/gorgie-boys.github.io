# Edinburgh beyond Gorgie: hills, satellite colour, and simple roofs for the wider city.
# usage: python build_city.py <folder with dem/ sat.png c1..c4.json> <game folder>   (needs numpy, Pillow, shapely)
import sys,json,math,os,struct
import numpy as np
from PIL import Image,ImageFilter
from shapely.geometry import Polygon
S,G=sys.argv[1:3]
la0,lo0=55.9385,-3.2335;kx=111320*math.cos(math.radians(la0));kz=110574
def merc(x,z,Z):
    lo=lo0+x/kx;la=np.radians(la0-z/kz);n=2**Z
    return (lo+180)/360*n,(1-np.log(np.tan(la)+1/np.cos(la))/np.pi)/2*n
D=np.zeros((8*256,5*256))
for i,x in enumerate(range(2009,2014)):
    for j,y in enumerate(range(1275,1283)):
        p=f'{S}/dem/{x}-{y}.png'
        if os.path.exists(p):
            a=np.array(Image.open(p).convert('RGB')).astype(float);D[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
def dem(x,z):
    u,v=merc(np.asarray(x,float),np.asarray(z,float),12);u=np.clip((u-2009)*256-.5,0,D.shape[1]-2);v=np.clip((v-1275)*256-.5,0,D.shape[0]-2);i=u.astype(int);j=v.astype(int);f=u-i;g=v-j
    return (D[j,i]*(1-f)+D[j,i+1]*f)*(1-g)+(D[j+1,i]*(1-f)+D[j+1,i+1]*f)*g
m=json.load(open(G+'/data/map.json'));co=m['co'];h0=float(dem(0,0))
def H(x,z):x=x/500;z=z/500;return co[0]+co[1]*x+co[2]*z+co[3]*x*x+co[4]*x*z+co[5]*z*z
R=9000;N=241
# finer in the middle: warp a unit grid
t=np.linspace(-1,1,N);ax=np.sign(t)*(np.abs(t)*.22+np.abs(t)**2.4*.78)*R
X,Zz=np.meshgrid(ax,ax);Y=np.maximum(dem(X,Zz),0)-h0
dx=np.maximum(np.maximum(-624-X,X-744),0);dz=np.maximum(np.maximum(-580-Zz,Zz-592),0);d=np.hypot(dx,dz)
cx=np.clip(X,-624,744);cz=np.clip(Zz,-580,592);w=np.clip(d/500,0,1);w=w*w*(3-2*w)
Y=np.where(d<=0,H(X,Zz)-7,(H(cx,cz)-1.2-5*np.exp(-d/60))*(1-w)+Y*w)
np.concatenate([ax.astype('<f4'),Y.astype('<f4').ravel()]).tofile(G+'/data/hills.bin')
# satellite picture, resampled square to the same warped grid space (plain square, u=x/R)
sat=np.array(Image.open(S+'/sat.png')).astype(float);n=2048;q=(np.arange(n)+.5)/n*2-1
px,pz=np.meshgrid(q*R,q*R);u,v=merc(px,pz,13);i=np.clip(((u-4018)*256).astype(int),0,sat.shape[1]-1);j=np.clip(((v-2550)*256).astype(int),0,sat.shape[0]-1);T=sat[j,i]
T=255*np.clip(T/255*1.9,0,1)**.92;g=T.mean(2,keepdims=True);T=g+(T-g)*.78;T*=np.array([1.12,1.02,.86])
Image.fromarray(np.clip(T,0,255).astype('uint8')).save(G+'/tex/sat.jpg',quality=84)
B=[];seen=set()
for k in(1,2,3,4):
    p=f'{S}/c{k}.json'
    if not os.path.exists(p) or open(p,encoding='utf8').read(1)!='{':print('missing',p);continue
    for e in json.load(open(p,encoding='utf8'))['elements']:
        if e['id'] in seen or 'geometry' not in e or len(e['geometry'])<4:continue
        seen.add(e['id']);P=Polygon([((a['lon']-lo0)*kx,-(a['lat']-la0)*kz) for a in e['geometry']])
        if not P.is_valid:P=P.buffer(0)
        A=P.area;c=P.centroid;r=math.hypot(c.x,c.y)
        if -630<c.x<750 and -588<c.y<600:continue
        if A<(90 if r<900 else 170 if r<1700 else 330 if r<2600 else 600):continue
        tg=e['tags']
        try:h=float(str(tg.get('height','')).replace('m',''))
        except:
            try:h=float(tg.get('building:levels'))*3.2+2
            except:h=13.5 if r<2600 and A>140 and tg['building'] in('yes','apartments','tenement','residential') else 7
        if 'Murrayfield' in tg.get('name','') and A>9000:continue
        mr=P.minimum_rotated_rectangle
        if mr.geom_type!='Polygon':continue
        q2=list(mr.exterior.coords);a,b,c2=q2[0],q2[1],q2[2];l=math.dist(a,b);w2=math.dist(b,c2);an=math.atan2(b[1]-a[1],b[0]-a[0])
        if l<w2:l,w2=w2,l;an+=math.pi/2
        k2=max(.5,min(1,A/(l*w2+.01)));w2*=k2**.5
        flat=tg['building'] in('industrial','warehouse','retail','commercial','supermarket','office','university','hospital','school','sports_centre') or w2>28
        cc=mr.centroid;y=max(float(dem(cc.x,cc.y)),0)-h0;B.append((-A*h/(r*r+1e5),cc.x,cc.y,y-3,l,w2,min(h,60)+3,an,1. if flat else 0.))
B.sort();B=B[:9000];np.array([b[1:] for b in B],'<f4').tofile(G+'/data/roofs.bin')
json.dump({'n':N,'R':R,'roofs':len(B),'h0':h0,'castle':[(-3.1999-lo0)*kx,-(55.9486-la0)*kz],'murrayfield':[(-3.2409-lo0)*kx,-(55.9422-la0)*kz]},open(G+'/data/city.json','w'))
print('h0',h0,'roofs',len(B),'top',Y.max(),'seat',float(dem((-3.1618-lo0)*kx,-(55.9441-la0)*kz))-h0,'castle',float(dem((-3.1999-lo0)*kx,-(55.9486-la0)*kz))-h0)
