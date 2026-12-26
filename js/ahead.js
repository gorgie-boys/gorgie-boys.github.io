// ?ahead: the streets round about, a block at a time, before you get there. When you come within REACH of a block that is not here yet, a worker (mason.js) builds it with the
// same build() that made this district; here its pieces are taken in a few at a time, out of sight, and when the last one is on the chip the block takes the place of
// the page's own rim there, from one picture to the next. Then its ground, walls and houses take over too (world.js, settleIn), and one can ride in. Blocks left a long
// way behind go again, and so does the district the page was opened in; both come back the same way.
import * as THREE from '../vendor/three.module.js';
import {later} from './people.js';
import {PL,X} from './state.js';
import {U} from './render.js';
import {W,OPEN,MAT,one,settleIn,clearOut,leftHome} from './world.js';
import {built,plots,home,square,plot,at as plotAt,moved,DX,DZ,RING,KEEP,SKIP,away} from './plots.js';
import {room,homeStands} from './city.js';
import {BK} from './bike.js';
import {begin as roamBegin,stand as roamStand,drop as roamDrop,follow,district,roam} from './roam.js';
import {blockIn,blockOut} from './claims.js';
import {GREEN,LAND} from './yard.js';
import {sig,parted} from './names.js';
import {coatFor} from './pack.js';
import {LITE} from './pix.js';
import {aimed} from './turn.js';
import {still,mix,mixed,reshade} from './cull.js';
import {take,letOut,tall,low} from './occlude.js';
import {letgo,sentOff} from './bricks.js';
import {CX,CZ} from './strip.js';
import {INDEX,T,fileFor,off} from './tile.js';
import * as KK from './stgiles.js';
import * as TP from './trip.js';
import {under9,noUnder} from './bridge.js';
import {cook} from './recipe.js';
import {hang} from './tram.js';
// ?ahead=2 lets two blocks come and no more; ?ahead=1:1_0 only blocks of that district
const REACH=260,ASK=/[?&]ahead=(\d+)(?::([-\w]+))?/.exec(location.search)||[0,0],MOST=+ASK[1]||1e9,ONLY=ASK[2],here=new Map(),bad=new Map();let busy=0,came=0,HB=null;
export const log={blocks:[],parted,gone:[],here,now:()=>NOW};

const NAMES=new Map(),named=q=>{let k=NAMES.get(q.id);if(k===undefined)NAMES.set(q.id,k=fileFor(q.x0+T.o[0],q.x1+T.o[0],q.z0+T.o[1],q.z1+T.o[1]));return k};
// where the next few seconds lead
const goal=()=>{const v=BK.on?Math.max(0,BK.v||0):Math.hypot(PL.vx||0,PL.vz||0),y=BK.on?BK.yaw:PL.yaw;return[PL.x-Math.sin(y)*Math.min(60,v*5),PL.z-Math.cos(y)*Math.min(60,v*5)]};
// the nearest block that is not here yet
function next(){const F=TP.focus();if(F){const b=nearest(F.x,F.z,F.x,F.z,TP.NEAR);if(!b)TP.ready([...bad].some(([id,t])=>t>performance.now()&&square(F.x,F.z).id===id));return b}return nearest(PL.x,PL.z,...goal(),REACH)}
function nearest(px,pz,gx,gz,d0){let best=null;const A=Math.floor((px-CX[0])/DX),B=Math.floor((pz-CZ[0])/DZ);for(let a=A-1;a<=A+1;a++)for(let b=B-1;b<=B+1;b++){
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const id=a+'_'+b+':'+i+'_'+j;if(here.has(id)||!a&&!b&&home.sq.has(id)||bad.get(id)>performance.now())continue;const q={x0:CX[i]+a*DX,x1:CX[i+1]+a*DX,z0:CZ[j]+b*DZ,z1:CZ[j+1]+b*DZ},d=Math.min(away(px,pz,q),away(gx,gz,q)+20);if(d<d0){q.id=id;const k=named(q);if(!k||ONLY&&k!==ONLY)continue;const dx=INDEX[k].o[0]-T.o[0],dz=INDEX[k].o[1]-T.o[1];d0=d;best={...q,k,a,b,i,j,box:[q.x0-dx,q.x1-dx,q.z0-dz,q.z1-dz],dx,dz}}}}return best}
// may one go there? Where a block stands, and on the rim of the page's own district, up to a few metres from its end
export const firm=(x,z)=>{const k=square(x,z).id,h=home.b;return plots.has(k)||home.on&&home.sq.has(k)&&!!h&&x>h[0]+9&&x<h[1]-9&&z>h[2]+9&&z<h[3]-9};
export function start(G){window.AHEAD=log;HB=home.b.slice();log.G=G;roam.home=home.k=T.k;roamBegin();X.roam=firm;X.trip=(t,C,old)=>TP.trip(t,G,C,old);import('./meter.js').then(m=>m.start(log));{const g=new THREE.BoxGeometry(),i=new THREE.InstancedMesh(g,plain,1);load(G.r,[new THREE.Mesh(g,plain),i]);i.dispose();g.dispose()}busy=1;ownSheets(G).then(()=>later((function*(){/* what was left out from the start: what the lists still say of it */for(const q of RING)if(SKIP.has(q.id))yield*dropOwn(G,q);SKIP.clear()})())).catch(e=>console.error(e)).then(()=>busy=0);
  setInterval(()=>{sheets9();if(!W.room&&!X.leaving){const k=district();if(k){log.into=[...(log.into||[]),k];G.into(k)}follow();kirkUp()}if(busy||W.room)return;const f=e=>{console.error(e);log.fail=String(e&&e.stack||e).slice(0,600)},F=TP.focus(),off9=q=>Math.min(away(PL.x,PL.z,q)*(F?1.35:1),F?away(F.x,F.z,q):1e9),far=[...here.values()].filter(q=>q.S&&off9(q)>KEEP).sort((p,q)=>off9(q)-off9(p))[0];
    if(far){busy=1;slowly(drop(G,far)).catch(f).then(()=>busy=0);return}
    if(home.on){const q=RING.filter(q=>home.sq.has(q.id)&&off9(q)>KEEP).sort((p,q)=>off9(q)-off9(p))[0];if(q||!home.sq.size){busy=1;slowly(q?dropOwn(G,q):leaveHome(G)).catch(f).then(()=>busy=0);return}}
    const n=came<MOST&&next();if(!n){const p=W.city.around&&W.city.around(PL.x,PL.z);if(p){busy=1;p.then(l=>{for(const m of l)still(m)}).catch(f).then(()=>busy=0)}return}
    here.set(n.id,n);came++;busy=1;bring(G,n).catch(e=>{f(e);log.blocks.at(-1).fail=log.fail;here.delete(n.id);bad.set(n.id,performance.now()+15000)}).then(()=>busy=0)},250)}

/* ---------- whose ground is under the wheels ---------- */
// people, cars, the bike and the grass are shaded by the sheets of the ground they stand on, and there is one set of those for all that moves: that of the block you are in.
// What stands still in the page's own district keeps the ones it was made with, in a copy of each paint
const HOLD=()=>[U.gb,U.hgt,U.openMap,U.dirMap,GREEN,OPEN,LAND];let MINE=null,NOW='';
async function ownSheets(G){const H=HOLD(),own=new Map(H.map(h=>[h,{value:h.value&&h.value.isVector4?h.value.clone():h.value}]));MINE=own;const swap=u=>{for(const k in u){const v=own.get(u[k]);if(v)u[k]=v}},by=new Map();
  G.scene.traverse(o=>{if(!o.isMesh||o.userData.rg===undefined||o.userData.noocc||Array.isArray(o.material))return;const m=o.material;if(!m.onBeforeCompile||!m.customProgramCacheKey||m.isShaderMaterial||m.type==='MeshBasicMaterial')return;(by.get(m)||by.set(m,[]).get(m)).push(o)});
  await later((function*(){const all=[];for(const[m,l]of by){const v=coatFor(m,null,swap);v.userData.packed=m.userData.packed;v.of=m.of||m;const one=new Map();for(const o of l){const k=!!o.isInstancedMesh+'|'+!!o.instanceColor+'|'+o.receiveShadow;if(!one.has(k))one.set(k,o)}
      for(const o of one.values()){const c=o.isInstancedMesh?new THREE.InstancedMesh(o.geometry,v,1):new THREE.Mesh(o.geometry,v);c.instanceColor=o.instanceColor||null;c.receiveShadow=o.receiveShadow;c.frustumCulled=false;c.dispose2=1;all.push([c,l,v]);mix(c)}yield 1}
    log.paints=by.size;for(let t=0;t<200&&!all.every(a=>mixed(a[0],G.r));t++)yield 1;let n=0;for(const[,l,v]of all){for(const o of l)o.material=v;if(++n%20===0)yield 1}log.ownSheets=n;/* (the way a paint finds its sheets lives as long as the paint does: what it need not hold on to is let go here) */by.clear();all.length=0})())}
function sheets9(){if(!MINE||W.room)return;const p=plotAt(PL.x,PL.z),id=p?p.id:'';if(id===NOW||id==='-')return;const q=p?here.get(id):null,s=p?q&&q.S&&q.S.own:MINE;if(!s)return;NOW=id;for(const h of HOLD()){const v=s.get(h);if(v)h.value=v.value}}

// indoors (St Giles', a pub) the page's walls, cars and heights are those of the room: whatever is being taken in or put away waits until you are out again
const outdoors=async()=>{while(W.room)await new Promise(f=>setTimeout(f,150))},
  // (it steps out of the queue meanwhile: the people in the room are waited for in the same one)
  slowly=async g=>{for(;;){let held=0,end;await later({next(){if(W.room){held=1;return{done:true}}const r=g.next();if(r.done)end=r.value;return r}});if(!held)return end;await outdoors()}};
// St Giles' has its door as long as the church stands, whichever district's file it was made from
const kirkUp=()=>{const f=off('castle'),on=built(407+f[0],-55+f[1],8);if(on===!!W.kirk)return;if(on)KK.prep();W.kirk=on?KK.door():null};

/* ---------- away again ---------- */
function*rid(G,l){const O=new Set(l),W9=W.lod;let k=0;for(const e of W9)if(!O.has(e[0]))W9[k++]=e;W9.length=k;for(const o of l)o.visible=false;letOut(O);if(G.csm.stale)G.csm.stale();yield 1;const seen=new Set();for(let i=0;i<l.length;i++){const o=l[i];o.removeFromParent();if(o.isInstancedMesh)o.dispose();if(!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose()}if(i%14===13)yield 1}}
function*drop(G,n){const S=n.S;here.delete(n.id);room(n.a,n.b,n.i,n.j,false);log.gone.push(n.id);yield*rid(G,S.meshes);const mine=(x,z)=>x>=n.x0&&x<n.x1&&z>=n.z0&&z<n.z1;plots.delete(n.id);moved();yield*clearOut(mine);low(n);const A=W.parked;let j=0;for(const a of A)if(!mine(a.x,a.z))A[j++]=a;A.length=j;
  noUnder(n.id);blockOut(mine);yield*roamDrop(n);let c=0;for(const p of S.paints){if(p.map&&S.signs.has(p.map))p.map.dispose();p.dispose();if(++c%20===0)yield 1}for(const v of new Set(S.own.values()))if(v.value&&v.value.isTexture)v.value.dispose();S.meshes=S.paints=S.geo=[]}
// a block of the district the page was opened in
function*dropOwn(G,q){home.sq.delete(q.id);moved();room(q.a,q.b,q.i,q.j,false);const l=[];G.scene.traverse(o=>{if((o.isMesh||o.isLine)&&o.userData.rg===q.id)l.push(o)});log.gone.push(q.id+' '+l.length);yield 1;yield*rid(G,l);const mine=(x,z)=>x>=q.x0&&x<q.x1&&z>=q.z0&&z<q.z1;yield*clearOut(mine);low(q);const A=W.parked;let j=0;for(const a of A)if(!mine(a.x,a.z))A[j++]=a;A.length=j;blockOut(mine);yield*roamDrop(q)}
// the last of it, when none of its blocks is left: what lies about in the strips round it, its sheets of the ground and the lists that were its own
function*leaveHome(G){home.on=false;moved();homeStands(false);const l=[];G.scene.traverse(o=>{if((o.isMesh||o.isLine)&&o.userData.rg!==undefined&&!o.userData.noocc&&!/\+$/.test(o.userData.rg))l.push(o)});log.gone.push('home '+l.length);yield*rid(G,l);const mine=(x,z)=>x>=HB[0]-400&&x<HB[1]+400&&z>=HB[2]-400&&z<HB[3]+400&&!plots.has(square(x,z).id);yield*clearOut(mine);const A=W.parked;let j=0;for(const a of A)if(!mine(a.x,a.z))A[j++]=a;A.length=j;noUnder(undefined);blockOut(mine);yield*roamDrop(null);
  // its sheets of the ground and its board of shop names: 40 MB that nothing asks for again (when its blocks come back they bring their own)
  sheets9();const H=new Set(HOLD().map(h=>h.value));for(const v of new Set(MINE.values()))if(v.value&&v.value.isTexture&&!H.has(v.value))v.value.dispose();if(MAT.sign&&MAT.sign.map)MAT.sign.map.dispose();leftHome()}

const cam=new THREE.OrthographicCamera(),dock=new THREE.Scene(),plain=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});dock.overrideMaterial=plain;dock.matrixWorldAutoUpdate=false;let tray=null;
// onto the chip without drawing any of it (many pieces share one shape: each shape is put back to what it was once)
function load(r,l){tray||=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});const n=new Map();for(const m of l){const g=m.geometry;if(!n.has(g)){n.set(g,g.drawRange.count);g.drawRange.count=0}}dock.children=l;const t=r.getRenderTarget();r.setRenderTarget(tray);r.render(dock,cam);r.setRenderTarget(t);for(const[g,c]of n)g.drawRange.count=c;dock.children=[]}
// every paint the page has, by its name or its looks
const KNOWN=new Map();function known(scene){const see=m=>{if(m&&m.isMaterial){m=m.of||m;const k=sig(m);if(!KNOWN.has(k))KNOWN.set(k,m)}};for(const k in MAT)see(MAT[k]);scene.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))see(m)})}
function bring(G,n){const L={...n,at:Math.round(performance.now()),from:[Math.round(PL.x),Math.round(PL.z)]},t0=performance.now(),mark=k=>L[k]=Math.round(performance.now()-t0),r=G.r,scene=G.scene,{dx,dz}=n;log.blocks.push(L);
  // (what took more than 15 ms of a picture is written down)
  const slow=L.slow=[],timed=(k,g)=>({next(){const t=performance.now(),v=g.next(),d=performance.now()-t;if(d>15)slow.push([k,Math.round(t-t0),Math.round(d)]);return v}}),then=(k,g)=>slowly(timed(k,g));
  return new Promise((ok,no)=>{const w=new Worker(`mason.js?test${LITE?'&lite':'&full'}${window.LD&&LD.phone?'&touch':''}&d=${n.k}&block=${n.box}&cut=${n.k}_${n.box.join('_')}`,{type:'module'});w.onerror=e=>{w.terminate();no(new Error('mason: '+e.message+' '+e.filename+':'+e.lineno))};
    const S={meshes:[],geo:[],paints:[],mb:0,signs:new Set()};
    w.onmessage=e=>{const m=e.data;if(m.fail||m.rej){w.terminate();no(new Error((m.fail||'')+(m.stack||'')+(m.rej||'')));return}if(m.font){L.font=m.font;return}if(m.truth){S.truth=m.truth;return}
      if(m.how){for(const i in m.how){const p=S.first.paints[i];if(m.how[i])try{KNOWN.set(p.s,cook(m.how[i],p.s,dx,dz))}catch(e){console.error('paint',p.s,e)}}then('sheets',sheets(S.first)).then(()=>{S.first=null;w.postMessage(1)},no);return}
      if(m.sheets){mark('built');L.worker=m.built;L.steps=m.steps;L.corners=m.corners;L.pieces=m.pieces;L.left=m.left;S.cars=m.cars;S.wires=m.wires;known(scene);const want=m.paints.map((p,i)=>KNOWN.has(p.s)?-1:i).filter(i=>i>=0);if(want.length){L.asked=want.map(i=>m.paints[i].s);S.first=m;w.postMessage({want});return}then('sheets',sheets(m)).then(()=>w.postMessage(1),no);return}
      if(m.last)w.terminate();then('pieces',pieces(m.send,m.bytes)).then(()=>{if(!m.last)w.postMessage(1);else{mark('onChip');then('paints',paints()).then(dry).then(()=>then('stand',stand())).then(outdoors).then(()=>{change();return then('firm',settleIn(S.plot=plot(n.id,n.k,n.box,dx,dz,S.truth),S.truth))}).then(()=>{mark('firm');tall(n,S.plot,S.truth.B);L.off=S.truth.off;under9(n.id,S.truth.under,dx,dz);n.truth=S.truth;S.truth=null;n.S=S;return then('town',roamStand(n))}).then(()=>{n.truth=null;const mine=(x,z)=>x>=n.x0&&x<n.x1&&z>=n.z0&&z<n.z1;blockOut(mine);return then('hearts',blockIn(mine))}).then(()=>then('sweep',sweep())).then(()=>{mark('swept');ok()}).catch(no)}},no)};
    // the block's own sheets of the ground, and every paint once more with those in it
    function*sheets(m){const s=m.sheets,like=(q,o)=>{const t=new THREE.DataTexture(q.a,q.w,q.h,o.format,o.type);t.magFilter=o.magFilter;t.minFilter=o.minFilter;t.unpackAlignment=o.unpackAlignment;t.needsUpdate=true;return sentOff(t)},own=S.own=new Map();
      const g=s.gb;own.set(U.gb,{value:new THREE.Vector4(g[0]+dx,g[1]+dx,g[2]+dz,g[3]+dz)});
      for(const[u,q]of[[[U.hgt],s.hgt],[[U.openMap],s.open],[[U.dirMap],s.dir],[[GREEN],s.green],[[OPEN,LAND],s.land]]){const t=like(q,u[0].value),v={value:t};r.initTexture(t);for(const x of u)own.set(x,v);yield 1}
      m.sheets=null;
      const swap=u=>{for(const k in u){const v=own.get(u[k]);if(v)u[k]=v}};
      const here=KNOWN;yield 1;L.lack=[];
      for(const p of m.paints){let b=here.get(p.s);if(!b){L.lack.push(p.s+(p.own?' '+p.own:''));b=p.K?MAT.paint:MAT.smooth}const v=coatFor(b,p.K,swap);if(p.s==='sign'&&m.sign){const t=new THREE.Texture(m.sign.pic),o=b.map;t.flipY=false;t.colorSpace=o.colorSpace;t.anisotropy=4;t.repeat.y=m.sign.k;t.offset.y=m.sign.o;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;t.image={width:m.sign.w,height:m.sign.h};m.sign.pic.close()};v.map=t;L.sign=[m.sign.w,m.sign.h];S.signs.add(t);yield 1;r.initTexture(t);yield 1}v.of=b;S.paints.push(v)}}
    const free=function(){letgo(this.array);this.array=NIL};
    const shape=q=>{const g=new THREE.BufferGeometry(),D=q.D.map(d=>{const b=d.st?new THREE.InterleavedBuffer(d.a,d.st):new THREE.BufferAttribute(d.a,d.z,d.n);b.onUpload(free);return b});for(const k in q.A){const[d,z,o,nm]=q.A[k];g.setAttribute(k,q.D[d].st?new THREE.InterleavedBufferAttribute(D[d],z,o,nm):D[d])}
      // (position and pq are the same numbers: one attribute for both, as pack.js has it)
      if(q.A.pq)g.setAttribute('pq',g.attributes.position);if(q.x)g.setIndex(new THREE.BufferAttribute(q.x,1).onUpload(free));if(q.dr)g.setDrawRange(0,q.dr);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(q.s[0],q.s[1],q.s[2]),q.s[3]);g.boundingBox=new THREE.Box3(new THREE.Vector3(q.b[0],q.b[1],q.b[2]),new THREE.Vector3(q.b[3],q.b[4],q.b[5]));return g};
    function*pieces(l,bytes){S.mb+=bytes/1e6;const out=[];for(const p of l){const g=p.g?(S.geo[p.g.id]=shape(p.g)):S.geo[p.gi],v=S.paints[p.p];let m;
        if(p.i){m=new THREE.InstancedMesh(g,v,0);m.instanceMatrix=new THREE.InstancedBufferAttribute(p.M,16);if(p.C)m.instanceColor=new THREE.InstancedBufferAttribute(p.C,3);m.count=p.i;m.boundingSphere=new THREE.Sphere(new THREE.Vector3(p.s[0],p.s[1],p.s[2]),p.s[3]);m.boundingBox=new THREE.Box3(new THREE.Vector3(p.b[0],p.b[1],p.b[2]),new THREE.Vector3(p.b[3],p.b[4],p.b[5]))}else m=new THREE.Mesh(g,v);
        m.matrixAutoUpdate=false;m.matrix.fromArray(p.m);m.matrix.elements[12]+=dx;m.matrix.elements[14]+=dz;m.matrixWorld.copy(m.matrix);m.castShadow=!!p.c;m.receiveShadow=!!p.r;m.renderOrder=p.ro;for(const k in p.u)if(p.u[k]!==undefined)m.userData[k]=p.u[k];m.userData.rg=n.id+'+';
        m.wS=p.w?new THREE.Sphere(new THREE.Vector3(p.w[0]+dx,p.w[1],p.w[2]+dz),p.w[3]):(p.i?m.boundingSphere:g.boundingSphere).clone().applyMatrix4(m.matrixWorld);m.bx=(p.i?m.boundingBox:g.boundingBox).clone().applyMatrix4(m.matrixWorld);m.far=p.far;if(p.f)m.fc0={...p.f,R:{V:p.f.V,S:p.f.S}};out.push(m);S.meshes.push(m)}
      yield 0;const f=out.map(m=>m.frustumCulled);for(const m of out)m.frustumCulled=false;const t=performance.now();load(r,out);out.forEach((m,i)=>{m.frustumCulled=f[i];if(m.fc0){aimed(m,m.fc0,dx,dz);m.fc0=null}});(L.load||=[]).push(+(performance.now()-t).toFixed(1));yield 1}
    // the programs are there already, for they are the page's own; each copy of a paint still has to be tied to one
    function*paints(){const one=new Map();for(const m of S.meshes){const k=m.material.uuid+!!m.isInstancedMesh;if(!one.has(k))one.set(k,m)}const l=[...one.values()];L.paints=l.length;for(let i=0;i<l.length;i+=3){for(const m of l.slice(i,i+3))mix(m);yield 1}S.one=l;
      // the wires over the tram
      if(S.wires){const o=hang(S.wires);o.position.set(dx,0,dz);o.visible=false;o.userData.rg=n.id+'+';S.line=o;l.push(o);mix(o)}}
    async function dry(){const l=S.one,t=performance.now();while(!l.every(m=>mixed(m,r))&&performance.now()-t<4000)await new Promise(f=>setTimeout(f,40));L.unmixed=l.filter(m=>!mixed(m,r)).map(m=>sig(m.material));mark('mixed')}
    let old=[];
    function*stand(){let c=0;for(const m of S.meshes){m.visible=false;if(m.castShadow)G.csm.caster(m);scene.add(m);still(m);if(++c%30===0)yield 1}if(S.line){scene.add(S.line);still(S.line)}scene.traverse(o=>{if((o.isMesh||o.isLine)&&o.userData.rg===n.id)old.push(o)});yield 1;mark('waiting')}
    // from one picture to the next: the rim goes, the block stands
    function change(){const t=performance.now(),O=new Set(old),p=G.cam.position;let k=0;for(const l of W.lod)if(!O.has(l[0]))W.lod[k++]=l;W.lod.length=k;for(const o of old)o.visible=false;letOut(O);
      for(const m of S.meshes){m.visible=true;const b=m.bx;if(!(b.max.x-b.min.x>700))take(m,[b.min.x,b.max.x,b.min.y,b.max.y,b.min.z,b.max.z]);if(m.far){const l=[m,m.far];W.lod.push(l);one(l,p)}}
      const x0=n.box[0]+dx,x1=n.box[1]+dx,z0=n.box[2]+dz,z1=n.box[3]+dz,A=W.parked;let j=0;for(const a of A)if(!(a.x>=x0&&a.x<x1&&a.z>=z0&&a.z<z1))A[j++]=a;L.carsOut=A.length-j;A.length=j;for(const a of S.cars){a.x+=dx;a.z+=dz;a.m[12]+=dx;a.m[14]+=dz;a.p[12]+=dx;a.p[14]+=dz;A.push(a)}L.carsIn=S.cars.length;
      const s=G.csm;for(const l of[old,S.meshes])for(const m of l)if(m.castShadow)reshade(m);if(S.line){S.line.visible=true;S.meshes.push(S.line)}for(const i of[2,3])if(s.at[i].x<9e5)s.at[i].x+=s.r[i]*.2;room(n.a,n.b,n.i,n.j,true);home.sq.delete(n.id);L.out=old.length;L.mb=+S.mb.toFixed(1);L.changeMs=+(performance.now()-t).toFixed(1);L.shownAt=performance.now();mark('stands')}
    function*sweep(){const keep=new Set();for(let i=0;i<old.length;i++){const o=old[i];o.removeFromParent();if(o.isInstancedMesh)o.dispose();else o.geometry.dispose();if(i%14===13)yield 1}old=[];S.geo.length=0}
  })}
const NIL=new Int16Array(0);
