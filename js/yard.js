// Back greens: garden walls, fences, hedges and the grass that stands up around your feet.
import * as THREE from 'three';
import {dress,U} from './render.js';
import {W,H,cell,rng,mb,inst,MAT as M} from './world.js';
export const GREEN={value:null},LAND={value:null};
// one rule for where rough grass grows, used by the ground shader and by the blades
export const GRASSAT=`float grassAt(vec2 w){vec2 u=(w-gb.xz)/(gb.yw-gb.xz);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;vec2 g=texture2DLodEXT(greenMap,u,0.).rg;
  float o=texture2DLodEXT(landMap,u,0.).r*32.,n=texture2DLodEXT(sootMap,w*.045,3.).g,n2=texture2DLodEXT(sootMap,w*.4,3.).g;
  return max(smoothstep(.35,.75,g.r+(n2-.5)*.35),step(.5,g.g)*smoothstep(3.6,5.2,o+(n-.5)*7.+(n2-.5)*3.));}`.replace(/texture2DLodEXT/g,'textureLod');
export function blades(scene){const N=24000,S=24,R=rng(5),P=[],C=[];
  for(let b=0;b<9;b++){const a=R()*6.28,r=R()*.17,x=Math.cos(a)*r,z=Math.sin(a)*r,w=.0028+R()*.003,h=.55+R()*.45,l=R()*6.28,lx=Math.cos(l)*.35*h,lz=Math.sin(l)*.35*h,dx=Math.cos(a+1)*w,dz=Math.sin(a+1)*w,q=.75+R()*.5;
    const A=[x-dx,0,z-dz],B=[x+dx,0,z+dz],D=[x+dx*.7+lx*.35,h*.6,z+dz*.7+lz*.35],E=[x-dx*.7+lx*.35,h*.6,z-dz*.7+lz*.35],T=[x+lx,h,z+lz];for(const v of[A,B,D,A,D,E,E,D,T]){P.push(...v);C.push(q,v[1],R())}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));
  const I=new Float32Array(N*4);for(let i=0;i<N;i++){I[i*4]=R()*S;I[i*4+1]=R()*S;I[i*4+2]=R()*6.28;I[i*4+3]=R()}g.setAttribute('gi',new THREE.InstancedBufferAttribute(I,4));g.instanceCount=N;
  const m=dress(new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.85}),{key:'blade',uniforms:{greenMap:GREEN,landMap:LAND},
    vpars:`attribute vec4 gi;varying float vH;uniform float time,gco[6];uniform vec4 gb;uniform sampler2D greenMap,landMap,sootMap;${GRASSAT}
      float gHv(vec2 p){p/=500.;return gco[0]+gco[1]*p.x+gco[2]*p.y+gco[3]*p.x*p.x+gco[4]*p.x*p.y+gco[5]*p.y*p.y;}`,
    vbegin:`{vec2 c=gi.xy+${S}.*floor((cameraPosition.xz-gi.xy)/${S}.+.5);float d=length(c-cameraPosition.xz),k=grassAt(c)*smoothstep(${S/2}.,${S/2-7}.,d),cs=cos(gi.z),sn=sin(gi.z);
      float tall=mix(.028,.075,textureLod(sootMap,c*.21,2.).g+gi.w*.35);vH=position.y;vec3 q=vec3(position.x*cs-position.z*sn,position.y*tall*k,position.x*sn+position.z*cs);q.xz*=k>.02?.9+gi.w*.8:0.;
      q.xz*=mix(1.,.45,position.y);float wv=sin(time*1.7+c.x*.6+c.y*.45)*.014*position.y;transformed=vec3(c.x+q.x+wv,gHv(c)+q.y-.005,c.y+q.z);}`,
    fpars:'varying float vH;',color:'{float n=texture2D(sootMap,vWp.xz*.045).g;diffuseColor.rgb=mix(vec3(.030,.048,.011),mix(vec3(.062,.098,.024),vec3(.125,.130,.042),n*.8),vH)*vColor.r;}',normal:'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'});
  const k=new THREE.Mesh(g,m);k.frustumCulled=false;k.receiveShadow=true;scene.add(k);W.blades=k;
  // only the blades that stand on grass get drawn, looked up again each time you move a step
  const all=I.slice(),at=g.attributes.gi;let lx=1e9,lz=1e9;W.mow=p=>{if(Math.hypot(p.x-lx,p.z-lz)<.8)return;lx=p.x;lz=p.z;let n=0;for(let i=0;i<N;i++){const a=all[i*4],b=all[i*4+1],x=a+S*Math.floor((p.x-a)/S+.5),z=b+S*Math.floor((p.z-b)/S+.5);if((x-p.x)**2+(z-p.z)**2>169||!W.grassy(x,z))continue;I[n*4]=a;I[n*4+1]=b;I[n*4+2]=all[i*4+2];I[n*4+3]=all[i*4+3];n++}g.instanceCount=n;k.visible=n>0;at.clearUpdateRanges();at.addUpdateRange(0,n*4);at.needsUpdate=n>0}}
const lows=new Map();
export function bump(x,z){const a=lows.get(Math.floor(x/4)+','+Math.floor(z/4));if(!a)return 0;let b=0;for(const s of a){const t=Math.max(0,Math.min(s[4],(x-s[0])*s[2]+(z-s[1])*s[3])),d=Math.hypot(x-s[0]-s[2]*t,z-s[1]-s[3]*t);if(d<.75)b=Math.max(b,s[5]*(1-Math.max(0,d-.2)/.55))}return b}
export function bars(scene,map){const R=rng(61),hedge=[];
  for(const b of map.bars||[]){const l=b.l;const tone=[[.92,.86,.76],[.70,.69,.66],[.60,.58,.55]][Math.floor(R()*3)],wood=[[1.5,1.25,.95],[1.1,.95,.8],[.8,.95,.75]][Math.floor(R()*3)],col=b.k==='f'&&R()<.45;
    for(let i=0;i<l.length-2;i+=2){const ax=l[i],az=l[i+1],L0=Math.hypot(l[i+2]-ax,l[i+3]-az);if(L0<.3)continue;const dx=(l[i+2]-ax)/L0,dz=(l[i+3]-az)/L0,n=Math.max(1,Math.round(L0/3)),L=L0/n,h=Math.min(1.7,b.h);
      for(let j=0;j<n;j++){const x0=ax+dx*L*j,z0=az+dz*L*j,x=x0+dx*L/2,z=z0+dz*L/2,y=H(x,z);if(cell(x,z)===1)continue;
        for(let a=Math.floor((Math.min(x0,x0+dx*L)-.8)/4);a<=Math.floor((Math.max(x0,x0+dx*L)+.8)/4);a++)for(let c=Math.floor((Math.min(z0,z0+dz*L)-.8)/4);c<=Math.floor((Math.max(z0,z0+dz*L)+.8)/4);c++){const k=a+','+c;(lows.get(k)||lows.set(k,[]).get(k)).push([x0,z0,dx,dz,L,h])}
        const bx=(mat,w,y0,y1,c,sc,ex=0)=>{const m=mb(mat,x,z),hl=L/2+ex,k=w/2,u=L*j,p=(a,b2,yy)=>[x+dx*a-dz*b2,yy,z+dz*a+dx*b2];
          for(const[a0,b0,a1,b1,nn]of[[-hl,k,hl,k,[-dz,0,dx]],[hl,-k,-hl,-k,[dz,0,-dx]],...(j===n-1?[[hl,k,hl,-k,[dx,0,dz]]]:[]),...(j?[]:[[-hl,-k,-hl,k,[-dx,0,-dz]]])]){const e=Math.hypot(a1-a0,b1-b0);m.quad(p(a0,b0,y0),p(a1,b1,y0),p(a1,b1,y1),p(a0,b0,y1),nn,[u/sc,y0/sc,(u+e)/sc,y0/sc,(u+e)/sc,y1/sc,u/sc,y1/sc],c)}
          m.quad(p(-hl,k,y1),p(hl,k,y1),p(hl,-k,y1),p(-hl,-k,y1),[0,1,0],[u/sc,0,(u+L)/sc,0,(u+L)/sc,w/sc,u/sc,w/sc],c)};
        if(b.k==='w'||b.k==='r'){bx('rubble',.34,y-.4,y+h-.09,tone,1.7);bx('smooth',.46,y+h-.09,y+h,tone.map(v=>v*.8),3,.02)}
        else if(b.k==='h'){bx('hedgec',.5,y-.1,y+h*.8,[.02,.035,.012],1);for(let q=.25;q<L;q+=.42)hedge.push([x0+dx*q+(R()-.5)*.08,y+h*.5,z0+dz*q+(R()-.5)*.08,h/1.35*(.93+R()*.14),R()*6])}
        else if(col){for(let q=0;q<L-.05;q+=.13)W.rail.push([x0+dx*q,H(x0+dx*q,z0+dz*q)+.28,z0+dz*q]);W.bar.push([x,y+.98,z,L,Math.atan2(-dz,dx)]);bx('rubble',.30,y-.4,y+.2,tone,1.7);bx('smooth',.38,y+.2,y+.28,tone,3)}
        else{bx('plank',.03,y+.05,y+h*1.12,wood,1.5);box1(x0,z0,dx,dz,h,y)}}}}
  function box1(x,z,dx,dz,h,y){const m=mb('plank',x,z),k=.05,p=(a,b,yy)=>[x+dx*a-dz*b,yy,z+dz*a+dx*b],c=[.8,.7,.6];for(const[a0,b0,a1,b1,nn]of[[-k,k,k,k,[-dz,0,dx]],[k,k,k,-k,[dx,0,dz]],[k,-k,-k,-k,[dz,0,-dx]],[-k,-k,-k,k,[-dx,0,-dz]]])m.quad(p(a0,b0,y-.1),p(a1,b1,y-.1),p(a1,b1,y+h*1.18),p(a0,b0,y+h*1.18),nn,[0,0,.07,0,.07,.9,0,.9],c)}
  W.hedge=hedge}
