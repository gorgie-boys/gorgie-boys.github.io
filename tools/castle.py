# Edinburgh Castle's ground, cut from the public laser survey: half-metre heights with a clean step at every rampart,
# ramps where the bridge, gate passages and stairs are, what each patch is made of, and a mesh as fine as the ground needs.
#   python -I tools/castle.py <pylib> <dem.npz> <walls.npz> <castle tile .json.gz> <out dir>
import sys,json,gzip,struct
sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.spatial import Delaunay
d=np.load(sys.argv[2]);T=d['dtm'].astype('f8');D=d['dsm'].astype('f8');GX,GZ,s=-340.,-130.,.5
walls={int(k):v for k,v in np.load(sys.argv[3]).items()};J=json.loads(gzip.open(sys.argv[4]).read());out=sys.argv[5]
REG=[(88,2),(58,-20),(-20,-56),(-190,-86),(-272,-60),(-318,-14),(-318,66),(-262,112),(-200,131),(-130,134),(-60,120),(8,92),(62,72),(88,62)]
H,W=T.shape;gx=GX+(np.arange(W)+.5)*s;gz=GZ+(np.arange(H)+.5)*s;XX,ZZ=np.meshgrid(gx,gz)
def poly(P,k=1):
    im=Image.new('L',(W*k,H*k),0);ImageDraw.Draw(im).polygon([((x-GX)/s*k,(z-GZ)/s*k) for x,z in P],fill=1);a=np.array(im).astype('f4')
    return a if k==1 else a.reshape(H,k,W,k).mean((1,3))
def bil(A,x,z):
    u=(np.asarray(x)-GX)/s-.5;v=(np.asarray(z)-GZ)/s-.5;i=np.clip(np.floor(u).astype(int),0,W-2);j=np.clip(np.floor(v).astype(int),0,H-2);f=np.clip(u-i,0,1);g=np.clip(v-j,0,1)
    return (A[j,i]*(1-f)+A[j,i+1]*f)*(1-g)+(A[j+1,i]*(1-f)+A[j+1,i+1]*f)*g
# distance to, and side of, the nearest rampart line
STEP=[0,1,2,3,4,5,7,8,9,10,11,12,14,15,16,18,19,20,21,22,23,24,26,27,29,30,31,32,33,34,36,37,38,39,40,42]
# the parapet's outer face stands a little beyond the surveyed line: move the step to the middle of the masonry
MID={4:.1,37:.1,31:-.1,33:-.1,38:0,1:0,2:-.1,26:0,27:0,7:.2,9:-.1,8:-.1}
def offs(P,o):
    t=np.gradient(P,axis=0);l=np.hypot(t[:,0],t[:,1]);l[l<1e-6]=1;n=np.stack([-t[:,1],t[:,0]],1)/l[:,None];return P+n*o
def dedupe(P):
    k=[0]
    for i in range(1,len(P)):
        if np.hypot(*(P[i]-P[k[-1]]))>.15:k.append(i)
    return P[k]
L={}
for k in STEP:
    P=dedupe(np.asarray(walls[k],float))
    if len(P)>1:L[k]=offs(P,MID.get(k,0))
inside=poly([(-10,66),(-14,16),(-28,15),(-44,17),(-62,22),(-104,2),(-124,-12),(-153,-13),(-165,-24),(-186,-27),(-206,-39),(-227,-48),(-246,-55),(-268,-42),(-268,-32),(-288,6),(-266,40),(-270,44),(-262,50),(-226,88),(-206,107),(-190,113),(-176,113),(-160,105),(-153,105),(-135,118),(-94,116),(-72,86),(-52,82),(-20,76)])>0
# masonry either side of the line (inner edge, outer edge), and the surveyed top all along it
BAND={4:(-1.7,.4),37:(-1.7,.3),31:(-1.3,.5),33:(-.85,.35),38:(-.85,.25),1:(-1.05,.25),2:(-1.3,.3),3:(-.1,1.1),26:(-.7,.3),27:(-1.,.2),7:(-.55,.55),9:(-.55,.35),8:(-.85,.25),12:(-.55,.35),42:(-.5,.4),36:(-.6,.4),32:(-.5,.5),18:(-.4,.4),19:(-.4,.4),16:(-.4,.4),20:(-.45,.45),43:(-.4,.4),28:(-.5,.5),35:(-.5,.5),6:(-.5,.5),13:(-.5,.5)}
def tops(P,k):
    i,o=BAND.get(k,(-.7,.4));l=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];n=max(1,int(round(l[-1]/.5)));q=np.linspace(0,l[-1],n+1);Q=np.stack([np.interp(q,l,P[:,0]),np.interp(q,l,P[:,1])],1);t=np.gradient(Q,axis=0);t/=np.maximum(np.hypot(*t.T),1e-6)[:,None];N=np.stack([-t[:,1],t[:,0]],1)
    h=np.stack([bil(D,*(Q+N*a).T) for a in np.arange(i+.15,o-.1,.2)]);h=np.sort(h,0)[-2] if len(h)>2 else h.max(0);h=nd.median_filter(h,7,mode='nearest')
    def rdp(a,b):
        if b<=a+1:return []
        u=(q[a+1:b]-q[a])/(q[b]-q[a]);e=np.hypot(Q[a+1:b,0]-Q[a,0]-(Q[b,0]-Q[a,0])*u,Q[a+1:b,1]-Q[a,1]-(Q[b,1]-Q[a,1])*u)/.05;f=np.abs(h[a+1:b]-h[a]-(h[b]-h[a])*u)/.22;g=np.maximum(e,f);m=int(g.argmax())
        return rdp(a,a+1+m)+[a+1+m]+rdp(a+1+m,b) if g[m]>1 else []
    K=[0]+rdp(0,len(Q)-1)+[len(Q)-1];return dict(i=round(i,2),o=round(o,2),p=[[round(float(Q[j,0]),2),round(float(Q[j,1]),2),round(float(h[j]),2)] for j in K])
TOP={k:tops(P,k) for k,P in L.items()}
for k in(28,35,43,6,13):
    P=dedupe(np.asarray(walls[k],float))
    if len(P)>1:TOP[k]=tops(P,k)
for k in sorted(TOP):h=[p[2] for p in TOP[k]['p']];print(k,len(h),min(h),round(float(np.median(h)),1),max(h),end=' | ')
print()
# under a roof the ground is a guess: carry in what lies outside its walls
R=D-T;bm=(R>1.7)&(inside)
bm=nd.binary_opening(bm,np.ones((3,3)));bm=nd.binary_dilation(bm,iterations=2)
near=np.full((H,W),9.)
for P in L.values():
    im=Image.new('L',(W,H),0);ImageDraw.Draw(im).line([((x-GX)/s,(z-GZ)/s) for x,z in P],fill=1);near=np.minimum(near,nd.distance_transform_edt(np.array(im)==0)*s)
fill=bm|((near<1.7)&inside)
idx=nd.distance_transform_edt(fill,return_distances=False,return_indices=True);F=T.copy()
F[bm]=T[idx[0],idx[1]][bm]
# right beside a wall it is simply what lies outside; deeper in, where that would meet itself in cracks, it is stretched smooth like a soap film
deep=bm&(nd.distance_transform_edt(bm)*s>1.4);kn=np.array([[0,.25,0],[.25,0,.25],[0,.25,0]])
for q in(8,4,2,1):
    a=F[::q,::q].copy();u=deep[::q,::q];w=np.pad(deep,((0,-H%q),(0,-W%q)))
    for _ in range(500 if q>1 else 160):b=nd.convolve(a,kn,mode='nearest');a[u]=b[u]
    z=nd.zoom(a,(H/a.shape[0],W/a.shape[1]),order=1) if q>1 else a;F[deep]=z[deep]
# every rampart: the ground on each side runs level right up to it
best=np.full((H,W),9.);G=F.copy()
for k,P in L.items():
    x0,x1,z0,z1=P[:,0].min()-3,P[:,0].max()+3,P[:,1].min()-3,P[:,1].max()+3
    I=slice(max(0,int((z0-GZ)/s)),int((z1-GZ)/s)+1),slice(max(0,int((x0-GX)/s)),int((x1-GX)/s)+1);X=XX[I];Z=ZZ[I];bd=np.full(X.shape,9.);sd=np.zeros(X.shape);nx=np.zeros(X.shape);nz=np.zeros(X.shape);cx=np.zeros(X.shape);cz=np.zeros(X.shape)
    for a,b in zip(P,P[1:]):
        e=b-a;l=np.hypot(*e);e=e/l;t=np.clip((X-a[0])*e[0]+(Z-a[1])*e[1],0,l);px=a[0]+e[0]*t;pz=a[1]+e[1]*t;q=np.hypot(X-px,Z-pz);m=q<bd-1e-4;c=-(X-a[0])*e[1]+(Z-a[1])*e[0]
        bd[m]=q[m];sd[m]=np.sign(c[m]);nx[m]=-e[1];nz[m]=e[0];cx[m]=px[m];cz[m]=pz[m]
    m=(bd<1.55)&(bd<best[I]);O=1.95;v=bil(F,cx+nx*sd*O,cz+nz*sd*O);g=G[I];g[m]=v[m];G[I]=g;b=best[I];b[m]=bd[m];best[I]=b
# ramps: polyline with heights, and half the width
RAMPS={'gate':([(-22.2,42.0,109.5),(-26,42.75,109.9),(-37,44.6,111.0),(-39.5,45.0,111.2),(-51,47.0,112.3),(-54.5,47.4,112.55)],2.1),
 'portcullis':([(-105.6,18.6,118.3),(-107.8,16.5,118.42),(-114.7,10.0,118.62),(-116.6,8.0,118.7)],1.9),
 'foog':([(-152.5,62.5,128.75),(-149.5,62.3,129.2),(-144.2,62.0,131.1),(-141.0,61.7,131.9)],1.9),
 'flight1':([(-126,-.4,119.0),(-125.2,1.2,119.0),(-123.2,5.6,122.1),(-121.3,10.6,125.6),(-120.3,12.2,125.6),(-116.6,17.2,128.25),(-113.2,20.9,130.4),(-112.9,23.4,130.4),(-113.1,26.2,132.0),(-113.2,27.4,132.0)],1.3)}
def ramp(G,P,hw):
    P=np.array(P);bd=np.full((H,W),9.);hh=np.zeros((H,W))
    for a,b in zip(P,P[1:]):
        e=b[:2]-a[:2];l=np.hypot(*e);e=e/l;t=(XX-a[0])*e[0]+(ZZ-a[1])*e[1];c=np.clip(t,0,l);q=np.hypot(XX-a[0]-e[0]*c,ZZ-a[1]-e[1]*c);m=q<bd;bd[m]=q[m];hh[m]=(a[2]+(b[2]-a[2])*c/l)[m]
    m=bd<hw;G[m]=hh[m];return m
RM={k:ramp(G,*v) for k,v in RAMPS.items()}
# the road through Foog's Gate has gentle shoulders, not banks
def shoulder(P,hw,wide,slope,where):
    P=np.array(P);bd=np.full((H,W),9.);hh=np.zeros((H,W))
    for a,b in zip(P,P[1:]):
        e=b[:2]-a[:2];l=np.hypot(*e);e=e/l;t=(XX-a[0])*e[0]+(ZZ-a[1])*e[1];c=np.clip(t,0,l);q=np.hypot(XX-a[0]-e[0]*c,ZZ-a[1]-e[1]*c);m=q<bd;bd[m]=q[m];hh[m]=(a[2]+(b[2]-a[2])*c/l)[m]
    m=(bd>=hw)&(bd<hw+wide)&where;d=slope*(bd-hw)+np.maximum(0,bd-hw-wide*.6)*1.2;G[m]=np.clip(G,hh-d,hh+d)[m];return (bd<hw+wide-.4)&(XX<-143)
FOOG=shoulder([(-161,63.5,127.3),(-156,62.8,128.2)]+RAMPS['foog'][0],1.9,3.4,.10,XX<-145.6)
# the bridge: its deck runs level out to the parapets, and past them the ditch goes straight down
A_,B_=np.array([-24.7,42.5]),np.array([-38.1,44.77]);e_=(B_-A_)/np.hypot(*(B_-A_));t_=(XX-A_[0])*e_[0]+(ZZ-A_[1])*e_[1];o_=-(XX-A_[0])*e_[1]+(ZZ-A_[1])*e_[0]
P_=np.array(RAMPS['gate'][0]);dk=np.interp(A_[0]+e_[0]*t_,P_[::-1,0],P_[::-1,2]);on=(t_>-.3)&(t_<13.9);m=on&(np.abs(o_)<2.62);G[m]=dk[m]
for sg in(1,-1):
    m=on&(t_>.9)&(o_*sg>=2.62)&(o_*sg<6.6);tt=np.clip(t_[m],2.2,12.4);G[m]=nd.gaussian_filter(bil(F,A_[0]+e_[0]*tt-e_[1]*sg*7.2,A_[1]+e_[1]*tt+e_[0]*sg*7.2),0) if m.any() else 0
# Crown Square is one gently tilted floor, right up to the walls round it
def plane(src,dst,dy=0):
    q=(poly(src)>0)&~bm;M=np.stack([XX[q],ZZ[q],np.ones(q.sum())],1);c,*_=np.linalg.lstsq(M,T[q],rcond=None);m=poly(dst)>0;v=c[0]*XX+c[1]*ZZ+c[2]+dy;G[m]=v[m];return v
sq=plane([(-118,78),(-93.5,77),(-92.5,97),(-117,98.5)],[(-128.6,72),(-120.5,64.5),(-99,62.5),(-90.4,68.5),(-89.6,101.5),(-119.5,102.5),(-123.5,84)])
# the hollow behind the Half Moon is brought up to the lane, against a straight retaining wall
hl=plane([(-91,60),(-87.5,60),(-86.5,70),(-90.5,71)],[(-86,59.6),(-84.3,59.9),(-80.2,66.6),(-75.4,75.6),(-77.5,77),(-86.5,76)])
m=poly([(-84.3,59.9),(-80.2,66.6),(-75.4,75.6),(-73,75.2),(-78.6,64.6),(-82.6,58.6)])>0;G[m]=132.75
m=poly([(-76.5,73.5),(-64,73),(-63.5,79.5),(-67.5,83),(-73.8,84),(-75.2,84)])>0;G[m]=132.75
# the guardhouse by the road is dug into the bank
m=poly([(-60.1,49.6),(-64.4,48.2),(-65.4,41.2),(-61.0,41.2)])>0;G[m]=np.minimum(G[m],112.62)
# two stairs sunk in the terrace are covered over
m=poly([(-187,-18.5),(-178,-16.5),(-176,-11),(-181,-8),(-188,-14)])>0;G[m]=120.1
m=poly([(-174,-12.6),(-166.2,-12.2),(-166.6,-6),(-173.8,-6)])>0;G[m]=119.98
# level the wards where the survey is lumpy with people and benches
flat=nd.gaussian_filter(G,1.2);sl=np.hypot(*np.gradient(nd.gaussian_filter(T,2),s));calm=inside&(near>2.2)&(sl<.22)&~nd.binary_dilation(bm,iterations=2);G[calm]=flat[calm]
# ---- what it is made of: setts, slabs, grass, bare rock; whatever is left is tarmac
K=4;cls=np.zeros((4,H,W),'f4');g_=Image.new('L',(W*K,H*K),0);dr=ImageDraw.Draw(g_)
MAP={'road':0,'setts':1,'pave':0,'yard':0,'grass':3,'water':0}
for n,c in MAP.items():
    g=J['G'][n]
    if not g:continue
    v=np.cumsum(np.array(g['v'],'f8').reshape(-1,2),0)/50;ix=np.cumsum(np.array(g['i'],'i8')).reshape(-1,3)
    for t in ix:
        q=v[t]
        if q[:,0].max()<GX or q[:,0].min()>GX+W*s or q[:,1].max()<GZ or q[:,1].min()>GZ+H*s:continue
        dr.polygon([((x-GX)/s*K,(z-GZ)/s*K) for x,z in q],fill=c)
def ring(cx,cz,r0,r1,a0,a1,n=40):
    a=np.linspace(np.radians(a0),np.radians(a1),n);return [(cx+r1*np.cos(t),cz+r1*np.sin(t)) for t in a]+[(cx+r0*np.cos(t),cz+r0*np.sin(t)) for t in a[::-1]]
HAND=[(1,[(-104,20),(-96,24.5),(-60,39.5),(-50,48),(-50,45.5),(-60,35),(-96,19.5),(-102,15.5)]),            # the road up from the gate
 (1,[(-126,-11.5),(-153,-12),(-166,-16),(-186,-27),(-192,-21),(-179,-6),(-186,4),(-176.5,4.5),(-180,14),(-181,42),(-184,55),(-196,61),(-172,88),(-164,88),(-162,70),(-150,66),(-143,66),(-143,59),(-150,55),(-164,56),(-168,44),(-170,28),(-168,16),(-160,8),(-140,1.5),(-128,-.5),(-122,4),(-116,11),(-109,5),(-113,-2)]), # Argyle Battery, Mills Mount and the Middle Ward
 (1,[(-143,59),(-148,56),(-140,42),(-128,33),(-117,26),(-109,20.5),(-97,31.5),(-82,44.5),(-70,51),(-62,60),(-58,71),(-63,82),(-73,84),(-76,72),(-91,71),(-91,58),(-142,64)]),      # Upper Ward and the Half Moon
 (2,[(-128,76),(-122,82),(-119.5,101),(-90,99.5),(-92.5,76),(-92,70),(-100,69),(-101,72),(-119,75)]),      # Crown Square
 (2,[(-126,-9.6),(-153,-10.6),(-166.5,-15.5),(-185,-25.5),(-184,-22.8),(-166,-13),(-153.2,-8),(-126.5,-7)]),           # flags under the guns
 (2,ring(-73,68,12.2,14.8,-72,48)),(2,[(-117,24.6),(-109.5,18.2),(-96.5,30),(-82.5,42.4),(-84,44.2),(-98,31.8),(-110,21),(-115.8,26)]),
 (1,[(-25,38.4),(-25,47),(-11.5,44.6),(-11.5,36)]),                                                   # the setts apron at the bridge
 (2,[(-24.6,40.2),(-22.9,40.2),(-19.9,31.3),(-14.6,22.6),(-11.6,16.4),(-13.8,15.2),(-17,21.4),(-22.4,30.4),(-25.2,38.4)]),(2,[(-24.6,45.4),(-22.4,45.6),(-21.2,52.8),(-17,57),(-18.9,58.8),(-23.6,54)]),
 (1,[(-17,57),(-18.9,58.8),(-13,64.6),(-9.6,63.6)]),
 (2,[(-23.5,40.3),(-23,44.5),(-38.7,47.2),(-39.4,42.9)]),(1,[(-22,41.0),(-21.8,43.4),(-55,49),(-55,46)]),
 (3,[(-169.5,14),(-166,8.6),(-158,3),(-147,.5),(-139,1),(-134.5,5),(-137,10),(-145,13),(-146,24),(-152,22),(-160,40),(-164,54),(-167,44),(-170.5,30)]),   # the green bank under the reservoirs
 (3,[(-150,27),(-146,30),(-144,40),(-143,46),(-144.5,57.5),(-149.5,56.8),(-150.5,46),(-148,34)]),
 (3,[(-134.5,3),(-127.5,.6),(-126.8,4),(-124.4,8.5),(-123.4,12),(-128,13.5),(-137,12)])]
HAND+=[(1,[(-146,13.5),(-121,13.5),(-117,25),(-127,34),(-143,40),(-147,30)]),(4,[(-139.4,24.4),(-126.4,23.6),(-125.2,32.6),(-131,34.4),(-139.8,33.6)]),(4,[(-129,25),(-122,18),(-119,22),(-125,29)]),(1,[(-86.5,59),(-78,59),(-73.5,75.5),(-74,82),(-86,77)])]
for c,P in HAND:dr.polygon([((x-GX)/s*K,(z-GZ)/s*K) for x,z in P],fill=c)
LANE=[(-55,47.3),(-60,42.5),(-68,33),(-80,29),(-92,25),(-100,21.4),(-106,18)]
dr.line([((x-GX)/s*K,(z-GZ)/s*K) for x,z in LANE],fill=0,width=int(1.5/s*K),joint='curve')
A=np.array(g_)
for c in(1,2,3,4):cls[c-1]=(A==c).reshape(H,K,W,K).mean((1,3))
# lawn that the hand-drawn wards covered comes back
for P in([(-134,49.5),(-128,44),(-120,41),(-111,41),(-103,45),(-97,51),(-94.5,56.5),(-106.5,58),(-107,51),(-113,48.5),(-118,53),(-116.5,59.5),(-129,61.5),(-129.5,64),(-138.6,65),(-139.3,59),(-137,53)],[(-103.5,25.5),(-98.5,31.5),(-91,37),(-84.5,42.5),(-77,44.5),(-74.5,39),(-72.6,34.8),(-78,33.4),(-88,28.6),(-99,24)]):
    q=poly(P,4);cls*=1-q;cls[2]+=q
# too steep for grass
n=nd.gaussian_filter(G,1.6);sl=np.hypot(*np.gradient(n,s));rock=np.clip((sl-.62)/.42,0,1)*(np.clip((near-1.1)/.8,0,1))
scree=poly([(-78,46.5),(-72,37),(-66,45),(-61,53),(-54,64),(-51,79),(-58,83),(-57,72),(-63,58)],2);rock=np.maximum(rock,scree*.8)
rock[~inside]=np.maximum(rock,np.clip((sl-.5)/.4,0,1))[~inside]
for m in RM.values():rock[nd.binary_dilation(m,iterations=2)]=0
paved=(cls[0]+cls[1])>.4;rock[paved&(sl<1.2)]=0;rock[inside&(sl<.55)&(scree<.5)]=0
rock=np.maximum(rock,cls[3]);cls[3]=0;rock[FOOG]=0;cls[2][FOOG]=0;cls[0][FOOG]=1;rock=nd.gaussian_filter(rock,.7);cls*=1-rock;cls[3]=rock
# ---- points: a block of ground is split until it is true to within a few centimetres
reg=poly(REG)>0;tol=np.where(rock>.5,.24,np.where(cls[2]>.5,.09,.035));tol[~inside]=np.maximum(tol,.12)[~inside]
def points(tol,mn,mx,wall):
    # corners of cells: heights at grid corners
    C=np.pad(G,((1,1),(1,1)),'edge');V=(C[1:,1:]+C[:-1,1:]+C[1:,:-1]+C[:-1,:-1])/4       # (H+1,W+1) at x=GX+i*s
    tp=np.pad(tol,((0,1),(0,1)),'edge');n=mx;hh=(H//n+1)*n;ww=(W//n+1)*n;V2=np.pad(V,((0,hh+1-V.shape[0]),(0,ww+1-V.shape[1])),'edge');t2=np.pad(tp,((0,hh+1-tp.shape[0]),(0,ww+1-tp.shape[1])),'edge')
    act=np.ones((hh//n,ww//n),bool);pts=set()
    while True:
        a=V2[0:hh+1:n,0:ww+1:n];u=np.arange(n+1)/n;fu,fv=np.meshgrid(u,u);jj,ii=np.nonzero(act);bad=np.zeros(len(jj),bool)
        for q in range(0,len(jj),20000):
            J_,I_=jj[q:q+20000],ii[q:q+20000];p00=a[J_,I_][:,None,None];p10=a[J_,I_+1][:,None,None];p01=a[J_+1,I_][:,None,None];p11=a[J_+1,I_+1][:,None,None]
            pl=(p00*(1-fu)+p10*fu)*(1-fv)+(p01*(1-fu)+p11*fu)*fv;o=np.arange(n+1);blk=V2[(J_*n)[:,None,None]+o[None,:,None],(I_*n)[:,None,None]+o[None,None,:]];tt=t2[(J_*n)[:,None,None]+o[None,:,None],(I_*n)[:,None,None]+o[None,None,:]]
            bad[q:q+20000]=(np.abs(blk-pl)/tt).max((1,2))>1
        if n<=mn:bad[:]=False
        for j,i in zip(jj[~bad],ii[~bad]):
            for dj in(0,1):
                for di in(0,1):pts.add(((i+di)*n,(j+dj)*n))
        if not bad.any():break
        nx=np.zeros((act.shape[0]*2,act.shape[1]*2),bool)
        for dj in(0,1):
            for di in(0,1):nx[jj[bad]*2+dj,ii[bad]*2+di]=True
        act=nx;n//=2
    P=np.array(sorted(pts));P=P[(P[:,0]<=W)&(P[:,1]<=H)];x=GX+P[:,0]*s;z=GZ+P[:,1]*s;return x,z,V[P[:,1],P[:,0]]
def contains(P,x,z):
    r=np.zeros(len(x),bool);n=len(P)
    for i in range(n):
        (ax,az),(bx,bz)=P[i],P[i-1];m=(az>z)!=(bz>z);r^=m&(x<(bx-ax)*(z-az)/(bz-az+1e-12)+ax)
    return r
def edge(P,x,z):
    b=np.full(len(x),1e9)
    for i in range(len(P)):
        a=np.array(P[i],float);e=np.array(P[i-1],float)-a;l=np.hypot(*e);e/=l;t=np.clip((x-a[0])*e[0]+(z-a[1])*e[1],0,l);b=np.minimum(b,np.hypot(x-a[0]-e[0]*t,z-a[1]-e[1]*t))
    return b
def mesh(tol,mn,mx,rows,st):
    x,z,y=points(tol,mn,mx,rows);k=contains(REG,x,z)&(edge(REG,x,z)>st*.6);x,z,y=x[k],z[k],y[k];tag=np.zeros(len(x),int);PX,PZ,PY,TG=[],[],[],[]
    for i in range(len(REG)):
        a,b=np.array(REG[i-1],float),np.array(REG[i],float);n=int(np.ceil(np.hypot(*(b-a))/st))
        for q in range(n):
            p=a+(b-a)*q/n;PX.append(p[0]);PZ.append(p[1]);PY.append(float(bil(G,*p)));TG.append(0)
    if rows:
        kill=np.zeros(len(x),bool);ln=0
        lines=[(P,None) for P in L.values()]
        # the bridge's two sides drop straight into the ditch
        for P in lines:
            P=P[0];l=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];n=max(1,int(round(l[-1]/.9)));q=np.linspace(0,l[-1],n+1);Q=np.stack([np.interp(q,l,P[:,0]),np.interp(q,l,P[:,1])],1);t=np.gradient(Q,axis=0);t/=np.hypot(*t.T)[:,None];N=np.stack([-t[:,1],t[:,0]],1);ln+=2
            if rows>1:
                for sg,tg in((-1,ln),(1,ln+1)):
                    A=Q+N*sg*.2;h=bil(G,*(Q+N*sg*.95).T);ok=contains(REG,A[:,0],A[:,1])
                    for (ax,az),hh,o in zip(A,h,ok):
                        if o:PX.append(ax);PZ.append(az);PY.append(hh);TG.append(tg)
            for a,b in zip(P,P[1:]):
                e=b-a;le=np.hypot(*e);e=e/le;t_=np.clip((x-a[0])*e[0]+(z-a[1])*e[1],0,le);kill|=np.hypot(x-a[0]-e[0]*t_,z-a[1]-e[1]*t_)<.72
        x,z,y,tag=x[~kill],z[~kill],y[~kill],tag[~kill]
    X=np.r_[x,PX];Z=np.r_[z,PZ];Y=np.r_[y,PY];TAG=np.r_[tag,TG].astype(int);U=np.unique(np.round(np.stack([X,Z],1)*50).astype(int),axis=0,return_index=True)[1];X,Z,Y,TAG=X[U],Z[U],Y[U],TAG[U]
    t=Delaunay(np.stack([X,Z],1)).simplices;c=np.stack([X[t].mean(1),Z[t].mean(1)],1);k=contains(REG,*c.T);t=t[k]
    # inside the masonry nothing is drawn
    tg=TAG[t];a=np.sort(tg,1);strip=np.zeros(len(t),bool)
    for i,j in((0,1),(1,2),(0,2)):strip|=(tg[:,i]>0)&(tg[:,j]>0)&(tg[:,i]//2==tg[:,j]//2)&(tg[:,i]!=tg[:,j])
    t=t[~strip];cr=(X[t[:,1]]-X[t[:,0]])*(Z[t[:,2]]-Z[t[:,0]])-(Z[t[:,1]]-Z[t[:,0]])*(X[t[:,2]]-X[t[:,0]]);t[cr>0]=t[cr>0][:,::-1]
    # near neighbours together, so it packs small and draws fast
    o=np.lexsort((X,np.floor(Z/4)));r=np.empty_like(o);r[o]=np.arange(len(o));X,Z,Y=X[o],Z[o],Y[o];t=r[t];t=t[np.argsort(t.min(1),kind='stable')];return X,Z,Y,t
near_m=mesh(tol,1,16,2,2.);far_m=mesh(np.where(inside,.7,1.3),4,32,0,9.)
print('near',len(near_m[0]),len(near_m[3]),'far',len(far_m[0]),len(far_m[3]))
# ---- how much open sky each spot of ground sees, on a two-metre grid lined up with the district's own
OX0,OZ0,OW,OH=-320,-88,205,112;px=OX0+1+np.arange(OW)*2.;pz=OZ0+1+np.arange(OH)*2.;PX,PZ=np.meshgrid(px,pz);gy=bil(G,PX,PZ)+1.;op=np.zeros_like(gy);Dm=nd.maximum_filter(D,3)
for a in range(24):
    ca,sa=np.cos(a*np.pi/12),np.sin(a*np.pi/12);b=np.zeros_like(gy)
    for t in(1.5,2.5,4,6,8,11,15,20,27,36,48,64,90):
        x=PX+ca*t;z=PZ+sa*t;ok=(x>GX+1)&(x<GX+W*s-1)&(z>GZ+1)&(z<GZ+H*s-1);b=np.maximum(b,np.where(ok,(bil(Dm,x,z)-gy)/t,0))
    op+=1/(1+b**2)
op/=24
for k in('gate','portcullis','foog'):
    P=np.array(RAMPS[k][0]);q=np.linspace(0,1,40)
    if k!='foog':
        a,b=(P[2],P[4]) if k=='gate' else (P[1],P[2]);
        for t in q:op[(np.hypot(PX-a[0]-(b[0]-a[0])*t,PZ-a[1]-(b[1]-a[1])*t)<1.9)]=.22
op8=np.round(np.clip(op,0,1)*255).astype('u1')
# ---- pack: the box round the region only
i0,i1=int((-320-GX)/s),int((90-GX)/s);j0,j1=int((-88-GZ)/s),int((136-GZ)/s);g=np.round((G[j0:j1,i0:i1]-90)*100).astype('i4');dg=np.diff(g,axis=1,prepend=0).astype('<i2')
c8=np.round(np.clip(cls[:,j0:j1,i0:i1],0,1)*255).astype('u1')
def m_(m,ox,oz):
    X,Z,Y,t=m;p=lambda v,o,k:np.diff(np.round((v-o)*k).astype('i4'),prepend=0);t=t.astype('i4');f=t.min(1);r=np.stack([np.diff(f,prepend=0),t[:,0]-f,t[:,1]-f,t[:,2]-f],1);return p(X,ox,100).astype('<i4').tobytes()+p(Z,oz,100).astype('<i4').tobytes()+p(Y,90,100).astype('<i4').tobytes()+r.T.astype('<i4').tobytes()
def box_(h,parts):
    b=json.dumps(h,separators=(',',':')).encode();b+=b' '*(-len(b)%4);return gzip.compress(struct.pack('<I',len(b))+b+b''.join(p+b'\0'*(-len(p)%4) for p in parts),9)
head=dict(o=J['o'],x0=GX+i0*s,z0=GZ+j0*s,s=s,w=i1-i0,h=j1-j0,nv=len(near_m[0]),nt=len(near_m[3]),reg=REG,ramps={k:[[round(v,3) for v in p] for p in P] for k,(P,_) in RAMPS.items()},W=TOP)
head['open']=[OX0,OZ0,2,OW,OH]
a=box_(head,[dg.tobytes(),c8.tobytes(),m_(near_m,-115,0),op8.tobytes()]);open(out+'/castle.gz','wb').write(a)
# from far away: a few thousand triangles, each corner carrying its share of grass, rock and paving
X,Z,Y,t=far_m;vc=np.stack([np.clip(bil(cls[k],X,Z),0,1) for k in range(4)],1);b=box_(dict(o=J['o'],nv=len(X),nt=len(t),reg=REG),[m_(far_m,-115,0),np.round(vc*255).astype('u1').T.tobytes()]);open(out+'/castle_far.gz','wb').write(b)
print('castle.gz',len(a),'castle_far.gz',len(b))
np.savez(out+'/_castle_check.npz',G=G.astype('f4'),cls=cls,near=near.astype('f4'))
