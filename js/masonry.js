// Drawing tools for real stonework: walls with openings cut through them, arches, roofs, battlements, turrets and steps.
// Everything is given in the castle's own metres. Close by it goes into the district's meshes; from across town the same calls make a light copy.
import {W,H,mb,addSeg} from './world.js';
import {wc} from './stone.js';
let X=0,Z=0,SINK=null,GF=null;
export const SC={wall:1,smooth:3,trim:3,paint:1,metal:2.4,plank:1.5,slate:3,lead:1};
export function kit(x,z,sink=null,g=null){X=x;Z=z;SINK=sink;GF=g}
export const far=()=>!!SINK;
export const G=(x,z)=>SINK?GF(x,z):H(x+X,z+Z);
export const lin=h=>[1,3,5].map(i=>{const c=parseInt(h.slice(i,i+2),16)/255;return c<.04045?c/12.92:((c+.055)/1.055)**2.4});
// a stone wall's colour, how sooty it is, and which photographed masonry it is built of
export const ST=(hex,soot=3,layer=14)=>wc(layer,lin(hex),soot);
const at=p=>[p[0]+X,p[1],p[2]+Z],M=(m,p)=>SINK?SINK(m):mb(TONE&&OWN[m]||m,p[0]+X,p[2]+Z),two=v=>Array.isArray(v)?v:[v,v];
const norm=(a,b,c)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1;return[n[0]/l,n[1]/l,n[2]/l]};
// where on the photograph a point falls: along and up a wall, along and up a roof, or flat on the ground
const uvOf=(m,n)=>{const s=SC[m]||1,h=Math.hypot(n[0],n[2]);if(h<.06||m!=='slate'&&Math.abs(n[1])>.8)return p=>[p[0]/s,p[2]/s];const tx=n[2]/h,tz=-n[0]/h;if(m==='slate')return p=>[(p[0]*tx+p[2]*tz)/s,(-p[0]*tz+p[2]*tx)/s/Math.max(.35,Math.abs(n[1]))];return p=>[(p[0]*tx+p[2]*tz)/s,p[1]/s]};
// a builder may tone its stone by the way a face looks: tone(f), f(normal, colour, material); tone(null) puts it back
// (the Castle's dressings have a material of their own, only while its walls are being built)
let TONE=null;const OWN={smooth:'dressed'};export const tone=f=>{TONE=f};
export function Q(m,a,b,c,d,col,uv){const n=norm(a,b,d);if(n[0]===0&&n[1]===0&&n[2]===0)return;if(TONE)col=TONE(n,col,m);let u=uv;if(!u){const f=uvOf(m,n),A=f(at(a)),B=f(at(b)),C=f(at(c)),E=f(at(d));u=[A[0],A[1],B[0],B[1],C[0],C[1],E[0],E[1]]}M(m,a).quad(at(a),at(b),at(c),at(d),n,u,col)}
export function T3(m,a,b,c,col){const n=norm(a,b,c),f=uvOf(m,n);if(TONE)col=TONE(n,col,m);M(m,a).tri([at(a),at(b),at(c)],n,[f(at(a)),f(at(b)),f(at(c))],col)}
// a flat shape with any number of corners, given anticlockwise as seen from above (or below, with down)
export function floor(m,P,y,col,down){for(let i=1;i<P.length-1;i++){const a=[P[0][0],y,P[0][1]],b=[P[i][0],y,P[i][1]],c=[P[i+1][0],y,P[i+1][1]],up=norm(a,b,c)[1]>0;up!==!!down?T3(m,a,b,c,col):T3(m,a,c,b,col)}}
export function seg(A,B,y0,y1,o){if(SINK)return;const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.05)return;const dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L;addSeg({ax:A[0]+X,az:A[1]+Z,dx,dz,L,nx:-dz,nz:dx,y0,y1,fr:0,b:-1,keep:'castle',hy:1,...o})}
export const base=(A,B,d=.6)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L,n=Math.max(2,Math.ceil(L/1.4));let m=1e9;for(let i=0;i<=n;i++){const t=i/n;m=Math.min(m,G(A[0]+(B[0]-A[0])*t+nx*d,A[1]+(B[1]-A[1])*t+nz*d))}return m-.5};
/* ---------- openings ---------- */
export const DRESS=[.455,.395,.325],DARK=[.010,.010,.012],IRON=[.022,.023,.026];
export const win=(s,y,w,h,t='sash',e)=>({s0:s-w/2,s1:s+w/2,y0:y,y1:y+h,t,...e});
export const row=(n,a,b,y,w,h,t,e)=>Array.from({length:n},(_,i)=>win(n>1?a+(b-a)*i/(n-1):(a+b)/2,y,w,h,t,e));
const arcOf=(o,n)=>{const c=(o.s0+o.s1)/2,h=(o.s1-o.s0)/2,ys=o.y1-o.arch,q=[];for(let i=0;i<=n;i++){if(o.point){const t=i/n*2-1,s=Math.sign(t),k=1-Math.abs(t),r=o.point,a=Math.acos(1-1/r)*(1-k);q.push([c+s*h*(1-r+r*Math.cos(Math.acos(1-1/r)-a))*1,0]);const x=q[i][0]-c,X2=Math.abs(x)/h;q[i][1]=ys+Math.sqrt(Math.max(0,r*r-(X2+r-1)**2))*h*(o.arch/(Math.sqrt(2*r-1)*h))}else{const a=Math.PI*(1-i/n);q.push([c+h*Math.cos(a),ys+o.arch*Math.sin(a)])}}return q};
function opening(P,o,col,R){const{s0,s1,y0,y1,t}=o,w=s1-s0,h=y1-y0,tr=o.tr||DRESS,d=o.d??(t==='slit'?.28:.17),ar=o.arch||0,ys=y1-ar,q=(m,a,b,y,z,off,c,uv)=>Q(m,P(a,y,off),P(b,y,off),P(b,z,off),P(a,z,off),c,uv),arc=ar?arcOf(o,o.n||(w>2?14:8)):null;
  if(SINK){if(t!=='port'&&t!=='hole'&&w*h>.7)q('glass',s0,s1,y0,y1,.05,[1,1,1],[0,0,1,0,1,1,0,1]);return}
  if(t==='port'||t==='hole')return;
  // the cheeks, sill and head of the recess
  const jm=o.jamb||'smooth',jc=o.jamb?col:tr;Q(jm,P(s0,y0,0),P(s0,y0,-d),P(s0,ys,-d),P(s0,ys,0),jc);Q(jm,P(s1,y0,-d),P(s1,y0,0),P(s1,ys,0),P(s1,ys,-d),jc);Q(jm,P(s0,y0,0),P(s1,y0,0),P(s1,y0,-d),P(s0,y0,-d),jc);
  if(arc)for(let i=0;i<arc.length-1;i++){const a=arc[i],b=arc[i+1];Q(jm,P(a[0],a[1],-d),P(b[0],b[1],-d),P(b[0],b[1],0),P(a[0],a[1],0),jc)}else Q(jm,P(s0,y1,-d),P(s1,y1,-d),P(s1,y1,0),P(s0,y1,0),jc);
  // dressed margin round it, a finger proud of the rubble
  const g=o.m??(t==='slit'?.09:.17),e=o.e??.022;if(g){q('smooth',s0-g,s0,y0-(o.sill??.02),ys,e,tr);q('smooth',s1,s1+g,y0-(o.sill??.02),ys,e,tr);if(arc)for(let i=0;i<arc.length-1;i++){const c=(s0+s1)/2,f=p=>{const x=p[0]-c,y=p[1]-ys,l=Math.hypot(x,y)||1;return[p[0]+x/l*g*1.25,p[1]+y/l*g*1.25]},a=arc[i],b=arc[i+1],A=f(a),B=f(b);Q('smooth',P(a[0],a[1],e),P(b[0],b[1],e),P(B[0],B[1],e),P(A[0],A[1],e),tr)}else q('smooth',s0-g,s1+g,y1,y1+g*1.25,e,tr);
    if(t!=='slit'&&!/door|gate|plank/.test(t)&&o.ledge!==0){const y=y0-.13,f=.075;q('smooth',s0-g,s1+g,y,y0,f,tr);Q('smooth',P(s0-g,y0,f),P(s1+g,y0,f),P(s1+g,y0,0),P(s0-g,y0,0),tr)}}
  if(o.hood){const y=y1+g*1.25+.04;for(const[a,b,f]of[[y,y+.10,.13],[y+.10,y+.19,.20]]){q('smooth',s0-g-.12,s1+g+.12,a,b,f,tr);Q('smooth',P(s0-g-.12,b,f),P(s1+g+.12,b,f),P(s1+g+.12,b,0),P(s0-g-.12,b,0),tr);Q('smooth',P(s0-g-.12,a,0),P(s1+g+.12,a,0),P(s1+g+.12,a,f),P(s0-g-.12,a,f),tr)}}
  // what fills it
  const fill=(m,c,off=-d)=>{if(arc){if(ys>y0+.01)q(m,s0,s1,y0,ys,off,c);const c0=(s0+s1)/2;for(let i=0;i<arc.length-1;i++)T3(m,P(c0,ys,off),P(arc[i+1][0],arc[i+1][1],off),P(arc[i][0],arc[i][1],off),c)}else q(m,s0,s1,y0,y1,off,c)};
  if(t==='sash'||t==='plate'){const k=(t==='sash'?2:0)+R()*.98;if(arc){q('glass',s0,s1,y0,ys,-d,[w/8,(ys-y0)/8,k],[0,0,1,0,1,1,0,1]);fanlight()}else q('glass',s0,s1,y0,y1,-d,[w/8,h/8,k],[0,0,1,0,1,1,0,1])}
  else if(t==='lead')fill('lead',[w/8,h/8,R()]);
  else if(t==='slit'||t==='dark')fill('paint',DARK);
  else if(t==='door'){const dh=Math.min(ys-y0,2.25);q('door',s0,s1,y0,y0+dh,-d,o.c||[.030,.030,.034],[0,0,1.02,0,1.02,2.12,0,2.12]);if(ys-y0>dh+.05)q('glass',s0,s1,y0+dh,ys,-d,[w/8,(ys-y0-dh)/8,R()*.98],[0,0,1,0,1,1,0,1]);if(arc)fanlight()}
  else if(t==='plank'||t==='gate'){fill('plank',o.c||[.24,.15,.09]);if(t==='gate'){q('paint',(s0+s1)/2-.025,(s0+s1)/2+.025,y0,y1-.02,-d+.012,DARK);for(let i=0;i<4;i++)q('paint',s0+.05,s1-.05,y0+.35+i*(ys-y0-.5)/3,y0+.42+i*(ys-y0-.5)/3,-d+.03,IRON)}}
  else if(t==='louv'){fill('paint',DARK);for(let y=y0+.12;y<ys;y+=.17)Q('paint',P(s0,y-.09,-.03),P(s1,y-.09,-.03),P(s1,y,-d+.02),P(s0,y,-d+.02),[.045,.043,.040])}
  else if(t==='blind')fill('wall',o.c||col);
  function fanlight(){const c0=(s0+s1)/2;for(let i=0;i<arc.length-1;i++)T3('paint',P(c0,ys,-d),P(arc[i+1][0],arc[i+1][1],-d),P(arc[i][0],arc[i][1],-d),[.030,.034,.040]);for(let i=0;i<=4;i++){const a=arc[Math.round(i*(arc.length-1)/4)];Q('paint',P(c0-.02,ys,-d+.02),P(c0+.02,ys,-d+.02),P(a[0]+.02,a[1]-.02,-d+.02),P(a[0]-.02,a[1]-.02,-d+.02),[.45,.44,.41])}q('paint',s0,s1,ys-.03,ys+.03,-d+.025,[.45,.44,.41])}
  // stone bars: so many lights across, so many high
  if(o.bars){const[nx,ny]=o.bars,b=o.bw||.075;for(let i=1;i<nx;i++){const x=s0+w*i/nx,top=arc?arc.reduce((a,p)=>Math.abs(p[0]-x)<Math.abs(a[0]-x)?p:a)[1]:y1;bar(x-b,x+b,y0,top)}for(let j=1;j<ny;j++){const y=y0+(ys-y0)*(o.tr2?.[j-1]??j/ny);bar(s0,s1,y-b,y+b)}}
  function bar(a,b,y,z){const f=-d*.35;q('smooth',a,b,y,z,f,tr);if(b-a<z-y){Q('smooth',P(a,y,-d),P(a,y,f),P(a,z,f),P(a,z,-d),tr);Q('smooth',P(b,y,f),P(b,y,-d),P(b,z,-d),P(b,z,f),tr)}else{Q('smooth',P(a,z,f),P(b,z,f),P(b,z,-d),P(a,z,-d),tr);Q('smooth',P(a,y,-d),P(b,y,-d),P(b,y,f),P(a,y,f),tr)}}}
/* ---------- one stretch of wall, left to right as you face it ---------- */
export function face(A,B,y0,y1,col,ops,o={}){const m=o.mat||'wall',L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.03)return;const dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,nx=-dz,nz=dx,ya=two(y0??base(A,B)),yb=two(y1),lo=s=>ya[0]+(ya[1]-ya[0])*s/L,hi=s=>yb[0]+(yb[1]-yb[0])*s/L,f=o.foot;
  const P=(s,y,off=0)=>{let x=A[0]+dx*s+nx*off,z=A[1]+dz*s+nz*off;if(f){const k=1-(y-lo(s))/Math.max(.01,hi(s)-lo(s)),t=s/L;x+=(f[0][0]+(f[1][0]-f[0][0])*t-A[0]-dx*s)*k;z+=(f[0][1]+(f[1][1]-f[0][1])*t-A[1]-dz*s)*k}return[x,y,z]};
  if(ops&&!SINK)ops=ops.map(q=>{if(q.walk||/door|gate|plank|hole|port|dark/.test(q.t))return q;const g=Math.max(G(...[A[0]+dx*q.s0+nx*.35,A[1]+dz*q.s0+nz*.35]),G(...[A[0]+dx*q.s1+nx*.35,A[1]+dz*q.s1+nz*.35]))+.22;return q.y0>=g?q:q.y1-g>Math.max(.75,(q.arch||0)+.5)?{...q,y0:g}:null}).filter(Boolean);
  ops=(ops||[]).filter(q=>q.s0>=-.001&&q.s1<=L+.001&&q.y1<=Math.max(...yb)+.01&&q.s1>q.s0);const cut=SINK?[]:ops,S=[0,L];for(const q of cut)S.push(q.s0,q.s1);S.sort((a,b)=>a-b);const c2=o.low;
  const put=(a,b,p,q)=>{if(!Array.isArray(p)&&!Array.isArray(q)&&q-p<.01)return;const[p0,p1]=two(p),[q0,q1]=two(q);
    // walls of one stone below and another above meet at a level line
    if(c2&&o.at!==undefined&&Math.min(p0,p1)<o.at-.05&&Math.max(q0,q1)>o.at+.05){const y=o.at;Q(m,P(a,p0),P(b,p1),P(b,y),P(a,y),c2);Q(m,P(a,y),P(b,y),P(b,q1),P(a,q0),col)}else Q(m,P(a,p0),P(b,p1),P(b,q1),P(a,q0),c2&&o.at!==undefined&&Math.max(q0,q1)<=o.at+.05?c2:col)};
  for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];if(b-a<.008)continue;const c=(a+b)/2,k=cut.filter(q=>q.s0<c&&q.s1>c).sort((p,q)=>p.y0-q.y0),n=k.length?1:Math.max(1,Math.ceil((b-a)/7));for(let j=0;j<n;j++){const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n;let y=[lo(u),lo(v)];for(const q of k){if(q.y0>Math.min(...y))put(u,v,y,q.y0);y=[Math.max(y[0],q.y1),Math.max(y[1],q.y1)]}put(u,v,y,[hi(u),hi(v)])}}
  for(const q of ops){if(!SINK&&q.arch){const arc=arcOf(q,q.n||(q.s1-q.s0>2?14:8)),h=arc.length>>1;for(let i=0;i<arc.length-1;i++){const s=i<h?q.s0:q.s1;T3(m,P(s,q.y1),P(arc[i][0],arc[i][1]),P(arc[i+1][0],arc[i+1][1]),col)}T3(m,P(q.s0,q.y1),P(arc[h][0],arc[h][1]),P(q.s1,q.y1),col)}opening(P,q,col,o.R||Math.random)}
  if(o.noseg||SINK)return;const w=ops.filter(q=>q.walk&&/hole|port/.test(q.t)).sort((a,b)=>a.s0-b.s0);let s=0;const pt=s=>[A[0]+dx*s,A[1]+dz*s],bot=Math.min(...ya),top=Math.max(...yb,o.ridge||-1e9);for(const q of w){if(q.s0>s+.05)seg(pt(s),pt(q.s0),bot,top);if(top>q.y1+.05)seg(pt(q.s0),pt(q.s1),q.y1,top);s=q.s1}if(L>s+.05)seg(pt(s),pt(L),bot,top)}
// a projecting course along a wall
export function band(A,B,y,h=.2,p=.12,col=DRESS){const L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L,v=(q,o,y)=>[q[0]+nx*o,y,q[1]+nz*o];if(SINK)return;Q('smooth',v(A,p,y),v(B,p,y),v(B,p,y+h),v(A,p,y+h),col);Q('smooth',v(A,p,y+h),v(B,p,y+h),v(B,-.02,y+h+.04),v(A,-.02,y+h+.04),col);Q('smooth',v(A,-.02,y-.06),v(B,-.02,y-.06),v(B,p,y),v(A,p,y),col)}
/* ---------- boxes and blocks ---------- */
export const turn=(c,a)=>{const A=a*Math.PI/180,ux=Math.cos(A),uz=Math.sin(A);return(u,v)=>[c[0]+ux*u-uz*v,c[1]+uz*u+ux*v]};
export const ring=(p,l,w)=>[[p(-l/2,w/2),p(l/2,w/2)],[p(l/2,w/2),p(l/2,-w/2)],[p(l/2,-w/2),p(-l/2,-w/2)],[p(-l/2,-w/2),p(-l/2,w/2)]];
export function box(m,c,a,l,w,y0,y1,col,o={}){const p=turn(c,a);for(const[A,B]of ring(p,l,w))Q(m,[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],col);if(o.top!==0)floor(o.tm||m,[p(-l/2,-w/2),p(-l/2,w/2),p(l/2,w/2),p(l/2,-w/2)],y1,o.tc||col);if(o.bot||m==='smooth'&&!SINK&&y0>G(c[0],c[1])+1.6)floor(m,[p(-l/2,-w/2),p(-l/2,w/2),p(l/2,w/2),p(l/2,-w/2)],y0,col,1);if(o.seg)for(const[A,B]of ring(p,l,w))seg(A,B,y0,y1)}
// a chimney: plain shaft, a heavier head, and its pots
export function stack(c,a,l,w,y0,y1,col,n=0){box('wall',c,a,l,w,y0,y1-.34,col,{top:0});box('smooth',c,a,l+.16,w+.16,y1-.34,y1-.12,DRESS.map(v=>v*.72),{bot:1});box('smooth',c,a,l,w,y1-.12,y1,DRESS.map(v=>v*.66));const p=turn(c,a);if(!SINK)for(let i=0;i<n;i++){const q=p((i-(n-1)/2)*l/Math.max(1,n),0);W.pots.push([q[0]+X,y1,q[1]+Z,.95])}}
/* ---------- roofs ---------- */
export const SL=[.62,.64,.68],LEAD=[.33,.365,.40],SOFF=[.13,.12,.105];
export function gable(p,l,w,ye,yr,wall,o={}){const ov=o.over??.22,sl=(yr-ye)/(w/2),e=o.ends??0,v=(u,q,y)=>{const a=p(u,q);return[a[0],y,a[1]]},c=o.c||SL,m=o.mat||'slate';
  for(const s of[1,-1])Q(m,v(-l/2*s-e*s,(w/2+ov)*s,ye-sl*ov),v(l/2*s+e*s,(w/2+ov)*s,ye-sl*ov),v(l/2*s+e*s,0,yr),v(-l/2*s-e*s,0,yr),c);
  if(!SINK){// lead along the ridge and the edge you see under the slates
    for(const s of[1,-1]){Q('smooth',v(-l/2*s,.17*s,yr-sl*.17+.035),v(l/2*s,.17*s,yr-sl*.17+.035),v(l/2*s,0,yr+.05),v(-l/2*s,0,yr+.05),LEAD);Q('paint',v(-l/2*s,(w/2+ov)*s,ye-sl*ov-.13),v(l/2*s,(w/2+ov)*s,ye-sl*ov-.13),v(l/2*s,(w/2+ov)*s,ye-sl*ov+.01),v(-l/2*s,(w/2+ov)*s,ye-sl*ov+.01),IRON);const y=ye-sl*ov-.13;if(ov>.02)Q('smooth',v(l/2*s,(w/2+ov)*s,y),v(-l/2*s,(w/2+ov)*s,y),v(-l/2*s,(w/2-.03)*s,y),v(l/2*s,(w/2-.03)*s,y),SOFF)}}
  if(wall)for(const s of[1,-1])if(!(o.skip===s)){const u=l/2*s;if(o.steps&&!SINK){crow(p,u,s,w,ye,yr,wall,{...o,ops:o.gops?.[s>0?0:1]})}else T3('wall',v(u,w/2*s,ye),v(u,-w/2*s,ye),v(u,0,yr),wall)}}
// crow-steps: the gable carried up above the slates in a stair of flat-topped blocks
export function crow(p,u,s,w,ye,yr,col,o={}){const n=o.n||Math.max(3,Math.round((yr-ye)/.52)),t=.42,up=o.up??.38,v=(a,q,y)=>{const z=p(a,q);return[z[0],y,z[1]]},cw=w/2/n,ops=(o.ops||[]).filter(()=>!SINK);
  const bk=u-s*t;for(let i=0;i<n;i++)for(const k of[1,-1]){const q0=(w/2-cw*i)*k,q1=(w/2-cw*(i+1))*k,y=ye+(yr-ye)*(i+1)/n+up,a=Math.max(q0*s,q1*s)*s,b=Math.min(q0*s,q1*s)*s;let hole=null;for(const h of ops)if(Math.abs((a+b)/2-h.q)<h.w/2)hole=h;
      if(hole){Q('wall',v(u,a,ye),v(u,b,ye),v(u,b,hole.y),v(u,a,hole.y),col);if(y>hole.y+hole.h)Q('wall',v(u,a,hole.y+hole.h),v(u,b,hole.y+hole.h),v(u,b,y),v(u,a,y),col)}else Q('wall',v(u,a,ye),v(u,b,ye),v(u,b,y),v(u,a,y),col);
      const yb=ye+(yr-ye)*i/n-.05;Q('wall',v(bk,b,yb),v(bk,a,yb),v(bk,a,y),v(bk,b,y),col);
      Q('smooth',...(s>0?[v(bk,a,y),v(u,a,y),v(u,b,y),v(bk,b,y)]:[v(u,a,y),v(bk,a,y),v(bk,b,y),v(u,b,y)]),DRESS.map(v=>v*.85));
      const yl=ye+(yr-ye)*i/n+(i?up:-.05),e=q0,c1=[v(u,e,yl),v(bk,e,yl),v(bk,e,y),v(u,e,y)];if((s>0)===(k>0))c1.reverse();Q('wall',...(((s>0)===(k>0))?[c1[3],c1[2],c1[1],c1[0]].map((z,j,A)=>A[j]):c1),col)}
  if(!SINK)for(const h of ops){const P=(x,y,off=0)=>{const z=p(u+off*s,(h.q*s-(x))*s);return[z[0],y,z[1]]};opening((x,y,off)=>P(x,y,off),{s0:-h.w/2,s1:h.w/2,y0:h.y,y1:h.y+h.h,t:h.t||'sash',...h.e},col,Math.random)}}
export function hip(p,l,w,ye,yr,o={}){const ov=o.over??.22,r=Math.max(0,l/2-(o.run??w/2)),v=(u,q,y)=>{const a=p(u,q);return[a[0],y,a[1]]},c=o.c||SL,a=l/2+ov,b=w/2+ov,m=o.mat||'slate';for(const s of[1,-1]){Q(m,v(-a*s,b*s,ye),v(a*s,b*s,ye),v(r*s,0,yr),v(-r*s,0,yr),c);T3(m,v(a*s,b*s,ye),v(a*s,-b*s,ye),v(r*s,0,yr),c);if(!SINK){Q('paint',v(-a*s,b*s,ye-.14),v(a*s,b*s,ye-.14),v(a*s,b*s,ye),v(-a*s,b*s,ye),IRON);Q('paint',v(a*s,b*s,ye-.14),v(a*s,-b*s,ye-.14),v(a*s,-b*s,ye),v(a*s,b*s,ye),IRON);if(ov>.02){const i=l/2-.03,j=w/2-.03,y=ye-.14;Q('smooth',v(a*s,b*s,y),v(-a*s,b*s,y),v(-i*s,j*s,y),v(i*s,j*s,y),SOFF);Q('smooth',v(a*s,-b*s,y),v(a*s,b*s,y),v(i*s,j*s,y),v(i*s,-j*s,y),SOFF)}}}}
/* ---------- battlements ---------- */
// from A to B along the outer face: a low parapet and the blocks standing on it
export function crenel(A,B,y,o={}){const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.3)return;const dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,nx=-dz,nz=dx,t=o.t||.38,ph=o.ph??.55,h=o.h??.5,col=o.col,out=o.out||0,v=(s,q,y)=>[A[0]+dx*s+nx*q,y,A[1]+dz*s+nz*q],cap=(o.cap||DRESS).map(v=>v*.86);
  const blk=(a,b,y0,y1,ends)=>{Q('wall',v(a,out,y0),v(b,out,y0),v(b,out,y1),v(a,out,y1),col);Q('wall',v(b,out-t,y0),v(a,out-t,y0),v(a,out-t,y1),v(b,out-t,y1),col);Q('smooth',v(a,out,y1),v(b,out,y1),v(b,out-t,y1),v(a,out-t,y1),cap);if(ends){Q('wall',v(b,out,y0),v(b,out-t,y0),v(b,out-t,y1),v(b,out,y1),col);Q('wall',v(a,out-t,y0),v(a,out,y0),v(a,out,y1),v(a,out-t,y1),col)}};
  if(out&&!SINK)Q('wall',v(0,0,y-.02),v(L,0,y-.02),v(L,out,y),v(0,out,y),col);blk(0,L,y,y+ph,1);const w=o.m||.95,g=o.g||.62,n=Math.max(1,Math.round((L+g)/(w+g))),k=(L+g)/n,W2=k-g;for(let i=0;i<n;i++)blk(i*k,i*k+W2,y+ph,y+ph+h,1);
  if(o.corb&&!SINK){const m=Math.round(L/.62);for(let i=0;i<m;i++){const s=(i+.5)*L/m;Q('smooth',v(s-.12,out-.02,y-.26),v(s+.12,out-.02,y-.26),v(s+.12,out-.02,y),v(s-.12,out-.02,y),DRESS.map(v=>v*.7));Q('smooth',v(s+.12,out-.02,y-.26),v(s+.12,0,y-.42),v(s+.12,0,y),v(s+.12,out-.02,y),DRESS.map(v=>v*.6));Q('smooth',v(s-.12,0,y-.42),v(s-.12,out-.02,y-.26),v(s-.12,out-.02,y),v(s-.12,0,y),DRESS.map(v=>v*.6));Q('smooth',v(s-.12,0,y-.42),v(s+.12,0,y-.42),v(s+.12,out-.02,y-.26),v(s-.12,out-.02,y-.26),DRESS.map(v=>v*.45))}}}
/* ---------- round things ---------- */
// a shape spun about an upright line: profile of [radius, height] from the bottom up
export function spin(c,P,n,m,col,o={}){if(SINK)n=Math.min(n,8);const a0=o.a0||0,a1=o.a1||Math.PI*2,s=SC[m]||1,flat=o.flat;for(let j=0;j<P.length-1;j++){const[r0,y0]=P[j],[r1,y1]=P[j+1],dl=Math.hypot(r1-r0,y1-y0)||1,ny=(r0-r1)/dl,nr=(y1-y0)/dl,cl=TONE&&!flat?TONE([0,0,0],col,m==='wall'?'round':m):col;for(let i=0;i<n;i++){const A=a0+(a1-a0)*i/n,B=a0+(a1-a0)*(i+1)/n,p=(t,r,y)=>[c[0]+Math.cos(t)*r,y,c[1]-Math.sin(t)*r];const a=p(A,r0,y0),b=p(B,r0,y0),d=p(A,r1,y1),e=p(B,r1,y1);
    if(flat){if(r0<.001)T3(m,a,e,d,col);else if(r1<.001)T3(m,a,b,d,col);else Q(m,a,b,e,d,col);continue}
    const N=t=>[Math.cos(t)*nr,ny,-Math.sin(t)*nr],U=(t,r,y)=>[t*Math.max(r0,r1)/s,(m==='slate'||Math.abs(ny)>.8?-r:y)/s],na=N(A),nb=N(B),g=M(m,a);if(r0>.001)g.tri([at(a),at(b),at(e)],[na,nb,nb],[U(A,r0,y0),U(B,r0,y0),U(B,r1,y1)],cl);if(r1>.001)g.tri([at(a),at(e),at(d)],[na,nb,na],[U(A,r0,y0),U(B,r1,y1),U(A,r1,y1)],cl)}}
  if(!SINK&&!o.bare&&P[0][0]>.5){const[r0,y]=P[0],r1=Math.max(0,r0-.35);for(let i=0;i<n;i++){const A=a0+(a1-a0)*i/n,B=a0+(a1-a0)*(i+1)/n,p=(t,r)=>[c[0]+Math.cos(t)*r,y,c[1]-Math.sin(t)*r];Q('smooth',p(B,r0),p(A,r0),p(A,r1),p(B,r1),SOFF)}}
  if(o.seg&&!SINK){const r=Math.max(...P.map(p=>p[0]));for(let i=0;i<8;i++){const A=a0+(a1-a0)*i/8,B=a0+(a1-a0)*(i+1)/8;seg([c[0]+Math.cos(A)*r,c[1]-Math.sin(A)*r],[c[0]+Math.cos(B)*r,c[1]-Math.sin(B)*r],P[0][1],P.at(-1)[1])}}}
// the sides of a many-sided tower, one face at a time, each with its own openings
export function prism(c,r,n,rot,y0,y1,col,ops,o={}){for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n,b=rot+(i+1)*2*Math.PI/n;if(o.from!==undefined&&(i<o.from||i>=o.to))continue;const A=[c[0]+Math.cos(a)*r,c[1]-Math.sin(a)*r],B=[c[0]+Math.cos(b)*r,c[1]-Math.sin(b)*r];face(A,B,y0,y1,col,ops&&ops(i,Math.hypot(B[0]-A[0],B[1]-A[1])),o)}}
/* ---------- ways through and ways up ---------- */
// a vaulted passage from P to Q: two side walls and a barrel roof. mouth says how high the arch in the wall springs at either end, if that is not where the vault does
export function vault(P,R,hw,y0,y1,spring,rise,col,o={}){if(SINK)return;const L=Math.hypot(R[0]-P[0],R[1]-P[1]),dx=(R[0]-P[0])/L,dz=(R[1]-P[1])/L,v=(s,q,y)=>[P[0]+dx*s-dz*q,y,P[1]+dz*s+dx*q],f=s=>y0+(y1-y0)*s/L,n=Math.max(1,Math.ceil(L/3)),m=o.mat||'wall';
  for(const k of[1,-1]){const a=k>0?v(L,hw,0):v(0,-hw,0),b=k>0?v(0,hw,0):v(L,-hw,0);face([a[0],a[2]],[b[0],b[2]],Math.min(y0,y1)-.4,k>0?[f(L)+spring,f(0)+spring]:[f(0)+spring,f(L)+spring],col,o.ops&&o.ops(k),{mat:m})}
  for(let i=0;i<n;i++)for(let j=0;j<12;j++){const s0=L*i/n,s1=L*(i+1)/n,a=Math.PI*j/12,b=Math.PI*(j+1)/12,p=(s,t)=>v(s,Math.cos(t)*hw,f(s)+spring+Math.sin(t)*rise),k=SC[m]||1,uv=(s,t)=>{const q=p(s,t);return[(j<6?-1:1)*((q[0]+X)*dx+(q[2]+Z)*dz)/k,(f(s)+spring+(j<6?t:Math.PI-t)*(hw+rise)/2)/k]};const N=t=>[dz*Math.cos(t),-Math.sin(t),-dx*Math.cos(t)],c=TONE?TONE([0,-1,0],col,m):col,V=[[s0,b],[s1,b],[s1,a],[s0,a]],g=M(m,p(s0,b));for(const T of[[0,1,2],[0,2,3]])g.tri(T.map(k=>at(p(...V[k]))),T.map(k=>N(V[k][1])),T.map(k=>uv(...V[k])),c)}
  (o.mouth||[]).forEach((y,e)=>{const s=e?L:0,w=(t,k)=>v(s,Math.cos(t)*hw*1.002,k?f(s)+spring+Math.sin(t)*rise+.01:y+Math.sin(t)*hw-.01);for(let j=0;j<12;j++){const a=Math.PI*j/12,b=Math.PI*(j+1)/12;e?Q(m,w(b,0),w(a,0),w(a,1),w(b,1),col):Q(m,w(a,0),w(b,0),w(b,1),w(a,1),col)}})}
export function steps(P,R,hw,y0,y1,n,col,o={}){if(SINK)return;const L=Math.hypot(R[0]-P[0],R[1]-P[1]),dx=(R[0]-P[0])/L,dz=(R[1]-P[1])/L,v=(s,q,y)=>[P[0]+dx*s-dz*q,y,P[1]+dz*s+dx*q],h=(y1-y0)/n,w=L/n;for(let i=0;i<n;i++){const s=i*w,y=y0+i*h,Y=y+h;Q('smooth',v(s,hw,y-.03),v(s,-hw,y-.03),v(s,-hw,Y),v(s,hw,Y),col.map(c=>c*.8));Q('smooth',v(s-.03,hw,Y),v(s-.03,-hw,Y),v(s+w,-hw,Y),v(s+w,hw,Y),col);if(o.sides)for(const k of[1,-1])Q('smooth',...(k>0?[v(s+w,hw,y0-.3),v(s,hw,y0-.3),v(s,hw,Y),v(s+w,hw,Y)]:[v(s,-hw,y0-.3),v(s+w,-hw,y0-.3),v(s+w,-hw,Y),v(s,-hw,Y)]),col)}}
/* ---------- free-standing walls that follow the survey ---------- */
// P is a run of [x, z, height of the top]. i and o say how far the wall reaches either side of that line, i the high side as a rule.
export const COPE=[.395,.355,.30];
export function rampart(P0,o={}){let P=P0.map(p=>[...p]);const I=o.i??-.5,U=o.o??.5,col=o.c,cap=o.cap??.16;
  if(o.from||o.to){let s=0;const q=[];P.forEach((p,i)=>{if(i)s+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);if(s>=(o.from||0)-.01&&s<=(o.to||1e9)+.01)q.push(p)});P=q;if(P.length<2)return}
  // clean the surveyed top: no single spikes, nothing above or below what the wall can be
  if(typeof o.top==='number')P.forEach(p=>p[2]=o.top);else if(o.top)P.forEach(p=>p[2]=o.top(p[0],p[1],p[2]));else if(!o.raw){const h=P.map(p=>p[2]);P.forEach((p,i)=>{const a=h.slice(Math.max(0,i-3),i+4).sort((x,y)=>x-y);p[2]=Math.min(p[2],a[a.length>>1]+.35);if(o.hi)p[2]=Math.min(p[2],o.hi);if(o.lo)p[2]=Math.max(p[2],o.lo)})}
  P=P.filter((p,i)=>!i||Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1])>.12);const n=P.length;if(n<2)return;
  const d=[];for(let i=0;i<n-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);d.push([(P[i+1][0]-P[i][0])/l,(P[i+1][1]-P[i][1])/l,l])}
  // mitred corners: how far along each corner's bisector one metre of thickness goes
  const mt=P.map((p,i)=>{const a=d[Math.max(0,i-1)],b=d[Math.min(n-2,i)],x=-(a[1]+b[1]),z=a[0]+b[0],l=Math.hypot(x,z)||1,k=Math.min(1.7,1/Math.max(.3,(x*-b[1]+z*b[0])/l));return[x/l*k,z/l*k]}),
   pt=(i,t,off)=>{const x=P[i][0]+(P[i+1][0]-P[i][0])*t,z=P[i][1]+(P[i+1][1]-P[i][1])*t,mx=mt[i][0]+(mt[i+1][0]-mt[i][0])*t,mz=mt[i][1]+(mt[i+1][1]-mt[i][1])*t;return[x+mx*off,z+mz*off]},
   low=(x,z,nx,nz)=>Math.min(G(x+nx*.5,z+nz*.5),G(x+nx*1.1,z+nz*1.1),G(x+nx*1.9,z+nz*1.9))-.5;
  for(let i=0;i<n-1;i++){const[dx,dz,L]=d[i],nx=-dz,nz=dx,top=t=>P[i][2]+(P[i+1][2]-P[i][2])*t,cut=[];
    for(const q of[...(o.ports||[]),...(o.gates||[])]){const u=(q[0]-P[i][0])*dx+(q[1]-P[i][1])*dz,v=(q[0]-P[i][0])*nx+(q[1]-P[i][1])*nz;if(u>=0&&u<=L&&Math.abs(v)<(q.hw?1.5:7)){const hw=Math.min(q.hw||o.pw||.62,L/2-.12);if(hw<.3)continue;const c=Math.max(hw+.08,Math.min(L-hw-.08,u));cut.push([c-hw,c+hw,q]);if(!q.hw&&!SINK){const s=v<0?1:-1;(W.ports||=[]).push([P[i][0]+dx*c,P[i][1]+dz*c,nx*s,nz*s,q[0],q[1]])}}}cut.sort((a,b)=>a[0]-b[0]);
    const S=[0];for(const c of cut)S.push(c[0],c[1]);S.push(L);const parts=[];for(let k=0;k<S.length-1;k++){if(S[k+1]-S[k]<.04)continue;const gap=k%2?cut[(k-1)/2]:null,m=gap||SINK?1:Math.max(1,Math.ceil((S[k+1]-S[k])/3.4));for(let q=0;q<m;q++)parts.push([S[k]+(S[k+1]-S[k])*q/m,S[k]+(S[k+1]-S[k])*(q+1)/m,gap&&gap[2]])}
    for(const[a,b,gap]of parts){const ta=a/L,tb=b/L,ya=top(ta),yb=top(tb),drop=gap&&o.gap&&!gap.hw?o.gap:0,bt=o.batter||0,port=gap&&!drop&&!gap.hw&&!SINK,gy=gap&&gap.hw?gap.y+gap.h:0,py=port?o.sill:0;
      const lean=drop*bt;for(const s of[1,-1]){const off=s>0?U:I,p=pt(i,ta,off+(s>0?lean:0)),q=pt(i,tb,off+(s>0?lean:0)),la=low(p[0],p[1],nx*s,nz*s),lb=low(q[0],q[1],nx*s,nz*s),A=s>0?p:q,B=s>0?q:p,yA=s>0?ya:yb,yB=s>0?yb:ya,lA=Math.min(s>0?la:lb,yA-.3),lB=Math.min(s>0?lb:la,yB-.3),l=Math.hypot(B[0]-A[0],B[1]-A[1]);
        const ops=port?[{s0:.02,s1:l-.02,y0:py,y1:py+(o.ph||.95),t:'port'}]:gap&&gap.hw?[{s0:.01,s1:l-.01,y0:Math.min(lA,lB)-.5,y1:gy,t:'hole',arch:gap.arch??gap.hw*.9,walk:1}]:null,B2=bt&&s>0?[A,B].map((v,j)=>pt(i,j?tb:ta,off+(j?yB-cap*.5-lB:yA-cap*.5-lA)*bt)):null;
        face(A,B,[lA,lB],[yA-drop-cap*.5,yB-drop-cap*.5],col,ops,{foot:B2,low:o.low,at:o.at})}
      // the tunnel each gun looks out through: wide at both mouths, narrow in the middle
      if(port){const y1=py+(o.ph||.95),mid=(U+I)/2+.1,c=(a+b)/2,hw=(b-a)/2-.02,th=.27,tY=[py+.16,py+.68],ring4=(off,h,yy,k=0)=>[[-h,yy[0]],[h,yy[0]],[h,yy[1]],[-h,yy[1]]].map(([u,y])=>{const p=pt(i,(c+u)/L,off+(top((c+u)/L)-cap*.5-y)*k);return[p[0],y,p[1]]}),o1=ring4(U,hw,[py,y1],bt),t1=ring4(mid,th,tY),i1=ring4(I,hw,[py,y1]);for(let k=0;k<4;k++){const m=(k+1)%4;Q('wall',o1[m],o1[k],t1[k],t1[m],col);Q('wall',i1[k],i1[m],t1[m],t1[k],col)}}
      // a gateway: the vault between its two faces
      if(gap&&gap.hw&&!SINK){const g={s0:a+.01,s1:b-.01,y1:gy,arch:gap.arch??gap.hw*.9},A=arcOf(g,14),v=(s,y,off)=>{const p=pt(i,s/L,off);return[p[0],y,p[1]]};for(let k=0;k<14;k++)Q('wall',v(A[k][0],A[k][1],I),v(A[k+1][0],A[k+1][1],I),v(A[k+1][0],A[k+1][1],U),v(A[k][0],A[k][1],U),col);const y0=gap.y-1,ys=gy-g.arch;Q('wall',v(g.s0,y0,U),v(g.s0,y0,I),v(g.s0,ys,I),v(g.s0,ys,U),col);Q('wall',v(g.s1,y0,I),v(g.s1,y0,U),v(g.s1,ys,U),v(g.s1,ys,I),col);seg([v(g.s0,0,U)[0],v(g.s0,0,U)[2]],[v(g.s0,0,I)[0],v(g.s0,0,I)[2]],y0,ys);seg([v(g.s1,0,I)[0],v(g.s1,0,I)[2]],[v(g.s1,0,U)[0],v(g.s1,0,U)[2]],y0,ys)}
      if(cap){const e=.07,y=[ya-drop,yb-drop],a0=pt(i,ta,U+e+lean),a1=pt(i,tb,U+e+lean),b0=pt(i,ta,I-e),b1=pt(i,tb,I-e),v=(p,y)=>[p[0],y,p[1]],cm=SINK?'wall':'smooth',cc=SINK?col:o.cope||COPE;Q(cm,v(a0,y[0]),v(a1,y[1]),v(b1,y[1]),v(b0,y[0]),cc);if(!SINK){Q(cm,v(a0,y[0]-cap),v(a1,y[1]-cap),v(a1,y[1]),v(a0,y[0]),cc);Q(cm,v(b1,y[1]-cap),v(b0,y[0]-cap),v(b0,y[0]),v(b1,y[1]),cc)}}
      if(drop&&!SINK)for(const[t,s]of[[ta,1],[tb,-1]]){const p=pt(i,t,U),o=pt(i,t,U+lean),q=pt(i,t,I),y=top(t),v=(k,h)=>[k[0],h,k[1]],r=s>0?[v(o,y-drop),v(q,y-drop),v(q,y),v(p,y)]:[v(q,y-drop),v(o,y-drop),v(p,y),v(q,y)];Q('wall',...r,col)}
      // projecting courses, for the rounds to break on
      for(const c of SINK?[]:o.courses||[]){const h=c[1]||.2,pr=c[2]||.13,ff=U+(o.batter||0)*c[0],y=[ya-c[0],yb-c[0]],lo=low(...pt(i,(ta+tb)/2,U),nx,nz);if(Math.min(...y)<lo+1)continue;const v=(t,off,yy)=>{const p=pt(i,t,off);return[p[0],yy,p[1]]},cc=o.cc||[.40,.36,.31];Q('smooth',v(ta,ff+pr,y[0]),v(tb,ff+pr,y[1]),v(tb,ff+pr,y[1]+h),v(ta,ff+pr,y[0]+h),cc);Q('smooth',v(ta,ff+pr,y[0]+h),v(tb,ff+pr,y[1]+h),v(tb,ff-.02,y[1]+h+.05),v(ta,ff-.02,y[0]+h+.05),cc);Q('smooth',v(ta,ff-.02,y[0]-.10),v(tb,ff-.02,y[1]-.10),v(tb,ff+pr,y[1]),v(ta,ff+pr,y[0]),cc)}}}
  // square ends
  if(!o.open)for(const[i,t,s]of[[0,0,1],[n-2,1,-1]]){const p=pt(i,t,U),q=pt(i,t,I),y=P[t?n-1:0][2]-cap*.5,l=Math.min(low(p[0],p[1],0,0),low(q[0],q[1],0,0));if(y-l>.1)s>0?face(q,p,l,y,col):face(p,q,l,y,col)}}
// a block on any outline: a wall along every side, a flat roof, and a parapet if it has one
export const wind=P=>{let a=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]});return a>0?[...P].reverse():P};
export function block(P,top,col,o={}){P=wind(P);const up=o.par||0;P.forEach((A,i)=>{const B=P[(i+1)%P.length];if(o.skip&&o.skip.includes(i))return;const L=Math.hypot(B[0]-A[0],B[1]-A[1]);face(A,B,o.base??null,top+up,col,o.ops&&o.ops(i,L,A,B),o.f||{});if(o.string)band(A,B,top-.25,.18,.12,o.sc||DRESS)});
  floor(o.rm||'smooth',P,top,o.rc||[.20,.20,.21]);if(up){const c=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);P.forEach((A,i)=>{const B=P[(i+1)%P.length],L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L,t=o.pt||.35,a=[A[0]-nx*t,A[1]-nz*t],b=[B[0]-nx*t,B[1]-nz*t],y=top+up;if(!SINK)Q('wall',[b[0],top,b[1]],[a[0],top,a[1]],[a[0],y,a[1]],[b[0],y,b[1]],col);Q('smooth',[A[0],y,A[1]],[B[0],y,B[1]],[b[0],y,b[1]],[a[0],y,a[1]],DRESS.map(v=>v*.85))})}}

export function orders(A,B,s,y0,ys,hw,rise,list,col){if(SINK)return;const L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,nx=-dz,nz=dx,P=(u,y,o)=>[A[0]+dx*(s+u)+nx*o,y,A[1]+dz*(s+u)+nz*o],N=14;
  for(const[a,b,e,k=1]of list){const c=col.map(v=>v*k),r=(m,t)=>[Math.cos(t)*(hw+m),ys+Math.sin(t)*(rise+m)];for(const g of[1,-1]){const u0=g*(hw+a),u1=g*(hw+b),q=[P(Math.min(u0,u1),y0,e),P(Math.max(u0,u1),y0,e),P(Math.max(u0,u1),ys,e),P(Math.min(u0,u1),ys,e)];Q('smooth',...q,c);Q('smooth',...(g>0?[P(u1,y0,e),P(u1,y0,0),P(u1,ys,0),P(u1,ys,e)]:[P(u1,y0,0),P(u1,y0,e),P(u1,ys,e),P(u1,ys,0)]),c);Q('smooth',...(g>0?[P(u0,y0,-.02),P(u0,y0,e),P(u0,ys,e),P(u0,ys,-.02)]:[P(u0,y0,e),P(u0,y0,-.02),P(u0,ys,-.02),P(u0,ys,e)]),c)}
    for(let i=0;i<N;i++){const t=Math.PI*i/N,v=Math.PI*(i+1)/N,a0=r(a,t),a1=r(a,v),b0=r(b,t),b1=r(b,v);Q('smooth',P(a0[0],a0[1],e),P(b0[0],b0[1],e),P(b1[0],b1[1],e),P(a1[0],a1[1],e),c);Q('smooth',P(b0[0],b0[1],e),P(b0[0],b0[1],0),P(b1[0],b1[1],0),P(b1[0],b1[1],e),c);Q('smooth',P(a0[0],a0[1],-.02),P(a0[0],a0[1],e),P(a1[0],a1[1],e),P(a1[0],a1[1],-.02),c)}}}
// a window standing up out of a roof
export function dormer(p,u,v,s,y,w,h,back,col,o={}){const A=p(u-s*w/2,v),B=p(u+s*w/2,v),Ab=p(u-s*w/2,v-s*back),Bb=p(u+s*w/2,v-s*back),r=o.r??w*.42,m=p(u,v),mb_=p(u,v-s*back);face(A,B,y,y+h,col,[win(w/2,y+(o.sill??.28),w-.55,h-(o.sill??.28)-.12,o.t||'sash',{m:.1,ledge:0})],{noseg:1});if(!SINK){face(B,Bb,y,y+h,col,null,{noseg:1});face(Ab,A,y,y+h,col,null,{noseg:1})}
  const e=.14,f=q=>[q[0],q[1]],Y=y+h;T3('wall',[A[0],Y,A[1]],[B[0],Y,B[1]],[m[0],Y+r,m[1]],col);const a=p(u-s*(w/2+e),v+s*.12),b=p(u+s*(w/2+e),v+s*.12),ab=p(u-s*(w/2+e),v-s*back),bb=p(u+s*(w/2+e),v-s*back),t=p(u,v+s*.12),yl=Y-r*e/(w/2);Q('slate',[b[0],yl,b[1]],[bb[0],yl,bb[1]],[mb_[0],Y+r,mb_[1]],[t[0],Y+r,t[1]],SL);Q('slate',[ab[0],yl,ab[1]],[a[0],yl,a[1]],[t[0],Y+r,t[1]],[mb_[0],Y+r,mb_[1]],SL)}
// half a barrel lying along a roof
export function barrel(A,B,r,y,m,f,n=8){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,P=(s,t)=>[A[0]+dx*s-dz*Math.cos(t)*r,y+Math.sin(t)*r,A[1]+dz*s+dx*Math.cos(t)*r],k=Math.max(1,Math.round(L/1.1));for(let i=0;i<k;i++)for(let j=0;j<n;j++){const a=Math.PI*j/n,b=Math.PI*(j+1)/n,s0=L*i/k,s1=L*(i+1)/k;Q(m,P(s0,a),P(s1,a),P(s1,b),P(s0,b),f(i,j))}}
