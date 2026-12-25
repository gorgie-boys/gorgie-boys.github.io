// The chip reads every corner of every wall afresh each picture, and what it waits for is the reading: 36 bytes a corner cost two and a half
// times what 16 do. So once the town stands, its still pieces are repacked: place in three steps of a few millimetres, the way it faces in two
// bytes, colour in three, stone and soot in the bits left over. The programs unpack them again and notice nothing.
import * as THREE from 'three';
import {SCALE} from './stone.js';
const G2=1/65536;
const HEAD=(K,wall)=>`attribute vec4 pq,qq;
vec3 pP_(){vec3 s=floor(vec3(modelMatrix[0][0],modelMatrix[1][1],modelMatrix[2][2])*(65536./32767.)+.5)*${G2};return floor(pq.xyz*32767.+.5)*s+modelMatrix[3].xyz;}
vec2 pB_(float a){float w=floor(a*32767.+.5)+32768.,h=floor(w/256.);return vec2(h,w-256.*h);}
vec3 pN_(){vec2 p=(pB_(qq.z)-128.)/127.;vec3 n=vec3(p.x,1.-abs(p.x)-abs(p.y),p.y);float t=max(-n.y,0.);n.x+=n.x>=0.?-t:t;n.z+=n.z>=0.?-t:t;return normalize(n);}
`+(wall?`vec3 pC_(){vec2 a=pB_(pq.w)/255.;float w=floor(qq.w*32767.+.5)+32768.,b=floor(w/512.),c=w-512.*b,L=floor(c/8.),S=c-8.*L;b/=127.;if(L>62.5){L=101.+S;S=0.;}return vec3(a.x*a.x*4.+4.*L,a.y*a.y*4.+4.*S,b*b*4.);}`
  :`vec3 pC_(){vec3 c=vec3(pB_(pq.w),pB_(qq.w).x)/255.;return c*c*${K.c.toFixed(1)};}`)+`
#define position pP_()
#define normal pN_()
#define uv (qq.xy*${K.u.toFixed(1)})
#define color pC_()
#define modelMatrix mat4(1.)
#define modelViewMatrix viewMatrix
#define normalMatrix mat3(viewMatrix)
`;
const up2=v=>{let k=.25;while(k<v)k*=2;return k},I=new THREE.Matrix4();
// what may be packed: still, plain, one material, the usual four things at each corner, nothing cut out of it (its shadow needs the picture)
const fit=o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||o.userData.dyn||o.matrixAutoUpdate||Array.isArray(o.material)||!o.matrix.equals(I))return false;const g=o.geometry,a=g.attributes,k=Object.keys(a),m=o.material;
  if(!m.isMeshStandardMaterial||!m.vertexColors||m.alphaTest>0||!g.index||k.length!==4||!a.position||!a.normal||!a.uv||!a.color||g.drawRange.start)return false;
  return a.position.array instanceof Float32Array&&a.color.array instanceof Float32Array&&a.uv.array instanceof Float32Array&&a.color.itemSize===3&&a.position.count>0&&a.position.array.length>=a.position.count*3};
export const WALLS=new Set(['wall','civic1wall']);
export const info={};
// two faces that only just meet let a dotted line of daylight through once their corners are rounded. So every face with corners of its own is made
// a few millimetres bigger all round, in its own plane, and laps over its neighbours; the picture on a wall is carried on, so no joint shows.
// An upright side stays on its line: whatever meets it there is rounded alike, and at the corner of a house a wall that stood out past the other showed as a pair of grey lines
const LAP=.005,EX=new Float64Array(4),EY=new Float64Array(4),EZ=new Float64Array(4),EU=new Float64Array(4),EV=new Float64Array(4);
function lap(g,wall){const P=g.attributes.position.array,X=g.index.array,U=g.attributes.uv.array,m=Math.min(X.length,g.index.count,g.drawRange.count),grow=(k,c)=>{
    for(let i=0;i<c;i++){const a=(k+i)*3,j=k+(i+1)%c,b=j*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],l=Math.sqrt(x*x+y*y+z*z),s=l>1e-4?Math.min(LAP,l*.1)/l:0;EX[i]=x*s;EY[i]=y*s;EZ[i]=z*s;EU[i]=(U[j*2]-U[(k+i)*2])*s;EV[i]=(U[j*2+1]-U[(k+i)*2+1])*s}
    for(let i=0;i<c;i++){const h=(i+c-1)%c,a=(k+i)*3,p=EY[i]&&!EX[i]&&!EZ[i]?0:1,q=EY[h]&&!EX[h]&&!EZ[h]?0:1;P[a]+=p*EX[h]-q*EX[i];P[a+1]+=p*EY[h]-q*EY[i];P[a+2]+=p*EZ[h]-q*EZ[i];if(wall){U[(k+i)*2]+=p*EU[h]-q*EU[i];U[(k+i)*2+1]+=p*EV[h]-q*EV[i]}}};
  for(let i=0;i<m;){const k=X[i];if(X[i+1]!==k+1||X[i+2]!==k+2){i+=3;continue}if(i+5<m&&X[i+3]===k&&X[i+4]===k+2&&X[i+5]===k+3){grow(k,4);i+=6}else{grow(k,3);i+=3}}}
export function pack(scene,only){const t0=performance.now(),by=new Map();scene.updateMatrixWorld();
  scene.traverse(o=>{if(!fit(o))return;const k=o.material.customProgramCacheKey();if(only&&!only(k,o))return;if(!o.material.transparent&&!o.userData.sliver&&!o.geometry.userData.lap){o.geometry.userData.lap=1;lap(o.geometry,WALLS.has(k))}let e=by.get(o.material);if(!e)by.set(o.material,e={k,l:[],n:0});e.l.push(o);e.n+=o.geometry.attributes.position.count});
  let corners=0,meshes=0;const rows=[];
  for(const[m,e]of by){if(e.n<15000)continue;const wall=WALLS.has(e.k);
    // how far the numbers reach
    let um=0,cm=0,lo=0;const l=[];for(const o of e.l){const a=o.geometry.attributes,U=a.uv.array,C=a.color.array,n=a.position.count;let u1=0;
      // along a wall it does not matter where the counting starts, so every run of corners that hang together counts from near zero
      if(e.k==='civic1wall'){let lo=1e9,hi=-1e9;for(let i=0;i<n*2;i+=2){const v=U[i];if(v<lo)lo=v;if(v>hi)hi=v}const s=Math.round((lo+hi)/2);if(Math.abs(s)>8)for(let i=0;i<n*2;i+=2)U[i]-=s}
      else{const q=whole(e.k,o.material);if(q)near0(U,o.geometry.index.array,n,C,q)}
      for(let i=0;i<n*2;i++){const v=U[i]<0?-U[i]:U[i];if(v>u1)u1=v}if(!wall)for(let i=0;i<n*3;i++){const v=C[i];if(v>cm)cm=v;else if(v<lo)lo=v}if(u1>um)um=u1}
    rows.push([e.k,e.l.length,e.n,+um.toFixed(2),+cm.toFixed(3),+lo.toFixed(3)]);if(!wall&&(cm>4||lo<-.001))continue;if(um>2047)continue;
    const K={u:up2(um*1.0001),c:up2(cm*1.0001)},v=m.clone();v.defines={...m.defines};v.onBeforeCompile=(s,r)=>{m.onBeforeCompile.call(m,s,r);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD(K,wall))};v.customProgramCacheKey=()=>e.k+'#'+K.u+'_'+K.c;v.userData={...m.userData,packed:K};
    for(const o of e.l){const q=one(o.geometry,K,wall);if(!q)continue;o.wS=q.w;o.geometry=q.g;o.matrix.copy(q.m);o.matrixWorld.copy(q.m);o.material=v;corners+=q.n;meshes++}}
  return Object.assign(info,{ms:Math.round(performance.now()-t0),corners,meshes,rows})}
// how long one repeat of the picture is, across and up: for the walls by the stone (stone.js), for the plain materials by their picture's own repeat; null for whatever uses its numbers otherwise
const RUN=SCALE.map(s=>s.map(v=>1/+(1/v).toFixed(4)));
const whole=(k,m)=>{if(k==='wall')return RUN;if(k==='lead')return[[5,20]];if(!/^(std|sootd|sootdcope|slate)$/.test(k))return null;const T=[m.map,m.normalMap,m.roughnessMap,m.aoMap,m.metalnessMap,m.alphaMap].filter(t=>t);if(!T.length)return null;const r=T[0].repeat;return T.every(t=>t.repeat.x===r.x&&t.repeat.y===r.y&&!t.rotation)?[[1/r.x,1/r.y]]:null};
// every run of corners that hang together is moved by whole repeats until it lies round zero: the picture stays where it was, and the rounding falls from centimetres to millimetres
function near0(U,X,n,C,R){const J=new Uint8Array(n+1);for(let i=0;i<X.length;i+=3){let a=X[i],b=a,v=X[i+1];if(v<a)a=v;else if(v>b)b=v;v=X[i+2];if(v<a)a=v;else if(v>b)b=v;if(b-a>600)return;for(;a<b;a++)J[a]=1}
  for(let s=0;s<n;){let e=s,lo=U[2*s],hi=lo,l2=U[2*s+1],h2=l2;while(J[e]){e++;const u=U[2*e],v=U[2*e+1];if(u<lo)lo=u;else if(u>hi)hi=u;if(v<l2)l2=v;else if(v>h2)h2=v}
    const q=R.length>1?R[Math.floor(C[3*s]*.25+.01)%16]:R[0];if(q){const a=Math.round((lo+hi)/2/q[0])*q[0],b=Math.round((l2+h2)/2/q[1])*q[1];if(a||b)for(let i=s;i<=e;i++){U[2*i]-=a;U[2*i+1]-=b}}s=e+1}}
const st=new Float64Array(3),mid=new Float64Array(3);
function one(g,K,wall){const a=g.attributes,n=a.position.count,P=a.position.array,U=a.uv.array,C=a.color.array,N=a.normal,NI=N.isInterleavedBufferAttribute,NA=NI?N.data.array:N.array,ns=NI?N.data.stride:N.itemSize,nk=NA instanceof Int8Array?1/127:1;
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n*3;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
  const L=[x0,y0,z0],R=[x1,y1,z1];for(let c=0;c<3;c++){let s=1/512;while((R[c]-L[c])/2+s*2>32766*s)s*=2;if(s>1/30||!isFinite(L[c]))return null;st[c]=s;mid[c]=Math.round((L[c]+R[c])/2/s)*s}
  const A=new Int16Array(n*4),B=new Int16Array(n*4),kx=1/st[0],ky=1/st[1],kz=1/st[2],mx=mid[0],my=mid[1],mz=mid[2],ku=32767/K.u,kc=255/Math.sqrt(wall?4:K.c),r=Math.round,q=Math.sqrt;
  let nx=9,ny=9,nz=9,nw=0,cr=-9,cg=-9,cb=-9,w0=0,w2=0;
  for(let i=0,p=0,o=0,t=0,h=0;i<n;i++,p+=3,o+=4,t+=2,h+=ns){A[o]=r((P[p]-mx)*kx);A[o+1]=r((P[p+1]-my)*ky);A[o+2]=r((P[p+2]-mz)*kz);B[o]=r(U[t]*ku);B[o+1]=r(U[t+1]*ku);
    const X=NA[h],Y=NA[h+1],Z=NA[h+2];if(X!==nx||Y!==ny||Z!==nz){nx=X;ny=Y;nz=Z;const s=Math.abs(X)+Math.abs(Y)+Math.abs(Z)||1;let e=X/s,f=Z/s;if(Y<0){const e1=(1-Math.abs(f))*(e<0?-1:1);f=(1-Math.abs(e))*(f<0?-1:1);e=e1}let a8=r(e*127),b8=r(f*127);if(Math.abs(Y*nk)<.004){const m=127-Math.abs(a8);b8=f<0?-m:m}nw=((a8+128)<<8|(b8+128))-32768}
    B[o+2]=nw;const c0=C[p],c1=C[p+1],c2=C[p+2];if(c0!==cr||c1!==cg||c2!==cb){cr=c0;cg=c1;cb=c2;if(wall){const l=Math.floor(c0*.25+.01),s=Math.floor(c1*.25+.01),x=c0-4*l,y=c1-4*s;w0=(Math.min(255,r(q(x>0?x:0)*kc))<<8|Math.min(255,r(q(y>0?y:0)*kc)))-32768;w2=(Math.min(127,r(q(c2>0?c2:0)*63.5))<<9|(l>100?504+Math.min(7,l-101):Math.min(62,l)<<3|Math.min(7,s)))-32768}
      else{w0=(Math.min(255,r(q(c0>0?c0:0)*kc))<<8|Math.min(255,r(q(c1>0?c1:0)*kc)))-32768;w2=(Math.min(255,r(q(c2>0?c2:0)*kc))<<8)-32768}}
    A[o+3]=w0;B[o+3]=w2}
  const h=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(A,4,true),qa=new THREE.BufferAttribute(B,4,true);h.setAttribute('position',pa);h.setAttribute('pq',pa);h.setAttribute('qq',qa);h.setIndex(g.index);if(g.drawRange.count<Infinity)h.setDrawRange(0,g.drawRange.count);
  if(!g.boundingSphere)g.computeBoundingSphere();const w=g.boundingSphere.clone(),S=[st[0]*32767,st[1]*32767,st[2]*32767],M=new THREE.Matrix4().set(S[0],0,0,mx,0,S[1],0,my,0,0,S[2],mz,0,0,0,1);
  h.boundingSphere=new THREE.Sphere(new THREE.Vector3((w.center.x-mx)/S[0],(w.center.y-my)/S[1],(w.center.z-mz)/S[2]),w.radius/Math.max(...S));h.boundingBox=new THREE.Box3(new THREE.Vector3((x0-mx)/S[0],(y0-my)/S[1],(z0-mz)/S[2]),new THREE.Vector3((x1-mx)/S[0],(y1-my)/S[1],(z1-mz)/S[2]));
  const f=function(){this.array=NONE};pa.onUpload(f);qa.onUpload(f);if(g.index.onUploadCallback===THREE.BufferAttribute.prototype.onUploadCallback)g.index.onUpload(f);return{g:h,m:M,w,n}}
const NONE=new Int16Array(0);
