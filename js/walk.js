// Where people on foot go. Both pavements of every street, measured off the ground itself: how wide they are from the kerb to the wall, less whatever
// is standing on them; how they join round corners and over the mouths of side streets; and where the crossings are.
import {W,H,cell,pushOut,near} from './world.js';
import {sigState} from './kit.js';
import {AHEAD} from './strip.js';
import {square,home} from './plots.js';
import {U} from './render.js';
const R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),STEP=2.4,q={x:0,z:0};
export const strips=[],cross=[],clock={t:0};let ends=[],todo=[],xs=[],job=null,used=new Map();
// people on a hundred metres of one pavement
const DEN={primary:13,trunk:13,secondary:10,tertiary:8,pedestrian:12,unclassified:4.5,residential:3.2};
const free=(x,z,r)=>{if(cell(x,z)!==0||W.lawnAt&&W.lawnAt(x,z))return false;q.x=x;q.z=z;pushOut(q,r);return Math.abs(q.x-x)+Math.abs(q.z-z)<.03};
// does a short step go through a wall or a fence?
const thru=(ax,az,bx,bz)=>{for(const s of near(bx,bz)){const p=(ax-s.ax)*s.nx+(az-s.az)*s.nz,r=(bx-s.ax)*s.nx+(bz-s.az)*s.nz;if(p*r>0)continue;const u=(bx-s.ax)*s.dx+(bz-s.az)*s.dz;if(u<-.1||u>s.L+.1)continue;const f=H(ax,az);if(s.y1<f+.3||s.y0>f+1.8)continue;return true}return false};
/* Streets that come and go by blocks (?ahead): every stretch of road is measured with the block it lies in, and forgotten with it. '' is the core of the district the page was opened in */
let cur='';const core=q=>q.a||q.b||!home.on?q.id:'';
const pieces=(l,f)=>{const o=[];let id=null,c=null;for(let i=0;i<l.length-2;i+=2){const ax=l[i],az=l[i+1],dx=l[i+2]-ax,dz=l[i+3]-az,L=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(L/4));for(let k=0;k<n;k++){const q=f(square(ax+dx*(k+.5)/n,az+dz*(k+.5)/n));if(q!==id){id=q;c=[ax+dx*k/n,az+dz*k/n];o.push([id,c])}if(k===n-1)c.push(ax+dx,az+dz);else if(f(square(ax+dx*(k+1.5)/n,az+dz*(k+1.5)/n))!==id)c.push(ax+dx*(k+1)/n,az+dz*(k+1)/n)}}return o};
const boxed=(l,o)=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<l.length;i+=2){x0=Math.min(x0,l[i]);x1=Math.max(x1,l[i]);z0=Math.min(z0,l[i+1]);z1=Math.max(z1,l[i+1])}return{...o,x0,x1,z0,z1}};
const line9=(map,f,only)=>{for(const r of map.roads){if(r.in||!DEN[r.c]||/Approach Road/.test(r.n||''))continue;for(const[id,l]of pieces(r.l,f))if(only===undefined||id===only)todo.push(boxed(l,{r:{...r,l},id}))}for(const w of map.ways||[])for(const[id,l]of pieces(w.l,f))if(only===undefined||id===only)todo.push(boxed(l,{w:{...w,l},id}))};
const xing=(l,f)=>{for(const x of l)xs.push({k:x[0],a:[x[1],x[2]],b:[x[3],x[4]],t:-1,id:f((x[1]+x[3])/2,(x[2]+x[4])/2)})};
export function take(id,m){forget(id);line9(m,q=>q.id,id);xing(m.x||[],()=>id)}
export function forget(id){const out=s=>s.id===id;if(job&&cur===id)job=null;todo=todo.filter(t=>t.id!==id);if(!strips.some(out)&&!xs.some(x=>x.id===id))return;for(const s of strips)if(out(s))for(let i=0;i<s.n;i++)used.delete(Math.floor(s.x[i]/2)*8192+Math.floor(s.z[i]/2));
  for(const s of strips)s.xs=s.xs.filter(q=>q[1].id!==id&&!out(q[1].A.s)&&!out(q[1].B.s));let k=0;for(const x of cross)if(x.id!==id&&!out(x.A.s)&&!out(x.B.s))cross[k++]=x;cross.length=k;xs=xs.filter(x=>{if(x.id===id)return false;if(x.on&&(out(x.A.s)||out(x.B.s)))x.on=0;return true});
  k=0;for(const s of strips)if(!out(s))strips[k++]=s;strips.length=k;ends=ends.filter(E=>!out(E.s));for(const E of ends)if(E.l.some(l=>out(l.t.s)))E.l=E.l.filter(l=>!out(l.t.s))}
export function begin(map){if(AHEAD){strips.length=cross.length=0;ends=[];todo=[];xs=[];job=null;used=new Map();line9(map,core);xing(map.mk&&map.mk.x||[],(x,z)=>core(square(x,z)));return}strips.length=cross.length=0;ends=[];todo=[];job=null;used=new Map();for(const r of map.roads){if(r.in||!DEN[r.c]||/Approach Road/.test(r.n||''))continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<r.l.length;i+=2){x0=Math.min(x0,r.l[i]);x1=Math.max(x1,r.l[i]);z0=Math.min(z0,r.l[i+1]);z1=Math.max(z1,r.l[i+1])}todo.push({r,x0,x1,z0,z1})}
  for(const w of map.ways||[]){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<w.l.length;i+=2){x0=Math.min(x0,w.l[i]);x1=Math.max(x1,w.l[i]);z0=Math.min(z0,w.l[i+1]);z1=Math.max(z1,w.l[i+1])}todo.push({w,x0,x1,z0,z1})}
  xs=(map.mk&&map.mk.x||[]).map(x=>({k:x[0],a:[x[1],x[2]],b:[x[3],x[4]],t:-1}))}
// measure whatever is still missing round a place, a few milliseconds at a time
export function work(x,z,rad,ms){const t0=performance.now();do{if(!job){let b=-1,bd=rad;for(let i=0;i<todo.length;i++){const t=todo[i],d=Math.hypot(Math.max(t.x0-x,0,x-t.x1),Math.max(t.z0-z,0,z-t.z1));if(d<bd){bd=d;b=i}}if(b<0)return true;const t=todo.splice(b,1)[0];cur=t.id;job=t.w?trail(t.w):lay(t.r)}if(job.next().done){job=null;hook()}}while(performance.now()-t0<ms);return false}
// beside the roads of the park the bank often climbs like a roof: nobody walks along that
const steep=(x,z)=>!!W.hill&&Math.hypot(H(x+.7,z)-H(x-.7,z),H(x,z+.7)-H(x,z-.7))>.48;
function*lay(r){const l=r.l,hw=r.w/2;let n=0;for(const sd of[1,-1]){let c=null,gap=0,s=.8;const end=()=>{if(c&&c.x.length>2)finish(c);c=null;gap=0};
  for(let i=0;i<l.length-2;i+=2){const ax=l[i],az=l[i+1],L=Math.hypot(l[i+2]-ax,l[i+3]-az);if(L<.05)continue;const dx=(l[i+2]-ax)/L,dz=(l[i+3]-az)/L,nx=-dz*sd,nz=dx*sd;
    for(;s<L;s+=STEP){if(++n%8===0)yield;const X=ax+dx*s,Z=az+dz*s;let k=-1;for(let o=Math.max(.6,hw-2.4);o<hw+3.2;o+=.25)if(cell(X+nx*o,Z+nz*o)===0){k=o;break}
      let A=0,B=-1,a=-1,isl=0;if(k>0){for(let o=k+.42;o<k+4.4;o+=.24){const x=X+nx*o,z=Z+nz*o;if(thru(x-nx*.24,z-nz*.24,x,z))break;if(!steep(x,z)&&free(x,z,.52)&&free(x+dx*.85,z+dz*.85,.4)&&free(x-dx*.85,z-dz*.85,.4)){if(a<0)a=o;if(o-a>B-A){A=a;B=o}}else{a=-1;if(cell(x,z)!==0)break}}
        for(let o=k+1;o<k+7.5;o+=.5){const e=cell(X+nx*o,Z+nz*o);if(e===1){isl=1;break}if(e===2)break}}
      if(B<0){if(c&&(k<0||++gap>2))end();continue}
      const o=(A+B)/2;if(c&&Math.abs(o-c.lo)>2.6)end();if(!c)c={r,sd,x:[],z:[],nx:[],nz:[],h:[],i:0,lo:0};gap=0;c.lo=o;c.x.push(X+nx*o);c.z.push(Z+nz*o);c.nx.push(nx);c.nz.push(nz);c.h.push((B-A)/2);c.i+=isl}s-=L}end()}}
// how many people there are on a hundred metres of path
const PARK=[[/Esplanade/,19],[/Princes Street Gardens/,12],[/^(Grassmarket|Bristo Square|St Andrew Square|Hunter Square|Festival Square|St James|The Mound)/,18],[/^(Calton Hill|The Meadows)/,9],[/George Square|Botanic|Inverleith|Saughton|Palace|Dunbar/,6],[/Holyrood Park|Bruntsfield/,3.6],[/^Square$/,5]];
const busy=w=>{for(const[r,d]of PARK)if(r.test(w.n))return d;return w.c>9?7:2.2};
// a path through a park or a lane of a square: where the gravel is wide people spread out, where it is only a line on the map they walk on the grass
export const bare=(x,z,r)=>{if(cell(x,z)!==0)return false;q.x=x;q.z=z;pushOut(q,r);return Math.abs(q.x-x)+Math.abs(q.z-z)<.03},soft=(x,z)=>!!(W.lawnAt&&W.lawnAt(x,z));
function*trail(w){const l=w.l,sq=w.c>9?(w.c-10)/2:0,den=busy(w);let n=0,s=.5,c=null,px=0,pz=0;const end=()=>{if(c&&c.x.length>1)finish(c);c=null};
  for(let i=0;i<l.length-2;i+=2){const ax=l[i],az=l[i+1],L=Math.hypot(l[i+2]-ax,l[i+3]-az);if(L<.05)continue;const dx=(l[i+2]-ax)/L,dz=(l[i+3]-az)/L,nx=-dz,nz=dx;
    for(;s<L;s+=STEP){if(++n%6===0)yield;const X=ax+dx*s,Z=az+dz*s;let m=0,g=1;if(!sq&&soft(X,Z)){g=0;for(const o of[.7,-.7,1.4,-1.4,2.1,-2.1])if(!soft(X+nx*o,Z+nz*o)&&bare(X+nx*o,Z+nz*o,.4)){m=o;g=1;break}}
      if(!bare(X+nx*m,Z+nz*m,.42)||c&&thru(px,pz,X+nx*m,Z+nz*m)){end();continue}
      let a=0,b=0;const lim=sq||2.4;for(const k of[1,-1]){let o=0;while(o<lim){const x=X+nx*(m+k*(o+.35)),z=Z+nz*(m+k*(o+.35));if(!bare(x,z,.42)||!sq&&g&&soft(x,z)||thru(x-nx*k*.35,z-nz*k*.35,x,z))break;o+=.35}if(k>0)a=o;else b=o}
      m+=(a-b)/2;if(!c)c={r:{n:w.n,c:'path'},sd:1,x:[],z:[],nx:[],nz:[],h:[],i:0,open:1,way:1,den};px=X+nx*m;pz=Z+nz*m;c.x.push(px);c.z.push(pz);c.nx.push(nx);c.nz.push(nz);c.h.push(Math.max(.2,(a+b)/2-(sq?0:.15)))}s-=L}end()}
// a street without traffic: people have the whole of it. (points, half its width, people on a hundred metres)
export function open(p,hw,den,n){const c={r:{n,c:'open'},sd:1,x:[],z:[],nx:[],nz:[],h:[],i:0,open:1,den};let s=0;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;for(;s<L;s+=STEP){c.x.push(a[0]+dx*s);c.z.push(a[1]+dz*s);c.nx.push(-dz);c.nz.push(dx);c.h.push(hw)}s-=L}finish(c);return c}
function finish(c){c.id=cur;const n=c.n=c.x.length;if(c.i/n>.6)return;if(!c.open){let dup=0;const K=(x,z)=>Math.floor(x/2)*8192+Math.floor(z/2);for(let i=0;i<n;i++){const g=used.get(K(c.x[i],c.z[i]));if(g&&Math.abs(g[0]*c.nx[i]+g[1]*c.nz[i])>.8)dup++}if(dup>n*.45)return;for(let i=0;i<n;i++)used.set(K(c.x[i],c.z[i]),[c.nx[i],c.nz[i]])}
  c.d=[];c.L=0;c.x0=c.z0=1e9;c.x1=c.z1=-1e9;for(let i=0;i<n;i++){if(i<n-1){const d=Math.hypot(c.x[i+1]-c.x[i],c.z[i+1]-c.z[i])||.01;c.d.push(d);c.L+=d}c.x0=Math.min(c.x0,c.x[i]);c.x1=Math.max(c.x1,c.x[i]);c.z0=Math.min(c.z0,c.z[i]);c.z1=Math.max(c.z1,c.z[i])}
  // shops bring people out
  let sh=0;const m=n>>1;for(const s of W.shopf||[]){const p=s.P((s.a+s.z)/2,0,1);if(p[0]<c.x0-6||p[0]>c.x1+6||p[2]<c.z0-6||p[2]>c.z1+6)continue;for(let i=0;i<n;i+=2)if(Math.hypot(c.x[i]-p[0],c.z[i]-p[2])<5){sh+=s.closed?.4:1;break}}
  if(!c.open)c.den=(/^Princes Street/.test(c.r.n)?22:/^(George Street|Lothian Road|Shandwick Place)/.test(c.r.n)?Math.max(15,DEN[c.r.c]||3):DEN[c.r.c]||3)*cl(.8+sh/Math.max(20,c.L)*100*.1,.8,1.6);c.xs=[];strips.push(c);const e=(i,j,k)=>{const l=Math.hypot(c.x[i]-c.x[j],c.z[i]-c.z[j])||1;return{s:c,e:k,x:c.x[i],z:c.z[i],tx:(c.x[i]-c.x[j])/l,tz:(c.z[i]-c.z[j])/l,l:[],D:1e9}};c.E=[e(0,1,0),e(n-1,n-2,1)];c.E.forEach(join)}
// a straight walk between two spots: -1 if something is in the way, else how much of it is road
function line(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(d/.5));let rd=0,bl=0,ox=ax,oz=az;for(let i=1;i<n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n,c=cell(x,z);if(c===2||thru(ox,oz,x,z))return-1;ox=x;oz=z;if(c===1)rd+=d/n;else{q.x=x;q.z=z;pushOut(q,.3);if(Math.abs(q.x-x)+Math.abs(q.z-z)>.12&&++bl>1)return-1}}return rd}
function join(E){for(const F of ends){if(F.s===E.s)continue;const dx=F.x-E.x,dz=F.z-E.z,d=Math.hypot(dx,dz);if(d>20)continue;const rd=line(E.x,E.z,F.x,F.z);if(rd<0)continue;let k='c';if(E.s.way&&F.s.way){if(d>6.5||rd>1)continue}else if(E.s.open||F.s.open){if(d>17)continue}else if(rd>.8){if(rd>15||(dx*E.tx+dz*E.tz)/d<.55||(-dx*F.tx-dz*F.tz)/d<.55)continue;k='m'}else if(d>11)continue;E.l.push({t:F,k,d});F.l.push({t:E,k,d})}ends.push(E)}
export const wall=(x,z)=>!free(x,z,.3);
// the nearest bit of pavement: which strip, how far along it (in samples) and how far off its middle
export function locate(x,z,max=12){let b=null,bd=max;for(const s of strips){if(x<s.x0-bd||x>s.x1+bd||z<s.z0-bd||z>s.z1+bd)continue;for(let i=0;i<s.n;i++){const d=Math.hypot(s.x[i]-x,s.z[i]-z);if(d<bd){bd=d;b={s,u:i,d}}}}
  if(b){const s=b.s,i=cl(b.u,0,s.n-2);const tx=(s.x[i+1]-s.x[i])/s.d[i],tz=(s.z[i+1]-s.z[i])/s.d[i];b.u=cl(i+((x-s.x[i])*tx+(z-s.z[i])*tz)/s.d[i],0,s.n-1);b.o=(x-s.x[i])*s.nx[i]+(z-s.z[i])*s.nz[i]}return b}
function hook(){for(const x of xs){if(x.on)continue;const A=locate(x.a[0],x.a[1],6.5),B=A&&locate(x.b[0],x.b[1],6.5);if(!A||!B||A.s===B.s)continue;x.on=1;x.A=A;x.B=B;const dx=x.b[0]-x.a[0],dz=x.b[1]-x.a[1],L=x.L=Math.hypot(dx,dz)||1,mx=(x.a[0]+x.b[0])/2,mz=(x.a[1]+x.b[1])/2;x.ux=dx/L;x.uz=dz/L;x.x=mx;x.z=mz;
    if(x.k===1){let d=17;for(const g of W.sig||[]){const e=Math.hypot(g[0]-mx,g[1]-mz);if(e<d&&Math.abs(g[2]*x.ux+g[3]*x.uz)<.5){d=e;x.ph=g[4]}}}A.s.xs.push([A.u,x,0]);B.s.xs.push([B.u,x,1]);cross.push(x)}}
const S={x:0,z:0,nx:0,nz:0,tx:0,tz:0,h:0};
// a spot on a pavement: u along it, o off the middle (away from the road)
export function spot(s,u,o,p=S){const i=cl(Math.floor(u),0,s.n-2),f=cl(u-i,0,1),g=1-f;p.h=s.h[i]*g+s.h[i+1]*f;p.nx=s.nx[i]*g+s.nx[i+1]*f;p.nz=s.nz[i]*g+s.nz[i+1]*f;const c=cl(o,-p.h,p.h);p.x=s.x[i]*g+s.x[i+1]*f+p.nx*c;p.z=s.z[i]*g+s.z[i+1]*f+p.nz*c;p.tx=(s.x[i+1]-s.x[i])/s.d[i];p.tz=(s.z[i+1]-s.z[i])/s.d[i];return p}
// green for people? four seconds of it have to be left. At a zebra or a side street: nothing coming
export function mayCross(x){if(x.k===1&&x.ph!==undefined){const t=U.time.value;return sigState(x.ph,t)===0&&sigState(x.ph,t+3+x.L*.35)===0}return quiet(x.a[0],x.a[1],x.b[0],x.b[1])}
export function quiet(ax,az,bx,bz){const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L;for(const v of[...(W.moving||[]),...(W.tram||[])]){const b=v.box;if(v.v<.7)continue;const rx=ax-b.x,rz=az-b.z,den=b.ux*uz-b.uz*ux;if(Math.abs(den)<.3)continue;const s=(rx*uz-rz*ux)/den,t=(rx*b.uz-rz*b.ux)/den;if(t<-1.5||t>L+1.5)continue;if(s>-b.l-.5&&s<b.l+Math.max(5,v.v*4.2))return false}return true}
/* ---------- the way to somewhere ---------- */
// how far it is from both ends of every pavement to one spot, on foot
export function aim(x,z){const g=locate(x,z,40);if(!g)return null;for(const E of ends)E.D=1e9;const Q=[];const len=(s,a,b)=>{let l=0;for(let i=Math.floor(Math.min(a,b));i<Math.max(a,b);i++)l+=s.d[cl(i,0,s.n-2)]||0;return l},put=(E,c)=>{if(c<E.D-.01){E.D=c;Q.push(E)}};
  put(g.s.E[0],len(g.s,0,g.u));put(g.s.E[1],len(g.s,g.u,g.s.n-1));for(let k=0;k<Q.length&&k<6000;k++){const E=Q[k],c=E.D,s=E.s;put(s.E[1-E.e],c+s.L);for(const l of E.l)put(l.t,c+l.d+(l.k==='m'?4:0));for(const[u,xx,sd]of s.xs){const o=sd?xx.A:xx.B,d=c+len(s,E.e?s.n-1:0,u)+xx.L+9;put(o.s.E[0],d+len(o.s,0,o.u));put(o.s.E[1],d+len(o.s,o.u,o.s.n-1))}}return g}
export const far=(s,u,g)=>{let a=0,b=0;for(let i=0;i<s.n-1;i++){if(i<u)a+=s.d[i];else b+=s.d[i]}const r=Math.min(a+s.E[0].D,b+s.E[1].D);return g&&g.s===s?Math.min(r,Math.abs(u-g.u)*STEP):r};
// what comes after the end of a pavement: usually on, sometimes round the corner, back only if there is nothing else
export function after(E,goal){const l=E.l;if(!l.length)return null;if(goal){let b=null,bd=1e9;for(const k of l){const d=k.d+(k.k==='m'?4:0)+Math.min(k.t.D,k.t.s.L+k.t.s.E[1-k.t.e].D);if(d<bd){bd=d;b=k}}return bd<E.D+E.s.L?b:null}
  let t=0;const w=l.map(k=>{const v=k.t.s.den*(k.k==='m'?1.5:1)*(k.t.s.L<9?.35:1);t+=v;return v});let r=R()*t;for(let i=0;i<l.length;i++)if((r-=w[i])<0)return l[i];return l[0]}
// how many people belong round here
// a quiet side street has more life in it when you are the one who stands there
const own=(s,x,z)=>{if(s.den>6.4||s.open||x<s.x0-12||x>s.x1+12||z<s.z0-12||z>s.z1+12)return s.den;for(let i=0;i<s.n;i+=2)if(Math.hypot(s.x[i]-x,s.z[i]-z)<13)return Math.max(s.den*2.1,6.4);return s.den};
// is this a side street?
export function side(x,z){let q=0;for(const s of strips){if(x<s.x0-14||x>s.x1+14||z<s.z0-14||z>s.z1+14)continue;for(let i=0;i<s.n;i+=2)if(Math.hypot(s.x[i]-x,s.z[i]-z)<15){if(s.den>6.4)return false;q=1;break}}return!!q}
export function crowdFor(x,z,rad){let n=0;for(const s of strips){if(x<s.x0-rad||x>s.x1+rad||z<s.z0-rad||z>s.z1+rad)continue;let l=0;for(let i=0;i<s.n;i+=3)if(Math.hypot(s.x[i]-x,s.z[i]-z)<rad)l+=STEP*3;n+=Math.min(l,s.L)*own(s,x,z)/100}return n}
export function anySpot(x,z,rad){const c=[];let t=0;for(const s of strips){if(x<s.x0-rad||x>s.x1+rad||z<s.z0-rad||z>s.z1+rad||s.L<7)continue;const w=s.L*own(s,x,z);t+=w;c.push([s,w])}if(!c.length)return null;let r=R()*t;for(const[s,w]of c)if((r-=w)<0)return{s,u:.5+R()*(s.n-2)};return null}
// somewhere on a pavement close to a point you choose (ahead of the player, say): any of the pavements that pass there, and the busier it is the likelier.
// (x,z: where the player is, for what counts as busy round here)
let topT=-1,top=1;
export function spotNear(x,z,ax,az,rad=13){if(!(clock.t<topT)){topT=clock.t+1.2;top=1;for(const s of strips){if(x<s.x0-82||x>s.x1+82||z<s.z0-82||z>s.z1+82||s.L<7)continue;top=Math.max(top,own(s,x,z))}}
  let b=null,bu=0,k=0;for(const s of strips){if(ax<s.x0-rad||ax>s.x1+rad||az<s.z0-rad||az>s.z1+rad||s.L<7)continue;let i0=-1,d0=rad*rad;for(let i=0;i<s.n;i++){const ex=s.x[i]-ax,ez=s.z[i]-az,d=ex*ex+ez*ez;if(d<d0){d0=d;i0=i}}if(i0>=0&&R()*++k<1){b=s;bu=i0}}
  return b&&R()*top<own(b,x,z)?{s:b,u:cl(bu+R()-.5,.5,b.n-1.5)}:null}
// are you on the pavement of a quiet street: one with so few people that it is given a little life of its own when you walk down it?
export const calm=(x,z)=>{const o=locate(x,z,12);return!!o&&!o.s.open&&o.s.den<=6.4};
