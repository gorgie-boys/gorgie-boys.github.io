// Edinburgh Castle, part two: the buildings. Each stands on its surveyed outline at its surveyed height, and its fronts are drawn from photographs.
import {W} from './world.js';
import {G,Q,T3,face,win as win0,row as row0,band,turn,ring,box,stack,gable,hip,crenel,spin,prism,vault,steps,seg,rampart,block,floor,base,far,orders,dormer,barrel,lin,DARK,IRON,SL,LEAD} from './masonry.js';
import {wc0} from './stone.js';
// the castle's stone is brown to ochre in the sun, and its dressings are of the same stone
const CS=(r,g,b,s=2,l=14)=>wc0(l,[r,g,b],s),ST=(h,s=3,l=14)=>{const c=lin(h),g=c[0]*.3+c[1]*.6+c[2]*.1;return wc0(l,[g*1.56,g*1.04,g*.62],Math.max(1,s-2))},DRESS=[.475,.335,.215],COPE=[.37,.275,.185],
  win=(s,y,w,h,t,e)=>win0(s,y,w,h,t,{tr:DRESS,...e}),row=(n,a,b,y,w,h,t,e)=>row0(n,a,b,y,w,h,t,{tr:DRESS,...e});
let C=null;
const at=(p,l)=>l.map(q=>p(q[0],q[1])),gate=(x,z,hw,h,y,arch)=>Object.assign([x,z],{hw,h,y,arch}),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
// a flat thing fixed to a wall, standing a little proud of it
function plaque(A,B,s,y,w,h,e,m,col,uv){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,P=(u,v,o)=>[A[0]+dx*(s+u)-dz*o,y+v,A[1]+dz*(s+u)+dx*o],k=w/2,q=[P(-k,0,e),P(k,0,e),P(k,h,e),P(-k,h,e)];if(far()&&m!=='wall')return;Q(m,...q,col,uv);if(e>.03){const c=m==='arms'?DRESS:col,n=m==='arms'?'smooth':m;Q(n,P(k,0,e),P(k,0,0),P(k,h,0),P(k,h,e),c);Q(n,P(-k,0,0),P(-k,0,e),P(-k,h,e),P(-k,h,0),c);Q(n,P(-k,h,e),P(k,h,e),P(k,h,0),P(-k,h,0),c);Q(n,P(-k,0,0),P(k,0,0),P(k,0,e),P(-k,0,e),c)}}
// the stone carvings are cells of one picture: 4 across, 2 down
const cut=(i)=>{const x=i%4/4,y=1-(i>>2)/2;return[x,y-.5,x+.25,y-.5,x+.25,y,x,y]};
function house(c,a,l,w,ye,yr,col,o={}){const p=turn(c,a);ring(p,l,w).forEach(([A,B],i)=>{if(o.skip&&o.skip.includes(i))return;face(A,B,o.y0??base(A,B),ye,col,o.ops&&o.ops[i],{ridge:yr,...o.f});if(o.eave!==0&&!(i%2)&&o.roof!=='flat')band(A,B,ye-.26,.2,.1,DRESS.map(v=>v*.8))});
  if(o.roof==='hip')hip(p,l,w,ye,yr,o.r);else if(o.roof!=='flat')gable(p,l,w,ye,yr,col,{steps:o.steps,...o.r});
  for(const s of o.st||[])stack(p(s[0],s[1]),a+(s[6]??90),s[2],s[3],s[5]??ye,s[4],s[8]||col,s[7]??2);return p}
const line=(A,B,ys,h=.18,p=.12)=>{for(const y of ys)band(A,B,y,h,p,DRESS.map(v=>v*.78))};
// a bartizan: corbelled out of a corner, crenellated or capped
function turret(c,r,y0,y1,col,o={}){spin(c,[[.12,y0-1.35],[r*.42,y0-.92],[r*.46,y0-.88],[r*.72,y0-.46],[r*.76,y0-.42],[r,y0-.02],[r,y1]],o.n||18,'wall',col);if(far())return;spin(c,[[r+.02,y0],[r+.10,y0+.03],[r+.10,y0+.17],[r+.01,y0+.22]],18,'smooth',DRESS.map(v=>v*.7));spin(c,[[r+.02,y1-.5],[r+.09,y1-.47],[r+.09,y1-.36],[r+.01,y1-.32]],18,'smooth',DRESS.map(v=>v*.7));
  if(o.cap==='crenel'){const n=o.m||7;for(let i=0;i<n;i++){const t=(o.a||0)*Math.PI/180+i*2*Math.PI/n,x=c[0]+Math.cos(t)*(r-.16),z=c[1]+Math.sin(t)*(r-.16);box('wall',[x,z],t*180/Math.PI+90,r*2*Math.PI/n*.62,.34,y1-.02,y1+.52,col,{tm:'smooth',tc:DRESS.map(v=>v*.8)})}spin(c,[[r-.33,y1],[r-.33,y1-.9]],18,'wall',col);floorDisc(c,r-.3,y1-.85)}
  else if(o.cap==='cone'){spin(c,[[r+.18,y1],[r+.10,y1+.14],[.12,y1+(o.h||1.9)],[.05,y1+(o.h||1.9)+.04]],18,'smooth',DRESS.map(v=>v*.62));spin(c,[[.05,y1+(o.h||1.9)],[.17,y1+(o.h||1.9)+.12],[.17,y1+(o.h||1.9)+.24],[.02,y1+(o.h||1.9)+.38]],10,'smooth',DRESS.map(v=>v*.6));spin(c,[[.03,y1+(o.h||1.9)+.3],[.012,y1+(o.h||1.9)+1.15]],6,'paint',IRON)}
  else if(o.cap==='ogee'){const h=o.h||2.4;spin(c,[[r+.20,y1],[r+.12,y1+.12],[r*.98,y1+h*.16],[r*.90,y1+h*.34],[r*.70,y1+h*.52],[r*.40,y1+h*.68],[r*.20,y1+h*.82],[.10,y1+h]],o.n||18,'smooth',o.cc||LEAD);spin(c,[[.05,y1+h-.02],[.15,y1+h+.10],[.15,y1+h+.20],[.02,y1+h+.32]],10,'smooth',o.cc||LEAD)}}
const floorDisc=(c,r,y)=>{const P=[];for(let i=0;i<12;i++)P.push([c[0]+Math.cos(i*Math.PI/6)*r,c[1]+Math.sin(i*Math.PI/6)*r]);floor('sheet',P,y,[.34,.34,.34])};
const pole=(x,y,z,s=1)=>{if(!far())(W.poles||=[]).push([x,y,z,s])};

// the cope of such a parapet: dark moulded slabs, stepping up over the merlons and down over the gaps between them
const SLAB=[.115,.108,.092],coped=(A,B,y,a,e,o={})=>{if(far())return;const L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,w=o.m||3.9,g=o.g||1.7,h=o.h||.27,n=Math.max(1,Math.round((L+g)/(w+g))),k=(L+g)/n,t=o.t||.42,put=(s0,s1,q,y0,y1,d,m,c)=>box(m,[A[0]+dx*(s0+s1)/2-dz*q,A[1]+dz*(s0+s1)/2+dx*q],a,s1-s0,d,y0,y1,c);
  for(let i=0;i<n;i++){const s0=i*k,s1=s0+k-g;if(h&&!o.up)put(s0,s1,e-t/2,y,y+h,t,'wall',C.gpar);put(s0-.05,s1+.05,e-t/2+.03,y+h,y+h+.09,t+.16,'smooth',SLAB);put(s0-.02,s1+.02,e-t/2+.02,y+h+.09,y+h+.17,t+.06,'smooth',SLAB);if(i<n-1){put(s1+.05,s1+g-.05,e-t/2+.03,y,y+.09,t+.16,'smooth',SLAB);put(s1+.02,s1+g-.02,e-t/2+.02,y+.09,y+.17,t+.06,'smooth',SLAB)}}};
// a band of ochre ashlar standing proud on a row of corbels, coped, with stone spouts
function ochre(A,B,y0,y1,e,spouts){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),D=k=>DRESS.map(v=>v*k);plaque(A,B,L/2,y0,L,y1-y0,e,'wall',C.gpar);if(far())return;for(let i=0,m=Math.round(L/.62);i<m;i++)plaque(A,B,(i+.5)*L/m,y0-.30,.27,.30,e+.03,'smooth',D(.86));plaque(A,B,L/2,y0-.28,L,.28,.012,'smooth',D(.26));if(spouts)for(let i=0,m=Math.max(2,Math.round(L/2));i<m;i++)plaque(A,B,(i+.5)*L/m,y1-(spouts>1?.55:.80),.21,.19,e+.48,'smooth',D(.34))}
/* ---------- the Gatehouse of 1888, and the bridge over the dry ditch ---------- */
function gatehouse(){const p=turn([-43.6,48.4],82.8),g=C.gate,f={low:C.gateLow,at:111.7},V=l=>at(p,l),slits=(s,y,h=1)=>[win(s-.23,y,.15,h,'slit',{m:.07}),win(s+.23,y,.15,h,'slit',{m:.07})];
  const roof=[.17,.175,.18];
  block(V([[-13.3,5.0],[-8.3,4.9],[-8.3,-5.1],[-13.3,-5.1]]),117.4,g,{par:1.2,skip:[1],f,rc:roof,ops:i=>i===0?[win(1.5,113.9,1.0,1.75),win(3.5,113.9,1.0,1.75)]:i===2?[...slits(1.5,112.9),...slits(3.6,112.9),win(2.5,115.35,.7,1.05),win(3.2,104.25,1.05,2.2,'plank',{arch:.5,c:[.10,.075,.055]}),...slits(1.2,107.6,.9)]:i===3?[win(3.2,114.3,.95,1.55),win(7,114.3,.95,1.55)]:null});
  block(V([[-17.8,5.1],[-13.3,5.0],[-13.3,-1.6],[-15.7,-1.6]]),115.5,g,{par:.35,skip:[1],rc:roof,ops:(i,L)=>i===0?[win(1.4,113.75,1.0,1.45),win(3.2,112.9,.95,2.15,'door')]:null});
  block(V([[7.9,4.7],[16.1,4.5],[16,-1.6],[17.8,-1.6],[17.8,-5.1],[7.9,-5.1]]),117.4,g,{par:1.25,skip:[5],f,rc:roof,ops:(i,L)=>i===4?[...slits(1.5,112.9),...slits(5.0,112.9),...slits(8.4,112.9),win(3.2,115.3,.75,1.1),win(6.7,115.3,.75,1.1),...slits(3.2,107.4,.9),...slits(7,107.4,.9)]:i===0?[win(1.4,112.7,1.05,1.75),win(3.6,111.5,1.0,2.35,'door',{tr:DRESS}),win(5.6,112.7,1.05,1.75),win(1.4,115.25,1,1.35),win(3.6,115.25,1,1.35),win(5.6,115.25,1,1.35)]:null});
  for(const[u0,u1,v,y]of[[-8.3,-13.3,-5.1,118.62],[17.8,7.9,-5.1,118.67]]){ochre(p(u0,v),p(u1,v),117.0,y,.12,1);coped(p(u0,v),p(u1,v),y-.02,82.8,.12)}
  // the middle, taller, with the gate through it
  const we=[p(-8.3,4.85),p(7.9,4.7)],y0=111.05,y1=111.95,sp=2.35,hw=1.72,su=-2.5+8.3;
  face(we[0],we[1],null,119.2,g,[{s0:su-hw,s1:su+hw,y0:110.8,y1:y1+sp+hw,t:'hole',arch:hw,walk:1},win(1.5,113.0,1.0,1.7),win(2.9,113.0,1.0,1.7),win(9.3,113.0,1.05,1.75),win(11.4,112.0,1.0,2.35,'door'),win(13.6,113.0,1.05,1.75),...row(6,1.6,14.6,116.85,1.0,1.65)],f);
  orders(we[0],we[1],su,111.6,y1+sp,hw,hw,[[.02,.30,.05,.95],[.30,.52,.13,.85]],DRESS);line(we[0],we[1],[116.35,118.95],.18,.12);
  face(p(-8.3,-5.1),p(-8.3,4.85),117.2,119.2,g,null,{noseg:1});face(p(7.9,4.7),p(7.9,-5.1),117.2,119.2,g,null,{noseg:1});
  face(p(7.9,-5.1),p(2.9,-5.1),null,118.7,g,[...slits(2.4,112.9),win(2.4,115.3,.75,1.1),...slits(2.4,107.4,.9)],f);if(!far()){const A=p(7.9,-5.1),B=p(2.9,-5.1);ochre(A,B,117.0,118.64,.12,1);coped(A,B,118.62,82.8,.12)}
  // the bay over the gate
  const b0=2.9,b1=-8.0,vf=-6.2,fr=[p(b0,vf),p(b1,vf)],sf=b0+2.85,top=120.45;
  face(fr[0],fr[1],null,top,g,[{s0:sf-hw,s1:sf+hw,y0:110.4,y1:y0+1.95+hw,t:'hole',arch:hw,walk:1},win(sf-3.75,112.15,1.34,3.02,'blind',{d:.60,arch:.67,c:C.gateIn,ledge:1}),win(sf+3.75,112.15,1.34,3.02,'blind',{d:.60,arch:.67,c:C.gateIn,ledge:1})],f);
  face(p(b0,-5.1),p(b0,vf),null,top,g,null,f);face(p(b1,vf),p(b1,-5.1),null,top,g,null,f);
  orders(fr[0],fr[1],sf,110.9,y0+1.95,hw,hw,[[.02,.24,.05,.95],[.24,.46,.14,.80]],DRESS);
  if(!far()){const fl=Math.hypot(fr[1][0]-fr[0][0],fr[1][1]-fr[0][1]),fx=(fr[1][0]-fr[0][0])/fl,fz=(fr[1][1]-fr[0][1])/fl;W.knights=[[sf-3.75,'bruce'],[sf+3.75,'wallace']].map(([s,k])=>({k,x:fr[0][0]+fx*s+fz*.16,y:112.20,z:fr[0][1]+fz*s-fx*.16,face:Math.atan2(-fz,fx),s:1.52}));}
  if(!far()){line(fr[0],fr[1],[115.32],.17,.22);const D=k=>DRESS.map(v=>v*k),pq=(u,y,w,h,e,k)=>plaque(...fr,sf+u,y,w,h,e,'smooth',D(k));
    // the King's lion under his crown between two narrow lights, in a frame of three stepped mouldings, and his motto on a blue ribbon below
    plaque(...fr,sf,115.42,2.7,.28,.12,'arms',[1,1,1],[0,0,.75,0,.75,.055,0,.055]);pq(0,115.76,4.5,2.80,.035,.95);
    for(const[w,h,t,e,k]of[[4.9,3.02,.20,.10,1],[4.42,2.76,.18,.17,.92],[4.0,2.52,.16,.23,.84]]){for(const j of[-1,1])pq(j*(w-t)/2,115.76,t,h,e,k);pq(0,115.76+h-t,w,t,e,k)}
    for(let i=0;i<5;i++)pq((i-2)*.66,117.70,.26,.24,.21,.86);pq(0,117.58,3.5,.13,.17,.9);pq(0,115.76,3.6,.14,.20,.86);for(const u of[-1.62,-.58,.58,1.62])pq(u,115.90,.13,1.68,.16,.9);
    plaque(...fr,sf,115.92,1.0,1.60,.09,'arms',[1,1,1],cut(1));for(const j of[-1,1]){pq(j*1.10,115.92,.86,1.64,.045,.50);pq(j*1.10,116.0,.62,1.28,.055,.72);pq(j*1.10,116.30,.17,.56,.065,.07)}
    for(const k of[-1,1]){const d=D(.42);plaque(...fr,sf+k*3.75,115.20,1.62,.24,.40,'smooth',d);plaque(...fr,sf+k*3.75,115.44,1.24,.30,.34,'smooth',d);plaque(...fr,sf+k*3.75,115.74,.86,.30,.26,'smooth',d);plaque(...fr,sf+k*3.75,116.04,.46,.30,.18,'smooth',d);plaque(...fr,sf+k*3.75,116.34,.18,.26,.14,'smooth',d);for(const j of[-.72,.72])plaque(...fr,sf+k*3.75+j,115.40,.13,.42,.36,'smooth',d);plaque(...fr,sf+k*3.75,111.86,1.66,.29,.36,'smooth',D(.6))}}
  // the parapet: big smooth blocks of ochre stone, stepping up in the middle, with stone spouts, and rounds at its corners coped level with it
  const gp=C.gpar,cr={out:.24,ph:1.0,h:.26,m:3.6,g:1.7,col:gp};crenel(p(b0-1.1,vf),p(b1+1.1,vf),top,cr);coped(p(b0-1.1,vf),p(b1+1.1,vf),top+cr.ph,82.8,.24,{m:cr.m,g:cr.g,h:cr.h,t:.38,up:1});ochre(...fr,118.74,top+.02,.24,2);floor('sheet',V([[b1,-5.0],[b0,-5.0],[b0,vf],[b1,vf]]),top,roof);
  for(const u of[b0,b1]){const c=p(u,vf),y=top+1.12,z=118.80,s=u===b0?[p(b0,-5.1),p(b0,vf+1.1)]:[p(b1,vf+1.1),p(b1,-5.1)];spin(c,[[.30,z-.62],[.62,z-.56],[.74,z-.38],[.98,z-.28],[1.06,z-.08],[1.25,z],[1.25,z+.14],[1.18,z+.18]],18,'smooth',[.36,.20,.105]);spin(c,[[1.18,z+.16],[1.18,y]],18,'wall',gp);spin(c,[[1.20,y-.02],[1.27,y+.02],[1.27,y+.14],[.86,y+.20],[.86,y-.5]],18,'smooth',DRESS.map(v=>v*.5));floorDisc(c,.9,y-.45);pole(c[0],120.6,c[1],.62);crenel(...s,top,{...cr,m:.9,h:.02})}
  // slates behind: one long roof, and a crow-stepped gable looking out over the gate
  gable(turn(p(-.2,0),82.8),16.1,9.5,119.2,124.2,g,{steps:1,gops:[[{q:-2.2,y:119.9,w:.85,h:1.4}],[{q:-2.2,y:119.9,w:.85,h:1.4}]]});
  {const q=turn(p(-2.55,-1.9),82.8-90);for(const[A,B]of[[q(-3,3.3),q(3.1,3.3)],[q(3.1,3.3),q(3.1,-3.3)],[q(3.1,-3.3),q(-3,-3.3)]])face(A,B,119.0,121.35,g,null,{noseg:1});gable(q,6.2,6.6,121.35,125.35,g,{steps:1,skip:-1,gops:[[{q:0,y:121.75,w:.95,h:1.5}],[]]});const t=q(2.9,0);pole(t[0],125.7,t[1],.8)}
  stack(p(7.35,0),172.8,1.9,.85,121.5,126.55,g,4);stack(p(-7.75,0),172.8,1.9,.85,121.5,126.65,g,4);
  // through the gate: a barrel vault, and the doors folded back against it
  vault(p(-2.85,vf),p(-2.5,4.85),hw,y0,y1,sp,hw,C.gateIn,{mouth:[y0+1.95,y1+sp]});
  if(!far()){for(const k of[1,-1]){const u0=-2.85+k*(hw-.07),A=p(u0,-3.6),B=p(u0,-1.75),y=111.25,q=k>0?[A,B]:[B,A];for(const[e,h]of[[0,2.9]])Q('plank',[q[0][0],y,q[0][1]],[q[1][0],y,q[1][1]],[q[1][0],y+h,q[1][1]],[q[0][0],y+h,q[0][1]],[.20,.13,.085])}}
  // the bridge: solid sides down to the ditch, coped parapets
  const P0=[-24.7,42.5],P1=[-38.0,44.75],n=[-.167,-.986];for(const[k,t0,t1]of[[2.6,110.95,112.05],[-2.6,110.95,112.05]])rampart([[P0[0]+n[0]*k,P0[1]+n[1]*k,t0],[P1[0]+n[0]*k,P1[1]+n[1]*k,t1]],{i:-.27,o:.27,c:g,cap:.2,cope:DRESS.map(v=>v*.95),low:C.gateLow,at:109.2});
  for(const k of[2.62,-2.62]){const q=[P0[0]+.25+n[0]*k,P0[1]-.05+n[1]*k];box('wall',q,-9.6,.8,.8,109,111.35,g,{top:0,seg:1});box('smooth',q,-9.6,.98,.98,111.35,111.53,DRESS);box('smooth',q,-9.6,.7,.7,111.53,111.68,DRESS.map(v=>v*.9))}
  // the yard and flat roofs behind the south wing, seen from the Half Moon above
  block([[-38.4,77.5],[-21,75.2],[-19.2,73.4],[-36.3,61.2],[-38.5,64.6]],113.8,C.gateLow,{par:1.5,rm:'smooth',rc:[.36,.34,.31]});
  block([[-46,79.3],[-38.4,77.5],[-38.6,64.6],[-46.3,65.3]],115.0,g,{par:.42,rc:roof});block([[-54.5,80.5],[-46,79.3],[-46.3,60.8],[-52.5,61.5]],114.0,g,{par:.3,rc:[.12,.125,.13],ops:(i,L)=>i===2?[win(1.6,111.9,1.0,1.7),win(4.4,111.7,1.0,2.1,'door')]:null});
  for(const x of[-52.0,-48.6])barrel([x,63.4],[x-.6,78.6],1.05,114.0,'smooth',(i,j)=>i%2&&j>1&&j<6?[.07,.085,.10]:[.60,.60,.58],8);
  // tickets: a low wedge of black glass
  block([[-55.4,23.2],[-55.1,24.6],[-50.8,25.9],[-42.3,21.1],[-42.5,18.9],[-54.4,21.2]],116.0,[.115,.140,.138],{par:.18,rc:[.28,.28,.27],f:{mat:'smooth'},ops:(i,L)=>L>1.6?Array.from({length:Math.floor(L/1.5)},(_,k)=>win(.75+k*1.5,113.75,1.36,2.3,'plate',{m:0,d:.05,kind:1})):null})}

/* ---------- the road up to the Portcullis Gate ---------- */
function lower(){const c=C.low,f=C.flat;
  block([[-93.8,21.1],[-65.4,30.3],[-59.1,31.5],[-59,30.4],[-61.8,20.4],[-87.7,14.9],[-88.4,11],[-95.4,3.9]],120.0,c,{par:.55,skip:[7],rc:f,ops:(i,L)=>i===0?[win(4.2,117.0,1.05,2.3,'plank',{arch:.52,c:[.13,.095,.07]}),win(9.5,117.6,.8,1.2),win(15,116.9,.8,1.2),win(21,116.4,.8,1.2),win(26.5,115.0,1.1,2.35,'plank',{arch:.55,c:[.13,.095,.07]})]:i===3||i===4?row(Math.max(1,Math.round(L/3.6)),1.8,L-1.8,115.6,1.0,1.75):i>4?[win(L/2,115.6,.95,1.6)]:null});
  block([[-105,12],[-93.8,21.1],[-95.4,3.9],[-101.6,9.8],[-102.4,9.1]],122.4,c,{par:.55,rc:f,ops:(i,L)=>i===0?[win(5,119.9,.85,1.3),win(9.6,119.6,.85,1.3)]:i===2?row(2,2.2,L-2.2,116,1.0,1.75):null});
  barrel([-89.5,14.2],[-63.6,22.8],1.25,120.0,'smooth',(i,j)=>i%2&&j>0&&j<7?[.065,.08,.095]:[.58,.58,.56],8);stack([-97,15.6],40,1.5,.8,122,125.3,c,3);
  // the guardhouse by the road: two arches under a small slate roof
  house([-62.4,45.4],70,7.2,4.1,115.75,117.9,C.gate,{y0:112,ops:[[],[],[{s0:.75,s1:2.95,y0:112.55,y1:115.05,arch:1.05,t:'dark',d:1.1},{s0:4.2,s1:6.4,y0:112.75,y1:115.05,arch:1.05,t:'sash',d:.22}],[]],st:[[2.9,0,1.2,.6,118.7,115.9,90,2]]});
  // the little house riding on the wall where the Forewall meets the Half Moon
  house([-81,44],45,6,4.6,134.9,136.6,c,{ops:[[win(3,133.4,.9,1.2)],[win(2.3,132.9,.95,2,'plank',{c:[.10,.08,.06]})],[win(3,133.4,.8,1.1)],[]]})}

/* ---------- Argyle Tower over the Portcullis Gate, and the Lang Stairs ---------- */
export const STAIR=[[-125.2,1.2,119.0],[-123.2,5.6,122.13],[-121.3,10.6,125.6],[-120.3,12.2,125.6],[-116.6,17.2,128.25],[-113.2,20.9,130.4],[-112.9,23.4,130.4],[-113.1,26.2,132.0]];
function argyle(){const c=[-109.9,11.0],a=134,p=turn(c,a),l=15,w=8.6,lo=C.argL,up=C.argU,yb=127.7,yt=131.9,hw=1.68,up0=2.55;
  const bat=(q,k)=>{const d=[q[0]-c[0],q[1]-c[1]],u=d[0]*Math.cos(a*Math.PI/180)+d[1]*Math.sin(a*Math.PI/180),v=-d[0]*Math.sin(a*Math.PI/180)+d[1]*Math.cos(a*Math.PI/180);return p(u+Math.sign(u)*k,v+Math.sign(v)*k)};
  ring(p,l,w).forEach(([A,B],i)=>{const L=i%2?w:l,y0=base(A,B),k=(yb-y0)*.03,s=i===2?7.5-up0:up0+7.5,gy=i===2?118.4:118.6,ops=i===2||i===0?[{s0:s-hw,s1:s+hw,y0:gy-.4,y1:gy+2.15+hw,t:'hole',arch:hw,walk:1},win(s,125.3,.95,1.25,'sash',{bars:[3,3],bw:.02})]:[];
    if(i===2)ops.push(win(10.4,121.4,.18,.9,'slit'),win(13,124.6,.18,.9,'slit'));if(i===0)ops.push(win(3.6,123.5,.18,.9,'slit'));if(i===1)ops.push(win(3.2,122.6,.75,1.15),win(5.6,118.5,.18,.9,'slit'));
    face(A,B,y0,yb,lo,ops,{foot:[bat(A,k),bat(B,k)]});
    face(A,B,yb,yt,up,i%2?[win(L/2,128.75,.95,1.35,'lead',{bars:[2,1]})]:[win(3.7,128.75,1.0,1.4,'lead',{bars:[2,1]}),win(11.3,128.75,1.0,1.4,'lead',{bars:[2,1]}),win(7.5,129.0,.16,.9,'slit',{m:.08})]);line(A,B,[yb-.1],.2,.13);
    if(i===2||i===0){orders(A,B,s,gy-.1,gy+2.15,hw,hw,[[.02,.34,.05,.9],[.34,.55,.12,.75]],DRESS);if(i===2){plaque(A,B,s,123.05,1.95,2.0,.12,'smooth',DRESS.map(v=>v*.8));plaque(A,B,s,123.22,1.45,1.6,.16,'arms',[1,1,1],cut(3));plaque(A,B,s,125.05,2.3,.2,.28,'smooth',DRESS.map(v=>v*.75));for(const k of[-1,1])plaque(A,B,s+k*2.45,118.3,.42,4.6,.16,'smooth',DRESS.map(v=>v*.8));plaque(A,B,s,122.8,5.6,.24,.26,'smooth',DRESS.map(v=>v*.75))}}
    crenel(A,B,yt,{out:.2,corb:1,ph:1.0,h:.02,m:30,g:.01,col:up})});
  floor('sheet',at(p,[[-l/2,w/2],[l/2,w/2],[l/2,-w/2],[-l/2,-w/2]]),yt,[.34,.34,.33]);for(const[A]of ring(p,l,w))turret(A,.92,130.6,133.35,up,{cap:'crenel',m:6});
  // a roof of stone slabs, ribbed
  const rl=12.6,rw=6.7,ye=132.3,yr=137.0,v=(u,q,y)=>{const z=p(u,q);return[z[0],y,z[1]]};ring(p,rl,rw).forEach(([A,B],i)=>face(A,B,yt-.1,ye,up,null,{noseg:1}));gable(p,rl,rw,ye,yr,up,{mat:'smooth',c:[.30,.275,.24],over:.12});
  if(!far())for(let u=-rl/2+.2;u<rl/2;u+=.92)for(const s of[1,-1]){const y=(q)=>yr-(yr-ye)*q/(rw/2)+.10,k=.10,q1=rw/2+.12;Q('smooth',v(u-k*s,q1*s,y(q1)),v(u+k*s,q1*s,y(q1)),v(u+k*s,.02*s,y(.02)),v(u-k*s,.02*s,y(.02)),[.36,.33,.29]);Q('smooth',v(u+k*s,q1*s,y(q1)),v(u+k*s,q1*s,y(q1)-.1),v(u+k*s,.02*s,y(.02)-.1),v(u+k*s,.02*s,y(.02)),[.2,.18,.16]);Q('smooth',v(u-k*s,q1*s,y(q1)-.1),v(u-k*s,q1*s,y(q1)),v(u-k*s,.02*s,y(.02)),v(u-k*s,.02*s,y(.02)-.1),[.2,.18,.16])}
  for(const u of[-6.0,6.0])stack(p(u,0),a+90,1.7,.82,133.6,139.9,up,3);
  vault(p(up0,-4.3),p(up0,4.3),hw,118.4,118.62,2.17,hw,C.gateIn,{mouth:[120.55,120.75]});
  if(!far()){// the portcullis, drawn up, its points showing in the head of the arch
    for(let k=0;k<8;k++){const u=up0-hw+.24+k*(hw*2-.48)/7,z=p(u,-2.6),h=118.45+2.15+Math.sqrt(Math.max(.05,hw*hw-(u-up0)**2));box('paint',z,a,.075,.075,118.45+2.55,h+.05,IRON,{top:0});const q=[z[0],z[1]];spin(q,[[.0,118.45+2.32],[.055,118.45+2.56]],4,'paint',IRON)}for(const y of[121.35,121.95])box('paint',p(up0,-2.6),a,hw*2-.3,.09,y,y+.1,IRON)}
  // seventy steps up the rock
  const S=STAIR,n=[17,19,0,14,12,0,8],col=[.42,.39,.35];for(let i=0;i<7;i++){const A=S[i],B=S[i+1];if(n[i])steps(A,B,1.06,A[2],B[2],n[i],col);else if(!far()){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/L*1.1,nz=(B[0]-A[0])/L*1.1;floor('smooth',[[A[0]+nx,A[1]+nz],[B[0]+nx,B[1]+nz],[B[0]-nx,B[1]-nz],[A[0]-nx,A[1]-nz]],A[2]+.005,col)}}
  if(!far())for(const i of[1,4]){const q=S[i];floorDisc([q[0],q[1]],1.05,q[2]-.004)}
  rampart([[-126.35,1.9,120.6],[-125.6,3.6,123.6],[-124.35,6.1,128.9],[-123.2,9.1,129.3],[-122.4,11.2,129.5],[-121.2,13.1,129.7],[-119.6,15.2,129.9],[-117.6,17.9,130.2],[-114.6,21.2,131.4]],{i:-.05,o:.45,raw:1,c:C.lowr,cap:.14});
  rampart([[-112.1,20.2,132.2],[-111.6,22.6,132.2]],{i:-.2,o:.2,raw:1,c:C.lowr})}

/* ---------- the top of the rock ---------- */
function upper(){const f=C.fore;
  // St Margaret's Chapel, about 1130: small rough blocks, round-headed slits
  house([-132.8,29.4],-5.2,9.75,5.3,138.7,140.9,ST('#8c7d69',4,7),{eave:0,ops:[[win(2.6,134.3,.42,1.15,'lead',{arch:.21}),win(5.0,134.3,.42,1.15,'lead',{arch:.21}),win(7.4,134.3,.42,1.15,'lead',{arch:.21})],[win(2.65,135.6,.45,1.3,'lead',{arch:.22})],[win(7.9,133.95,.95,2.05,'plank',{arch:.47,c:[.13,.085,.055]})],[win(2.65,135.4,.42,1.2,'lead',{arch:.21})]],r:{over:.12}});
  // the tall crow-stepped house and its flat-roofed neighbour
  house([-151.4,23.7],28,10.4,6.2,136.3,139.3,C.pal,{steps:1,ops:[row(3,2,8.4,133.0,.95,1.6),[win(3.1,133.2,.95,1.6)],row(3,2,8.4,133.0,.95,1.6),[win(3.1,131.2,.95,1.6)]],r:{gops:[[{q:0,y:136.6,w:.85,h:1.35}],[{q:0,y:136.6,w:.85,h:1.35}]]},st:[[-4.7,0,1.5,.8,141.0,138],[4.7,0,1.5,.8,140.8,138]]});
  {const p=turn([-153.6,28.7],28);block(at(p,[[-4.4,2.6],[4.4,2.6],[4.4,-2.4],[-4.4,-2.4]]),134.7,C.pal,{par:.6,rc:C.flat,ops:i=>i===0||i===1?row(2,1.8,i?3.2:7,132.6,.85,1.35):null})}
  // the water tanks: one round, one square, buttressed like a fort
  spin([-153.6,36.5],[[5.45,125.6],[5.25,130],[5.25,138.0]],40,'wall',C.tank,{seg:1});spin([-153.6,36.5],[[5.27,136.7],[5.42,136.75],[5.42,136.95],[5.27,137]],40,'smooth',DRESS.map(v=>v*.7));spin([-153.6,36.5],[[4.7,138],[4.7,137.7]].reverse(),40,'wall',C.tank);if(!far())for(let i=0;i<26;i++){const t=i*2*Math.PI/26;box('wall',[-153.6+Math.cos(t)*5.02,36.5+Math.sin(t)*5.02],t*180/Math.PI+90,.82,.42,137.98,138.6,C.tank,{tm:'smooth',tc:COPE})}{const P=[];for(let i=0;i<24;i++)P.push([-153.6+Math.cos(i*Math.PI/12)*5.0,36.5+Math.sin(i*Math.PI/12)*5.0]);floor('sheet',P,137.7,[.36,.36,.36])}
  {const P=[[-163.9,52.6],[-153.6,56.4],[-148.2,53.6],[-148.9,43.6],[-161.3,41.6]];block(P,134.5,C.fore,{par:3.7,pt:.95,rc:[.10,.11,.10]});for(let i=0;i<5;i++){const A=P[i],B=P[(i+1)%5],L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.round(L/4.2),a=Math.atan2(B[1]-A[1],B[0]-A[0])*180/Math.PI;for(let k=1;k<n;k++){const t=k/n,q=[A[0]+(B[0]-A[0])*t-(B[1]-A[1])/L*.3,A[1]+(B[1]-A[1])*t+(B[0]-A[0])/L*.3];box('wall',q,a,1.05,.75,G(q[0],q[1])-.6,136.9,C.fore,{top:0,seg:1});box('smooth',q,a,1.15,.85,136.9,137.05,COPE)}}for(const t of[.33,.66]){box('wall',[-163+t*13,48],8,.7,11.5,134.5,137.3,C.fore,{tm:'smooth',tc:COPE})}}
  // the sentry box at the corner by the Portcullis Gate, and the beacon basket on the wall
  {const p=turn([-107,22],45);block(at(p,[[-1.3,1.3],[1.3,1.3],[1.3,-1.3],[-1.3,-1.3]]),136.3,C.fore,{base:131.4,par:0,rc:COPE,ops:i=>[win(1.3,134.2,.2,.8,'slit')]});hip(p,2.6,2.6,136.3,137.6,{mat:'smooth',c:DRESS.map(v=>v*.6),over:.18})}
  box('smooth',[-95,33],42,.8,.8,134.7,136.3,DRESS.map(v=>v*.9))}

/* ---------- Crown Square ---------- */
function square(){
  // the National War Memorial: two wings and a hall, with the shrine built out behind on the living rock
  {const p=turn([-110.8,61.2],-7),m=C.mem,V=l=>at(p,l),top=143.5,rc=[.15,.155,.165],yb=132.4;
    const niche=(s,y)=>[win(s,y,1.5,3.6,'blind',{d:.4,arch:.75,c:ST('#8a7762',3,2),m:.3})],arch=(n,a,b,y,w,h)=>row(n,a,b,y,w,h,'lead',{arch:w/2,m:.26,bars:[2,1],bw:.05});
    // west wing, east wing
    block(V([[-18.2,12.4],[-9.3,12.4],[-9.3,6.0],[-9.3,-1.9],[-18.3,-1.8]]),top,m,{par:1.4,skip:[2],rc,ops:(i,L)=>i===0?[win(L/2,136.2,2.3,4.6,'lead',{arch:1.15,m:.34,bars:[3,2],bw:.06})]:i===1?[win(L/2,136.4,1.5,3.6,'lead',{arch:.75,m:.28,bars:[2,1]})]:i===3?niche(L/2,135.4):i===4?arch(3,3,L-3,136.2,1.3,3.4):null});
    block(V([[9.7,12],[18.3,12],[18.2,-2.1],[9.7,-2.1],[9.7,6.0]]),top,m,{par:1.4,skip:[3],rc,ops:(i,L)=>i===0?[win(L/2,136.2,2.3,4.6,'lead',{arch:1.15,m:.34,bars:[3,2],bw:.06})]:i===1?arch(3,3,L-3,136.2,1.3,3.4):i===4?[win(L/2,136.4,1.5,3.6,'lead',{arch:.75,m:.28,bars:[2,1]})]:i===2?niche(L/2,135.4):null});
    // the hall between them
    const S=[p(-9.3,6.0),p(9.7,6.0)],N=[p(9.7,-2.1),p(-9.3,-1.9)];face(...S,null,top+1.1,m,[...row(2,2.0,4.6,135.8,1.35,4.0,'lead',{arch:.67,m:.28,bars:[2,2],bw:.05}),...row(2,14.4,17.0,135.8,1.35,4.0,'lead',{arch:.67,m:.28,bars:[2,2],bw:.05})]);face(...N,null,top+1.1,m,[...niche(2.6,135.4),...niche(16.4,135.4)]);floor('sheet',V([[-9.3,6.05],[9.7,6.05],[9.7,-2],[-9.3,-2]]),top,rc);for(const[A,B]of[S,N]){line(A,B,[142.9],.24,.16);crenel(A,B,top+1.1,{ph:.12,h:.62,m:1.5,g:.8,col:m,t:.45})}
    for(const[A,B]of[[p(-18.2,12.4),p(-9.3,12.4)],[p(9.7,12),p(18.3,12)],[p(18.3,12),p(18.2,-2.1)],[p(-18.3,-1.8),p(-18.2,12.4)],[p(18.2,-2.1),p(9.7,-2.1)],[p(-9.3,-1.9),p(-18.3,-1.8)]]){line(A,B,[142.9],.24,.16);line(A,B,[133.9],.22,.12);crenel(A,B,top+1.4,{ph:.10,h:.62,m:1.5,g:.8,col:m,t:.4})}
    if(!far())for(const[u,v]of[[-17.45,11.6],[-10.1,11.6],[10.5,11.2],[17.5,11.2],[17.4,-1.3],[10.5,-1.3],[-10.1,-1.1],[-17.5,-1.0]])box('wall',p(u,v),-7,1.75,1.75,top+1.35,146.2,m,{tm:'smooth',tc:COPE});
    // long rooflights, seen from the air
    for(const[u,v,l,w]of[[-13.8,5.2,3.6,10],[14,5,3.6,10],[.2,2.0,15,3.4]]){box('smooth',p(u,v),-7,l+.5,w+.5,top-.1,top+.5,[.5,.5,.48],{top:0});const r=turn(p(u,v),-7),n=Math.round((l>w?l:w)/1.1),c=(a,b,y)=>{const z=r(a,b);return[z[0],y,z[1]]};for(const s of[1,-1])for(let i=0;i<n;i++){const L=l>w,a0=(L?l:w)*(i/n-.5)+.07,a1=(L?l:w)*((i+1)/n-.5)-.07,k=(L?w:l)/2,Y=top+1.25,y=top+.5,g=(a,b,h)=>L?c(a,b,h):c(b,a,h);const q=[g(a0,s*k,y),g(a1,s*k,y),g(a1,.05*s,Y),g(a0,.05*s,Y)];Q('paint',...((s>0)===L?q:q.reverse()),[.10,.17,.24])}box('smooth',p(u,v),-7,l>w?l+.4:.3,l>w?.3:w+.4,top+1.2,top+1.34,[.6,.6,.58])}
    // the porch
    {const P=V([[-3.2,10.1],[3.5,10.1],[3.4,6.05],[-3.2,6.05]]);block(P,146.0,m,{par:.5,skip:[2],rc,ops:(i,L)=>i===0?[{s0:L/2-1.35,s1:L/2+1.35,y0:132.9,y1:137.7,arch:1.35,t:'gate',d:1.1,m:.5,c:[.07,.075,.07]},win(L/2,139.4,1.2,2.4,'blind',{arch:.6,d:.35,c:ST('#8a7762',3,2),m:.26})]:[win(L/2,135.5,.8,2.6,'lead',{arch:.4})]});const A=P[0],B=P[1],L=6.7;orders(A,B,L/2,132.7,136.35,1.35,1.35,[[.02,.34,.08,.9],[.34,.62,.18,.75],[.62,.86,.28,.9]],DRESS);line(A,B,[138.6,145.2],.24,.18);crenel(A,B,146.5,{ph:.1,h:.6,m:1.1,g:.6,col:m});if(!far())for(let k=0;k<4;k++){const q=p(.15,10.1+.35*(4-k)/1);box('smooth',p(.15,10.1+(4-k)*.17),-7,4.6+(3-k)*.5,(4-k)*.34,131.2,131.55+k*.36,[.44,.40,.35])}}
    // the shrine: a dark many-sided tower on buttresses, tall blue windows, a slate cap
    {const c=p(-.15,-5.9),a=C.apse,r=5.35,n=8,rot=(7+22.5)*Math.PI/180;prism(c,r,n,rot,base(p(-5,-12),p(5,-12),.5)-1,146.2,a,(i,L)=>[win(L/2,135.6,1.35,7.4,'lead',{arch:.67,m:.24,bars:[2,3],bw:.05,tr:[.30,.27,.235]})]);
      for(let i=0;i<n;i++){const t=rot+i*2*Math.PI/n,q=(d)=>[c[0]+Math.cos(t)*d,c[1]-Math.sin(t)*d],al=-t*180/Math.PI,g0=G(...q(r+1.2))-1;box('wall',q(r+.45),al,1.9,1.15,g0,139.5,a,{top:0,seg:1});box('smooth',q(r+.45),al,2.0,1.25,139.5,139.75,[.26,.235,.20]);box('wall',q(r+.2),al,1.2,1.05,139.7,145.4,a,{tm:'smooth',tc:[.26,.235,.20]});box('wall',q(r-.1),al,1.0,1.0,145.4,147.6,a,{tm:'smooth',tc:[.26,.235,.20]})}
      spin(c,[[r+.12,144.9],[r+.30,145.0],[r+.30,145.25],[r+.05,145.35]],8,'smooth',[.26,.235,.20],{flat:1,a0:rot,a1:rot+Math.PI*2});spin(c,[[r-.35,146.2],[r-.35,146.6],[.14,150.0]],8,'slate',SL,{flat:1,a0:rot,a1:rot+Math.PI*2});spin(c,[[.14,149.95],[.22,150.1],[.06,150.35],[.03,151.1]],8,'sheet',LEAD)}}
  // the Queen Anne Building: a ring of slate roofs round a sunk lead flat
  {const p=turn([-131.3,95.2],86),q=C.qa,O=[[-19.2,8.9],[19.0,7.4],[19.2,-9.3],[-17.4,-8.6]],ye=138.15,yr=141.2,inn=(k)=>[[-19.2+k*1.05,8.9-k],[19-k,7.4-k*.95],[19.2-k,-9.3+k*.95],[-17.4+k*1.05,-8.6+k]],R1=inn(4.7),R2=inn(7.6);
    O.forEach((A,i)=>{const B=O[(i+1)%4],a=p(...A),b=p(...B),L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const ops=i===2?[...row(9,2.6,L-2.6,132.55,1.08,2.05).filter((_,k)=>k!==4),win(L/2,131.4,1.3,3.1,'door',{hood:1,c:[.05,.06,.075]}),...row(9,2.6,L-2.6,135.75,1.08,1.75)]:i===0?[...row(9,2.4,L-2.4,126.4,1.05,1.8),...row(9,2.4,L-2.4,130.0,1.05,1.9),...row(9,2.4,L-2.4,134.2,1.05,1.9)]:[...row(4,2.4,L-2.4,132.6,1.05,1.9),...row(4,2.4,L-2.4,135.7,1.05,1.7),...(i===1?[...row(4,2.4,L-2.4,128.9,1.05,1.9),...row(4,2.4,L-2.4,124.6,1.05,1.9),...row(4,2.4,L-2.4,120.4,1.05,1.8)]:[])];
      face(a,b,null,ye,q,ops);line(a,b,[ye-.28],.24,.18);if(i===2)line(a,b,[135.05],.16,.09);const c=(P,k,y)=>{const z=p(...P[k%4]);return[z[0],y,z[1]]},e=.25,o=[A,B].map(v=>[v[0]+Math.sign(v[0])*e,v[1]+Math.sign(v[1])*e]).map(v=>{const z=p(...v);return[z[0],ye-.05,z[1]]});Q('slate',o[0],o[1],c(R1,i+1,yr),c(R1,i,yr),SL);Q('slate',c(R1,i,yr),c(R1,i+1,yr),c(R2,i+1,138.55),c(R2,i,138.55),SL)});
    floor('sheet',at(p,R2),138.55,[.30,.31,.33]);for(const[u,v,b]of[[-12.8,4.2,90],[-13,-4.6,90],[3.5,3.9,0],[3.5,-4.7,0],[12.6,3.6,90],[12.6,-4.6,90]])stack(p(u,v),86+b,2.6,.95,139.2,143.8,C.gate,5)}
  // the Great Hall of James the Fourth
  {const p=turn([-108.2,106.7],-3),h=C.hall,l=26,w=12.7,ye=139.1,yr=144.5,mull=(s,y,a,b)=>win(s,y,a,b,'lead',{bars:[4,4],bw:.09,m:.3,d:.34,tr:[.56,.50,.42]});ring(p,l,w).forEach(([A,B],i)=>{const L=i%2?w:l;if(i===1||i===3){face(A,B,130,ye,h);return}
      face(A,B,null,ye,h,i===2?[mull(4.4,134.2,2.7,3.7),mull(10.2,134.2,2.7,3.7),mull(16.4,134.2,2.7,3.7),win(21.9,130.8,1.55,3.0,'gate',{arch:.78,m:.32,c:[.10,.07,.05]}),win(21.9,135.2,1.2,2.3,'lead',{bars:[2,2]})]:[mull(3.8,130.6,2.5,6.6),mull(9.9,130.6,2.5,6.6),mull(16.1,130.6,2.5,6.6),mull(22.2,130.6,2.5,6.6),...row(4,3.8,22.2,125.6,.8,1.3),...row(4,3.8,22.2,121.2,.7,1.1)]);line(A,B,i===2?[133.1,138.5]:[129.6,138.4],.22,.15);crenel(A,B,ye,{out:.26,corb:1,ph:.45,h:.62,m:1.15,g:.65,col:h});
      if(i===0&&!far())for(const s of[.7,6.85,13,19.15,25.3]){const t=s/L,q=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t+.45];box('wall',q,-3,1.0,1.1,G(...q)-1,137.2,h,{top:0,seg:1});box('smooth',q,-3,1.1,1.2,137.2,137.42,COPE)}});
    floor('sheet',at(p,[[-l/2,w/2],[l/2,w/2],[l/2,-w/2],[-l/2,-w/2]]),ye,[.3,.3,.31]);gable(p,l-1.2,w-1.5,ye+.15,yr,h,{steps:1,up:.6,n:9,over:.05});if(!far())for(const u of[-9,-3,3,9]){const q=p(u,0);spin(q,[[.42,yr-.35],[.42,yr+.55],[.55,yr+.6],[.10,yr+1.35]],8,'sheet',LEAD)}}
  palace()}
/* ---------- the Palace ---------- */
function palace(){const p=turn([-84.8,93],-7),c=C.pal,rc=[.30,.31,.33],V=l=>at(p,l),cr={out:.22,corb:1,ph:.45,h:.62,m:1.25,g:.7,col:c};
  // north block: the west front on the square, the north front on the ward, the east front over the crag
  {const O=V([[-6.2,5.6],[11.6,5.6],[11.4,-18.0],[-6.1,-18.2]]),top=143.0;const F=(i,ops,o)=>{const A=O[i],B=O[(i+1)%4];face(A,B,null,top,c,ops,o);line(A,B,i===1?[139.8]:[142.4],.22,.14);crenel(A,B,top,cr)};
    // seen from the square: sashes in four rows, taller to the right of the tower
    const L=23.8,s=v=>v+18.2;F(3,[...[[131.75,1.55],[134.55,1.55],[137.35,1.55],[139.95,1.5]].flatMap(([y,h])=>[win(s(-15.6),y,1.0,h),win(s(-11.9),y,1.0,h)]),...[[131.8,1.7],[134.7,2.25],[138.6,2.5]].flatMap(([y,h])=>[win(s(-2.6),y,1.15,h),win(s(1.4),y,1.15,h)])]);
    // seen from the ward: three great mullioned windows, one over another
    const g=(q,y,h,w)=>win(q,y,w||2.3,h,'lead',{bars:[4,4],bw:.07,m:.24,d:.3,tr:[.60,.52,.42]});F(2,[g(3.2,131.6,2.55,2.35),g(3.2,135.1,2.45,1.75),g(3.2,138.8,2.3,1.6),...[134.6,138.2].map(y=>win(5.75,y,.85,1.5)),win(15.1,135.2,1.05,1.7),win(15.1,138.9,1.05,1.7),win(15.2,131.2,.95,2.1,'plank',{c:[.05,.05,.05]})]);
    if(!far())for(const y of[134.35,137.75,141.3]){const A=O[2],B=O[3],D=Math.hypot(B[0]-A[0],B[1]-A[1]),P=(u,h,e)=>[A[0]+(B[0]-A[0])*u/D-(B[1]-A[1])/D*e,h,A[1]+(B[1]-A[1])*u/D+(B[0]-A[0])/D*e];T3('smooth',P(2.05,y-.1,.12),P(4.35,y-.1,.12),P(3.2,y+.62,.12),DRESS.map(v=>v*.9));T3('paint',P(2.75,y+.0,.135),P(3.65,y+.0,.135),P(3.2,y+.42,.135),[.33,.26,.13])}
    F(1,[...[120.5,125.0].flatMap(y=>row(3,4,20,y,.9,1.3)),...[129.4,133.4,137.2].flatMap(y=>row(5,2.6,21.2,y,1.1,2.0))]);floor('sheet',O,top,rc);
    // the half-round stair of 1615
    const sc=p(2.25,-18.0),rot=(7+22.5)*Math.PI/180;prism(sc,2.2,8,rot,G(...p(2.2,-20.6))-.8,145.0,c,(i,L)=>i===1||i===2?[win(L/2,133.6+i*.0,.62,1.0),win(L/2,136.7,.62,1.0),win(L/2,139.9,.62,1.0),win(L/2,142.6,.5,.75),...(i===2?[win(L/2,130.6,.95,2.1,'plank',{c:[.06,.05,.045]})]:[])]:null,{from:0,to:4});spin(sc,[[2.2,143.2],[2.36,143.25],[2.36,143.45],[2.2,143.5]],8,'smooth',DRESS.map(v=>v*.75),{flat:1,a0:rot,a1:rot+2*Math.PI});spin(sc,[[2.3,145.0],[2.5,145.05],[2.4,145.2],[2.25,145.6],[2.0,146.2],[1.45,146.75],[.75,147.15],[.3,147.5],[.08,148.2]],8,'sheet',LEAD,{flat:1,a0:rot,a1:rot+2*Math.PI});prism(sc,2.2,8,rot,142.9,145.0,c,null,{from:4,to:8,noseg:1});
    // square turrets riding on the corners, under lead caps
    for(const[u,v]of[[-6.1,-18.1],[11.4,-18.0]]){const q=p(u,v),t=turn(q,-7);ring(t,2.7,2.7).forEach(([A,B])=>{face(A,B,141.6,145.2,c,[win(1.35,143.6,.42,.8)],{noseg:1});line(A,B,[141.5],.24,.2);line(A,B,[144.95],.22,.16)});if(!far())floor('smooth',at(t,[[-1.35,1.35],[1.35,1.35],[1.35,-1.35],[-1.35,-1.35]]),141.6,DRESS.map(v=>v*.4),1);spin(q,[[2.0,145.2],[2.02,145.32],[1.75,145.8],[1.45,146.35],[.95,146.8],[.42,147.15],[.14,147.6],[.10,147.9]],4,'sheet',LEAD,{flat:1,a0:(7+45)*Math.PI/180,a1:(7+405)*Math.PI/180});spin(q,[[.10,147.85],[.22,148.0],[.22,148.15],[.03,148.35]],8,'sheet',LEAD)}
    for(const[u,v]of[[0,-9],[6,-9]])stack(p(u,v),83,2.2,.95,143,147.2,c,4);
    // the clock tower
    const tc=p(-5.6,-7.65),tr=2.24,ro=(7+22.5)*Math.PI/180;prism(tc,tr,8,ro,130,151.3,ST('#857a6b',5,14),(i,L)=>{const w=[];if(i===4||i===3)w.push(win(L/2,136.0,.5,1.05),win(L/2,139.4,.5,1.05),win(L/2,133.1,.5,1.0));if(i===3)w.push(win(L/2,130.75,.95,2.15,'plank',{c:[.05,.045,.04]}));if(i%2===0||i===3)w.push(win(L/2,148.6,.62,1.4,'louv'));return w});
    for(const y of[134.9,138.7,142.7,147.6])spin(tc,[[tr,y],[tr+.14,y+.04],[tr+.14,y+.2],[tr,y+.26]],8,'smooth',DRESS.map(v=>v*.62),{flat:1,a0:ro,a1:ro+2*Math.PI});
    {const r=tr+.30;spin(tc,[[tr,150.6],[r,151.1],[r,152.1],[r-.36,152.1],[r-.36,151.2]],8,'wall',ST('#857a6b',5,14),{flat:1,a0:ro,a1:ro+2*Math.PI});if(!far())for(let i=0;i<8;i++){const t=ro+i*Math.PI/4;box('wall',[tc[0]+Math.cos(t)*(r-.17),tc[1]-Math.sin(t)*(r-.17)],-t*180/Math.PI+90,1.0,.36,152.1,152.8,ST('#857a6b',5,14),{tm:'smooth',tc:COPE})}floorDisc(tc,2,151.3)}
    pole(tc[0],151.2,tc[1],1.45);if(!far()){for(const i of[3,4,2]){const t=ro+(i+.5)*Math.PI/4,d=tr*Math.cos(Math.PI/8)+.05,q=[tc[0]+Math.cos(t)*d,tc[1]-Math.sin(t)*d];(W.dials||=[]).push([q[0],145.4,q[1],Math.atan2(Math.cos(t),-Math.sin(t))])}}}
  // south block: the vaulted door, the state rooms, and the drop to the south
  {const O=V([[-12.3,19.7],[5.8,19.7],[9.7,16.1],[11.8,5.6],[-12.0,5.4]]),top=141.0;O.forEach((A,i)=>{const B=O[(i+1)%5],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(i===3){const E=p(-6.2,5.52),F=p(-12.0,5.42);face(E,F,null,top,c,[win(3.1,131.0,1.15,2.3,'plank',{arch:.57,m:.26,c:[.055,.05,.045]}),win(1.3,132.3,.7,1.2),win(3.0,134.6,1.0,2.0),win(3.0,138.0,1.0,1.9)]);line(E,F,[134.0,top-.5],.2,.13);crenel(E,F,top,cr);face(p(11.8,5.6),p(11.55,5.6),null,top,c,null,{noseg:1});return}face(A,B,null,top,c,i===0?[...[119.5,124,128.4,133.2,137.0].flatMap(y=>row(4,2.4,L-2.4,y,1.05,1.8))]:i===2?[...[122,126.5,131,135.8].flatMap(y=>row(2,2.4,L-2.4,y,1.1,1.9))]:i===4?[win(4.2,131.0,1.6,2.9,'dark',{arch:.8,m:.36,d:1.2}),win(9.4,132.2,1.05,1.9),win(1.6,135.6,1.05,2.3),win(9.4,136.2,1.1,2.4),win(5.2,136.2,1.1,2.4)]:[win(L/2,126,.9,1.5),win(L/2,131,.9,1.5),win(L/2,136,.9,1.5)]);line(A,B,[top-.5],.22,.14);crenel(A,B,top,{...cr,h:i===4?.02:.5,m:i===4?30:1.2})});
    floor('sheet',O,top,rc);const q=turn(p(-4.9,12.4),83);gable(q,13.4,8.6,top+.2,144.1,c,{steps:1,up:.45});const q2=turn(p(5.4,11.3),83);gable(q2,9.6,7.6,top+.2,144.1,c,{steps:1,up:.45});stack(p(-1.0,12.2),83,3.4,1.05,142,147.6,c,6);stack(p(9.0,11.4),83,2.4,1.0,141.5,147.3,c,4);stack(p(-7.6,6.4),-7,2.2,.95,141.5,146.6,c,4)}
  // the high arch that ties the Palace to the Memorial, over the way into the square
  rampart([[-91.7,70.2,138.7],[-91.0,76.0,138.7]],{i:-.42,o:.42,raw:1,open:1,c:C.pal,gates:[gate(-91.3,73.1,1.75,6.0,130.7,1.75)],cope:COPE})}

/* ---------- the west side: museum, prison, barracks, hospital ---------- */
function west(){const s2=(L,y,n=0,w=1.02,h=1.8)=>row(n||Math.max(1,Math.round(L/3.3)),1.9,L-1.9,y,w,h);
  // Royal Scots museum, 1869, and the old prison behind
  {const p=turn([-150.9,80.4],-6.5),c=C.low;house(p(-.0,-6.55),-6.5,18.8,8.4,129.2,132.0,c,{steps:1,ops:[s2(18.8,126.6,4),[],s2(18.8,126.9,5),[win(4.2,126.7,1,1.7)]]});
    house(p(5.3,.0),83.5,21.6,8.2,129.6,132.2,C.gate,{steps:1,ops:[[win(13.3,125.4,1.3,2.8,'door',{arch:.65,m:.3,c:[.03,.045,.06]}),win(10.4,126.2,1.05,1.8),win(16.3,126.2,1.05,1.8),win(19.6,126.2,1.05,1.8),win(13.3,128.35,.9,.6,'blind',{c:C.gate})],[win(4.1,126.0,1.1,1.9)],s2(21.6,126.6,6),[]],r:{gops:[[{q:0,y:129.9,w:.8,h:1.2}],[]]},st:[[9.9,0,1.5,.8,133.6,131.2]]})}
  {const p=turn([-163.3,93.9],-13),c=C.hosp;house(p(4.05,0),-13,9.2,13.4,132.9,134.6,c,{roof:'hip',ops:[row(4,1.5,7.7,125.6,.55,.55).concat(row(4,1.5,7.7,128.6,.55,.55)),row(4,2,11.4,129.4,.55,.55).concat(row(4,2,11.4,126.4,.55,.55)),row(3,1.8,7.4,130.4,.55,.55).concat([win(4.6,124.6,1.0,2.2,'plank',{c:[.05,.05,.05]})]),row(3,2,6,131.2,.55,.55)],st:[[2.6,2,2.0,.9,137.1,133]]});block(at(p,[[-8.7,4.7],[-6.2,4.7],[-6.2,6.6],[-.5,6.6],[-.5,0],[-8.7,0]]),130.4,c,{par:.4,rc:C.flat,ops:(i,L)=>L>3?row(2,1.4,L-1.4,126.4,.6,.9):null})}
  // the Governor's House of 1742, dark, with paler wings
  {const g=C.gov,p=turn([-195.9,36.4],64),y=G(...p(-2,-8.5));house(p(-2.1,0),64,11.4,11.4,129.5,133.9,g,{roof:'hip',ops:[[...row(3,2,9.4,117.8,1,1.7),...row(3,2,9.4,122.3,1.05,1.95),...row(3,2,9.4,126.4,1.05,1.75)],[],[win(2.1,122.9,1.08,2.05),win(5.7,121.9,1.25,3.15,'door',{hood:1,c:[.03,.03,.035]}),win(9.3,122.9,1.08,2.05),...row(3,2.1,9.3,126.6,1.08,1.8)],[]],st:[[-4.9,0,3.0,1.0,136.4,131.5,90,5],[4.9,0,3.0,1.0,136.4,131.5,90,5]]});
    for(const[u,l]of[[-11.8,8.1],[7.7,8.1]]){const q=house(p(u,0),64,l,10.4,127.3,131.5,C.hosp,{roof:'hip',skip:[u<0?1:3],ops:[[...row(2,2,6.1,117.8,1,1.6),...row(2,2,6.1,121.6,1,1.8),...row(2,2,6.1,124.9,1,1.6)],[win(3,122.6,1,1.8),win(7.2,122.6,1,1.8)],[...row(2,2,6.1,122.4,1.02,1.85),...row(2,2,6.1,125.2,.98,1.45)],[win(3,122.6,1,1.8),win(7.2,122.6,1,1.8)]],st:[[u<0?-3.4:3.4,0,2.2,.9,133.9,129,90,4]]});for(const d of[-1.9,1.9])dormer(q,d,-3.9,-1,127.6,1.35,1.5,2.4,C.hosp)}
    house(p(-17.2,.1),64,2.8,2.7,121.9,123.4,C.hosp,{});house(p(15.1,.4),64,6.8,7.8,124.9,127.2,C.hosp,{roof:'hip',ops:[s2(6.8,118,2),s2(7.8,121.4,2),s2(6.8,122.3,2),[]]});
    if(!far()){for(let k=0;k<4;k++)box('smooth',p(-2.1,-5.8-(4-k)*.17),64,2.6+(3-k)*.4,(4-k)*.34,y-.6,y+.05+k*.17,[.46,.43,.38])}}
  // the New Barracks, 1799: three floors to the ward, six down to the west
  {const n=C.nb,p=turn([-200.7,76],50.5),V=l=>at(p,l),top=138.5,O=V([[-32.1,10.4],[32.0,10.6],[32.1,-9.0],[23.0,-9.0],[23.0,-6.1],[6.7,-6.1],[6.7,-9.6],[-6.2,-9.6],[-6.2,-6.3],[-22.8,-6.4],[-22.8,-9.1],[-32.0,-9.2]]);
    O.forEach((A,i)=>{const B=O[(i+1)%12],L=Math.hypot(B[0]-A[0],B[1]-A[1]),rows=(k,y,w,h,o)=>row(k,1.75,L-1.75,y,w,h,'sash',o);let ops=[];
      if(i===0)ops=[...rows(19,113.4,1.35,2.3,{arch:.67}),...rows(19,117.6,1.1,1.95),...rows(19,121.6,1.1,1.95),...rows(19,125.6,1.1,1.95),...rows(19,129.6,1.1,1.95),...rows(19,133.6,1.1,1.7)];
      else if(L>3.6){const k=i===6?3:Math.round(L/3.15);ops=[...rows(k,127.5,1.12,2.15).filter((_,j)=>!(i===6&&j===1)),...rows(k,131.4,1.12,2.05),...rows(k,135.2,1.12,1.7)];if(i===6)ops.push(win(L/2,126.45,1.35,3.2,'door',{hood:1,c:[.03,.03,.035]}));if(i===1||i===11)ops=[...ops,...rows(k,123,1.1,1.9),...rows(k,118.8,1.1,1.9)]}
      face(A,B,null,top,n,ops);line(A,B,[top-.34],.3,.24);if(i===0)line(A,B,[116.7],.24,.14);else if(L>3.6)line(A,B,[126.2,130.6],.2,.1)});
    // three hipped blocks and the roof that joins them, chimneys standing across in rows
    hip(turn(p(0,2.2),50.5),46.4,16.6,top,140.5,{run:7});for(const u of[-27.5,27.5])hip(turn(p(u,.7),140.5),19.8,9.3,top,141.4,{run:4.6});{const q=turn(p(.25,-1.5),140.5);gable(q,16.4,12.9,top,141.3,n,{skip:-1});}
    for(const u of[-31,-23.4,-14.6,-6.8,7.2,14.8,23.4,31])for(const v of[-3.2,4.2])stack(p(u,v),140.5,3.6,1.0,top,Math.abs(u)>22?143.6:142.7,n,6);
    if(!far()){// an iron balcony along the west front
      const A=p(-31.9,10.45),B=p(31.8,10.65),nx=(q,o)=>[q[0]-.7716*o,q[1]+.6361*o];floor('smooth',[nx(A,0),nx(B,0),nx(B,1.15),nx(A,1.15)],116.95,[.4,.38,.36]);W.crail.push([nx(A,1.1),nx(B,1.1),116.95,116.95,1])}}
  // the hospital, now the War Museum: two crow-stepped ranges round a court
  {const h=C.hosp,p=turn([-232.6,-2.2],-7);house(p(-1.5,-8.1),-7,35.4,10.6,127.4,133.1,h,{steps:1,ops:[[...row(9,2.2,33.2,117.0,1.05,1.9),...row(9,2.2,33.2,120.6,1.05,1.9),...row(9,2.2,33.2,124.1,1.0,1.7)],[...row(2,3.2,7.4,118,1,1.8),...row(2,3.2,7.4,121.6,1,1.8),...row(2,3.2,7.4,125,1,1.6)],[...row(9,2.2,33.2,117.0,1.05,1.9),...row(9,2.2,33.2,120.6,1.05,1.9),...row(9,2.2,33.2,124.1,1.0,1.7)],[...row(2,3.2,7.4,118,1,1.8),...row(2,3.2,7.4,121.6,1,1.8)]],st:[[-16.8,0,2.6,1,135.6,132,90,5],[-6,0,2.6,1,135.4,132.4,90,5],[5.5,0,2.6,1,135.4,132.4,90,5],[16.8,0,2.6,1,135.6,132,90,5]]});
    for(const u of[-13,-7.5,-2,3.5,9])for(const s of[1,-1])dormer(turn(p(-1.5,-8.1),-7),u,s*5.1,s,127.3,1.55,1.9,2.2,h);
    {const t=p(5.3,-13.6);prism(t,2.7,8,(7+22.5)*Math.PI/180,114.2,131.2,h,(i,L)=>i===1||i===2?[win(L/2,119,.6,1),win(L/2,123,.6,1),win(L/2,127,.6,1)]:null,{from:0,to:4});prism(t,2.7,8,(7+22.5)*Math.PI/180,127.2,131.2,h,null,{from:4,to:8,noseg:1});spin(t,[[2.95,131.2],[.1,134.6]],8,'slate',SL,{flat:1,a0:29.5*Math.PI/180,a1:389.5*Math.PI/180})}
    house(p(11.4,6.5),83,18.6,9.6,120.2,123.6,h,{ops:[s2(18.6,116.7,5),s2(9.6,116.7,2),s2(18.6,116.8,5),[]]});house(p(-15.5,2.2),83,9.6,5.6,118.4,120.4,h,{ops:[s2(9.6,115.8,2),[],[],[]]});
    const q=turn([-231.5,17.3],-7);house(q(3,10.0),-7,29.8,10.6,124.3,130.2,h,{steps:1,ops:[[...row(8,2.2,27.6,114.0,1.05,1.9),...row(8,2.2,27.6,117.8,1.05,1.9),...row(8,2.2,27.6,121.4,1,1.6)],[...row(2,3.2,7.4,117.4,1,1.8),...row(2,3.2,7.4,121,1,1.6)],[...row(8,2.2,27.6,116.9,1.05,1.9).filter((_,k)=>k!==4),win(16.7,115.4,1.4,2.9,'door',{hood:1,c:[.03,.045,.06]}),...row(8,2.2,27.6,120.6,1.05,1.8)],[...row(2,3.2,7.4,114.4,1,1.8),...row(2,3.2,7.4,118.4,1,1.8)]],st:[[-14,0,2.6,1,132.6,129,90,5],[0,0,2.6,1,132.4,129.4,90,5],[14,0,2.6,1,132.6,129,90,5]]});for(const u of[-10,-5,5,10])for(const s of[1,-1])dormer(turn(q(3,10),-7),u,s*5.1,s,124.2,1.5,1.8,2.2,h);
    house(q(-14.9,-5.3),83,20.6,6.0,118.0,120.3,h,{ops:[s2(20.6,114.6,5),[],s2(20.6,115.7,5),[]]})}
  // Mills Mount: the cart sheds, five gables in a row, and the long store beside them
  {const c=C.low,p=turn([-195.4,-6.3],-46);ring(p,27.2,14.8).forEach(([A,B],i)=>face(A,B,null,124.2,c,i===0?Array.from({length:5},(_,k)=>win(2.72+k*5.44,Math.max(120.25,G(...p(-10.9+k*5.44,8.3))+.05),2.5,3.15,'plate',{d:.34,bars:[3,2],bw:.035,m:.26,ledge:0})):i===2?row(5,2.7,24.5,120.6,1.1,1.7):s2(14.8,i===1?121.4:119,3)));
    for(let k=0;k<5;k++){const q=turn(p(-10.88+k*5.44,0),44);gable(q,14.8,5.44,124.2,126.7,c,{over:0});if(!far()){const sl=2.5/2.72;for(const s of[1,-1]){const v=(u,w)=>{const z=q(u,w*s);return[z[0],126.7-w*sl+.05,z[1]]};const a=[v(-5.2*s,2.0),v(5.2*s,2.0),v(5.2*s,.7),v(-5.2*s,.7)];Q('paint',...a,[.05,.062,.072])}}}
    house([-201.5,-15.4],-46,22.8,6.8,124.1,126.9,C.hosp,{ops:[[],s2(6.8,120.8,2),[...row(6,2,20.8,117.2,1.0,1.7),...row(6,2,20.8,120.7,1.0,1.7)],s2(6.8,117.4,2)]})}
  // the long low shop on the west wall and the small things beside it
  {const p=house([-227.8,79.1],50.9,44,7.7,115.1,117.2,C.low,{ops:[row(8,3,41,113.1,.9,1.2),[],row(9,2.5,41.5,112.9,1.1,1.75).map((o,k)=>k===4?win((o.s0+o.s1)/2,112.0,1.3,2.5,'door'):o),[]]});if(!far())for(let u=-19;u<20;u+=4.2){const v=(x,q)=>{const z=p(x,-q);return[z[0],117.2-q*(2.1/3.85)+.05,z[1]]};Q('paint',v(u+.55,2.9),v(u-.55,2.9),v(u-.55,1.5),v(u+.55,1.5),[.05,.062,.072])}}
  house([-231.3,52.1],50.9,11.4,8.6,114.7,116.6,C.hosp,{ops:[[],s2(8.6,112.9,2,1,1.4),s2(11.4,112.9,3,1,1.4),[]]});{const p=turn([-161,-20.6],-12);block(at(p,[[-4,4],[4,4],[4,-4],[-4,-4]]),114.0,C.lowr,{par:.5,rc:C.flat})}
  // the ruined Wellhouse Tower at the foot of the north crag
  rampart([[-203.4,-76.2,0],[-196.6,-76.4,0],[-196.8,-81.6,0],[-203.2,-81.4,0],[-203.4,-76.2,0]].map((q,i)=>[q[0],q[1],G(q[0],q[1])+[6.5,3.2,4.8,2.4,6.5][i]]),{i:-.6,o:.5,raw:1,c:C.lowr,cap:.1})}
// the watch-house on the Esplanade's south wall: two metres square, with a stone pyramid for a roof
// the guides' low hut at the north end of the ditch: the castle's stone under a slate roof
function roadArch(){Q('paint',[-32.0,107,21.6],[-32.2,107,18.1],[-32.2,112.4,18.1],[-32.0,112.4,21.6],[.012,.011,.010])}
function sentry(){const c=[3.2,64.1],p=turn(c,-12),r=1.12,y=G(c[0]-.6,c[1]-1.6),c0=CS(.395,.300,.168,2,7),e=1.30,t=y+2.55;ring(p,r*2,r*2).forEach(([A,B])=>{const nz=(B[0]-A[0]),nx=-(B[1]-A[1]);face(A,B,null,t,c0,Math.abs(nx)>Math.abs(nz)?[win(r,y+1.25,.17,.75,'slit',{m:.08})]:nz<0?[win(r,y+.02,.82,1.95,'plank',{c:[.10,.075,.055],m:.16})]:[],{seg:1});band(A,B,t-.02,.17,.13,DRESS.map(v=>v*.82))});
  const q=[p(-e,e),p(e,e),p(e,-e),p(-e,-e)].map(v=>[v[0],t+.15,v[1]]),a=[c[0],t+1.75,c[1]];for(let i=0;i<4;i++){const u=q[i],v=q[(i+1)%4];T3('wall',u,v,a,CS(.40,.275,.165,2,13))}if(!far())spin(c,[[.05,t+1.62],[.16,t+1.74],[.17,t+1.86],[.02,t+2.02]],8,'smooth',DRESS.map(v=>v*.8))}
/* ---------- all of it ---------- */
export function keep(){C={gate:CS(.312,.214,.112,3,7),gpar:CS(.30,.158,.072,1,29),gateLow:CS(.318,.219,.115,3,7),gateIn:CS(.36,.250,.150,4,7),low:CS(.350,.262,.146,2,7),lowr:CS(.165,.130,.088,3,7),flat:[.20,.205,.21],black:[.030,.034,.034],argL:CS(.27,.205,.13,3,7),argU:CS(.205,.155,.105,3,7),fore:CS(.178,.137,.095,4,7),pal:CS(.108,.099,.082,4,7),mem:CS(.34,.245,.158,3),apse:ST('#4a443c',7,2),hall:CS(.34,.245,.158,3),qa:CS(.38,.280,.186,2,2),nb:CS(.40,.300,.208,2,2),gov:CS(.30,.208,.142,2,0),hosp:CS(.36,.258,.166,2,0),tank:CS(.38,.266,.166)};
  if(!far()){W.poles=[];W.dials=[];W.crail=[]}gatehouse();sentry();roadArch();lower();argyle();upper();square();west();
  if(!far())W.castle={paths:[],spots:{gate:[-26,42.7],port:[-103,20],gun:[-180,-14],meg:[-138,19],square:[-106,86],hole:[-219,92],climb:[-201,-78],battery:[-66,66],up:[-125.2,.2],hall:[-107,99]}}}
