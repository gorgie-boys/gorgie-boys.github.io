// The Esplanade, outside the Castle gate: a piper playing for coins, a ring of folk listening, a guide with a party round them, people taking each other's picture and a queue at the bridge.
// All of them have places of their own and are there every day. The piper is the one from the bandstand (festacts1.js), fetched when you come near and let go when you leave.
import {X,PL} from './state.js';
import {T as TILE} from './tile.js';
import {W} from './world.js';
import {more} from './folk.js';
import {Person,ready,need} from './people.js';
import {always} from './plug.js';
import {footY} from './world.js';
import {PHN} from './few.js';
// everything in metres of the whole city, from the middle of the Castle's own map
const CX=2215,CZ=-1158,NAME='Male_Adult_13',P={x:CX+2,z:CZ+19.5,yaw:1.15};
const LOOK={hair:[.05,.03,.02],hm:.8,pat:0,sc:0,a:[.012,.013,.015],am:1,b:[.012,.013,.015],bm:1,bot:[.012,.013,.015]};
const GAZE=['photo','lookabout','pocket','photo','cross','photo'],HEAR=['stand','photo','idle','cross','clap','stand'],WAIT=['wait','text','pocket','lookabout','talk'];
// [x, z, which way, what they do, 1: only where there is room for them (a computer)]
const L=[];{const add=(x,z,yaw,does,big=0)=>L.push([CX+x,CZ+z,yaw,does,big]);
  // round the piper
  [[-.95,4.6],[-.45,4.1],[.12,4.8,1],[.55,4.3],[1.1,4.9,1],[-.2,6.0,1],[.33,5.9,1]].forEach(([a,r,b])=>{const x=P.x-CX+Math.sin(P.yaw+a)*r,z=P.z-CZ+Math.cos(P.yaw+a)*r;add(x,z,Math.atan2(P.x-CX-x,P.z-CZ-z),HEAR,b)});
  // the guide, back to the Castle, and the party
  const gx=19,gz=43,gy=1.45;add(gx,gz,gy,['talk']);[[-1.0,2.4],[-.6,3.1],[-.2,2.3],[.2,3.2],[.62,2.5],[1.05,3.0],[-.42,4.1,1],[.45,4.2,1],[0,4.4,1]].forEach(([a,r,b])=>{const x=gx+Math.sin(gy+a)*r,z=gz+Math.cos(gy+a)*r;add(x,z,Math.atan2(gx-x,gz-z)+a*.15,b?GAZE:['stand','lookabout','cross','photo','idle'],b)});
  // the Castle gets its picture taken
  for(const[x,z,y,b]of[[8,50,-1.4],[8.9,49.4,-1.55],[34,31,-1.2],[34.8,30.4,-1.3,1],[46,45,-1.5],[60,20,-1.25,1],[61,20.6,-1.35,1],[27,14,-1.0]])add(x,z,y,GAZE,b);
  // and one of us in front of it
  add(-9,33,1.5,['stand','laugh']);add(-9.2,34,1.5,['stand','laugh'],1);add(-5.6,33.4,-1.6,['photo']);
  // waiting at the bridge
  [[-20.6,42.2],[-19.2,42.5],[-18.3,41.7,1],[-16.9,42.6],[-15.5,42.2],[-14.2,42.8,1],[-12.9,42.1,1]].forEach(([x,z,b])=>add(x,z,-1.65+(b||0)*.25,WAIT,b))}
more.push(put=>{const ox=TILE.o[0],oz=TILE.o[1];if(Math.hypot(CX+20-ox-PL.x,CZ+35-oz-PL.z)>150)return;for(const[x,z,yaw,does,big]of L)if(!big||!PHN)put('meet',x-ox,z-oz,yaw,{does,must:1,stay:1,g:1})});
let act=null,M=null,asked=0,made=0;
function away(){if(!act)return;try{M.piper.far(act)}catch(e){/* no sound desk */}if(act.h.p)act.h.p.dispose();if(act.solid){const i=W.cars.indexOf(act.solid);if(i>=0)W.cars.splice(i,1)}act=null}
always.push(function piperTick(dt){const x=P.x-TILE.o[0],z=P.z-TILE.o[1],d=Math.hypot(x-PL.x,z-PL.z);if(d>150||W.room){away();return}
  if(!M){if(d<130&&!asked){asked=1;need(NAME);import('./festacts1.js').then(m=>{M=m}).catch(()=>0)}return}
  if(d>110||dt<=0)return;need(NAME);
  if(!act){if(!ready(NAME))return;const p=new Person(NAME,null,X.scene,true,false,LOOK);p.wearing(LOOK,.05);p.sh=0;p.root.position.set(x,footY(x,z),z);p.root.rotation.y=P.yaw;p.play('idle');p.update(.01);p.root.updateMatrixWorld(true);
    act={x,z,yaw:P.yaw,r:1.5,d,t:made*37%80,h:{p,on:true},pu:-1,sayT:1};made++;act.solid={x,z,ux:Math.cos(P.yaw),uz:-Math.sin(P.yaw),l:.24,w:.22};W.cars.push(act.solid)}
  const p=act.h.p;act.d=d;if(act.x!==x||act.z!==z){act.x=x;act.z=z;act.solid.x=x;act.solid.z=z;p.root.position.set(x,footY(x,z),z)}
  // far off, or behind you, he moves in longer steps
  act.owed=(act.owed||0)+dt;const bk=d>9&&(x-PL.x)*Math.sin(PL.yaw)+(z-PL.z)*Math.cos(PL.yaw)>0;if(act.owed<(bk?.054:d>30?.035:0))return;
  const g=p.lod[d<14?0:d<34?1:2];if(p.mesh.geometry!==g)p.mesh.geometry=g;p.mesh.castShadow=d<24;act.t+=act.owed;const k=act.owed;act.owed=0;M.piper.tick(act,k)});
