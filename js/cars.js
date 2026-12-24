// Parked cars: "Generic passenger car pack" by Comrade1280 (CC BY 4.0), resprayed in everyday colours. One draw call per model per block.
import {pic,pack,shape} from './pix.js';
import * as THREE from 'three';
import {dress,SIDE} from './render.js';
import {W,rng,cell,H} from './world.js';
import {zoneAt} from './stone.js';
import {T as TILE} from './tile.js';
import {GREEN} from './yard.js';
import {bus} from './bus.js';
import {cab} from './cab.js';
import {shut} from './shut.js';
// a lighter copy of a model for the distance: points that share a small box are welded together
export function lite(g,s){const P=g.attributes.position,N=g.attributes.normal,U2=g.attributes.uv,n=P.count,ix=g.index,m=ix?ix.count:n,map=new Map(),rep=new Uint32Array(n),q=v=>Math.round(v/s);
  for(let i=0;i<n;i++){const k=q(P.getX(i))+'|'+q(P.getY(i))+'|'+q(P.getZ(i))+'|'+(N?Math.round(N.getX(i))+','+Math.round(N.getY(i))+','+Math.round(N.getZ(i)):'')+'|'+(U2?Math.round(U2.getX(i)*9)+','+Math.round(U2.getY(i)*9):'');let r=map.get(k);if(r===undefined)map.set(k,r=i);rep[i]=r}
  const out=[],id=[];for(let i=0;i<n;i++)id[i]=0;for(let t=0;t<m;t+=3){const a=ix?ix.getX(t):t,b=ix?ix.getX(t+1):t+1,c=ix?ix.getX(t+2):t+2,A=rep[a],B=rep[b],C=rep[c];const same=(i,j)=>q(P.getX(i))===q(P.getX(j))&&q(P.getY(i))===q(P.getY(j))&&q(P.getZ(i))===q(P.getZ(j));if(same(A,B)||same(B,C)||same(A,C))continue;out.push(A,B,C)}
  const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(out);return h}
export const PAINT=[[.66,.66,.65],[.012,.012,.014],[.42,.43,.44],[.016,.045,.15],[.16,.165,.17],[.62,.62,.60],[.33,.335,.34],[.024,.072,.17],[.25,.012,.012],[.022,.024,.027],[.46,.465,.47],[.70,.70,.69],[.10,.105,.11],[.045,.075,.13],[.20,.010,.014]];
export const REFL=`{vec3 rf=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float up=rf.y/max(length(rf.xz),.05)*11.+1.;float bl=smoothstep(8.,13.,up);float az=atan(rf.z,rf.x);vec3 wall=vec3(.17,.145,.12)*(.55+.6*(.5+.5*sin(az*19.+vWp.x*.3)))*(.6+.05*up);if(rf.y<0.)wall=vec3(.075);
  reflectedLight.indirectSpecular*=mix(.12,1.,bl);clearcoatSpecularIndirect=mix(wall*(.04+.9*pow(1.-saturate(dot(normal,geometryViewDir)),5.)),clearcoatSpecularIndirect,bl);}`;
// polished paint and glass: the fronts on whichever side of the street the ray goes to, never an even grey
const SPEC=`{vec3 w3=vec3(.3,.6,.1);float dk=cPt>.5?.7:.3;vec3 rf=normalize(inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix)),sd=normalize(vSd);sd*=dot(rf,sd)<0.?-1.:1.;
      float bl=smoothstep(8.,13.,rf.y/max(length(rf.xz),.05)*11.+1.),fr=pow(1.-saturate(dot(normal,geometryViewDir)),5.);vec3 rc=across(rf,sd,9.,max(vWp.y-gH(vWp.xz),.05),0.);
      reflectedLight.indirectSpecular*=mix(.12,1.,bl);clearcoatSpecularIndirect=mix(rc*.45*(.04+.9*fr),clearcoatSpecularIndirect,bl);
      reflectedLight.indirectSpecular=mix(vec3(dot(reflectedLight.indirectSpecular,w3)),reflectedLight.indirectSpecular,dk);clearcoatSpecularIndirect=mix(vec3(dot(clearcoatSpecularIndirect,w3)),clearcoatSpecularIndirect,dk);
      reflectedLight.indirectSpecular+=rc*(cGl*(.055+.9*fr)+cPt*(1.-cDt)*(.045+.6*fr))*mix(.45,1.,op);}`;
// number plates: S for Scotland, two letters, the year, three more
function plates(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),R=rng(77),A='ABCDEFGHJKLMNOPRSTUVWXYZ',l=()=>A[Math.floor(R()*23)];x.fillStyle='#fff';x.fillRect(0,0,1024,512);x.fillStyle='#000';x.font='700 54px "Barlow Condensed","Arial Narrow",Arial';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<32;i++){const y=[14,15,16,17,18,19,20,21,22,23,24,25,64,66,68,70,71,72,73,74][Math.floor(R()*20)];x.save();x.translate(128+(i%4)*256,34+(i>>2)*64);x.scale(1.16,1);x.fillText(`S${'KNFGLY'[Math.floor(R()*6)]}${y} ${l()}${l()}${l()}`,0,0,205);x.restore()}const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t}
export let meta;
// c.l: the car itself, then lighter and lighter copies of it (tools/cars.mjs)
export async function loadCars(){const[h,b,at]=await pack('pix/cars.gz');meta=h;const plT={value:plates()};
  for(const c of meta){c.l=c.L.map(o=>shape(b,at,o));c.g=c.l[0];
    const mr=pic('car_'+c.k+'_m',{srgb:0,flip:0,wrap:0,an:2});
    c.m=dress(new THREE.MeshPhysicalMaterial({map:pic('car_'+c.k+'_c',{flip:0,wrap:0,an:8}),roughnessMap:mr,metalnessMap:mr,roughness:1,metalness:1,clearcoat:1,clearcoatRoughness:.035}),{key:'car'+c.k,nocolor:true,across:1,uniforms:{plT},vpars:SIDE.v+'varying vec3 vO;varying float vPl;',vbegin:SIDE.b+'vO=position;vPl=0.;\n#ifdef USE_INSTANCING_COLOR\nvPl=fract(dot(instanceColor,vec3(917.3,511.7,733.1)));\n#endif\n',fpars:SIDE.v+'uniform sampler2D plT;varying float vPl;varying vec3 vO;float cPt=0.,cDt=0.,cGl=0.;const float PLX='+(c.size[0]/2-.28).toFixed(3)+',PLY=.47;',
      color:`{vec3 cm=texture2D(roughnessMap,vMapUv).rgb;cPt=cm.r;cGl=1.-smoothstep(.06,.14,max(cm.r,max(cm.g,cm.b)));vec3 pc=vec3(1.);
        #ifdef USE_COLOR
          pc=vColor.rgb;
        #endif
        #ifdef USE_INSTANCING_COLOR
          pc=vColor.rgb;
        #endif
        vec3 k=texture2D(map,vMapUv).rgb;k=mix(k,vec3(dot(k,vec3(.40)))*vec3(.96,1.,1.05),step(.5,cm.b)*(1.-cPt));diffuseColor.rgb=mix(k,pc*(.42+.58*pow(k.r/.604,.35))*smoothstep(0.,.045,k.r),cPt);float n=texture2D(sootMap,vO.xy*.6+vO.z*.7).g;cDt=clamp(smoothstep(.5,.12,vO.y)*(.1+n)*.3,0.,.26);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.115,.105),cDt);
        // number plates: white in front, yellow behind
        {vec2 q=vec2(vO.z,vO.y-PLY);float on=step(abs(q.x),.26)*step(abs(q.y),.056)*step(PLX,abs(vO.x));if(on>.5){float id=floor(clamp(vPl,0.,.999)*32.),sx=vO.x<0.?1.:-1.;vec2 pu=vec2((mod(id,4.)+.5+q.x*sx/.54)/4.,1.-(floor(id/4.)+.5-q.y/.125)/8.);float ink=1.-texture2D(plT,pu).r;
          diffuseColor.rgb=mix(vO.x<0.?vec3(.62,.62,.59):vec3(.62,.42,.04),vec3(.012),ink);cPt=0.;cGl=0.;}}
        // through the glass: grey trim, the tops of the seats, light from the far windows
        float st=smoothstep(.10,.06,abs(abs(vO.z)-.36)-.12)*smoothstep(1.22,1.12,vO.y);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.034,.037,.038),vec3(.008),max(st,smoothstep(1.02,.92,vO.y))),cGl);}`,
      rough:'roughnessFactor=mix(mix(roughnessFactor,.14,cPt),.8,cDt);',spec:SPEC})}
  meta.push({k:'g',...bus(SPEC)},{k:'cab',...cab(SPEC)},{k:'tour',...bus(SPEC,1)});for(const c of meta)c.l||=[c.g,c.g,lite(c.g,.10),lite(c.g,.22)]}
// A lot of cars, each drawn from the copy that suits how far off it is. n: how many of each model at most. Every time: begin(), put(model, metres off, place, colour) for each, end().
const STEP=[14,36,90];
export class Fleet{constructor(scene,n,moving){this.m=meta.map((c,v)=>n[v]?c.l.map((g,i)=>{const I=new THREE.InstancedMesh(g,c.m,n[v]);I.setColorAt(0,new THREE.Color(1,1,1));I.count=0;I.visible=false;I.frustumCulled=false;I.receiveShadow=true;I.castShadow=i<2;I.userData.noocc=1;if(moving){I.userData.dyn=1;I.instanceMatrix.setUsage(THREE.DynamicDrawUsage)}I.matrixAutoUpdate=false;scene.add(I);return I}):null)}
  begin(){for(const L of this.m)if(L)for(const I of L)I.count=0}
  put(v,D,m,c,least=0){let i=least;while(i<3&&D>STEP[i])i++;const I=this.m[v][i],k=I.count;if(k>=I.instanceMatrix.count)return;I.count++;I.instanceMatrix.array.set(m,k*16);I.instanceColor.array.set(c,k*3)}
  end(){for(const L of this.m)if(L)for(const I of L){if(!(I.visible=I.count>0))continue;for(const k of[I.instanceMatrix,I.instanceColor]){k.clearUpdateRanges();k.addUpdateRange(0,I.count*k.itemSize);k.needsUpdate=true}}}}
// places the map counts as parking where people stand and look instead: the Heart of Midlothian, the west door of St Giles' (city metres, radius)
const NONE=[[2614.3,-1219,9.5],[2623.5,-1205.2,11],[2696,-1283,18]];
const lens=p=>{const L=[0];for(let i=2;i<p.length;i+=2)L.push(L.at(-1)+Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]));return L},walk=(p,L)=>{let i=0;return s=>{while(i>0&&L[i]>s)i--;while(i<L.length-2&&L[i+1]<s)i++;const l=L[i+1]-L[i]||1,f=(s-L[i])/l,dx=(p[i*2+2]-p[i*2])/l,dz=(p[i*2+3]-p[i*2+1])/l;return[p[i*2]+dx*l*f,p[i*2+1]+dz*l*f,dx,dz]}};
export function cars(scene,map){const R=rng(4),list=meta.map(()=>[]),pv=[],pc=[],other=(prev,f)=>{let a,n=0;do a=f();while(prev.includes(a)&&n++<9);prev.push(a);if(prev.length>2)prev.shift();return a};W.hub=[];
  const im0=GREEN.value.image,lawnAt=(x,z)=>im0.data[(Math.min(im0.height-1,Math.max(0,Math.floor(z-map.b[2])))*im0.width+Math.min(im0.width-1,Math.max(0,Math.floor(x-map.b[0]))))*4]>70;
  const model=()=>other(pv,()=>[0,0,0,1,1,1,3,5,5,5,3,2][Math.floor(R()*12)]),paint=()=>PAINT[other(pc,()=>Math.floor(R()*PAINT.length))],yaw=(dx,dz,f)=>Math.atan2(dz*f,-dx*f);
  // where the map knows of a parking place, that is where cars stand: bays along the street, car parks, forecourts
  const spots=new Map(),K=(x,z)=>Math.floor(x/6)*4096+Math.floor(z/6),taken=(x,z,r)=>{for(let i=-6;i<7;i+=6)for(let j=-6;j<7;j+=6)for(const q of spots.get(K(x+i,z+j))||[])if(Math.hypot(q[0]-x,q[1]-z)<r)return true;return false};
  if(map.bays){const q=map.bays,stuff=[...map.trees,...map.lamps||[]];for(let i=0;i<q.length;i+=5){const x=q[i]/40,z=q[i+1]/40;(spots.get(K(x,z))||spots.set(K(x,z),[]).get(K(x,z))).push([x,z])}
    const busy=new Map();for(const s of stuff){const k=K(s[0],s[1]);(busy.get(k)||busy.set(k,[]).get(k)).push(s)}
    for(let i=0;i<q.length;i+=5){const x=q[i]/40,z=q[i+1]/40,a=q[i+2]/1e4,L=q[i+3]/100,B=(q[i+4]>>1)/50,lot=q[i+4]&1,ux=Math.cos(a),uz=Math.sin(a);if(x<-600||x>720||z<-556||z>568||R()>(lot?.66:.86)||shut(x,z)||NONE.some(p=>Math.hypot(x+TILE.o[0]-p[0],z+TILE.o[1]-p[1])<p[2]))continue;
      let ok=true;for(const e of[-2,0,2])for(const w of[-.8,.8]){const X=x+ux*e-uz*w,Z=z+uz*e+ux*w;if(cell(X,Z)===2||lawnAt(X,Z))ok=false}for(let i=-6;i<7&&ok;i+=6)for(let j=-6;j<7;j+=6)for(const s of busy.get(K(x+i,z+j))||[]){const dx=s[0]-x,dz=s[1]-z;if(Math.abs(dx*ux+dz*uz)<2.4&&Math.abs(dz*ux-dx*uz)<1.15)ok=false}if(!ok)continue;
      let v=model(),sz=meta[v].size;if(sz[2]>B-.35){v=0;sz=meta[0].size}const g=R()<.72?1:-1,o=Math.max(-.5,Math.min(.5,(L-sz[0])/2*(R()-.5)));W.cars.push({x:x+ux*o,z:z+uz*o,ux,uz,l:sz[0]/2,w:sz[2]/2});list[v].push([x+ux*o,z+uz*o,yaw(ux,uz,g)+(R()-.5)*.045,paint()])}}
  // rows along the kerb: nearly full, noses mostly the way the traffic goes, with the big shared bins standing in among them
  for(const[f,p]of map.mk.p){if(shut(p[0],p[1])||shut(p.at(-2),p.at(-1)))continue;const L=lens(p),T=L.at(-1),at=walk(p,L),h=at(T/2),kerb=cell(h[0]+h[3]*1.8,h[1]-h[2]*1.8)!==1?1:-1,zn=zoneAt(h[0],h[1],TILE.name),bins=/tene|old|new|south/.test(zn)&&f!==2;
    if(f===2){for(let s=1.4+R();s<T-1.2;s+=2.55){if(R()<.2)continue;const[x,z,dx,dz]=at(s);if(taken(x,z,2.6))continue;const v=model(),sz=meta[v].size,nx=-dz,nz=dx,g=R()<.75?1:-1;W.cars.push({x,z,ux:nx,uz:nz,l:sz[0]/2,w:sz[2]/2});list[v].push([x,z,yaw(nx,nz,g)+(R()-.5)*.04,paint()])}continue}
    let hub=8+R()*38;for(let s=.5+R()*.8;s<T-3.4;){
      if(bins&&s>hub&&T-s>6){const n=Math.min(5,Math.floor((T-s-1)/1.5),2+Math.floor(R()*4));for(let i=0;i<n;i++){const[x,z,dx,dz]=at(s+.75+i*1.5);W.hub.push([x+kerb*dz*.36,z-kerb*dx*.36,Math.atan2(kerb*dz,-kerb*dx),i%4,1])}s+=n*1.5+.8;hub=s+42+R()*34;continue}
      const v=model(),sz=meta[v].size;if(s+sz[0]>T-.2)break;if(R()<(f?.86:.80)){const[x,z,dx,dz]=at(s+sz[0]/2);if(cell(x+dx*1.9,z+dz*1.9)===1&&cell(x-dx*1.9,z-dz*1.9)===1){const fw=kerb*(R()<.86?1:-1),o=kerb*(.90-sz[2]/2+(R()-.5)*.14),X=x+dz*o,Z=z-dx*o;if(taken(X,Z,3.1)){s+=1.2;continue}W.cars.push({x:X,z:Z,ux:dx,uz:dz,l:sz[0]/2,w:sz[2]/2});if(R()<.02)W.tarps.push([X,Z,Math.atan2(-dz,dx)]);else list[v].push([X,Z,yaw(dx,dz,fw)+(R()-.5)*.03,paint()])}}s+=sz[0]+.55+R()*.8}}
  // yards and back lanes: a car pulled in here and there, never on a pavement
  {const im=GREEN.value.image,d=im.data,b=map.b,lawn=(x,z)=>d[(Math.min(im.height-1,Math.max(0,Math.floor(z-b[2])))*im.width+Math.min(im.width-1,Math.max(0,Math.floor(x-b[0]))))*4]>70;W.lawnAt=lawn;
  for(const r of map.roads){if(r.c!=='service')continue;for(let i=0;i<r.l.length-2;i+=2){const ax=r.l[i],az=r.l[i+1],bx=r.l[i+2],bz=r.l[i+3],L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L;
    for(const s of[1,-1])for(let t=4;t<L-3;t+=5.6+R()*2){if(R()<.3)continue;const v=other(pv,()=>[0,1,1,0,3,3,5,5][Math.floor(R()*8)]),sz=meta[v].size,o=(r.w/2+sz[2]/2+.25)*s,x=ax+dx*t-dz*o,z=az+dz*t+dx*o;if(x<-420||x>480||z<-330||z>330)continue;
      let ok=true;for(const k of[-2.9,-1.4,0,1.4,2.9])for(const w of[-1.5,-.9,0,.9,1.5]){const X=x+dx*k-dz*w,Z=z+dz*k+dx*w,q=cell(X,Z);if(q===2||Math.abs(w)<1&&(q!==0||!W.yardAt(X,Z))||lawn(X,Z))ok=false}if(!ok||taken(x,z,3.6)||W.doors.some(q=>Math.hypot(q.x-x,q.z-z)<3.6)||W.cars.some(q=>Math.hypot(q.x-x,q.z-z)<(q.l>1?5.2:2.7)))continue;
      const fl=R()<.5?s:-s;W.cars.push({x,z,ux:dx,uz:dz,l:sz[0]/2,w:sz[2]/2});list[v].push([x,z,Math.atan2(-dz*fl,dx*fl)+(R()-.5)*.05,paint()])}}}}
  // where each car sits, worked out once: a model, a slope, a colour
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),one=new THREE.Vector3(1,1,1),v3=new THREE.Vector3();
  const all=[];list.forEach((l,v)=>l.forEach(c=>{const y=H(c[0],c[1])-(cell(c[0],c[1])===1?.12:0),fx=Math.cos(c[2]),fz=-Math.sin(c[2]),gr=(H(c[0]+fx,c[1]+fz)-H(c[0]-fx,c[1]-fz))/2,sx=-fz,sz=fx,gs=(H(c[0]+sx*.7,c[1]+sz*.7)-H(c[0]-sx*.7,c[1]-sz*.7))/1.4;e.set(-Math.atan(gs)*.8,c[2],Math.atan(gr),'YXZ');m.compose(v3.set(c[0],y,c[1]),q.setFromEuler(e),one);all.push({v,x:c[0],y,z:c[1],m:m.toArray(),c:c[3].map(k=>k*(.985+R()*.03)),s:meta[v].size})}));
  const F=new Fleet(scene,meta.map((_,v)=>all.filter(a=>a.v===v).length));
  // the dark pool under every parked car
  let pool;{const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');{const d=x.createImageData(128,64),f=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};for(let j=0;j<64;j++)for(let i=0;i<128;i++)d.data[(j*128+i)*4+3]=255*f(i,2,24)*f(127-i,2,24)*f(j,1,22)*f(63-j,1,22);x.putImageData(d,0,0)}const t=new THREE.CanvasTexture(c);pool=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.96,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),Math.max(1,all.length));const A=new THREE.Matrix4();for(const a of all){A.fromArray(a.m).multiply(m.makeTranslation(0,.012,0)).multiply(m.makeScale(a.s[0]*1.16,1,a.s[2]*1.22));a.p=A.toArray()}pool.count=0;pool.frustumCulled=false;pool.renderOrder=1.5;pool.userData.noocc=1;scene.add(pool)}
  let px=1e9,pz=0,pa=9,pw=null;
  // called often, does its work only when you have moved or turned enough to matter
  W.fleet=(p,ya,wide)=>{let d=ya-pa;d-=Math.round(d/6.2832)*6.2832;if(pw===!!wide&&Math.hypot(p.x-px,p.z-pz)<3&&Math.abs(d)<.22)return;px=p.x;pz=p.z;pa=ya;pw=!!wide;F.begin();pool.count=0;const sx=-Math.sin(ya),sz=-Math.cos(ya);
    for(const a of all){const X=a.x-p.x,Z=a.z-p.z,D=Math.hypot(X,Z);if(wide){F.put(a.v,D,a.m,a.c,3);continue}if(D>210||D>36&&X*sx+Z*sz<D*.30-6)continue;F.put(a.v,D,a.m,a.c);if(D<120){pool.instanceMatrix.array.set(a.p,pool.count++*16)}}
    F.end();pool.visible=pool.count>0;pool.instanceMatrix.clearUpdateRanges();pool.instanceMatrix.addUpdateRange(0,pool.count*16);pool.instanceMatrix.needsUpdate=true};W.nCars=all.length}
