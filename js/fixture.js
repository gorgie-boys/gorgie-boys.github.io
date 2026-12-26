// Is there a match on? With none the stands are empty, the gates are shut and a cab sets you down outside them. With one they are full, you hear it from the street, and nobody gets on the grass.
// Whoever has business inside opens the gate for you: somebody waiting there to talk to you, or a job that ends on the centre spot.
import * as THREE from 'three';
import {mergeGeometries} from '../vendor/jsm/utils/BufferGeometryUtils.js';
import {PL,X,R} from './state.js';
import {W,H,cell,paintCell} from './world.js';
import {T as TILE} from './tile.js';
import {GROUND} from './stadium.js';
import {SV} from './save.js';
import {dress} from './render.js';
import * as S from './sound.js';
export const full={value:0};// the share of the crowd that has turned up: terrace.js draws it
let base=0,L=[],mesh=null,G2=null,open=null,wait=0,own=0,cry=9,npcs=null,hung=0;
// Gorgie: the day the story starts on is derby day. Once that is won there is a game on a Wednesday, a Saturday and a Sunday
const Q=typeof location==='undefined'?null:new URLSearchParams(location.search);// (?test&match=0: a quiet day, to look at)
export const today=()=>TILE.k!=='0_0'?0:Q&&Q.has('test')&&Q.has('match')?+Q.get('match'):!SV.done.derby||[0,3,6].includes(new Date().getDay())?1:0;
export const matchDay=()=>base;
export const on=()=>{const j=X.job&&X.job.g&&X.job.g.id;return TILE.k==='murrayfield'?j==='rugby'?1:0:TILE.k==='0_0'?j==='hame'?0:j==='derby'?1:base:0};
const inn=(x,z)=>!!(GROUND.p&&GROUND.in&&GROUND.in(x,z));
// outside the turnstiles, looking at them
export function gateSpot(){if(TILE.k==='murrayfield')return clear(200.7,25.4,1.258);const s=GROUND.F.find(s=>s.main)||GROUND.F.find(s=>/West/.test(s.name));if(!s)return null;const p=s.P((s.u0+s.u1)/2,s.v1+(s.main?10:6));return clear(p[0],p[1],Math.atan2(s.V[0],s.V[1]))}
function clear(x,z,yaw){for(let i=0;i<120;i++){const r=.8*Math.sqrt(i),t=i*2.4,a=x+Math.cos(t)*r,b=z+Math.sin(t)*r;if(cell(a,b)!==0||cell(a+1,b)===2||cell(a-1,b)===2||cell(a,b+1)===2||cell(a,b-1)===2||inn(a,b)&&TILE.k!=='easter-road'||W.cars.some(c=>!c.dyn&&Math.hypot(c.x-a,c.z-b)<(c.l>1?3.1:.9)))continue;return[a,b,yaw]}return[x,z,yaw]}
// anybody set down inside a ground is set down at its gates instead. (saved: where you stood when you left; an open ground lets you stay)
export function away(x,z,saved){if(!GROUND.p||!(inn(x,z)&&(TILE.k!=='easter-road'||pen(x,z))))return null;if(saved&&TILE.k==='0_0'&&!on())return null;return gateSpot()}
// Easter Road's own land runs out to the street: inside means among the stands
function pen(x,z){let a=1e9,b=-1e9,c=1e9,d=-1e9;if(!GROUND.F.length)return true;for(const s of GROUND.F)for(const[u,v]of[[s.u0,s.v1],[s.u1,s.v1]]){const[p,q]=GROUND.at(...s.P(u,v));a=Math.min(a,p);b=Math.max(b,p);c=Math.min(c,q);d=Math.max(d,q)}const[p,q]=GROUND.at(x,z);return p>a&&p<b&&q>c&&q<d}
const within=(x,z)=>inn(x,z)&&(TILE.k!=='easter-road'||pen(x,z));
/* ---------- the gates: steel bars and a plate that says when, hung in pairs; or a pair of plain doors ---------- */
export function gates(scene,l,col){l=l.filter(g=>Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1])>.3);if(!l.length)return;L=l;open=null;own=0;full.value=0;base=today();
  const m=GROUND.p.m,parts=o=>{const B=[],P=[];for(const g of L){const D=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1]),u=[(g.b[0]-g.a[0])/D,(g.b[1]-g.a[1])/D],c=[(g.a[0]+g.b[0])/2,(g.a[1]+g.b[1])/2],i=(m[0]-c[0])*-u[1]+(m[1]-c[1])*u[0]>0?1:-1,h=g.h||2.7,y=g.y??Math.min(H(...g.a),H(...g.b));
    for(const[p,s]of[[g.a,1],[g.b,-1]]){const d=o?[-u[1]*i,u[0]*i]:[u[0]*s,u[1]*s],w=D/2-.03,yaw=Math.atan2(-d[1],d[0]),box=(x0,x1,y0,y1,t=.03)=>{const q=new THREE.BoxGeometry(x1-x0,y1-y0,t).translate((x0+x1)/2,(y0+y1)/2,0).rotateY(yaw).translate(p[0],y,p[1]);q.deleteAttribute('uv');B.push(q)};
      if(D>1.6)box(-.06,.06,-.4,h+.12,.12);if(g.door){box(.02,w,.01,h,.06);box(w-.16,w-.13,.95,1.25,.14);continue}
      box(.02,w,.10,.16,.05);box(.02,w,h*.46,h*.46+.05,.05);box(.02,w,h-.16,h-.10,.05);const n=Math.max(2,Math.round(w/.125));for(let k=0;k<=n;k++){const t=.03+(w-.06)*k/n;box(t-.011,t+.011,.06,h,.022)}
      if(w>1.2)for(const f of[1,-1]){const q=new THREE.PlaneGeometry(1.16,.40).translate(0,0,.045);q.rotateY(yaw+(f>0?0:Math.PI)).translate(p[0]+d[0]*w*.5,y+1.62,p[1]+d[1]*w*.5);P.push(q)}}}
    return[mergeGeometries(B),P.length?mergeGeometries(P):null]};
  const mat=dress(new THREE.MeshStandardMaterial({color:new THREE.Color(...col),roughness:.5}),{key:'gatebar'});G2=[parts(0),parts(1)];mesh=[new THREE.Mesh(G2[0][0],mat)];if(G2[0][1]){const c=document.createElement('canvas');c.width=512;c.height=176;const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#f1f0ea';x.fillRect(0,0,256,88);x.fillStyle='#14161a';x.fillRect(0,0,256,40);x.textAlign='center';x.textBaseline='middle';x.font='800 32px "Barlow Condensed","Arial Narrow",Arial';x.fillText('Match days only',128,65);x.fillStyle='#fff';x.fillText('NO ENTRY',128,22);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;mesh.push(new THREE.Mesh(G2[0][1],dress(new THREE.MeshStandardMaterial({map:t,roughness:.5}),{key:'gateplate'})))}
  for(const o of mesh){o.castShadow=o===mesh[0];o.receiveShadow=true;o.matrixAutoUpdate=false;scene.add(o)}
  // what stops you, both ways, and what tells everybody else to walk round
  for(const g of L){const D=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1]),u=[(g.b[0]-g.a[0])/D,(g.b[1]-g.a[1])/D];g.c={x:(g.a[0]+g.b[0])/2,z:(g.a[1]+g.b[1])/2,ux:u[0],uz:u[1],l:D/2+.12,w:.12};W.cars.push(g.c);g.p=[];for(let t=0;t<=D;t+=.4){const p=[g.a[0]+u[0]*t,g.a[1]+u[1]*t];g.p.push([p[0],p[1],cell(...p)])}}
  hang(false);full.value=on();if(!hung){hung=1;import('./plug.js').then(P=>P.always.push(gateTick));import('./jobs.js').then(J=>npcs=J.npcs)}}
function hang(o){if(o===open)return;open=o;mesh.forEach((m,i)=>m.geometry=G2[o?1:0][i]);for(const g of L){if(o)g.c.fy=1e6;else delete g.c.fy;for(const[x,z,k]of g.p)paintCell(x,z,o?k:2)}}
export const isOpen=()=>open;
function gateTick(dt){if(!L.length||!GROUND.p||!LOOKS.includes(TILE.k))return;if(X.job&&X.job.g.id==='hame')base=0;const o=on(),f=full.value;if(f!==o)full.value=o>f?Math.min(o,f+dt*.4):Math.max(o,f-dt*.4);
  if((wait-=dt)>0)return;wait=.25;const me=within(PL.x,PL.z),J=X.job,want=me||!o&&(TILE.k==='0_0'||!!(J&&(J.m&&within(...J.m)||(J.t||[]).some(t=>t&&within(t.x,t.z))))||!!(npcs&&npcs.some(n=>!n.gone&&within(n.x,n.z))));hang(want);
  // what comes over the roofs while it is on
  const m=GROUND.p.m,d=Math.hypot(m[0]-PL.x,m[1]-PL.z),v=W.room||!o?0:Math.round(.46*Math.max(0,1-Math.max(0,d-70)/210)*25)/25;if(!X.floor||X.floor===own||v>X.floor)X.floor=own=v;else own=0;
  if(v>.05&&X.on&&!X.talk&&(cry-=.25)<0){cry=14+R()*22;S.cheer(v*(.5+R()*.5),0)}}
const LOOKS=['0_0','easter-road','murrayfield'];
