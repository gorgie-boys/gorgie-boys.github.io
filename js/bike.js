// The bike: "Bicycle ^^" by andyvargas (CC BY 4.0), taken apart so wheels, cranks and bars all move. B to get on and off.
import * as THREE from 'three';
import {pack,pic} from './pix.js';
import {dress} from './render.js';
import {W,H,footY,cell,pushOut,inside,outOf} from './world.js';
import {scale} from './castle.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export const BK={on:false,x:-94,z:146,yaw:-1.3,v:0,lean:0,steer:0,crank:0,roll:0,pitch:0,y:0,wob:0,skid:0};let meta,bin,tex;
export async function loadBike(){const[h,b,at]=await pack('pix/bike.gz');meta=h;bin=b.slice(at);tex=pic('bike_c',{flip:0,wrap:0})}
const AX=V(0,.18,-.08).normalize();
export class Bike{constructor(csm=true){this.g=new THREE.Group();this.g.userData.dyn=1;this.p={};const mt=new THREE.MeshPhysicalMaterial({map:tex,roughness:.38,metalness:.15,clearcoat:.6,clearcoatRoughness:.12});this.bp={value:new THREE.Vector4(.12,.01,.025,0)};this.m=csm?dress(mt,{key:'bike',fpars:'uniform vec4 bp;',uniforms:{bp:this.bp},color:'{vec3 q=diffuseColor.rgb;float mx=max(q.r,max(q.g,q.b)),mn=min(q.r,min(q.g,q.b)),s=smoothstep(.3,.6,(mx-mn)/max(mx,.01))*bp.w;diffuseColor.rgb=mix(q,bp.rgb*(.4+2.2*mx),s);}'}):mt;
    for(const c of meta){const ib=new THREE.InterleavedBuffer(new Float32Array(bin,c.o,c.n*8),8),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.InterleavedBufferAttribute(ib,3,0));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(ib,3,3));g.setAttribute('uv',new THREE.InterleavedBufferAttribute(ib,2,6));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin,c.o+c.n*32,c.i),1));const m=new THREE.Mesh(g,this.m);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.position.set(...c.p);this.p[c.t]=m}
    this.body=new THREE.Group();this.g.add(this.body);const P=this.p;for(const k of['frame','steer','rw','crank'])this.body.add(P[k]);const s=P.steer.position;P.steer.add(P.fw);P.fw.position.sub(s);const c=P.crank.position.clone();for(const k of['pedL','pedR']){P.crank.add(P[k]);P[k].position.sub(c)}
    this.gripL=V(.232,.925,.30);this.gripR=V(-.232,.925,.30);this.seat=V(0,.965,-.29)}
  paint(id){this.bp.value.w=id==='green'?1:0}
  set(b){this.g.position.set(b.x,b.y,b.z);this.g.rotation.set(-b.pitch,b.yaw+Math.PI,0,'YXZ');this.body.rotation.z=b.lean;const P=this.p;P.steer.quaternion.setFromAxisAngle(AX,b.steer);P.fw.rotation.x=b.roll;P.rw.rotation.x=b.roll;P.crank.rotation.x=b.crank;P.pedL.rotation.x=P.pedR.rotation.x=-b.crank;this.g.updateMatrixWorld(true)}
  grip(s,o){ // s>0 is the left hand; facing forward, left is +x
    const P=this.p.steer;return P.localToWorld(o.copy(s>0?this.gripL:this.gripR).sub(P.position))}
  pedal(s,o){const q=s>0?'pedR':'pedL'; return this.p[q].localToWorld(o.set(s>0?.105:-.105,.02,0))}}
// how it rides: push off, coast, lean into bends, stand on the brakes
export function ride(dt,keys,look,st){const b=BK,up=keys.KeyW||keys.ArrowUp,br=keys.KeyS||keys.ArrowDown,sp=keys.ShiftLeft&&st>2&&up,max=(sp?13.2:9)*(b.k||1),slope=b.pitch;
  let a=up&&b.v<max?(sp?5.6:4.2)*(1-Math.pow(cl(b.v/max,0,1),2.2)):0;a-=9.8*Math.sin(slope)*.55;a-=.10+b.v*b.v*.006;if(br)a-=b.v>.3?9.5:(b.v>-1.6?3:0);b.v+=a*dt;if(!br&&b.v<0)b.v=Math.min(0,b.v+4*dt);if(!up&&!br&&Math.abs(b.v)<.15)b.v=0;b.v=cl(b.v,-1.8,17);b.skid=br&&b.v>5?1:0;
  let d=(look-b.yaw+Math.PI*9)%(Math.PI*2)-Math.PI;const key=keys.ax??((keys.KeyA?1:0)-(keys.KeyD?1:0)),av=Math.abs(b.v),grip=8.2,lim=av<2.2?1.9*Math.min(1,av/.8+.15):Math.min(2.3,grip/av);
  const want=cl(key?key*lim:Math.abs(d)<.02?0:d*3.4,-lim,lim)*(b.v<-.1?-1:1);b.om=(b.om||0)+(want-(b.om||0))*Math.min(1,dt*6.5);b.yaw+=b.om*dt;const L=-Math.atan(b.om*b.v/9.8)*.92;b.lean+=(L-b.lean)*Math.min(1,dt*7);b.steer+=(cl(Math.atan(b.om/Math.max(1.3,av)),-.7,.7)-b.steer)*Math.min(1,dt*9);
  if(inside(b.x,b.z)){const o=outOf(b.x,b.z,.5);if(o){b.x=o.x;b.z=o.z;b.v=0}}const ox=b.x,oz=b.z,sy=Math.sin(b.yaw),cy=Math.cos(b.yaw),nose=inside(ox-sy*.62,oz-cy*.62),N=Math.max(1,Math.ceil(Math.abs(b.v)*dt/.2)),st_=b.v*dt/N;let px=0,pz=0;
  // in short steps, both wheels out of whatever is in the way, and neither of them into a house
  for(let i=0;i<N;i++){const x0=b.x,z0=b.z;b.x-=sy*st_;b.z-=cy*st_;const q={x:b.x,z:b.z},e={x:b.x-sy*.62,z:b.z-cy*.62},ex=e.x,ez=e.z;pushOut(q,.36);pushOut(e,.24);const dx=q.x-b.x+(e.x-ex),dz=q.z-b.z+(e.z-ez);b.x+=dx;b.z+=dz;px+=dx;pz+=dz;if(inside(b.x,b.z)||!nose&&inside(b.x-sy*.62,b.z-cy*.62)){b.x=x0;b.z=z0;px=sy*Math.sign(b.v||1)*.01;pz=cy*Math.sign(b.v||1)*.01;break}}
  const pl=Math.hypot(px,pz);let bump=0;if(pl>.002){const into=-(px*-Math.sin(b.yaw)+pz*-Math.cos(b.yaw))/pl;if(into>.2){bump=b.v*into;b.v*=1-into*.75;const sd=Math.sign(px*-Math.cos(b.yaw)+pz*Math.sin(b.yaw))||1;b.yaw+=sd*(1-into)*.05}}
  {const x0=b.x,z0=b.z;scale(b,ox,oz);if(Math.hypot(b.x-x0,b.z-z0)>.004){b.v*=.55;bump=Math.max(bump,.5)}}
  const f=k=>footY(b.x-Math.sin(b.yaw)*k,b.z-Math.cos(b.yaw)*k),yf=f(.5),yb=f(-.5),ny=(yf+yb)/2;const jolt=Math.abs(ny-b.y)>.03?1:0;b.y+=(ny-b.y)*Math.min(1,dt*22);b.pitch+=(Math.atan2(yf-yb,1)-b.pitch)*Math.min(1,dt*14);b.roll+=b.v*dt/.35;b.ped=up&&b.v<max+.5;if(b.ped)b.crank+=Math.max(1.2,b.v)*dt/.35*.36;
  return{bump,jolt:jolt*Math.min(1,av/6)}}
