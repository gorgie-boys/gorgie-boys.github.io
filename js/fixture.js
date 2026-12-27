// Is there a match on? With none the stands are empty, the gates are shut and a cab sets you down outside them. With one they are full, you hear it from the street, and nobody gets on the grass.
// Whoever has business inside opens the gate for you: somebody waiting there to talk to you, or a job that ends on the centre spot.
// A ground writes down where its gates are (GROUND.p.gates, in metres from the centre spot); they are hung here, and taken down when another ground is the nearest one.
import * as THREE from '../vendor/three.module.js';
import {mergeGeometries} from '../vendor/jsm/utils/BufferGeometryUtils.js';
import {PL,X,R} from './state.js';
import {W,H,cell,paintCell} from './world.js';
import {T as TILE} from './tile.js';
import {GROUND} from './stadium.js';
import {SV} from './save.js';
import {dress,U} from './render.js';
import * as S from './sound.js';
const Q=typeof location==='undefined'?new URLSearchParams():new URLSearchParams(location.search),full=U.turnout;// the share of the crowd that has turned up: terrace.js draws it
// where the three grounds lie, in metres of the whole city: the middle, how far out it is still inside, and where you stand looking at the turnstiles
const AT={'0_0':[66.7,-50.8,76,160,-69,1.763],murrayfield:[-466.1,-412.5,118,-295.3,-389.6,1.258],'easter-road':[4253.6,-2573.2,66,4187.2,-2540.5,-1.106]};
/* ---------- the calendar ---------- */
// Gorgie: the day the story starts on is derby day. Once that is won there is a game on a Wednesday, a Saturday and a Sunday. (?test&match=0: a quiet day, to look at)
let base=null;export const matchDay=()=>base??=Q.has('test')&&Q.has('match')?+Q.get('match'):!(SV.done&&SV.done.derby)||[0,3,6].includes(new Date().getDay())?1:0;
export const live=k=>{const j=X.job&&X.job.g&&X.job.g.id;return k==='murrayfield'?j==='rugby'?1:0:k==='easter-road'?j==='hibs'?1:0:/* the whole of Leith has come to see Eck */k==='0_0'?j==='hame'?0:j==='derby'?1:matchDay():0};
export const on=()=>GROUND.p&&GROUND.p.gates?live(GROUND.p.gates.k):0;
/* ---------- inside or out ---------- */
// (whoever stands before a gate, on the street's side of its line, is outside it, also where the box round the stands reaches over the pavement at a corner)
const before=(p,x,z)=>p.gates.L.some(g=>{const cx=(g.a[0]+g.b[0])/2,cz=(g.a[1]+g.b[1])/2,D=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1]);let nx=-(g.b[1]-g.a[1])/D,nz=(g.b[0]-g.a[0])/D;if(nx*cx+nz*cz>0){nx=-nx;nz=-nz}const u=x-p.m[0]-cx,v=z-p.m[1]-cz,s=u*nx+v*nz;return s<-.3&&s>-22&&Math.abs(u*nz-v*nx)<D/2+7});
const within=(x,z)=>{const p=GROUND.p,g=p&&p.gates;if(!g||before(p,x,z))return false;if(GROUND.in&&g.k==='murrayfield'&&p===own0)return GROUND.in(x,z);const[a,b]=GROUND.at(x,z),B=g.box,u=(a-(B[0]+B[1])/2)/(B[1]-B[0])*2,v=(b-(B[2]+B[3])/2)/(B[3]-B[2])*2;return g.round?Math.abs(u)**3+Math.abs(v)**3<1:Math.abs(u)<1&&Math.abs(v)<1};
const known=(x,z)=>{for(const k in AT){const a=AT[k];if(Math.hypot(x+TILE.o[0]-a[0],z+TILE.o[1]-a[1])<a[2])return k}return''};
function clear(x,z,yaw){for(let i=0;i<120;i++){const r=.8*Math.sqrt(i),t=i*2.4,a=x+Math.cos(t)*r,b=z+Math.sin(t)*r;if(cell(a,b)!==0||cell(a+1,b)===2||cell(a-1,b)===2||cell(a,b+1)===2||cell(a,b-1)===2||within(a,b)||W.cars.some(c=>!c.dyn&&Math.hypot(c.x-a,c.z-b)<(c.l>1?3.1:.9)))continue;return[a,b,yaw]}return[x,z,yaw]}
export const gateSpot=k=>{const a=AT[k||known(...GROUND.p.m)];return clear(a[3]-TILE.o[0],a[4]-TILE.o[1],a[5])};
// anybody set down inside a ground is set down at its gates instead. (saved: where you stood when you left; a ground that is open lets you stay)
export function away(x,z,saved){const k=within(x,z)?GROUND.p.gates.k:known(x,z);if(!k||saved&&k==='0_0'&&!live(k))return null;return gateSpot(k)}
/* ---------- the gates: steel bars and a plate that says when, hung in pairs; or a pair of plain doors ---------- */
let own0=null,cur=null,curG=null,L=[],mesh=[],shapes=null,open=null,wait=0,own=0,cry=9,npcs=null;
// a ground hands over its ways in: ends a and b, height h, door 1 for solid ones; box: how far its stands reach from the centre spot, along the pitch and across it
export function gates(k,l,col,box,round=0){const p=GROUND.p,m=p.m,q=v=>[v[0]-m[0],v[1]-m[1]];l=l.filter(g=>Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1])>.3);p.gates={k,L:l.map(g=>({...g,a:q(g.a),b:q(g.b)})),col,box,round};own0=p}
function down(){for(const o of mesh){o.removeFromParent();o.geometry=null}for(const s of shapes||[])for(const g of s)g&&g.dispose();for(const g of L){const i=W.cars.indexOf(g.c);if(i>=0){W.cars.splice(i,1)}for(const[x,z,k]of g.p)paintCell(x,z,k)}mesh=[];shapes=null;L=[];open=null;cur=null}
const foot=g=>Math.min(H(...g.a),H(...g.b));
function hangAll(p){down();cur=p;curG=p.gates;if(!curG.L.length)return;const m=p.m,G=p.gates;L=G.L.map(g=>({...g,a:[g.a[0]+m[0],g.a[1]+m[1]],b:[g.b[0]+m[0],g.b[1]+m[1]]}));for(const g of L)g.y=foot(g);
  const parts=o=>{const B=[],P=[];for(const g of L){const D=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1]),u=[(g.b[0]-g.a[0])/D,(g.b[1]-g.a[1])/D],c=[(g.a[0]+g.b[0])/2,(g.a[1]+g.b[1])/2],i=(m[0]-c[0])*-u[1]+(m[1]-c[1])*u[0]>0?1:-1,h=g.h||2.7,y=g.y;
    for(const[p,s]of[[g.a,1],[g.b,-1]]){const d=o?[-u[1]*i,u[0]*i]:[u[0]*s,u[1]*s],w=D/2-.03,yaw=Math.atan2(-d[1],d[0]),box=(x0,x1,y0,y1,t=.03)=>{const q=new THREE.BoxGeometry(x1-x0,y1-y0,t).translate((x0+x1)/2,(y0+y1)/2,0).rotateY(yaw).translate(p[0],y,p[1]);q.deleteAttribute('uv');B.push(q)};
      if(D>1.6&&!g.door)box(-.06,.06,-.4,h+.12,.12);if(g.door){box(.02,w,.07,h,.06);box(w-.16,w-.13,.95,1.25,.14);continue}
      box(.02,w,.10,.16,.05);box(.02,w,h*.46,h*.46+.05,.05);box(.02,w,h-.16,h-.10,.05);const n=Math.max(2,Math.round(w/.125));for(let k=0;k<=n;k++){const t=.03+(w-.06)*k/n;box(t-.011,t+.011,.06,h,.022)}
      if(w>1.2)for(const f of[1,-1]){const q=new THREE.PlaneGeometry(1.16,.40).translate(0,0,.045);q.rotateY(yaw+(f>0?0:Math.PI)).translate(p[0]+d[0]*w*.5,y+1.62,p[1]+d[1]*w*.5);P.push(q)}}}
    return[mergeGeometries(B),P.length?mergeGeometries(P):null]};
  shapes=[parts(0),parts(1)];mesh=[new THREE.Mesh(shapes[0][0],bars(G.col))];if(shapes[0][1])mesh.push(new THREE.Mesh(shapes[0][1],plate()));
  mesh.forEach((o,i)=>{o.castShadow=!i;o.receiveShadow=true;o.matrixAutoUpdate=false;X.scene.add(o)});
  // what stops you, both ways, and what tells everybody else to walk round
  for(const g of L){const D=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1]),u=[(g.b[0]-g.a[0])/D,(g.b[1]-g.a[1])/D];g.c={x:(g.a[0]+g.b[0])/2,z:(g.a[1]+g.b[1])/2,ux:u[0],uz:u[1],l:D/2+.12,w:.12};g.p=[];for(let t=0;t<=D;t+=.4){const p=[g.a[0]+u[0]*t,g.a[1]+u[1]*t];g.p.push([p[0],p[1],cell(...p)])}}
  hang(false);full.value=on()}
let barM=null,plateM=null;const bars=c=>{barM||=dress(new THREE.MeshStandardMaterial({roughness:.5}),{key:'gatebar'});barM.color.setRGB(...c);return barM};
function plate(){if(plateM)return plateM;const c=document.createElement('canvas');c.width=512;c.height=176;const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#f1f0ea';x.fillRect(0,0,256,88);x.fillStyle='#14161a';x.fillRect(0,0,256,40);x.textAlign='center';x.textBaseline='middle';x.font='800 32px "Barlow Condensed","Arial Narrow",Arial';x.fillText('Match days only',128,65);x.fillStyle='#fff';x.fillText('NO ENTRY',128,22);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return plateM=dress(new THREE.MeshStandardMaterial({map:t,roughness:.5}),{key:'gateplate'})}
function hang(o){if(o===open)return;open=o;mesh.forEach((m,i)=>m.geometry=shapes[o?1:0][i]);for(const g of L){if(o)g.c.fy=1e6;else delete g.c.fy;for(const[x,z,k]of g.p)paintCell(x,z,o?k:2)}}
export const isOpen=()=>open;
function gateTick(dt){const p=GROUND.p,G=p&&p.gates;if(!G||!X.scene){if(cur)down();return}if(W.room)return;if(X.job&&X.job.g.id==='hame')base=0;
  const d=Math.hypot(p.m[0]-PL.x,p.m[1]-PL.z);if(cur!==p||curG!==G||wait<=0&&L.some(g=>Math.abs(foot(g)-g.y)>.15)){if(d<340||cur)hangAll(p);else return}
  const o=live(G.k),f=full.value;if(f!==o)full.value=o>f?Math.min(o,f+dt*.4):Math.max(o,f-dt*.4);
  if((wait-=dt)>0)return;wait=.25;if(!L.length)return;for(const g of L)if(!W.cars.includes(g.c))W.cars.push(g.c);
  const J=X.job,want=within(PL.x,PL.z)||!(o&&G.k==='0_0')&&(G.k==='0_0'||!!(J&&(J.m&&within(...J.m)||(J.t||[]).some(t=>t&&within(t.x,t.z))))||!!(npcs&&npcs.some(n=>within(n.x,n.z))));hang(want);
  // what comes over the roofs while it is on
  const v=o?Math.round(.46*Math.max(0,1-Math.max(0,d-70)/210)*25)/25:0;if(!X.floor||X.floor===own||v>X.floor)X.floor=own=v;else own=0;
  if(v>.05&&X.on&&!X.talk&&(cry-=.25)<0){cry=14+R()*22;S.cheer(v*(.5+R()*.5),0)}}
// (a worker that builds one block of the city hangs nothing)
if(!Q.has('block')){import('./plug.js').then(P=>P.always.push(gateTick)).catch(()=>{});import('./jobs.js').then(J=>npcs=J.npcs).catch(()=>{})}
