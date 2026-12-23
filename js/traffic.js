// Moving traffic on Gorgie Road: cars and buses keep left, queue, pull in at stops and brake for you (if they can).
import * as THREE from 'three';
import {meta,PAINT} from './cars.js';
import {W,H,rng} from './world.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),R=Math.random;
let P=[],S=[],LEN=0,V=[],M=[],stops=[];
const at=(s,o)=>{s=cl(s,0,LEN-.01);let a=0,b=S.length-1;while(b-a>1){const m=a+b>>1;if(S[m]<=s)a=m;else b=m}const L=S[a+1]-S[a],k=(s-S[a])/L;o.dx=(P[a+1][0]-P[a][0])/L;o.dz=(P[a+1][1]-P[a][1])/L;o.x=P[a][0]+o.dx*L*k;o.z=P[a][1]+o.dz*L*k;return o};
export function initTraffic(scene){ // join the pieces of Gorgie Road end to end
  const rs=W.map.roads.filter(r=>r.n==='Gorgie Road'&&r.c==='primary').map(r=>{const p=[];for(let i=0;i<r.l.length;i+=2)p.push([r.l[i],r.l[i+1]]);return p[0][0]>p.at(-1)[0]?p.reverse():p}).sort((a,b)=>a[0][0]-b[0][0]);
  for(const r of rs)for(const q of r)if(q[0]>-412&&q[0]<452&&(!P.length||Math.hypot(q[0]-P.at(-1)[0],q[1]-P.at(-1)[1])>.6))P.push(q);S=[0];for(let i=1;i<P.length;i++)S.push(LEN=S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const rn=rng(21),o={},near=(x,z)=>{let b=[1e9,0,0];for(let s=0;s<LEN;s+=2){at(s,o);const d=Math.hypot(o.x-x,o.z-z);if(d<b[0])b=[d,s,(x-o.x)*o.dz-(z-o.z)*o.dx]}return b};
  for(const s of W.map.stops||[]){const x=Array.isArray(s)?s[0]:s.x,z=Array.isArray(s)?s[1]:s.z,[d,k,sd]=near(x,z);if(d<14)stops.push({dir:sd>0?1:-1,s:sd>0?k:LEN-k})}
  const bus=meta.findIndex(m=>m.k==='g'),n=[0,0,0,0,0,0,0];
  for(const dir of[1,-1])for(let i=0;i<15;i++){const b=i===2||i===9,m=b?bus:[0,1,1,2,3,4,5,1][Math.floor(rn()*8)],z=meta[m].size,c={dir,s:(i+rn()*.5)/15*LEN,v:8,m,i:n[m]++,cl:0,b,want:b?8.5:9.5+rn()*2.5,L:z[0],stop:0,box:{x:0,z:0,ux:1,uz:0,l:z[0]/2,w:z[2]/2-(b?.16:.06),dyn:1},col:b?[1,1,1]:PAINT[Math.floor(rn()*PAINT.length)]};V.push(c);W.cars.push(c.box)}
  meta.forEach((m,k)=>{if(!n[k])return;const I=new THREE.InstancedMesh(m.g,m.m,n[k]);I.frustumCulled=false;I.castShadow=I.receiveShadow=true;I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(I);M[k]=I;I.setColorAt(0,new THREE.Color())});tickTraffic(0,{x:1e5,z:1e5},[]);return V}
const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),one=new THREE.Vector3(1,1,1),p3=new THREE.Vector3(),tc=new THREE.Color(),o={};
// people: anything that might be stood in the road; hit(v,dx,dz): called when a car reaches the player
export function tickTraffic(dt,pl,people,hit,horn){let best=null;const N=[0,0,0,0,0,0,0];
  for(const c of V){let gap=1e9,lv=0;for(const d of V){if(d===c||d.dir!==c.dir)continue;let g=d.s-c.s;if(g<0)g+=LEN;g-=(d.L+c.L)/2;if(g<gap){gap=g;lv=d.v}}
    const x=c.box,look=5+c.v*2.2;let block=0;for(const f of[pl,...people]){const dx=f.x-x.x,dz=f.z-x.z;if(Math.abs(dx)+Math.abs(dz)>45)continue;const a=dx*x.ux+dz*x.uz-x.l,b=Math.abs(-dx*x.uz+dz*x.ux);if(a>-.3&&a<look&&b<x.w+.55){const along=f.v===undefined?0:f.v*(f.ux*x.ux+f.uz*x.uz);if(a<gap){gap=Math.max(.01,a-1.4);lv=Math.max(0,along);block=f===pl?2:1}}}
    if(c.b&&c.stop<=0)for(const t of stops){if(t.dir!==c.dir||c.done===t)continue;const g=t.s-c.s;if(g>-1&&g<45&&g<gap){gap=Math.max(.01,g);lv=0;if(g<4.5&&c.v<.8){c.stop=6+R()*5;c.done=t}}}
    if(c.stop>0){c.stop-=dt;gap=.01;lv=0}
    // the usual car-following rule: ease off as the gap closes, brake hard only if you must
    const s0=2+Math.max(0,c.v*1.3+c.v*(c.v-lv)/(2*Math.sqrt(1.6*3.2))),ac=1.6*(1-Math.pow(c.v/c.want,4)-Math.pow(s0/Math.max(.4,gap),2));c.v=Math.max(0,c.v+cl(ac,-8.5,1.6)*dt);
    c.wait=block===2&&c.v<.5?(c.wait||0)+dt:0;if(c.wait>2.2&&horn){c.wait=-4;horn(c.box,c.b)}
    c.s+=c.v*dt;if(c.s>LEN){c.s-=LEN;c.done=null}
    at(c.dir>0?c.s:LEN-c.s,o);let dx=o.dx*c.dir,dz=o.dz*c.dir;const pull=c.b?(c.off=(c.off||0)+((c.stop>0||(gap<14&&lv===0&&!block)?.75:0)-(c.off||0))*Math.min(1,dt*1.2)):0,k=2.55+pull,X=o.x+dz*k,Z=o.z-dx*k;
    if(c.ux===undefined){c.ux=dx;c.uz=dz}const t=Math.min(1,.02+dt*Math.max(.6,c.v*.45));c.ux+=(dx-c.ux)*t;c.uz+=(dz-c.uz)*t;const l=Math.hypot(c.ux,c.uz);dx=c.ux/=l;dz=c.uz/=l;x.x=X;x.z=Z;x.ux=dx;x.uz=dz;
    const D=Math.hypot(X-pl.x,Z-pl.z);if(!best||D<best.d)best={d:D,v:c.v,b:c.b,x:X,z:Z};
    if(hit&&c.v>2.4){const ex=pl.x-X,ez=pl.z-Z,a=ex*dx+ez*dz,b=-ex*dz+ez*dx;if(a>x.l-.9&&a<x.l+.55&&Math.abs(b)<x.w+.3)hit(c.v,dx,dz)&&(c.v*=.35)}
    const hf=H(X+dx*c.L*.3,Z+dz*c.L*.3),hb=H(X-dx*c.L*.3,Z-dz*c.L*.3);e.set(0,Math.atan2(dz,-dx),-Math.atan2(hf-hb,c.L*.6)+cl(ac,-4,1.6)*.0035,'YXZ');m4.compose(p3.set(X,(hf+hb)/2-.12,Z),q.setFromEuler(e),one);if(D>230||(D>32&&pl.yaw!==undefined&&(X-pl.x)*-Math.sin(pl.yaw)+(Z-pl.z)*-Math.cos(pl.yaw)<0))continue;const i=N[c.m]++;M[c.m].setMatrixAt(i,m4);M[c.m].setColorAt(i,tc.setRGB(...c.col))}
  M.forEach((I,k)=>{if(I){I.count=N[k];I.visible=N[k]>0;I.instanceMatrix.needsUpdate=I.instanceColor.needsUpdate=true}});return best}
