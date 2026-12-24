// Turns the free Rocketbox people (MIT) into small files the game can open quickly.
//   node people.mjs <folder with the three.js package> <folder of .fbx files> <out folder> name name name...
// Each file holds one skeleton, one set of welded points, and three lists of triangles: near, further off, far away.
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
globalThis.window=globalThis;globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}})};console.warn=()=>{};
const [,,T3,IN,OUT,...names]=process.argv,at=p=>pathToFileURL(path.join(T3,p)).href;
const THREE=await import(at('build/three.module.js')),{FBXLoader}=await import(at('examples/jsm/loaders/FBXLoader.js'));
const KIND=n=>/head/i.test(n)?1:/opacity/i.test(n)?2:/pistol/i.test(n)?-1:/equ|glass/i.test(n)?3:0;let sum=0;
for(const n of names){const b=fs.readFileSync(path.join(IN,n+'.fbx')),g=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');g.updateMatrixWorld(true);let mesh,root;g.traverse(o=>{if(o.isSkinnedMesh)mesh=o});for(const c of g.children)if(c.isBone)root=c;
 const q=mesh.geometry,P=q.attributes.position,N=q.attributes.normal,U=q.attributes.uv,I=q.attributes.skinIndex,W=q.attributes.skinWeight,ix=q.index,kinds=[].concat(mesh.material).map(m=>KIND(m.name));
 // weld: one point for every different corner
 const map=new Map(),pos=[],nor=[],uv=[],si=[],sw=[],tri=[[],[],[],[]];const r=(v,k)=>Math.round(v*k);
 const add=i=>{const w=[0,1,2,3].map(k=>[I.getComponent(i,k),W.getComponent(i,k)]).sort((a,b)=>b[1]-a[1]);let s=w.reduce((a,x)=>a+x[1],0)||1;let q8=w.map(x=>Math.round(x[1]/s*255));q8[0]+=255-q8.reduce((a,b)=>a+b,0);const key=[r(P.getX(i),200),r(P.getY(i),200),r(P.getZ(i),200),r(N.getX(i),24),r(N.getY(i),24),r(N.getZ(i),24),r(U.getX(i),4096),r(U.getY(i),4096)].join();let j=map.get(key);if(j===undefined){j=pos.length/3;map.set(key,j);pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i));uv.push(U.getX(i),U.getY(i));si.push(...w.map(x=>x[1]>0?x[0]:0));sw.push(...q8)}return j};
 for(const G of q.groups){const k=kinds[G.materialIndex];if(k<0)continue;for(let i=G.start;i<G.start+G.count;i+=3){const t=[0,1,2].map(j=>add(ix?ix.getX(i+j):i+j));if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])tri[k].push(...t)}}
 const nv=pos.length/3;if(nv>65535)throw n+' too many points';
 // further off: points in the same little box become one point; big flat triangles survive, small ones vanish
 const coarse=(cell,head)=>{const out=[[],[],[],[]];for(let k=0;k<4;k++){const c=k===1?head:cell,rep=new Map(),R=i=>{const key=[Math.round(pos[i*3]/c),Math.round(pos[i*3+1]/c),Math.round(pos[i*3+2]/c)].join();let j=rep.get(key);if(j===undefined)rep.set(key,j=i);return j};for(let i=0;i<tri[k].length;i+=3){const t=[R(tri[k][i]),R(tri[k][i+1]),R(tri[k][i+2])];if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])out[k].push(...t)}}return out};
 const L=[tri,coarse(2.2,1.5),coarse(6,4)];
 const bones=[],idx=new Map();root.traverse(o=>{if(!o.isBone)return;idx.set(o,bones.length);bones.push([o.name,o.parent===g?-1:idx.get(o.parent),...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()].map(v=>typeof v==='number'?+v.toFixed(6):v))});
 let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<pos.length;i++){lo[i%3]=Math.min(lo[i%3],pos[i]);hi[i%3]=Math.max(hi[i%3],pos[i])}let u0=[1e9,1e9],u1=[-1e9,-1e9];for(let i=0;i<uv.length;i++){u0[i%2]=Math.min(u0[i%2],uv[i]);u1[i%2]=Math.max(u1[i%2],uv[i])}
 const A=[];let off=0;const put=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),o=off;A.push(u);off+=u.length;const p=(4-off%4)%4;if(p){A.push(new Uint8Array(p));off+=p}return o};
 const h={n:nv,lo,sz:hi.map((v,i)=>v-lo[i]),u0,us:u1.map((v,i)=>v-u0[i]),mesh:[mesh.name,...mesh.position.toArray(),...mesh.quaternion.toArray()],bones,skel:mesh.skeleton.bones.map(b=>idx.get(b))};
 h.pos=put(Uint16Array.from(pos,(v,i)=>Math.round((v-lo[i%3])/(h.sz[i%3]||1)*65535)));h.uv=put(Uint16Array.from(uv,(v,i)=>Math.round((v-u0[i%2])/(h.us[i%2]||1)*65535)));
 {const a=new Int8Array(nv*4);for(let i=0;i<nv;i++)for(let k=0;k<3;k++)a[i*4+k]=Math.max(-127,Math.min(127,Math.round(nor[i*3+k]*127)));h.nor=put(a)}h.si=put(Uint8Array.from(si));h.sw=put(Uint8Array.from(sw));
 {const a=new Float32Array(h.skel.length*16);mesh.skeleton.boneInverses.forEach((m,i)=>a.set(m.elements,i*16));h.inv=put(a);h.bind=mesh.bindMatrix.elements.map(v=>+v.toFixed(6))}
 h.lod=L.map(l=>{const gs=[],all=[];l.forEach((t,k)=>{if(t.length){gs.push([all.length,t.length,k]);for(const v of t)all.push(v)}});return{at:put(Uint16Array.from(all)),n:all.length,g:gs}});
 const j=Buffer.from(JSON.stringify(h)),pad=(4-(4+j.length)%4)%4,H=Buffer.alloc(4);H.writeUInt32LE(j.length+pad);const D=Buffer.concat([H,j,Buffer.alloc(pad,32),...A.map(u=>Buffer.from(u))]);fs.writeFileSync(path.join(OUT,n+'.bin'),D);sum+=D.length;console.log(n,'corners',P.count,'points',nv,'triangles',h.lod.map(l=>l.n/3).join('/'),'parts',h.lod[0].g.length,(D.length/1024).toFixed(0)+' kB')}
console.log('all',(sum/1e6).toFixed(2),'MB');
