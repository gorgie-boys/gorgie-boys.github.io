// Match-day jobs: five people with something for you to do, money, kit to buy, and a save that remembers it all.
import * as THREE from 'three';
import {W,H,cell,footY,rayWall} from './world.js';
import {Person} from './people.js';
import * as P from './paint.js';
import * as S from './sound.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),R=Math.random,KEY='gorgie-boys-1';
export const SV={quid:0,up:{can:0,legs:0,fists:0,tyres:0},done:{},best:{},set:{vol:.8,sens:1,q:'auto'},hearts:[],score:0,ko:0};
export const KIT={can:['Bigger can','Paint lasts longer',[20,45,80]],legs:['Better trainers','More puff for running and fighting',[20,45,80]],fists:['Boxing lessons','Harder punches',[25,50,90]],tyres:['Racing tyres','Faster on the bike',[25,50,90]]};
export function loadSave(){try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d)for(const k in SV)if(d[k]!==undefined)SV[k]=typeof SV[k]==='object'&&!Array.isArray(SV[k])?{...SV[k],...d[k]}:d[k]}catch{}return SV}
export function save(){if(C&&C.test)return;try{localStorage.setItem(KEY,JSON.stringify(SV))}catch{}}
export const wipe=()=>{try{localStorage.removeItem(KEY)}catch{}};
export function buy(k){const l=SV.up[k],c=KIT[k][2][l];if(c===undefined||SV.quid<c)return false;SV.quid-=c;SV.up[k]++;save();return true}
let C;export let job=null;const givers=[];
/* people with work for you: name, look, corner, and what they say */
const PEOPLE=[
 {id:'scarves',who:'Big Shug',at:[-96,137],body:'Male_Adult_09',title:'Scarves for the lads',say:'Drop these scarves off before kick-off. Take your bike.',pay:20},
 {id:'thief',who:'Wee Isla',at:[-10,118],body:'Male_Adult_10',title:'Stop, thief!',say:'A Hibs fan has nicked our flag. Catch him!',pay:25},
 {id:'guard',who:'Auld Tam',at:[-190,165],body:'Male_Adult_11',title:'Hold the wall',say:'They are coming for my wall. Three lots of them.',pay:30},
 {id:'big',who:'Deek',at:[70,92],body:'Male_Adult_20',title:'The big yin',say:'One giant heart, in one go. Fat cap, steady hand.',pay:30},
 {id:'derby',who:'The Kitman',at:[60,60],body:'Male_Adult_17',title:'Derby day',say:'Paint the biggest heart in Gorgie while they try to stop you.',pay:100,need:4}];
const spot=(x,z)=>{for(let r=0;r<40;r+=.8)for(let a=0;a<6.28;a+=.5){const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(cell(X,Z)!==0||!C.streetAt(X,Z))continue;let ok=true;for(let b=0;b<6.28;b+=.8)if(cell(X+Math.cos(b)*1.1,Z+Math.sin(b)*1.1)===2)ok=false;if(W.cars.some(c=>!c.dyn&&Math.hypot(c.x-X,c.z-Z)<1.6))ok=false;if(ok)return[X,Z]}return[x,z]};
export function initJobs(ctx){C=ctx;for(const p of PEOPLE){const[x,z]=spot(...p.at),g={...p,x,z};givers.push(g)}for(const h of SV.hearts.slice(0,14)){const hit=rayWall({x:h.x+h.nx*1.2,y:h.y,z:h.z+h.nz*1.2},{x:-h.nx,y:0,z:-h.nz},2.2);if(!hit)continue;let p;for(let t=0;t<1;t+=.0022)p=P.heartStroke(hit,t,h.sz,'hearts',1.24);p.heart();p.team='hearts';P.newStroke();C.claim(h.st,p)}C.PL.score=SV.score;C.PL.ko=SV.ko;C.PL.up=SV.up}
export function remember(claims){SV.hearts=Object.entries(claims).map(([st,p])=>({st,x:p.px,z:p.pz,y:p.box?p.box.y:p.y,nx:p.s.nx,nz:p.s.nz,sz:Math.max(.8,Math.min(1.9,p.box?p.box.size:1.4))}));SV.score=C.PL.score;SV.ko=C.PL.ko;save()}
const nDone=()=>PEOPLE.filter(p=>p.id!=='derby'&&SV.done[p.id]).length,open=g=>!g.need||nDone()>=g.need;
/* where to go next, for the marker and the map */
export function targets(){const o=[];if(job){for(const t of job.t)o.push({...t,main:1})}else for(const g of givers)if(open(g))o.push({x:g.x,z:g.z,y:2.35,label:g.who,done:!!SV.done[g.id]});return o}
export const nearGiver=()=>!job&&givers.find(g=>open(g)&&Math.hypot(g.x-C.PL.x,g.z-C.PL.z)<3.2);
const line=()=>job?job.line+(job.time<900?`  ${Math.max(0,Math.ceil(job.time))}s`:''):'';
export const status=()=>job?{title:job.g.title,line:line(),low:job.time<10}:null;
function walkable(n){return C.nodes.filter(k=>cell(k.x,k.z)===1)}
let used=null;function facade(x,z,min,max,long=0){let b=null,bs=1e9;for(const s of new Set([...W.segs.values()].flat())){if(!s.fr||s.L<2.6+long||!s.ar)continue;for(let u=1.3+long/2;u<s.L-1.3-long/2;u+=.7){const X=s.ax+s.dx*u,Z=s.az+s.dz*u,d=Math.hypot(X-x,Z-z);if(d<min||d>max||(used&&Math.hypot(X-used.x,Z-used.z)<14))continue;const g=H(X+s.nx,Z+s.nz),w=.75+long/2;if(cell(X+s.nx*1.8,Z+s.nz*1.8)!==0||s.ar.some(a=>/glass|door|paint|sign/.test(a[5])&&a[0]<u+w&&a[1]>u-w&&a[2]<g+2.3&&a[3]>g+.5))continue;const sc=d+(R()*30);if(sc<bs){bs=sc;b={s,u,y:g+1.5,x:X,z:Z}}}}return b}
export function start(g){if(job)return;S.good();const J=job={g,t:[],time:999,line:'',st:0};const PL=C.PL;
  if(g.id==='scarves'){const all=walkable();let x=g.x,z=g.z;J.pts=[];for(let i=0;i<6;i++){const c=all.filter(k=>{const d=Math.hypot(k.x-x,k.z-z);return d>55&&d<130&&!J.pts.some(q=>Math.hypot(q.x-k.x,q.z-k.z)<60)});if(!c.length)break;const k=c[Math.floor(R()*c.length)];J.pts.push({x:k.x,z:k.z});x=k.x;z=k.z}J.time=14+J.pts.reduce((a,p,i)=>a+Math.hypot(p.x-(i?J.pts[i-1].x:g.x),p.z-(i?J.pts[i-1].z:g.z)),0)/5.6;J.full=J.time}
  if(g.id==='thief'){const k=C.nodes.filter(n=>{const d=Math.hypot(n.x-g.x,n.z-g.z);return d>14&&d<34}).sort(()=>R()-.5)[0]||C.nodes[0];const f=J.f=new C.Fan('hibs',k.x,k.z,-1);f.state='flee';f.thief=1;f.hp=f.max=60;f.node=k;f.off=0;J.time=80}
  if(g.id==='guard'){const h=facade(g.x,g.z,3,60)||facade(g.x,g.z,1,160);J.h=h;let p;for(let t=0;t<1;t+=.0022)p=P.heartStroke({s:h.s,u:h.u,y:h.y},t,1.4,'hearts',1.24);p.heart();p.team='hearts';P.newStroke();J.p=p;J.wave=0;J.gap=4;J.hp=100;J.time=999}
  if(g.id==='big'||g.id==='derby'){const h=g.id==='derby'?facade(70,30,0,140,1.6)||facade(g.x,g.z,2,160,1):facade(g.x,g.z,3,90,1.2)||facade(g.x,g.z,2,120,.6);J.h=used=h;J.size=g.id==='derby'?1.75:1.55;J.time=g.id==='derby'?120:75;J.gap=6;PL.can=100}
  C.banner(g.title,g.say,3.4)}
export function end(win,why){const J=job;if(!J)return;job=null;for(const f of[...C.fans])if(f.crew===-1||f.jobbed)f.thief=0,f.jobbed=0,f.state==='down'||(f.state='flee',f.t=0);
  if(win){const first=!SV.done[J.g.id],pay=first?J.g.pay:Math.round(J.g.pay*.5);SV.quid+=pay;SV.done[J.g.id]=(SV.done[J.g.id]||0)+1;C.PL.score+=pay*10;S.cheer(J.g.id==='derby'?1:.6);confetti(J.g.id==='derby'?700:260);C.banner(J.g.id==='derby'?'Gorgie is ours!':'Job done',`£${pay} from ${J.g.who}. ${J.g.id==='derby'?'The whole street is singing.':first&&nDone()===4&&!SV.done.derby?'The Kitman wants a word at Tynecastle.':'Press Esc to spend it.'}`,J.g.id==='derby'?7:4);save()}
  else{S.bad();C.banner('No luck',why||'Go back and try again.',3)}C.hud()}
// a heart was just finished somewhere
export function heartDone(p,q){const J=job;if(!J||!J.size||!J.h)return;if(Math.hypot(p.px-J.h.x,p.pz-J.h.z)>5){C.toast('Nice, but wrong wall');return}if(p.box.size<J.size*.93){C.toast(`Bigger! That was ${(p.box.size*3.28).toFixed(1)} feet, he wants ${(J.size*.93*3.28).toFixed(1)}`);return}end(true)}
export function tickJobs(dt,time){const PL=C.PL;
  for(const g of givers){const d=Math.hypot(g.x-PL.x,g.z-PL.z);if(d<75&&!g.p){g.p=new Person(g.body,'hearts',C.scene);g.p.root.position.set(g.x,H(g.x,g.z),g.z)}if(g.p){g.p.root.visible=d<75&&open(g);if(d<75&&open(g)){const a=Math.atan2(PL.x-g.x,PL.z-g.z);g.y=g.y??a;const e=(a-g.y+Math.PI*9)%(Math.PI*2)-Math.PI;if(d<12)g.y+=e*Math.min(1,dt*3);g.p.root.rotation.y=g.y;g.p.play(d<9&&!job?'taunt':'idle',.8);g.p.update(dt,null,null)}}}
  const J=job;if(!J)return;if(PL.down>0){end(false,'You got knocked down.');return}J.time-=dt;const id=J.g.id;
  if(id==='scarves'){const p=J.pts[J.st];J.t=[{x:p.x,z:p.z,y:1.7,label:`Scarf ${J.st+1} of ${J.pts.length}`}];J.line=`Drop off scarf ${J.st+1} of ${J.pts.length}`;if(Math.hypot(p.x-PL.x,p.z-PL.z)<5){J.st++;S.bell();C.toast('Delivered');if(J.st>=J.pts.length){const t=J.full-J.time;SV.best.scarves=Math.min(SV.best.scarves||1e9,t);end(true);return}}if(J.time<=0)end(false,'Too slow. Kick-off waits for nobody.')}
  if(id==='thief'){const f=J.f;J.t=[{x:f.x,z:f.z,y:2.2,label:'Thief'}];J.line='Catch the thief';J.near=f.d<1.9?(J.near||0)+dt:0;if(J.near>.22&&f.state!=='down'){const dx=f.x-PL.x,dz=f.z-PL.z,l=Math.hypot(dx,dz)||1;S.hit(0,1.2);f.hit(200,dx/l,dz/l,5);C.toast('Got him!')}if(f.state==='down'){end(true);return}if(!C.fans.includes(f)||J.time<=0){end(false,'He got away with it.');return}if(f.d>12&&J.time<62)f.tired=1}
  if(id==='guard'){const h=J.h,x=h.x+h.s.nx,z=h.z+h.s.nz,far=Math.hypot(x-PL.x,z-PL.z);J.t=[{x:h.x,z:h.z,y:2.6,label:`Wall ${Math.round(J.hp)}%`}];const live=C.fans.filter(f=>f.jobbed&&f.state!=='down'&&f.state!=='flee');J.line=J.wave?`Lot ${J.wave} of 3: ${live.length} left`:'Get to the wall';
    if(!J.wave&&far>12)return;if(!live.length){J.gap-=dt;if(J.gap<=0){if(J.wave===3){end(true);return}J.wave++;J.gap=4;const c=C.nodes.filter(k=>{const d=Math.hypot(k.x-x,k.z-z);return d>14&&d<55}).sort(()=>R()-.5)[0];if(c)for(let i=0;i<J.wave+1;i++){const f=new C.Fan(J.wave%2?'hibs':'celtic',c.x+i*.8,c.z+R(),-1);f.node=c;f.off=0;f.jobbed=1;f.state='chase';f.keen=1;f.t=0;f.lost=-60}C.toast('Here they come!',1)}}
    for(const f of live)if(Math.hypot(f.x-x,f.z-z)<3.4&&far>5)J.hp-=dt*7;if(far>30)J.hp-=dt*3;if(J.hp<=0){P.scrub(J.p,'hibs');end(false,'They got the wall. Stay closer to it.')}}
  if(J.size){const h=J.h;J.t=[{x:h.x+h.s.nx*.3,z:h.z+h.s.nz*.3,y:2.8,label:id==='derby'?'The derby wall':'Deek\'s wall'}];const d=Math.hypot(h.x-PL.x,h.z-PL.z);J.line=d>7?'Get to the wall':`Paint a heart ${(J.size*.93*3.28).toFixed(1)} feet across`;
    if(id==='derby'&&d<14){J.gap-=dt;if(J.gap<0){J.gap=17;const c=C.nodes.filter(k=>{const e=Math.hypot(k.x-h.x,k.z-h.z);return e>16&&e<60}).sort(()=>R()-.5)[0];if(c&&C.fans.length<7)for(let i=0;i<2;i++){const f=new C.Fan(i?'hibs':'celtic',c.x+i,c.z,-1);f.node=c;f.off=0;f.jobbed=1;f.state='chase';f.t=0;f.lost=-40}}}
    if(J.time<=0)end(false,'Out of time.')}}
/* maroon and white paper */
let cf,cN=700,cp=[],cl0=0;const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
export function confetti(n){if(!cf){cf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.05,.035),new THREE.MeshStandardMaterial({side:2,roughness:.6}),cN);cf.frustumCulled=false;C.scene.add(cf)}cp=[];for(let i=0;i<Math.min(n,cN);i++){const a=R()*6.28,r=1+R()*7;cp.push([C.PL.x+Math.cos(a)*r,footY(C.PL.x,C.PL.z)+4+R()*5,C.PL.z+Math.sin(a)*r,R()*6,R()*6,1+R()*3,R()*6]);cf.setColorAt(i,new THREE.Color(...(i%3?[.32,.012,.04]:[.8,.78,.74])))}cf.count=cp.length;cf.instanceColor.needsUpdate=true;cf.visible=true;cl0=9}
export function tickConfetti(dt){if(!cf||cl0<=0)return;cl0-=dt;cp.forEach((p,i)=>{const g=H(p[0],p[2])+.02;if(p[1]>g){p[1]-=dt*(.9+p[5]*.12);p[0]+=Math.sin(p[6]+p[1]*2.1)*dt*.6;p[2]+=Math.cos(p[6]+p[1]*1.7)*dt*.6;p[3]+=dt*p[5]*2;p[4]+=dt*p[5]}else{p[3]=1.57;p[4]=0}M4.makeRotationFromQuaternion(Q.setFromEuler(E.set(p[3],p[4],p[6])));M4.setPosition(p[0],Math.max(p[1],g),p[2]);cf.setMatrixAt(i,M4)});cf.instanceMatrix.needsUpdate=true;if(cl0<=0)cf.visible=false}
