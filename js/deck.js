// Open squares on top of something else, where the survey saw a jumble of roofs and holes: laid level again, paved, with a parapet wherever the side drops away.
// City metres. a: the corner everything is measured from, u: the way along, n: the way across, w: how far across; s: [how far along, height] from end to end
// (tile.js reads this file before anything else is there: whatever draws is handed in)
import {T as TILE} from './tile.js';
const DECKS=[
 // the roof of Waverley Market, level with Princes Street: the shops are underneath, the station lies behind and the Balmoral at the end
 {a:[2605.5,-1519],u:[.963,-.2695],n:[-.2695,-.963],w:58,s:[[3.4,66.05],[12,66.15],[42,66.75],[84,66.9],[101,66.9]],
  drop:[[[3.7,0],[3.7,46],4.2],[[3.7,.25],[101,.25],17]],trim:[[[3.7,46],[3.7,58]],[[3.7,58],[101,58]],[[101,0],[101,58]]],
  fur:[[0,16,9,0],[0,30,9,0],[0,46,9,0],[0,62,9,0],[0,80,9,0],[0,22,44,1],[0,52,46,1],[0,74,44,1],[12,12,14,0],[12,24,14,0],[12,38,14,0],[12,54,14,0],[12,71,14,0],[12,88,14,0],[1,34,30,0],[1,68,30,0]]}];
const at=(d,o,[t,w])=>[d.a[0]-o[0]+d.u[0]*t+d.n[0]*w,d.a[1]-o[1]+d.u[1]*t+d.n[1]*w];
const lev=(d,t)=>{const s=d.s;if(t<=s[0][0])return s[0][1];for(let i=1;i<s.length;i++)if(t<=s[i][0]){const f=(t-s[i-1][0])/(s[i][0]-s[i-1][0]);return s[i-1][1]*(1-f)+s[i][1]*f}return s.at(-1)[1]};
let here=[];
// before anything is built: the pieces of ground are cut along the edge, the deck goes in with the bridges, walls and seats with everybody else's
export function decks(J){here=[];const o=J.o,b=J.b;for(const d of DECKS){const t0=d.s[0][0],t1=d.s.at(-1)[0],C=[[t0,0],[t1,0],[t1,d.w],[t0,d.w]].map(p=>at(d,o,p));if(C.some(p=>p[0]<b[0]+2||p[0]>b[1]-2||p[1]<b[2]+2||p[1]>b[3]-2))continue;here.push(d);
   const T=(x,z)=>(x-d.a[0]+o[0])*d.u[0]+(z-d.a[1]+o[1])*d.u[1],N=(x,z)=>(x-d.a[0]+o[0])*d.n[0]+(z-d.a[1]+o[1])*d.n[1],lim=[p=>T(p[0],p[1])-t0,p=>t1-T(p[0],p[1]),p=>N(p[0],p[1]),p=>d.w-N(p[0],p[1])];
   for(let j=0;j<J.hh;j++)for(let i=0;i<J.hw;i++){const p=[b[0]+i*J.hs,b[2]+j*J.hs];if(lim.every(f=>f(p)>-1.5))J.hg[j*J.hw+i]=lev(d,T(...p))}
   for(const k of['yard','grass','pave']){const g=J.G[k];if(!g||!g.i.length)continue;const v=Array.from(g.v),I=[],put=P=>{const s=v.length/2;for(const q of P)v.push(q[0],q[1]);for(let i=1;i<P.length-1;i++)I.push(s,s+i,s+i+1)};
     for(let i=0;i<g.i.length;i+=3){let P=[0,1,2].map(q=>[g.v[g.i[i+q]*2],g.v[g.i[i+q]*2+1]]);if(lim.every(f=>P.every(p=>f(p)>=0))||lim.some(f=>P.every(p=>f(p)<=0))){I.push(g.i[i],g.i[i+1],g.i[i+2]);continue}
       for(const f of lim){if(P.length<3)break;const a=[],c=[];for(let q=0;q<P.length;q++){const A=P[q],B=P[(q+1)%P.length],x=f(A),y=f(B);(x>=0?a:c).push(A);if(x*y<0){const e=x/(x-y),m=[A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e];a.push(m);c.push(m)}}if(c.length>2)put(c);P=a}
       if(P.length>2)put(P)}
     g.v=Float32Array.from(v);g.i=Int32Array.from(I)}
   const st=J.st||={};(st.dk||=[]).push(d.s.flatMap(([t,y])=>{const p=at(d,o,[t,0]);return[p[0],p[1],d.n[0],d.n[1],d.w,0,y,0,0]}));
   for(const[p,q,h]of d.drop)J.bars.push({k:'p',h:1.08,d:h,l:[...at(d,o,p),...at(d,o,q)]});
   for(const[k,t,w,f]of d.fur){const p=at(d,o,[t,w]);J.fur.push([k,p[0],p[1],(f?180:0)+(Math.atan2(d.n[0],-d.n[1])*180/Math.PI+360)%360,0])}}}
// is this square metre part of one, and so paved with slabs?
export const onDeck=(x,z)=>here.some(d=>{const X=x-d.a[0]+TILE.o[0],Z=z-d.a[1]+TILE.o[1],t=X*d.u[0]+Z*d.u[1],w=X*d.n[0]+Z*d.n[1];return t>d.s[0][0]&&t<d.s.at(-1)[0]&&w>0&&w<d.w});
// a granite edge where it meets the pavement
export function edges(H,mb,cast){for(const d of here)for(const[p,q]of d.trim){const A=at(d,TILE.o,p),B=at(d,TILE.o,q),L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,n=Math.ceil(L/3),w=.17,c=cast([.235,.228,.215],3);
   const Y=(t)=>{const x=A[0]+dx*t,z=A[1]+dz*t,a=H(x-dz*.5,z+dx*.5),b=H(x+dz*.5,z-dx*.5);return[Math.min(a,b)-.25,Math.max(a,b)+.025]};
   for(let i=0;i<n;i++){const t0=L*i/n,t1=L*(i+1)/n,y0=Y(t0+.05),y1=Y(t1-.05),P=(t,o,y)=>[A[0]+dx*t-dz*o,y,A[1]+dz*t+dx*o],m=mb('dress',P(t0,0,0)[0],P(t0,0,0)[2]);
     m.quad(P(t0,w,y0[0]),P(t1,w,y1[0]),P(t1,w,y1[1]),P(t0,w,y0[1]),[-dz,0,dx],[t0,0,t1,0,t1,.5,t0,.5],c);m.quad(P(t1,-w,y1[0]),P(t0,-w,y0[0]),P(t0,-w,y0[1]),P(t1,-w,y1[1]),[dz,0,-dx],[t1,0,t0,0,t0,.5,t1,.5],c);m.quad(P(t0,w,y0[1]),P(t1,w,y1[1]),P(t1,-w,y1[1]),P(t0,-w,y0[1]),[0,1,0],[t0,0,t1,0,t1,.34,t0,.34],c)}}}
