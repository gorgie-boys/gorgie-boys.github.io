// Railway bridges: girders or arches over the street, stone at either end, the tracks level across the top.
// Gorgie Road's is the one everybody knows: green girders, a walkway on curved red brackets, red sandstone piers with carved panels.
// The levels come from the laser survey (tools/railbridges.py).
import * as THREE from 'three';
import {W,H,mb,addSeg,cell,rng,MAT} from './world.js';
import {dress,LIFT} from './render.js';
import {LITE} from './pix.js';
import {low} from './bridge.js';
import {cast} from './stone.js';
import {kit,Q,T3,box,band,face,ST,lin} from './masonry.js';
let R=[];
const at=(r,s)=>{const c=r.c;for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1];if(s<=b.s||i===c.length-2){const t=(s-a.s)/(b.s-a.s||1),ux=(b.x-a.x)/(b.s-a.s||1),uz=(b.z-a.z)/(b.s-a.s||1);return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,ux,uz}}}};
const yAt=(r,s)=>r.ya+(r.yb-r.ya)*Math.max(0,Math.min(1,s/r.L));
// the height of the tracks at a point, where a bridge or the solid ground that leads up to it carries them; null anywhere else
export function railY(x,z){for(const r of R){if(Math.abs(x-r.m[0])+Math.abs(z-r.m[1])>r.L+60)continue;let b=null;const c=r.c;
    for(let i=0;i<c.length-1;i++){const p=c[i],q=c[i+1],l=q.s-p.s,ux=(q.x-p.x)/l,uz=(q.z-p.z)/l,s=(x-p.x)*ux+(z-p.z)*uz,o=-(x-p.x)*uz+(z-p.z)*ux;if(o>r.oL||o<-r.oR)continue;if(s<(i?0:-r.pa)||s>l+(i<c.length-2?0:r.pb))continue;const y=yAt(r,p.s+s);if(b===null||y>b)b=y}
    if(b!==null)return Math.max(b,H(x,z)+.02)}return null}
export function planRail(map){R=(map.rb||[]).map(a=>{const p=a[13],c=[];let s=0;for(let i=0;i<p.length;i+=2){if(i)s+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);c.push({x:p[i],z:p[i+1],s})}
    return{path:a[0],st:a[1],ya:a[2],yb:a[3],pa:a[4],pb:a[5],oL:a[6],oR:a[7],fa:[a[8],a[9]],fb:[a[10],a[11]],cl:a[12],c,L:s,m:[(p[0]+p[p.length-2])/2,(p[1]+p[p.length-1])/2]}});
  // nothing grows between the rails
  {const G=[];for(const r of map.rails||[])if(r.k!=='tram')for(let i=0;i<r.l.length-2;i+=2)G.push([r.l[i],r.l[i+1],r.l[i+2]-r.l[i],r.l[i+3]-r.l[i+1]]);if(G.length)map.trees=map.trees.filter(t=>!G.some(([x,z,dx,dz])=>{const X=t[0]-x,Z=t[1]-z,k=Math.max(0,Math.min(1,(X*dx+Z*dz)/(dx*dx+dz*dz||1)));return Math.abs(X-dx*k)<5.5&&Math.hypot(X-dx*k,Z-dz*k)<5.5}))}
  // nothing grows on the deck or out of the stonework
  if(R.length)map.trees=map.trees.filter(t=>!R.some(r=>{const A=r.c[0],B=r.c.at(-1),ux=(B.x-A.x)/r.L,uz=(B.z-A.z)/r.L,x=t[0]-A.x,z=t[1]-A.z,s=x*ux+z*uz,o=-x*uz+z*ux;return s>-r.pa-1.5&&s<r.L+r.pb+1.5&&o<r.oL+3.2&&o>-r.oR-3.2}))}
// it is dark under a bridge
export function shadeRail(t,b,green,rails){
  // no grass between the rails
  if(green){const{data:g,width:w,height:h}=green.image;for(const r of rails||[]){if(r.k==='tram')continue;for(let i=0;i<r.l.length-2;i+=2){const dx=r.l[i+2]-r.l[i],dz=r.l[i+3]-r.l[i+1],l=Math.hypot(dx,dz)||1,n=Math.ceil(l/.5);for(let k=0;k<=n;k++)for(const o of[-1.7,-.85,0,.85,1.7]){const x=Math.floor(r.l[i]+dx*k/n-dz/l*o-b[0]),z=Math.floor(r.l[i+1]+dz*k/n+dx/l*o-b[2]);if(x>=0&&z>=0&&x<w&&z<h){const q=(z*w+x)*4;g[q]=g[q+1]=0}}}}green.needsUpdate=true}
  if(!R.length)return;const{data:d,width:w,height:h}=t.image;for(const r of R){const e=r.L/2+r.oL+r.oR+2;for(let j=Math.max(0,Math.floor(r.m[1]-e-b[2]));j<Math.min(h,r.m[1]+e-b[2]);j++)for(let i=Math.max(0,Math.floor(r.m[0]-e-b[0]));i<Math.min(w,r.m[0]+e-b[0]);i++){const x=b[0]+i+.5,z=b[2]+j+.5;let m=null;for(let k=0;k<r.c.length-1;k++){const p=r.c[k],q=r.c[k+1],l=q.s-p.s,ux=(q.x-p.x)/l,uz=(q.z-p.z)/l,s=(x-p.x)*ux+(z-p.z)*uz,o=-(x-p.x)*uz+(z-p.z)*ux;if(s<-1||s>l+1)continue;m=Math.max(m??-9,Math.min(r.oL-o,o+r.oR))}
      if(m===null||m<-1.5)continue;const k=(j*w+i)*4,f=.16+.84*Math.exp(-Math.max(0,m+1.5)/Math.max(2.2,r.cl*.62));d[k]=Math.round(d[k]*f)}}t.needsUpdate=true}
const GREEN=lin('#34463e'),RED=lin('#93363b'),PALE=lin('#9fb7a6'),TAN=lin('#b2925f'),UNDER=[.040,.038,.036],BED=[.074,.066,.057];
const PAINT=['#46514b','#505355','#4a4540','#414b52','#474f42'].map(lin);
export function railBridges(){if(!R.length)return;kit(0,0);for(const r of R)one(r)}
function one(r){const rr=rng(Math.round(r.m[0]*31+r.m[1]*17)|0),A=at(r,0),B=at(r,r.L),gor=r.st===1,n=u=>[-u.uz,u.ux];
  const cut=(P,f,o)=>{const m=n(P),k=f[0]*m[0]+f[1]*m[1];return[P.x+f[0]*o/k,P.z+f[1]*o/k]};
  // the two edges of the deck, their ends cut along the street
  const edge=o=>r.c.map((c,i)=>i===0?cut(A,r.fa,o):i===r.c.length-1?cut(B,r.fb,o):(()=>{const u=at(r,c.s+.01),m=n(u);return[c.x+m[0]*o,c.z+m[1]*o]})());
  const EL=edge(r.oL),ER=edge(-r.oR),Y=r.c.map(c=>yAt(r,c.s)),red=gor||rr()<.35,stone=red?ST('#94705a',4,14):ST(rr()<.5?'#8d8068':'#7d7362',4,rr()<.5?14:6),trim=(red?lin('#8f6650'):lin('#8a7d66')).map(v=>v*.85);
  const arch=r.st===2&&r.cl>4.6&&!r.path,dep=gor?1.45:arch?1.0:Math.min(1.1,Math.max(.7,r.L*.035)),up=gor?.32:1.15,steel=gor?GREEN:PAINT[rr()*PAINT.length|0];
  const seg=(a,b,y0,y1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)return;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;addSeg({ax:a[0],az:a[1],dx,dz,L,nx:-dz,nz:dx,y0,y1,fr:0,b:-1,hy:1})};
  const low=(a,b)=>{let m=1e9;for(let i=0;i<=6;i++)for(const o of[-.3,.6]){const t=i/6,L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;m=Math.min(m,H(a[0]+(b[0]-a[0])*t-(b[1]-a[1])/L*o,a[1]+(b[1]-a[1])*t+(b[0]-a[0])/L*o))}return m-.6};
  const wall=(a,b,y1,o={})=>{const y0=low(a,b);if(Math.max(...[].concat(y1))-y0<.4)return;face(a,b,y0,y1,stone,null,{noseg:1,...o});seg(a,b,y0,Math.max(...[].concat(y1)))};
  /* the bed the tracks lie on, and what you see from underneath */
  for(let i=0;i<r.c.length-1;i++){const a=EL[i],b=EL[i+1],c=ER[i+1],d=ER[i],y0=Y[i]-.02,y1=Y[i+1]-.02;Q('smooth',[a[0],y0,a[1]],[b[0],y1,b[1]],[c[0],y1,c[1]],[d[0],y0,d[1]],BED);
    if(!arch){const u0=y0-dep+.28,u1=y1-dep+.28;Q('smooth',[d[0],u0,d[1]],[c[0],u1,c[1]],[b[0],u1,b[1]],[a[0],u0,a[1]],UNDER);
      // cross girders
      const l=r.c[i+1].s-r.c[i].s,k=Math.max(1,Math.round(l/1.9));for(let j=0;j<k;j++){const t=(j+.5)/k,h=.16/l,p=(e,f,t)=>[e[0]+(f[0]-e[0])*t,e[1]+(f[1]-e[1])*t],y=y0+(y1-y0)*t-dep+.05,P=p(a,b,t-h),S=p(a,b,t+h),T=p(d,c,t+h),V=p(d,c,t-h),q=(m,v,h)=>[m[0],v,m[1]],C=UNDER.map(v=>v*1.5);
        Q('smooth',q(V,y),q(T,y),q(S,y),q(P,y),C);Q('smooth',q(V,y),q(P,y),q(P,y+.24),q(V,y+.24),C);Q('smooth',q(S,y),q(T,y),q(T,y+.24),q(S,y+.24),C)}}}
  /* solid approaches: walls at the street, walls running back into the bank, the fill between them */
  const back=(p,u,d)=>[p[0]+u.ux*d,p[1]+u.uz*d],aL=EL[0],aR=ER[0],bL=EL.at(-1),bR=ER.at(-1),pw=gor?1.05:.55;
  const ya=r.ya,yb=r.yb,a2L=back(aL,A,-r.pa),a2R=back(aR,A,-r.pa),b2L=back(bL,B,r.pb),b2R=back(bR,B,r.pb),q=(p,y)=>[p[0],y,p[1]];
  Q('smooth',q(a2L,ya-.02),q(aL,ya-.02),q(aR,ya-.02),q(a2R,ya-.02),BED);Q('smooth',q(bL,yb-.02),q(b2L,yb-.02),q(b2R,yb-.02),q(bR,yb-.02),BED);
  const seat=arch?-.6:-dep+.3;wall(aL,aR,ya+seat);wall(bR,bL,yb+seat);band(aL,aR,ya+seat-(arch?.32:.62),.30,.16,trim);band(bR,bL,yb+seat-(arch?.32:.62),.30,.16,trim);
  const wing=(a,b,y,far)=>{const F=far?b:a,G=far?a:b,ld=Math.hypot(G[0]-F[0],G[1]-F[1])||1,dx=(G[0]-F[0])/ld,dz=(G[1]-F[1])/ld,s=far?-1:1,pc=[F[0]+dx*.3+dz*s*.2,F[1]+dz*.3-dx*s*.2],pa=Math.atan2(dz,dx)*180/Math.PI;box('wall',pc,pa,.66,.66,Math.min(y-1.2,H(F[0],F[1])-.5),y+pw+.34,stone,{top:0});box('smooth',pc,pa,.86,.86,y+pw+.34,y+pw+.50,trim.map(v=>v*.8),{bot:1});wall(a,b,y+pw);band(a,b,y+pw,.20,.10,trim);band(a,b,y-.35,.22,.08,trim);const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,i=.42,A1=[a[0]-nx*i,a[1]-nz*i],B1=[b[0]-nx*i,b[1]-nz*i];Q('wall',q(B1,y-.1),q(A1,y-.1),q(A1,y+pw+.2),q(B1,y+pw+.2),stone);Q('smooth',q(a,y+pw+.2),q(b,y+pw+.2),q(B1,y+pw+.2),q(A1,y+pw+.2),trim)};
  wing(a2L,aL,ya,0);wing(aR,a2R,ya,1);wing(bL,b2L,yb,1);wing(b2R,bR,yb,0);
  /* the piers at the four corners */
  const deg=u=>Math.atan2(u.uz,u.ux)*180/Math.PI;
  for(const[p,u,s,y,e]of[[aL,A,1,ya,-1],[aR,A,-1,ya,-1],[bL,B,1,yb,1],[bR,B,-1,yb,1]]){const m=n(u),w=gor?2.1:.95,o=gor?.55:.18,c=[p[0]+u.ux*e*(w/2-.02)+m[0]*s*(o-w/2+.02),p[1]+u.uz*e*(w/2-.02)+m[1]*s*(o-w/2+.02)],g=Math.min(H(c[0],c[1]),H(c[0]+m[0]*s*w/2,c[1]+m[1]*s*w/2))-.5,h=gor?3.0:pw+.55,a=deg(u);
    if(gor){box('wall',c,a,w+.34,w+.34,g,y-1.5,stone,{top:0,seg:0});box('smooth',c,a,w+.62,w+.62,y-1.5,y-1.28,trim,{bot:1});box('wall',c,a,w+.2,w+.2,y-1.28,y-.05,stone,{top:0});box('smooth',c,a,w+.52,w+.52,y-.05,y+.2,trim,{bot:1});box('wall',c,a,w,w,y+.2,y+h-.5,stone,{top:0});
      // the carved panel on the two faces that look along the street
      for(const f of[1,-1]){const F=(v,d,yy)=>[c[0]+u.ux*v+m[0]*f*(w/2+d),yy,c[1]+u.uz*v+m[1]*f*(w/2+d)],P=(v0,v1,y0,y1,d,col)=>f>0?Q('smooth',F(v1,d,y0),F(v0,d,y0),F(v0,d,y1),F(v1,d,y1),col):Q('smooth',F(v0,d,y0),F(v1,d,y0),F(v1,d,y1),F(v0,d,y1),col);P(-.5,.5,y+.7,y+2.15,.035,trim);P(-.38,.38,y+.82,y+2.03,.05,trim.map(v=>v*.62));for(const[v,yy,k]of[[0,y+1.72,.17],[-.17,y+1.45,.12],[.17,y+1.45,.12],[0,y+1.2,.15],[0,y+.98,.09]])P(v-k,v+k,yy-k*.9,yy+k*.9,.085,trim.map(v=>v*1.12))}
      box('smooth',c,a,w+.35,w+.35,y+h-.5,y+h-.32,trim,{bot:1});box('smooth',c,a,w+.8,w+.8,y+h-.32,y+h-.08,trim.map(v=>v*.62),{bot:1});box('smooth',c,a,w+.3,w+.3,y+h-.08,y+h+.32,trim.map(v=>v*.55))}
    else{box('wall',c,a,w,w,g,y+h-.24,stone,{top:0});box('smooth',c,a,w+.26,w+.26,y+h-.24,y+h,trim.map(v=>v*.8),{bot:1})}
    const k=w/2+(gor?.17:0),K=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>[c[0]+u.ux*i*k+m[0]*j*k,c[1]+u.uz*i*k+m[1]*j*k]);for(let i=0;i<4;i++)seg(K[i],K[(i+1)%4],g,y+h)}
  if(arch)return arches(r,EL,ER,Y,stone,trim,cut,A,B,n,seg);
  /* the girders */
  for(const[E,s]of[[EL,1],[ER,-1]])for(let i=0;i<E.length-1;i++){const a=E[i],b=E[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,nx=-dz*s,nz=dx*s,yy=t=>Y[i]+(Y[i+1]-Y[i])*t/L,P=(t,o,y)=>[a[0]+dx*t+nx*o,yy(t)+y,a[1]+dz*t+nz*o];
    const f=(m,t0,t1,o0,ya,o1,yb,c)=>s>0?Q(m,P(t0,o0,ya),P(t1,o0,ya),P(t1,o1,yb),P(t0,o1,yb),c):Q(m,P(t1,o0,ya),P(t0,o0,ya),P(t0,o1,yb),P(t1,o1,yb),c),bx=(t0,t1,o0,o1,y0,y1,c)=>{f('paint',t0,t1,o1,y0,o1,y1,c);f('paint',t0,t1,o1,y1,o0,y1,c);f('paint',t0,t1,o0,y0,o1,y0,c);for(const[t,g]of[[t0,-1],[t1,1]]){const z=[P(t,o0,y0),P(t,o1,y0),P(t,o1,y1),P(t,o0,y1)];(g*s>0)?Q('paint',z[1],z[0],z[3],z[2],c):Q('paint',z[0],z[1],z[2],z[3],c)}};
    const n2=Math.max(1,Math.ceil(L/9));for(let j=0;j<n2;j++){const t0=L*j/n2,t1=L*(j+1)/n2;f('paint',t0,t1,0,-dep,0,up,steel);f('paint',t1,t0,-.34,-.1,-.34,up,steel);f('paint',t0,t1,.12,-dep,.12,-dep+.07,steel);f('paint',t0,t1,-.34,-dep,.12,-dep,steel);f('paint',t0,t1,.12,-dep+.07,0,-dep+.07,steel);
      if(!gor){f('paint',t0,t1,.12,up-.07,.12,up,steel);f('paint',t0,t1,.12,up,-.46,up,steel);f('paint',t0,t1,0,up-.07,.12,up-.07,steel)}}
    if(!gor){const k=Math.max(2,Math.round(L/1.35));for(let j=0;j<=k;j++){const t=Math.min(L-.05,Math.max(.05,L*j/k));bx(t-.045,t+.045,0,.10,-dep+.07,up-.07,steel)}
      // a bridge plate and the yellow and black board for tall lorries
      continue}
    /* Gorgie Road: the walkway on its curved red brackets */
    const w=1.05,fy=-.02;f('paint',0,L,w,fy-.16,w,fy+.06,steel);f('paint',0,L,w,fy+.06,-.02,fy+.06,steel.map(v=>v*.7));f('paint',0,L,-.02,fy-.10,w,fy-.16,steel.map(v=>v*.55));f('paint',L,0,-.02,fy-.2,-.02,up+.9,steel);
    const k=13,arc=[];for(let i=0;i<=7;i++){const g=Math.PI/2*i/7;arc.push([.06+(w-.12)*(1-Math.cos(g)),-dep+.16+(dep-.36)*Math.sin(g)])}
    for(let j=0;j<k;j++){const t=L*(j+.5)/k,h=.07;for(let i=0;i<7;i++){const[o0,y0]=arc[i],[o1,y1]=arc[i+1],d=.17-.06*i/7;f('paint',t-h,t+h,o0+.03,y0-d*.35,o1+.03,y1-d*.35,RED);f('paint',t+h,t-h,o0-d*.6,y0+d*.6,o1-d*.6,y1+d*.6,RED);
        for(const g of[-1,1]){const z=[P(t+h*g,o0+.03,y0-d*.35),P(t+h*g,o1+.03,y1-d*.35),P(t+h*g,o1-d*.6,y1+d*.6),P(t+h*g,o0-d*.6,y0+d*.6)];g*s>0?Q('paint',z[0],z[1],z[2],z[3],RED):Q('paint',z[1],z[0],z[3],z[2],RED)}}
      bx(t-.05,t+.05,0,.05,-dep+.07,-.1,RED);
      // the pale ring that hangs at the head of every bracket, and the gilt scroll above it
      const N=12,ro=.17,ri=.105,cy=fy-.40,cp=(i,q)=>P(t+Math.cos(i/N*6.2832)*q,w+.03,cy+Math.sin(i/N*6.2832)*q);for(let i=0;i<N;i++)s>0?Q('paint',cp(i,ri),cp(i,ro),cp(i+1,ro),cp(i+1,ri),PALE):Q('paint',cp(i,ro),cp(i,ri),cp(i+1,ri),cp(i+1,ro),PALE);
      f('paint',t-.20,t+.20,w+.05,fy-.17,w+.05,fy-.09,TAN);f('paint',t-.09,t+.09,w+.05,fy-.24,w+.05,fy-.17,TAN)}
    /* the lattice handrail */
    const thin=(t0,y0,t1,y1,h)=>{const d=Math.hypot(t1-t0,y1-y0),ux=-(y1-y0)/d*h,uy=(t1-t0)/d*h,z=(o,g)=>{const c=[P(t0-ux,o,y0-uy),P(t1-ux,o,y1-uy),P(t1+ux,o,y1+uy),P(t0+ux,o,y0+uy)];g*s>0?Q('paint',...c,IR):Q('paint',c[1],c[0],c[3],c[2],IR)};z(w-.02,1);z(w-.05,-1)},IR=[.016,.022,.020],h0=fy+.08,h1=fy+1.12;thin(0,h1,L,h1,.035);thin(0,h0+.10,L,h0+.10,.018);thin(0,(h0+h1)/2+.08,L,(h0+h1)/2+.08,.012);
    const m=Math.round(L/.62);for(let j=0;j<=m;j++){const t=L*j/m;thin(t,h0,t,h1,j%3?.012:.026);if(j<m){const t2=L*(j+1)/m;thin(t,h0+.12,t2,h1-.04,.009);thin(t,h1-.04,t2,h0+.12,.009)}}}}
/* a viaduct: a row of arches on stone piers, put where they stand clear of any road */
function arches(r,EL,ER,Y,stone,trim,cut,A,B,n,seg){const N=Math.max(2,Math.round(r.L/(r.L>110?14.5:18))),S=[0],half=(r.oL+r.oR)/2,mid=(r.oL-r.oR)/2,pt=(s,o)=>{const u=at(r,s),m=n(u);return[u.x+m[0]*o,u.z+m[1]*o]},road=s=>{for(let k=-.9;k<=.9;k+=.9)for(let o=-r.oR;o<=r.oL;o+=1.2){const p=pt(s+k,o);if(cell(p[0],p[1])===1)return true}return false};
  for(let i=1;i<N;i++){const s=r.L*i/N;let g=null;for(let d=0;d<=r.L/N*.42&&g===null;d+=.5)for(const k of[1,-1])if(!road(s+d*k)){g=s+d*k;break}if(g!==null&&g-S.at(-1)>5)S.push(g)}S.push(r.L);
  const top=s=>yAt(r,s),pw=.95,q=(p,y)=>[p[0],y,p[1]],TH=.95;
  for(let i=1;i<S.length-1;i++){const s=S[i],u=at(r,s),c=pt(s,mid),a=Math.atan2(u.uz,u.ux)*180/Math.PI,g=Math.min(H(...c),H(...pt(s,r.oL)),H(...pt(s,-r.oR)))-.6,y=spr(i,s);box('wall',c,a,TH*2+.1,half*2,g,y,stone,{top:0});box('smooth',c,a,TH*2+.42,half*2+.3,y-.28,y,trim,{bot:1});const m=n(u),K=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>[c[0]+u.ux*i*TH+m[0]*j*half,c[1]+u.uz*i*TH+m[1]*j*half]);for(let i=0;i<4;i++)seg(K[i],K[(i+1)%4],g,y)}
  function spr(i,s){const w=Math.max(S[i]-S[i-1],(S[i+1]??S[i]+9)-S[i])-TH*2;return top(s)-.55-Math.min(w/2,Math.max(1.5,r.cl-2.6))-.12}
  for(let i=0;i<S.length-1;i++){const s0=S[i]+(i?TH:0),s1=S[i+1]-(i<S.length-2?TH:0),w=(s1-s0)/2,c=(s0+s1)/2,rise=Math.min(w,Math.max(1.5,r.cl-2.6)),K=14,arc=[];for(let j=0;j<=K;j++){const g=Math.PI*(1-j/K);arc.push([c+w*Math.cos(g),top(c)-.55-rise+rise*Math.sin(g)])}
    for(const[o,s]of[[r.oL,1],[-r.oR,-1]]){const F=(a,ya,b,yb,ya1,yb1,d,m,col)=>{const p=pt(a,o+d*s),v=pt(b,o+d*s);s>0?Q(m,q(p,ya),q(v,yb),q(v,yb1),q(p,ya1),col):Q(m,q(v,yb),q(p,ya),q(p,ya1),q(v,yb1),col)};
      for(let j=0;j<K;j++){const[a,ya]=arc[j],[b,yb]=arc[j+1];F(a,ya,b,yb,top(a)-.3,top(b)-.3,0,'wall',stone);const f=p=>{const x=p[0]-c,y=p[1]-(top(c)-.55-rise),l=Math.hypot(x,y)||1;return[p[0]+x/l*.5,p[1]+y/l*.5]},A2=f(arc[j]),B2=f(arc[j+1]),p=pt(a,o+.03*s),v=pt(b,o+.03*s),P2=pt(A2[0],o+.03*s),V2=pt(B2[0],o+.03*s);s>0?Q('smooth',q(p,ya),q(v,yb),q(V2,B2[1]),q(P2,A2[1]),trim):Q('smooth',q(v,yb),q(p,ya),q(P2,A2[1]),q(V2,B2[1]),trim)}
      // over the piers, and the parapet along the top
      if(i<S.length-2){const a=S[i+1]-TH,b=S[i+1]+TH;F(a,arc[K][1]-.1,b,arc[K][1]-.1,top(a)-.3,top(b)-.3,0,'wall',stone)}
      const a=S[i],b=S[i+1];F(a,top(a)-.3,b,top(b)-.3,top(a),top(b),.16,'smooth',trim);{const p=pt(a,o+.16*s),v=pt(b,o+.16*s),P=pt(a,o),V=pt(b,o);Q('smooth',...(s>0?[q(p,top(a)),q(v,top(b)),q(V,top(b)),q(P,top(a))]:[q(v,top(b)),q(p,top(a)),q(P,top(a)),q(V,top(b))]),trim);Q('smooth',...(s>0?[q(P,top(a)-.3),q(V,top(b)-.3),q(v,top(b)-.3),q(p,top(a)-.3)]:[q(V,top(b)-.3),q(P,top(a)-.3),q(p,top(a)-.3),q(v,top(b)-.3)]),trim)}
      F(a,top(a),b,top(b),top(a)+pw,top(b)+pw,0,'wall',stone);F(b,top(b)-.05,a,top(a)-.05,top(b)+pw,top(a)+pw,-.4,'wall',stone);{const P=pt(a,o+.06*s),V=pt(b,o+.06*s),p=pt(a,o-.46*s),v=pt(b,o-.46*s);Q('smooth',...(s>0?[q(P,top(a)+pw),q(V,top(b)+pw),q(v,top(b)+pw),q(p,top(a)+pw)]:[q(V,top(b)+pw),q(P,top(a)+pw),q(p,top(a)+pw),q(v,top(b)+pw)]),trim)}}
    // the vault
    for(let j=0;j<K;j++){const[a,ya]=arc[j],[b,yb]=arc[j+1],p=pt(a,r.oL),v=pt(b,r.oL),P=pt(a,-r.oR),V=pt(b,-r.oR);Q('wall',q(P,ya),q(V,yb),q(v,yb),q(p,ya),stone.map((c,i)=>i===2?c*.7:c))}}}

/* ---------- the tracks themselves ---------- */
const inb=(x,z)=>x>-560&&x<680&&z>-520&&z<530;
// stones, sleepers and the oil between the rails are drawn on one strip; the rails stand on it
export function track(map){const L=(map.rails||[]).filter(r=>r.k!=='tram');if(!L.length)return;
  MAT.track=dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),{key:'track',spec:LIFT(1.4),vpars:'varying vec2 vTk;',vbegin:'vTk=uv;',fpars:'varying vec2 vTk;',color:`{float a=abs(vTk.y),e=texture2D(sootMap,vWp.xz*.9).g,e2=texture2D(sootMap,vWp.xz*.11).r;// loose stones, each its own grey, with the dark between them
    vec2 g=vWp.xz*19.,ic=floor(g),fc=fract(g);float fw=fwidth(g.x)+fwidth(g.y),d=9.,id=.5;if(fw<2.5)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),h=fract(sin(vec2(dot(ic+o,vec2(127.1,311.7)),dot(ic+o,vec2(269.5,183.3))))*43758.5453);float w=h.x*6.28;vec2 v=abs(mat2(cos(w),sin(w),-sin(w),cos(w))*(o+h-fc));float q=max(v.x*1.15+v.y*.42,v.y*1.3);if(q<d){d=q;id=fract(h.x*7.31+h.y*3.17);}}
    float nr=1.-smoothstep(.8,2.5,fw),sh=mix(.72,1.15-1.25*smoothstep(.22,.80,d),nr),tn=mix(.95,.42+1.15*id*id+.25*id,nr);vec3 c=mix(vec3(.112,.098,.082),vec3(.118,.114,.110),fract(id*5.3))*sh*tn*(.62+.8*e2);c*=1.-.30*smoothstep(.6,.05,a);
    float s=abs(fract(vTk.x/.65)-.5)*.65,w=fwidth(vTk.x)+.004,k=(1.-smoothstep(.125-w*.5,.125+w,s))*(1.-smoothstep(1.24,1.30,a))*(1.-smoothstep(.22,.6,w));c=mix(c,vec3(.150,.144,.134)*(.55+.9*e),k*.92);diffuseColor.rgb*=c;}`});
  const y=(x,z)=>railY(x,z)??low(x,z),STEEL=[.115,.105,.095],RUST=[.060,.036,.025],BD=.24;
  // a track does not climb over the road that crosses it: where the ground rises faster than a train could, the line is underneath, and goes in and out by a dark opening
  const ends=new Map(),K2=(x,z)=>Math.round(x*2)+'|'+Math.round(z*2),ST2=LITE?6:3,S2=L.map(r=>{const o=[];for(let i=0;i<r.l.length-2;i+=2){const ax=r.l[i],az=r.l[i+1],l=Math.hypot(r.l[i+2]-ax,r.l[i+3]-az),n=Math.max(1,Math.ceil(l/ST2));if(l<.05)continue;for(let k=o.length?1:0;k<=n;k++){const x=ax+(r.l[i+2]-ax)*k/n,z=az+(r.l[i+3]-az)*k/n,b=railY(x,z),h=b??low(x,z);o.push({x,z,h,q:h,b:b!==null,d:k?l/n:0})}}return o});
  for(let t=0;t<5;t++)for(const o of S2){if(!o.length)continue;const a=o[0],b=o.at(-1),ka=K2(a.x,a.z),kb=K2(b.x,b.z);a.q=Math.min(a.q,ends.get(ka)??1e9);b.q=Math.min(b.q,ends.get(kb)??1e9);for(let i=1;i<o.length;i++)o[i].q=Math.min(o[i].q,o[i-1].q+.035*(o[i].d||ST2));for(let i=o.length-2;i>=0;i--)o[i].q=Math.min(o[i].q,o[i+1].q+.035*(o[i+1].d||ST2));ends.set(ka,Math.min(a.q,ends.get(ka)??1e9));ends.set(kb,Math.min(b.q,ends.get(kb)??1e9))}
  const hid=new Set(),kp=(x,z)=>x.toFixed(2)+'|'+z.toFixed(2);for(const o of S2)for(let i=0;i<o.length;i++){const p=o[i];p.u=!p.b&&p.h-p.q>1.1;if(p.u)hid.add(kp(p.x,p.z))}
  for(const o of S2)for(let i=1;i<o.length;i++){const a=o[i-1],b=o[i];if(a.u===b.u||!inb(a.x,a.z))continue;const f=a.u?b:a,g=a.u?a:b,l=Math.hypot(g.x-f.x,g.z-f.z)||1,ux=(g.x-f.x)/l,uz=(g.z-f.z)/l,C=cast([.075,.068,.058],5),D=[.004,.004,.005],y0=f.h-.3,W3=(o2,h,k)=>[f.x+ux*k-uz*o2,y0+h,f.z+uz*k+ux*o2],N=[-ux,0,-uz],m=mb('dress',f.x,f.z),q4=(M,o0,o1,h0,h1,k,c)=>M.quad(W3(o0,h0,k),W3(o1,h0,k),W3(o1,h1,k),W3(o0,h1,k),N,[o0,h0,o1,h0,o1,h1,o0,h1],c);
    q4(mb('paint',f.x,f.z),-1.75,1.75,0,4.9,.12,D);q4(m,-2.25,-1.7,0,5.5,0,C);q4(m,1.7,2.25,0,5.5,0,C);q4(m,-1.7,1.7,4.8,5.5,0,C);m.quad(W3(-2.25,5.5,0),W3(2.25,5.5,0),W3(2.25,5.5,9),W3(-2.25,5.5,9),[0,1,0],[0,0,4.5,0,4.5,9,0,9],C);
    for(const s of[-1,1]){const A=W3(2.25*s,0,0),B=W3(2.25*s,0,9),C2=W3(2.25*s,5.5,9),D2=W3(2.25*s,5.5,0),nn=[-uz*s,0,ux*s];s>0?m.quad(A,B,C2,D2,nn,[0,0,9,0,9,5.5,0,5.5],C):m.quad(B,A,D2,C2,nn,[0,0,9,0,9,5.5,0,5.5],C)}}
  for(const r of L){let run=0;for(let i=0;i<r.l.length-2;i+=2){const A=[r.l[i],r.l[i+1]],B=[r.l[i+2],r.l[i+3]],l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.ceil(l/(LITE?6:3))),ux=(B[0]-A[0])/(l||1),uz=(B[1]-A[1])/(l||1);if(l<.05)continue;
      for(let k=0;k<n;k++){const s0=l*k/n,s1=l*(k+1)/n,p=[A[0]+ux*s0,A[1]+uz*s0],q=[A[0]+ux*s1,A[1]+uz*s1];if(!inb(...p)||hid.has(kp(...p))||hid.has(kp(...q)))continue;const P=(a,o,h)=>{const x=a[0]-uz*o,z=a[1]+ux*o;return[x,y(x,z)+h,z]},w=1.42,w2=2.0;
        const T=(a,h,b,k,N)=>mb('track',p[0],p[1]).quad(P(p,a,h),P(q,a,h),P(q,b,k),P(p,b,k),N,[run+s0,a,run+s1,a,run+s1,b,run+s0,b],[1,1,1]);T(w,BD,-w,BD,[0,1,0]);T(w2,-.12,w,BD,[-uz*.5,.86,ux*.5]);T(-w,BD,-w2,-.12,[uz*.5,.86,-ux*.5]);
        for(const o of[-.7525,.7525]){const Z=(o0,h0,o1,h1,N,c)=>mb('paint',p[0],p[1]).quad(P(p,o+o0,h0),P(q,o+o0,h0),P(q,o+o1,h1),P(p,o+o1,h1),N,[0,0,1,0,1,1,0,1],c);Z(.036,BD+.14,-.036,BD+.14,[0,1,0],STEEL);if(LITE)continue;Z(.036,BD,.036,BD+.14,[-uz,0,ux],RUST);{const a=P(q,o-.036,BD),b=P(p,o-.036,BD),c=P(p,o-.036,BD+.14),d=P(q,o-.036,BD+.14);mb('paint',p[0],p[1]).quad(a,b,c,d,[uz,0,-ux],[0,0,1,0,1,1,0,1],RUST)}}}
      run+=l}}}
