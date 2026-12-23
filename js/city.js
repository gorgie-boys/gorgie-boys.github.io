// The rest of Edinburgh: real hills, a satellite photo for colour, simple roofs, the castle and the rugby stadium.
import * as THREE from 'three';
import {dress} from './render.js';
class Tri{constructor(){this.p=[];this.n=[];this.c=[]}
  quad(a,b,c,d,col){const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2];let n=[y*w-z*v,z*u-x*w,x*v-y*u];const l=Math.hypot(...n)||1;n=n.map(k=>k/l);for(const q of[a,b,c,a,c,d]){this.p.push(...q);this.n.push(...n);this.c.push(...col)}}
  tri(a,b,c,col){this.quad(a,b,c,c,col);for(const k of['p','n','c'])this[k].length-=9}
  geo(){const g=new THREE.BufferGeometry();for(const[k,a]of[['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3));return g}}
// a gabled or flat block, turned by an
function block(T,x,z,y,l,w,h,an,flat,wall,roof){const c=Math.cos(an),s=Math.sin(an),P=(a,b,t)=>[x+c*a-s*b,y+t,z+s*a+c*b],L=l/2,W=w/2,e=flat?h:h-Math.min(4,w*.28);
  T.quad(P(-L,W,0),P(L,W,0),P(L,W,e),P(-L,W,e),wall);T.quad(P(L,-W,0),P(-L,-W,0),P(-L,-W,e),P(L,-W,e),wall);T.quad(P(L,W,0),P(L,-W,0),P(L,-W,e),P(L,W,e),wall);T.quad(P(-L,-W,0),P(-L,W,0),P(-L,W,e),P(-L,-W,e),wall);
  if(flat){T.quad(P(-L,W,e),P(L,W,e),P(L,-W,e),P(-L,-W,e),roof);return}
  T.quad(P(-L,W,e),P(L,W,e),P(L,0,h),P(-L,0,h),roof);T.quad(P(L,-W,e),P(-L,-W,e),P(-L,0,h),P(L,0,h),roof);T.tri(P(L,W,e),P(L,-W,e),P(L,0,h),wall);T.tri(P(-L,-W,e),P(-L,W,e),P(-L,0,h),wall)}
const WIN={key:'cwin',csm:false,color:`{float h=vWp.y,nx=abs(vWn.y);if(nx<.3){vec3 t=normalize(cross(vec3(0.,1.,0.),vWn));float u=dot(vWp,t);vec2 f=vec2(fract(u/2.7),fract(h/3.3));float w=smoothstep(.30,.34,f.x)*smoothstep(.72,.68,f.x)*smoothstep(.26,.30,f.y)*smoothstep(.86,.82,f.y);float d=length(vWp-cameraPosition);diffuseColor.rgb*=.74;diffuseColor.rgb*=mix(1.,.34,w*smoothstep(2600.,500.,d))*mix(1.,.86,smoothstep(500.,2600.,d));diffuseColor.rgb*=.86+.28*textureLod(sootMap,vec2(u,h)/19.,3.).g*2.;}}
#ifdef USE_FOG
diffuseColor.rgb*=mix(.62,1.,smoothstep(.0003,.0015,fogDensity));
#endif
`};
export async function city(scene){
  const J=await(await fetch('data/city.json')).json(),[hb,rb]=await Promise.all(['data/hills.bin','data/roofs.bin'].map(u=>fetch(u).then(r=>r.arrayBuffer())));
  const N=J.n,ax=new Float32Array(hb,0,N),Y=new Float32Array(hb,N*4,N*N),p=new Float32Array(N*N*3),uv=new Float32Array(N*N*2),ix=[];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=j*N+i;p.set([ax[i],Y[o],ax[j]],o*3);uv.set([ax[i]/J.R/2+.5,.5-ax[j]/J.R/2],o*2);if(i<N-1&&j<N-1)ix.push(o,o+N,o+1,o+1,o+N,o+N+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const t=await new THREE.TextureLoader().loadAsync('tex/sat.jpg');t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const hill=new THREE.Mesh(g,dress(new THREE.MeshStandardMaterial({map:t,roughness:1}),{key:'hill',csm:false,color:`{float s=1.-vWn.y,hi=smoothstep(40.,110.,vWp.y);vec3 k=diffuseColor.rgb*vec3(.235,.25,.20);float n=textureLod(sootMap,vWp.xz/210.,2.).g+textureLod(sootMap,vWp.xz/47.,2.).g*.6;
     vec3 rock=vec3(.17,.145,.12)*(.6+n*.9),gorse=vec3(.17,.155,.06)*(.7+n*.7);k=mix(k,gorse,hi*.55);k=mix(k,rock,smoothstep(.10,.26,s)*step(.5,smoothstep(20.,60.,vWp.y)+.4));diffuseColor.rgb=k*(.75+n*.35);}
#ifdef USE_FOG
diffuseColor.rgb*=mix(.42,1.,smoothstep(.0003,.0015,fogDensity));
#endif
`}));
  hill.matrixAutoUpdate=false;scene.add(hill);
  const at=(x,z)=>{const f=v=>{let a=0,b=N-1;while(b-a>1){const m=a+b>>1;ax[m]<=v?a=m:b=m}return[a,(v-ax[a])/(ax[a+1]-ax[a])]},[i,u]=f(x),[j,v]=f(z),o=j*N+i;return(Y[o]*(1-u)+Y[o+1]*u)*(1-v)+(Y[o+N]*(1-u)+Y[o+N+1]*u)*v};
  // roofs, in wedges so whole parts of town can be skipped when you face away
  const r=new Float32Array(rb),S=Array.from({length:12},()=>new Tri());const rnd=i=>{const s=Math.sin(i*127.1)*43758.5;return s-Math.floor(s)};
  for(let i=0;i<J.roofs;i++){const[x,z,y,l,w,h,an,fl]=r.subarray(i*8,i*8+8),k=.78+rnd(i)*.4,q=rnd(i+.5),wall=(q<.62?[.40,.335,.25]:q<.82?[.33,.29,.24]:q<.92?[.42,.40,.37]:[.27,.13,.09]).map(v=>v*k),roof=fl?[.25,.25,.25]:[.13,.135,.15].map(v=>v*(.8+rnd(i+.2)*.5));block(S[Math.floor((Math.atan2(z,x)/Math.PI/2+.5)*11.999)],x,z,Math.min(y,at(x,z)-1),l,w,h,an,fl>.5,wall,roof)}
  const wm=dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),WIN),add=(T,m)=>{const k=new THREE.Mesh(T.geo(),m);k.matrixAutoUpdate=false;scene.add(k);return k};for(const s of S)if(s.p.length)add(s,wm);
  // Edinburgh Castle on its crag
  {const T=new Tri(),[cx,cz]=J.castle,base=at(cx,cz),st=[.30,.265,.22],st2=[.36,.31,.24],rf=[.12,.125,.14],top=Math.max(base+6,88),an=.18,c=Math.cos(an),s=Math.sin(an),W=(a,b)=>[cx+c*a-s*b,cz+s*a+c*b];
    const rings=[[1.55,-42],[1.28,-22],[1.12,-6],[1.0,0]],M=44,rad=(k,i)=>{const a=i/M*6.2832,n=1+.10*Math.sin(a*5+k)+.07*Math.sin(a*11+k*2.3)+.05*Math.sin(a*23+k);return W(Math.cos(a)*150*rings[k][0]*n,Math.sin(a)*82*rings[k][0]*n)};
    for(let k=0;k<3;k++)for(let i=0;i<M;i++){const A=rad(k,i),B=rad(k,i+1),C=rad(k+1,i+1),D=rad(k+1,i),v=.75+.5*rnd(i*3+k);T.quad([B[0],top+rings[k][1],B[1]],[A[0],top+rings[k][1],A[1]],[D[0],top+rings[k+1][1],D[1]],[C[0],top+rings[k+1][1],C[1]],k===2?st:[.15*v,.125*v,.095*v])}
    for(let i=0;i<M;i++){const A=rad(3,i),B=rad(3,i+1);T.tri([cx,top,cz],[B[0],top,B[1]],[A[0],top,A[1]],[.16,.18,.09]);const q=rad(3,i+.5);block(T,q[0],q[1],top-3,16,2.2,6.5+(i%2)*.9,Math.atan2(B[1]-A[1],B[0]-A[0]),1,st,st)}
    const bl=(a,b,l,w,h,f,col=st2)=>{const q=W(a,b);block(T,q[0],q[1],top-1,l,w,h,an,f,col,rf)};bl(88,8,62,16,27,0);bl(76,34,52,14,24,0);bl(60,-22,46,14,22,0);bl(-20,-34,92,15,20,0);bl(-86,-10,74,16,25,0);bl(-60,26,54,13,17,0);bl(20,6,15,7,9,0);bl(110,20,11,11,37,1);bl(104,-8,9,9,31,1);bl(30,36,34,12,15,0);
    const hb2=W(140,14);for(let i=0;i<14;i++){const a=i/14*6.2832,e=(i+1)/14*6.2832,R0=27;T.quad([hb2[0]+Math.cos(e)*R0,top-26,hb2[1]+Math.sin(e)*R0],[hb2[0]+Math.cos(a)*R0,top-26,hb2[1]+Math.sin(a)*R0],[hb2[0]+Math.cos(a)*R0,top+15,hb2[1]+Math.sin(a)*R0],[hb2[0]+Math.cos(e)*R0,top+15,hb2[1]+Math.sin(e)*R0],st)}
    add(T,wm)}
  // Murrayfield: a tall oval of stands under white roof masts
  {const T=new Tri(),[x,z]=J.murrayfield,y=at(x,z)-2,M=40,E=(a,b,i)=>{const t=i/M*6.2832,cs=Math.cos(t),sn=Math.sin(t),f=1/Math.pow(Math.pow(Math.abs(cs),3)+Math.pow(Math.abs(sn),3),1/3);return[x+a*cs*f,z+b*sn*f]};
    for(let i=0;i<M;i++){const A=E(112,88,i),B=E(112,88,i+1),C=E(120,96,i+1),D=E(120,96,i),I=E(62,42,i),K=E(62,42,i+1),q=[.46,.45,.43],v=i%4?.42:.30;T.quad([B[0],y,B[1]],[A[0],y,A[1]],[D[0],y+30,D[1]],[C[0],y+30,C[1]],[v,v*.98,v*.95]);T.quad([C[0],y+30,C[1]],[D[0],y+30,D[1]],[I[0],y+38,I[1]],[K[0],y+38,K[1]],q);T.quad([D[0],y+29,D[1]],[C[0],y+29,C[1]],[K[0],y+37,K[1]],[I[0],y+37,I[1]],[.1,.1,.11]);if(i%5===2)block(T,D[0],D[1],y,1.6,1.6,49,0,1,[.62,.62,.6],[.62,.62,.6])}add(T,dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),{key:'mur',csm:false}))}
  return{at,J}}
