// Calton Hill as it is: open grass going brown in summer, low gorse and scrub on the south face, and no street trees. The laser survey takes tall
// scrub for trees, so whatever it found on the open top becomes a bush. Four districts share the hill; each of them draws it the same way.
import {T as TILE} from './tile.js';
import {W,H,MAT,cell,rng} from './world.js';
const C=[3172,-1790,176,120],NEL=[3173.7,-1754];let spots=[];
const here=b=>{const[ox,oz]=TILE.o;return C[0]+C[2]>b[0]+ox&&C[0]-C[2]<b[1]+ox&&C[1]+C[3]>b[2]+oz&&C[1]-C[3]<b[3]+oz},r_=(X,Z)=>Math.hypot((X-C[0])/C[2],(Z-C[1])/C[3]);
export function treesOff(map,h){spots=[];if(!here(map.b))return;const[ox,oz]=TILE.o;map.trees=(map.trees||[]).filter(t=>{const X=t[0]+ox,Z=t[1]+oz,q=r_(X,Z);if(q>1.05)return true;const y=h(t[0],t[1]),d=Math.hypot(X-NEL[0],Z-NEL[1]);if(y>93||d<75&&y>79&&Z>NEL[1]-30){spots.push([t[0],t[1],t[2]||6]);return false}return true})}
const HEATH=`{vec2 hq=(vWp.xz-vec2(CX,CZ))/vec2(${C[2]}.,${C[3]}.);float h1=texture2D(sootMap,vWp.xz*.017).g,he=1.-smoothstep(.84,1.08,length(hq)+(h1-.38)*.4);
  // only what is grass: rock, earth and stone keep their own colour
  he*=smoothstep(-.10,.0,(diffuseColor.g-diffuseColor.r)/max(diffuseColor.g,.001));
  if(he>0.){float h2=texture2D(sootMap,vWp.xz*.083+.3).r,h3=texture2D(sootMap,vWp.xz*.41).b;vec3 hg=mix(vec3(.062,.064,.030),vec3(.114,.101,.062),clamp(.5+(h1-.38)*2.2+(h2-.38)*1.4+(h3-.38)*.7,0.,1.));hg=mix(hg,vec3(.115,.088,.062),smoothstep(.56,.70,h2*.6+h3*.5)*.6);diffuseColor.rgb=mix(diffuseColor.rgb,hg*clamp(dot(diffuseColor.rgb,vec3(.34,.56,.10))/.058,.42,1.75),he);}}
`;
export function calton(scene,plant){const b=W.map.b;if(!here(b))return;const[ox,oz]=TILE.o,R=rng(1822),m=MAT.grass,f=m.onBeforeCompile,k=m.customProgramCacheKey();
  m.onBeforeCompile=(s,r)=>{f(s,r);s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',HEATH.replace('CX',(C[0]-ox).toFixed(1)).replace('CZ',(C[1]-oz).toFixed(1))+'#include <roughnessmap_fragment>')};m.customProgramCacheKey=()=>k+'ca';
  const A=[[],[],[]],ok=(x,z,e)=>x>b[0]+4&&x<b[1]-4&&z>b[2]+4&&z<b[3]-4&&[[0,0],[e,0],[-e,0],[0,e],[0,-e]].every(q=>cell(x+q[0],z+q[1])===0&&W.turf(x+q[0],z+q[1])>.5),
    tilt=(x,z)=>Math.hypot(H(x+2,z)-H(x-2,z),H(x,z+2)-H(x,z-2))/4,put=(x,z,s)=>A[Math.floor(R()*3)].push([x,H(x,z)-.08*s,z,s,R()*6.283]);
  for(const[x,z,h]of spots){const t=tilt(x,z);if(R()>(H(x,z)>95&&t<.36?.10:.25+t*1.6))continue;for(let i=0,n=1+R()*2.4;i<n;i++){const X=x+(R()-.5)*4.4,Z=z+(R()-.5)*4.4,s=(.62+R()*.75)*Math.min(1.35,.7+h*.05);if(ok(X,Z,1.3*s))put(X,Z,s)}}
  // clumps of it on the steep south and west faces
  const n2=(x,z)=>.5+.5*Math.sin(x*.071+Math.sin(z*.093)*1.7)*Math.cos(z*.083+Math.sin(x*.061)*1.9);
  for(let X=C[0]-C[2];X<C[0]+C[2];X+=2.3)for(let Z=C[1]-C[3];Z<C[1]+C[3];Z+=2.3){const x=X-ox+(R()-.5)*1.9,z=Z-oz+(R()-.5)*1.9,q=n2(X,Z)+(R()-.5)*.10;if(q<.77||r_(X,Z)>1||x<b[0]+5||x>b[1]-5||z<b[2]+5||z>b[3]-5)continue;const t=tilt(x,z);if(t<.30||t>1.25||H(x,z)<76)continue;const s=(.62+R()*.55)*(.72+2.1*(q-.73));if(ok(x,z,1.1*s))put(x,z,s)}
  W.calton=A.reduce((s,l)=>s+l.length,0);plant(scene,A)}
