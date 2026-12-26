// Streets that run through the air. On a bridge the height of the ground is the height of the road, out to the parapet and no further; beside it the ground is
// what it is, and whatever crosses underneath goes through a proper arch that you can walk through.
import {W,H,mb,cell} from './world.js';
import {PL} from './state.js';
import {inBlock,BLOCK} from './strip.js';
import {wc0,CUT} from './stone.js';
let D=[],T=[],base=null,LOW=null;
// where on a deck a point lies: [height, how far across, piece, how far along it]
function on(d,x,z){if(x<d.b[0]||x>d.b[1]||z<d.b[2]||z>d.b[3])return null;const s=d.s;for(let i=0;i<s.length-1;i++){const a=s[i],b=s[i+1],p=-(x-a[0])*a[3]+(z-a[1])*a[2],q=(x-b[0])*b[3]-(z-b[1])*b[2];if(p<-1e-6||q<-1e-6||p+q<1e-6)continue;const f=p/(p+q),g=1-f,o=(x-a[0]*g-b[0]*f)*(a[2]*g+b[2]*f)+(z-a[1]*g-b[1]*f)*(a[3]*g+b[3]*f);if(o<=a[4]*g+b[4]*f&&o>=-a[5]*g-b[5]*f)return[a[6]*g+b[6]*f,o,i,f]}return null}
export const deckAt=(x,z)=>{for(const d of D){const a=on(d,x,z);if(a)return a}return null};
/* ?ahead: a block of streets brings the ways through its own bridges along (mason.js sends what under() gives; js/ahead.js), in its own metres; they go again with it */
let D9=[];const anyDeck=(x,z)=>{const a=deckAt(x,z);if(a)return a;for(const d of D9){const a=on(d,x,z);if(a)return a}return null},O9=[-1,-.7,-.4,-.15,.15,.4,.7,1];
export const under=()=>({D:D.filter(d=>d.b[1]>BLOCK[0]&&d.b[0]<BLOCK[1]&&d.b[3]>BLOCK[2]&&d.b[2]<BLOCK[3]),T:T.filter(t=>inBlock((t.A[0]+t.B[0])/2,(t.A[1]+t.B[1])/2)).map(o=>({A:o.A.slice(0,4),B:o.B.slice(0,4),u:o.u,n:o.n,L:o.L,wl:o.wl,wr:o.wr,rw:o.rw,f:O9.map(q=>o.f0(q<0?q*o.wr:q*o.wl)),walls:o.walls.map(c=>({...c})),open:o.open.map(c=>({...c}))}))});
export function under9(id,q,dx,dz){for(const d of q.D){for(const s of d.s){s[0]+=dx;s[1]+=dz}d.b=[d.b[0]+dx,d.b[1]+dx,d.b[2]+dz,d.b[3]+dz];d.id=id;D9.push(d)}
  for(const t of q.T){for(const P of[t.A,t.B]){P[0]+=dx;P[1]+=dz}t.id=id;const X=O9.map(q=>q<0?q*t.wr:q*t.wl),f=t.f;t.fl=(o,k)=>{let i=0;while(i<X.length-2&&o>X[i+1])i++;const g=Math.max(0,Math.min(1,(o-X[i])/(X[i+1]-X[i]||1))),a=f[i][0]*(1-g)+f[i+1][0]*g,b=f[i][1]*(1-g)+f[i+1][1]*g;return a+(b-a)*k/7};
    for(const c of[...t.walls,...t.open]){if(c.X!==undefined){c.X+=dx;c.Z+=dz}if(c.x<1e8){c.x+=dx;c.z+=dz}W.cars.push(c)}T.push(t)}arch()}
export function noUnder(id){if(LOW&&LOW.id===id)LOW=null;D9=D9.filter(d=>d.id!==id);const O=new Set();T=T.filter(t=>{if(t.id!==id)return true;for(const c of[...t.walls,...t.open])O.add(c);return false});if(O.size){let k=0;const A=W.cars;for(const c of A)if(!O.has(c))A[k++]=c;A.length=k}}
let made=0;function arch(){if(made)return;made=1;W.under=()=>{if(W.room||!T.length)return;const p=PL;let l=null;for(const t of T){const a=p.x-t.A[0],b=p.z-t.A[1],s=a*t.u[0]+b*t.u[1],o=a*t.n[0]+b*t.n[1];if(s<-9||s>t.L+9||o<-t.wr-6||o>t.wl+6)continue;const dk=anyDeck(p.x,p.z);if(dk?LOW===t:H(p.x,p.z)<Math.min(t.A[3],t.B[3])-2.5){l=t;break}}if(l===LOW)return;for(const[t,v]of[[LOW,0],[l,1]])if(t){for(const c of t.walls){c.x=v?c.X:1e9;c.z=v?c.Z:1e9}for(const c of t.open){c.x=v?1e9:c.X;c.z=v?1e9:c.Z}}LOW=l};
  const d0=W.deck;W.deck=(x,z)=>{if(LOW){const t=LOW,a=x-t.A[0],b=z-t.A[1],s=a*t.u[0]+b*t.u[1],o=a*t.n[0]+b*t.n[1];if(s>-t.L&&s<t.L*2&&o>-t.wr-.7&&o<t.wl+.7&&anyDeck(x,z)){const k=Math.max(0,Math.min(7,s/t.L*7));return t.fl(o,k)-(Math.abs(o)<t.rw?.12:0)}}return d0(x,z)}}
// the ground as it is under the bridges
export const low=(x,z)=>D.length&&deckAt(x,z)?base(x,z):H(x,z);
// a street does not drop by a step. Where one piece of a deck lies more than 1 in 8 below the one before it, the survey caught what is underneath: the pit is filled with a straight line
// to where the deck comes back up to that height (within 40 m), looked for from either end. A real slope, however long, is left as it is
function pits(s){for(const st of[1,-1])for(let i=st>0?0:s.length-1;s[i+st];i+=st){const a=s[i],d=[Math.hypot(s[i+st][0]-a[0],s[i+st][1]-a[1])];if(a[6]-s[i+st][6]<.12*d[0])continue;let j=i+st;while(s[j+st]&&s[j][6]<a[6]&&d.at(-1)<40){d.push(d.at(-1)+Math.hypot(s[j+st][0]-s[j][0],s[j+st][1]-s[j][1]));j+=st}
  if(s[j][6]<a[6])continue;for(let k=i+st,m=0;k!==j;k+=st,m++)s[k][6]=a[6]+(s[j][6]-a[6])*d[m]/d.at(-1);i=j-st}}
// the heights of a district with its bridges; the plan (0 pavement, 1 road, 2 solid) is put right on them at the same time
export function decked(h0,map,ra){base=h0;D=[];T=[];LOW=null;W.onDeck=null;for(const f of map.st&&map.st.dk||[]){const s=[],b=[1e9,-1e9,1e9,-1e9];for(let i=0;i<f.length;i+=9){const a=f.slice(i,i+9);s.push(a);for(const o of[a[4],-a[5]]){const x=a[0]+a[2]*o,z=a[1]+a[3]*o;b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],z)}}pits(s);D.push({s,b})}
  // the height of a corner of the ground, given the middle of the piece it belongs to: along the edge of a deck that decides which level is meant
  W.gy=(x,z,mx,mz)=>H(x,z);W.flat=null;if(!D.length)return h0;
  const g=map.b;for(const d of D)for(let j=Math.max(0,Math.floor(d.b[2]-g[2]));j<=Math.min(ra.h-1,Math.floor(d.b[3]-g[2]));j++)for(let i=Math.max(0,Math.floor(d.b[0]-g[0]));i<=Math.min(ra.w-1,Math.floor(d.b[1]-g[0]));i++){const a=on(d,g[0]+i+.5,g[2]+j+.5),o=j*ra.w+i;if(!a||ra.d[o]!==2)continue;const p=d.s[a[2]],q=d.s[a[2]+1];if(a[1]<p[4]-.6&&a[1]>.6-p[5]){ra.d[o]=a[1]<p[7]&&a[1]>-p[8]?1:0;ra.wet[o]=0}}
  // and whoever stands on a deck is in the street, not inside the house the map has underneath (inside() in world.js asks here): 60 cm in from the edge, as above, with the width the deck has at that very spot
  W.onDeck=(x,z)=>{for(const d of D){const a=on(d,x,z);if(a){const p=d.s[a[2]],q=d.s[a[2]+1],f=a[3];if(a[1]<p[4]+(q[4]-p[4])*f-.6&&a[1]>.6-p[5]-(q[5]-p[5])*f)return true}}return false};
  const h=(x,z)=>{for(const d of D){const a=on(d,x,z);if(a)return a[0]}return h0(x,z)};
  const along=(d,x,z)=>{let r=null;const s=d.s;for(let i=0;i<s.length-1;i++){const a=s[i],b=s[i+1],p=-(x-a[0])*a[3]+(z-a[1])*a[2],q=(x-b[0])*b[3]-(z-b[1])*b[2];if(p<-1e-6||q<-1e-6||p+q<1e-6)continue;const f=p/(p+q),g=1-f,o=Math.abs((x-a[0]*g-b[0]*f)*(a[2]*g+b[2]*f)+(z-a[1]*g-b[1]*f)*(a[3]*g+b[3]*f));if(o<26&&(!r||o<r[1]))r=[a[6]*g+b[6]*f,o]}return r};
  W.gy=(x,z,mx,mz)=>{for(const d of D){if(x<d.b[0]-9||x>d.b[1]+9||z<d.b[2]-9||z>d.b[3]+9)continue;if(on(d,mx,mz)){const v=along(d,x,z);return v?v[0]:H(x,z)}const v=on(d,x,z);if(v)return along(d,mx,mz)?h0(x,z):v[0]}return H(x,z)};
  W.flat=(x,z)=>{for(const d of D)if(x>d.b[0]-7.5&&x<d.b[1]+7.5&&z>d.b[2]-7.5&&z<d.b[3]+7.5)for(const s of d.s)if(Math.abs(x-s[0])+Math.abs(z-s[1])<24)return true;return false};
  return h}
/* ---------- walls, arches, the way through ---------- */
const STONE=[.86,.80,.70],CONC=[.62,.63,.62];
export function bridges(map){const st=map.st;if(!st||!D.length)return;const seen=new Set();
  // a wall below the deck is no wall to somebody up on it
  for(const a of W.segs.values())for(const s of a){if(seen.has(s))continue;seen.add(s);let y=null,lo=0;const und=u=>{const q=deckAt(s.ax+s.dx*u,s.az+s.dz*u);if(q&&s.y1<q[0]-1)lo=1;return q};for(let u=0;u<=s.L&&y===null;u+=1.5){const q=und(u);if(q&&Math.abs(q[1])<3)y=q[0]}if(y!==null){s.hy=1;s.y1=Math.min(s.y1??1e9,y-1)}
    // nor is the wall of a house that ends a metre or more under the deck, wherever it runs below it: it stops those down there and nobody up here
    else if(s.b>=0&&(lo||(und(s.L),lo)))s.hy=1}
  for(const t of st.tn||[]){const A=t.a,B=t.b,dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),u=[dx/L,dz/L],n=[-u[1],u[0]],[rw,wl,wr]=t.w,cl=Math.min(A[3]-A[2],B[3]-B[2])-(t.k?.95:1.1),half=(wl+wr)/2,mid=(wl-wr)/2,rise=t.k?0:Math.min(half,Math.max(1.2,cl-2.4)),spr=t.k?Math.min(cl,6):Math.min(cl-rise,7);
    // offsets run to the left of the way through (n); each end is cut along its own face
    const cut=(P,f,o)=>{const k=f[0]*n[0]+f[1]*n[1],s=o/(Math.abs(k)<.3?.3*Math.sign(k||1):k);return[P[0]+f[0]*s,P[1]+f[1]*s]},h=o=>{const q=(o-mid)/half;return spr+rise*Math.sqrt(Math.max(0,1-q*q))};
    const N=7,at=(o,k)=>{const a=cut(A,t.ta,o),b=cut(B,t.tb,o),f=k/N;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]},f0=o=>{const a=cut(A,t.ta,o),b=cut(B,t.tb,o);return[base(a[0]-u[0]*.06,a[1]-u[1]*.06),base(b[0]+u[0]*.06,b[1]+u[1]*.06)]},fl=(o,k)=>{const q=f0(o);return q[0]+(q[1]-q[0])*k/N};
    const O=[];for(let i=0;i<=14;i++)O.push(mid-half*Math.cos(Math.PI*i/14));const dim=k=>{const e=Math.min(k,N-k)/N;return .52-.62*e};
    const F=(m,o0,y0,o1,y1,nn,c,sc)=>{for(let k=0;k<N;k++){const p=at(o0,k),q=at(o1,k),r=at(o1,k+1),s=at(o0,k+1),P=[p[0],fl(o0,k)+y0,p[1]],Q=[q[0],fl(o1,k)+y1,q[1]],R=[r[0],fl(o1,k+1)+y1,r[1]],S=[s[0],fl(o0,k+1)+y0,s[1]],d=(dim(k)+dim(k+1))/2,col=c.map(v=>v*d),w=Math.hypot(o1-o0,y1-y0)/sc,l0=k*L/N/sc,l1=(k+1)*L/N/sc;mb(m,A[0],A[1]).quad(P,S,R,Q,nn,[l0,0,l1,0,l1,w,l0,w],col)}};
    // floor: road between two kerbs and two pavements. Offsets grow to the left, so the winding is turned where a face looks the other way
    const G=(m,o0,o1,y,c,sc)=>F(m,o1,y,o0,y,[0,1,0],c,sc);G('road',-rw,rw,-.12,[1.5,1.5,1.55],3.2);G('pave',rw,mid+half,0,[1.7,1.7,1.7],2.4);G('pave',mid-half,-rw,0,[1.7,1.7,1.7],2.4);F('kerb',rw,0,rw,-.12,[-n[0],0,-n[1]],[1.6,1.6,1.6],1);F('kerb',-rw,-.12,-rw,0,[n[0],0,n[1]],[1.6,1.6,1.6],1);
    const mat=t.k?'smooth':'rubble',tone=t.k?CONC:STONE;F(mat,mid+half,spr,mid+half,-.3,[-n[0],0,-n[1]],tone,1.7);F(mat,mid-half,-.3,mid-half,spr,[n[0],0,n[1]],tone,1.7);
    if(t.k)F(mat,mid-half,spr,mid+half,spr,[0,-1,0],tone,2.4);else for(let i=0;i<14;i++){const a=O[i],b=O[i+1],m=(a+b)/2,q=(m-mid)/half,ny=-Math.max(.12,Math.sqrt(1-q*q))*half/rise,l=Math.hypot(q,ny);F(mat,a,h(a),b,h(b),[-n[0]*q/l,ny/l,-n[1]*q/l],tone,1.7)}
    const o={A,B,u,n,L,wl:mid+half,wr:half-mid,rw,fl,f0,h,t,walls:[],open:[]};T.push(o);
    for(const s of[mid+half+.3,mid-half-.3]){const a=cut(A,t.ta,s),b=cut(B,t.tb,s),l=Math.hypot(b[0]-a[0],b[1]-a[1]),c={x:1e9,z:1e9,X:(a[0]+b[0])/2,Z:(a[1]+b[1])/2,ux:u[0],uz:u[1],l:l/2,w:.3,dyn:1,ho:1};o.walls.push(c);W.cars.push(c)}}
  // the sides
  for(const f of st.fc||[]){const k=f[0],P=[];for(let i=1;i<f.length;i+=4)P.push(f.slice(i,i+4));let S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const LL=S.at(-1);if(LL<1)continue;
    const at=u=>{let i=0;while(i<S.length-2&&S[i+1]<u)i++;const g=(u-S[i])/(S[i+1]-S[i]||1);return P[i].map((v,q)=>v+(P[i+1][q]-v)*g)};
    // which way is out: away from the deck
    let m=at(LL/2),e=at(Math.min(LL,LL/2+.5)),tx=e[0]-m[0],tz=e[1]-m[1],q=Math.hypot(tx,tz)||1;tx/=q;tz/=q;let nx=tz,nz=-tx;if(deckAt(m[0]+nx*.4,m[1]+nz*.4)){nx=-nx;nz=-nz}const flip=nx*-tz+nz*tx<0;
    // openings: the ways through, then big shallow arches over whatever is left of a long bridge
    const OP=[];for(const t of T)for(const[E,g]of[[t.A,t.t.ta],[t.B,t.t.tb]]){let b=[1,0];for(let u=0;u<=LL;u+=.25){const p=at(u),d=Math.hypot(p[0]-E[0],p[1]-E[1]);if(d<b[0])b=[d,u]}if(b[0]<.9){const s=(tx*t.n[0]+tz*t.n[1])||1,fl=E===t.A?0:7;OP.push({c:b[1],h:u=>{const o=(u-b[1])*s;return o>-t.wr&&o<t.wl?t.fl(o,fl)+t.h(o):null},a:b[1]-(s>0?t.wr:t.wl)/Math.abs(s),b:b[1]+(s>0?t.wl:t.wr)/Math.abs(s),t})}}
    // where a river goes under, js/water.js has built this piece already
    for(const o of map.over||[])if(st.fc[o.f]===f)OP.push({c:(o.a+o.b)/2,a:o.a,b:o.b,h:()=>null});
    if(k===0&&LL>26){let g=[[1.5,LL-1.5]];for(const o of OP)g=g.flatMap(([a,b])=>o.b<a||o.a>b?[[a,b]]:[[a,o.a-2],[o.b+2,b]]);for(const[a,b]of g){const l=b-a;if(l<16)continue;const n=Math.max(1,Math.round(l/36)),w=l/n;for(let i=0;i<n;i++){const c=a+w*(i+.5),hw=w/2-1.3,p=at(c),H1=p[2]-p[3];if(H1<5)continue;const cr=p[2]-1.7,rs=Math.min(H1-3.2,hw*.42);OP.push({c,a:c-hw,b:c+hw,v:1,h:u=>{const q=(u-c)/hw;return Math.abs(q)<1?cr-rs+rs*Math.sqrt(1-q*q)*1:null}})}}}
    const cutU=new Set([0,LL]);for(let u=2.5;u<LL;u+=2.5)cutU.add(u);for(const o of OP){const n=o.v?18:16;for(let i=0;i<=n;i++){const u=(o.a+o.b)/2-(o.b-o.a)/2*Math.cos(Math.PI*i/n);if(u>0&&u<LL)cutU.add(u)}}const U=[...cutU].sort((a,b)=>a-b),mat=k?'smooth':'wall',tone=k?CONC:wc0(CUT(2),[.245,.210,.158],4),us=k?2.4:1;
    const quad=(m,a,b,c,d,n,uv,col)=>flip?mb(m,a[0],a[2]).quad(b,a,d,c,n,[uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]],col):mb(m,a[0],a[2]).quad(a,b,c,d,n,uv,col),pt=(u,y,out=0)=>{const p=at(u);return[p[0]+nx*out,y,p[1]+nz*out]};
    for(let i=0;i<U.length-1;i++){const a=U[i],b=U[i+1];if(b-a<.004)continue;const mu=(a+b)/2,o=OP.find(o=>mu>o.a&&mu<o.b),pa=at(a),pb=at(b),ya=o?o.h(Math.max(a,o.a+.002)):pa[3],yb=o?o.h(Math.min(b,o.b-.002)):pb[3];if(ya===null||yb===null)continue;
      const wall=(y0a,y0b,y1a,y1b)=>{if(y1a-y0a<.02&&y1b-y0b<.02)return;quad(mat,pt(a,y0a),pt(b,y0b),pt(b,y1b),pt(a,y1a),[nx,0,nz],[a/us,y0a/us,b/us,y0b/us,b/us,y1b/us,a/us,y1a/us],tone)};wall(ya,yb,pa[2]-.02,pb[2]-.02);
      // a course of long stones under the parapet
      const y1=pa[2]-.02,y2=pb[2]-.02;quad('smooth',pt(a,y1-.34,.12),pt(b,y2-.34,.12),pt(b,y2,.12),pt(a,y1,.12),[nx,0,nz],[a/2.4,0,b/2.4,0,b/2.4,.14,a/2.4,.14],[.68,.76,.84]);quad('smooth',pt(a,y1,.12),pt(b,y2,.12),pt(b,y2,-.3),pt(a,y1,-.3),[0,1,0],[a/2.4,0,b/2.4,0,b/2.4,.17,a/2.4,.17],[.68,.76,.84]);quad('smooth',pt(b,y2-.34,.12),pt(a,y1-.34,.12),pt(a,y1-.34,0),pt(b,y2-.34,0),[0,-1,0],[0,0,1,0,1,.1,0,.1],[.4,.4,.38]);
      if(o){const th=o.v?.7:.5,g=(u,y)=>{const c=(o.a+o.b)/2,w=(o.b-o.a)/2,s=1+th/w;return[c+(u-c)*s,y+th*.8]},A2=g(a,ya),B2=g(b,yb),col=o.v?[.46,.50,.50]:[.72,.80,.86],m2=o.v||k?'smooth':'smooth';if(A2[0]>.05&&B2[0]<LL-.05&&A2[0]>0&&B2[0]<LL&&!k)quad(m2,pt(a,ya,.05),pt(b,yb,.05),pt(B2[0],B2[1],.05),pt(A2[0],A2[1],.05),[nx,0,nz],[a/2.4,0,b/2.4,0,b/2.4,th/2.4,a/2.4,th/2.4],col);
        if(o.v){// a shallow recess, dark inside
          const R=-1.6,s=.5,dk=[.05,.052,.055];quad('smooth',pt(b,yb),pt(a,ya),pt(a,ya,R),pt(b,yb,R),[0,-1,0],[a/2.4,0,b/2.4,0,b/2.4,.6,a/2.4,.6],[.20,.20,.20]);quad('smooth',pt(a,pa[3],R),pt(b,pb[3],R),pt(b,yb,R),pt(a,ya,R),[nx,0,nz],[a/2.4,0,b/2.4,0,b/2.4,3,a/2.4,3],dk)}}}
    for(const o of OP)if(o.v)for(const[u,s]of[[o.a,1],[o.b,-1]]){const p=at(u),y=o.h(u+s*.01),R=-1.6,a=pt(u,p[3]),b=pt(u,p[3],R),c=pt(u,y,R),d=pt(u,y),nn=[tx*s,0,tz*s];(s>0)!==flip?mb('smooth',a[0],a[2]).quad(b,a,d,c,nn,[0,0,.6,0,.6,3,0,3],[.3,.3,.3]):mb('smooth',a[0],a[2]).quad(a,b,c,d,nn,[0,0,.6,0,.6,3,0,3],[.3,.3,.3])}}
  // on top there is a parapet across the mouth of the arch, down below there is not
  for(const c of W.cars){if(!c.wall)continue;for(const t of T){const x=c.x-t.A[0],z=c.z-t.A[1],s=x*t.u[0]+z*t.u[1],o=x*t.n[0]+z*t.n[1];if(s>-3&&s<t.L+3&&o>-t.wr-c.l-.6&&o<t.wl+c.l+.6){c.X=c.x;c.Z=c.z;c.dyn=1;t.open.push(c)}}}
  const d0=W.deck;W.deck=(x,z)=>{if(LOW){const t=LOW,a=x-t.A[0],b=z-t.A[1],s=a*t.u[0]+b*t.u[1],o=a*t.n[0]+b*t.n[1];if(s>-t.L&&s<t.L*2&&o>-t.wr-.7&&o<t.wl+.7&&deckAt(x,z)){const k=Math.max(0,Math.min(7,s/t.L*7));return t.fl(o,k)-(Math.abs(o)<t.rw?.12:0)}}return d0?d0(x,z):undefined};
  W.under=()=>{if(W.room)return;const p=PL;let l=null;for(const t of T){const a=p.x-t.A[0],b=p.z-t.A[1],s=a*t.u[0]+b*t.u[1],o=a*t.n[0]+b*t.n[1];if(s<-9||s>t.L+9||o<-t.wr-6||o>t.wl+6)continue;const dk=deckAt(p.x,p.z);if(dk?LOW===t:base(p.x,p.z)<Math.min(t.A[3],t.B[3])-2.5){l=t;break}}if(l===LOW)return;for(const[t,v]of[[LOW,0],[l,1]])if(t){for(const c of t.walls){c.x=v?c.X:1e9;c.z=v?c.Z:1e9}for(const c of t.open){c.x=v?1e9:c.X;c.z=v?1e9:c.Z}}LOW=l}}
