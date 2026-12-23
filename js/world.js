// Builds Gorgie from data/map.json.
import * as THREE from 'three';
import {shopStyle,shopSign,signCanvas} from './shops.js';
import {GLTFLoader} from '../vendor/jsm/loaders/GLTFLoader.js';
import {mergeGeometries} from '../vendor/jsm/utils/BufferGeometryUtils.js';
import {dress,U,SOOT,WET,SUN} from './render.js';
import {cars,lite} from './cars.js';
import {furniture} from './street.js';
import {city} from './city.js';
import {detail} from './detail.js';
import {initOcc,occlude} from './occlude.js';
import {GREEN,LAND,GRASSAT,blades,bump,bars} from './yard.js';
export const W={segs:new Map(),cars:[],roads:[],signs:[]};
export const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let co;export const H=(x,z)=>{x/=500;z/=500;return co[0]+co[1]*x+co[2]*z+co[3]*x*x+co[4]*x*z+co[5]*z*z};
let gd,gw,gh,gb;export const cell=(x,z)=>{const i=Math.floor(x-gb[0]),j=Math.floor(z-gb[2]);return i<0||j<0||i>=gw||j>=gh?2:gd[j*gw+i]};
export const grid=()=>({d:gd,w:gw,h:gh,x:gb[0],z:gb[2]});
export const footY=(x,z)=>H(x,z)-(cell(x,z)===1?.12:0)+bump(x,z);
const CH=90,chunks={};
// few-sided things go in big pieces, so the ground is a dozen draws and not four hundred
const BIG={road:200,yard:200,pave:200,grass:200,setts:200,door:120};
// four corners to a face, not six; slivers thinner than 12 cm go in a side pile that is only drawn close up
const THIN=new Set(['trim','smooth','paint','plank','metal']);
class MB{constructor(mat){this.p=[];this.n=[];this.u=[];this.c=[];this.x=[];this.thin=THIN.has(mat)}
  quad(a,b,c,d,n,u,col){ // a,b,c,d counter-clockwise from outside
    if(this.thin){const e=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(Math.min(e(a,b),e(a,d))<.0156){(this.f||(this.f=new MB())).quad(a,b,c,d,n,u,col);return}}
    const k=this.p.length/3;this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);for(let i=0;i<4;i++){this.n.push(n[0],n[1],n[2]);this.c.push(col[0],col[1],col[2])}this.u.push(u[0],u[1],u[2],u[3],u[4],u[5],u[6],u[7]);this.x.push(k,k+1,k+2,k,k+2,k+3)}
  tri(P,N,Uv,col){const i=this.p.length/3;for(let k=0;k<3;k++){this.p.push(...P[k]);this.n.push(...N);this.u.push(...Uv[k]);this.c.push(...col)}this.x.push(i,i+1,i+2)}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.p.length/3<65536?new THREE.Uint16BufferAttribute(this.x,1):new THREE.Uint32BufferAttribute(this.x,1));return g}}
export const mb=(mat,x,z)=>{const C=BIG[mat]||CH,k=mat+'|'+Math.floor(x/C)+'|'+Math.floor(z/C);return chunks[k]||(chunks[k]=new MB(mat))};
export const MAT={};const M=MAT;
function materials(r){
  const L=new THREE.TextureLoader(),an=Math.min(8,r.capabilities.getMaxAnisotropy());
  const T=(n,srgb)=>{const t=L.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=an;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
  const std=(n,o={},d={})=>{const arm=T(n+'_r');const m=new THREE.MeshStandardMaterial({map:T(n+'_c',1),normalMap:T(n+'_n'),roughnessMap:arm,aoMap:arm,metalness:0,vertexColors:true,...o});return dress(m,d)};
  {const t=T('rooms',1);t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;U.rooms.value=t}U.sootMap.value=T('large_sandstone_blocks_c');U.macro.value=T('aerial_asphalt_01_c',1);U.crackMap.value=T('asphalt_02_c',1);
  const std2=(n,o={},d={})=>{const m=new THREE.MeshStandardMaterial({map:T(n+'_c',1),normalMap:T(n+'_n'),roughnessMap:T(n+'_r'),metalness:0,vertexColors:true,...o});return dress(m,d)};
  const wet={key:'wet',color:WET};
  // every building keeps its own colour and its own amount of a century's soot
  const HB='{vec3 lo=textureLod(map,vMapUv,6.5).rgb,me=textureLod(map,vMapUv,11.).rgb;diffuseColor.rgb*=mix(vec3(1.),me/max(lo,vec3(.02)),.55);float tv=textureLod(sootMap,vec2(vWp.x+vWp.z,vWp.y)/37.,4.5).g-.38;diffuseColor.rgb*=1.+tv*.8;}float hb=fract(dot(vColor.rgb,vec3(91.7,47.3,13.1))*3.);',st=(k,sat,mul)=>({key:'soot'+k,color:HB+`diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),diffuseColor.rgb,${sat})*vec3(${mul});`+SOOT});
  M.stone=std2('sandstone_blocks_05',{normalScale:new THREE.Vector2(.45,.45)},st('a','.5','1.0,1.03,.98'));M.ashlar=std2('rock_2',{normalScale:new THREE.Vector2(.55,.55)},(o=>({...o,grad:1,key:'ashcut',fpars:'vec2 qUv,bD,bS;vec3 bT;float b1,b2;',
    // every block is its own cut of the photo, with a real recessed joint round it
    uv:`{bT=abs(vWn.y)>.9?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),vWn));float u=dot(vWp,bT),y=vWp.y;vec2 wb=(texture2D(sootMap,vec2(u,y)*.9).rg-.42)*.012;qUv=vec2(u,y)/1.7;u+=wb.x;y+=wb.y;
      float v=y/.34,r=floor(v),b=u/.82+fract(r*.5)+.23*fract(sin(r*7.7)*91.);vec2 id=vec2(floor(b),r),f=vec2(fract(b),fract(v));bD=min(f,1.-f)*vec2(.82,.34);bS=sign(f-.5);b1=fract(sin(dot(id,vec2(12.98,78.23)))*4375.5);b2=fract(b1*37.7);pUv=qUv+vec2(b1,b2)*7.3;}`,
    color:o.color+`{float fw=max(length(fwidth(vWp))*.8,.0001),n=min(bD.x,bD.y),jn=1.-smoothstep(.0028,.0045+fw,n);vec3 av=textureLod(map,pUv,7.).rgb;float ts=dot(diffuseColor.rgb,vec3(.33))/max(dot(texture2D(map,pUv).rgb,vec3(.33)),.01);diffuseColor.rgb=mix(diffuseColor.rgb,av*ts,mix(.46,.72,smoothstep(.004,.03,fw)));vec3 g=vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1)));diffuseColor.rgb=mix(g,diffuseColor.rgb,.62);
      diffuseColor.rgb*=(.80+.36*b1)*mix(vec3(1.03,1.,.96),vec3(.99,.99,1.0),b2);diffuseColor.rgb*=1.-.16*smoothstep(.03,0.,n)*clamp(.03/fw,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.42+.012,jn*clamp(.012/fw,.10,1.));}`,
    normal:`{float fw=max(length(fwidth(vWp)),.0001),k=clamp(.02/fw,0.,1.);vec2 q=smoothstep(vec2(.013),vec2(.001),bD)*bS*k;vec2 t=(vec2(b1,b2)-.5)*.09;normal=normalize(normal+(viewMatrix*vec4(bT*(q.x*.8+t.x)+vec3(0.,1.,0.)*(q.y*.8+t.y),0.)).xyz);}`}))(st('b','.75','1.30,1.27,1.22')));M.rubble=std2('white_sandstone_bricks_03',{},st('c','.45','.86,.84,.82'));M.dark=std('large_sandstone_blocks',{},{});
  M.smooth=std2('rock_2',{normalScale:new THREE.Vector2(.42,.42)},(o=>({...o,color:o.color+'{vec3 av=textureLod(map,vMapUv,7.).rgb;float ts=dot(diffuseColor.rgb,vec3(.33))/max(dot(texture2D(map,vMapUv).rgb,vec3(.33)),.01);diffuseColor.rgb=mix(diffuseColor.rgb,av*ts,.52);diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.74)*vec3(1.02,.98,.93)*(.86+.3*textureLod(sootMap,vec2(vWp.x+vWp.z,vWp.y)/2.7,3.).g);}'}))(st('d','.5','1.32,1.29,1.24')));M.trim=M.smooth;M.brick=std('red_brick_03',{},st('e','.62','1.02,1.,.93'));M.slate=std2('grey_roof_01',{},{});
  M.road=std2('asphalt_04',{},wet);M.setts=std2('square_cobblestone',{},{key:'setts',color:'float sg=dot(diffuseColor.rgb,vec3(.33)),s1=texture2D(sootMap,vWp.xz*.045).g,s2=texture2D(sootMap,vWp.xz*.33).r,s3=textureLod(sootMap,vWp.xz/2.1,1.).b;diffuseColor.rgb=vec3(sg)*mix(vec3(.60,.585,.56),vec3(.54,.565,.62),s1)*(.72+.75*s1)*(.86+.3*s2);diffuseColor.rgb*=1.-.38*smoothstep(.50,.7,s3);'});M.pave=std('concrete_pavement',{},{key:'pave',fpars:'',uv:'{vec2 u=(vWp.xz-gb.xz)/(gb.yw-gb.xz);vec2 a=texture2D(dirMap,u).rg*2.-1.;a/=max(length(a),.01);pUv=vec2(dot(vWp.xz,a),dot(vWp.xz,vec2(-a.y,a.x)))/2.7;}',color:'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.4)*vec3(.76,.80,.83);{vec3 m2=texture2D(macro,vWp.xz/9.).rgb/vec3(.27,.26,.27);diffuseColor.rgb*=mix(vec3(1.),m2,.75);vec2 sl=floor(pUv*vec2(3.,6.)+vec2(floor(mod(pUv.y*6.,2.))*.5,0.));diffuseColor.rgb*=.86+.24*fract(sin(dot(sl,vec2(12.98,78.23)))*4375.5);float gm=smoothstep(.62,.8,texture2D(sootMap,vWp.xz*.31).r+texture2D(sootMap,vWp.xz*1.7).g*.3);diffuseColor.rgb*=1.-.25*gm;}'});const LAWN='{float l=dot(texture2D(grassT,vWp.xz/2.6).rgb,vec3(.33)),l2=dot(textureLod(grassT,vWp.xz/11.+.3,2.).rgb,vec3(.33)),n=texture2D(sootMap,vWp.xz*.045).g,n2=texture2D(sootMap,vWp.xz*.31).g;vec3 k=mix(vec3(.034,.056,.013),vec3(.088,.098,.030),clamp(n*1.1+(n2-.4)*.7,0.,1.))*(.35+l*1.9)*(.55+l2*2.);k=mix(k,vec3(.075,.056,.034)*(.6+l*2.),smoothstep(.62,.8,n2+n*.25)*.55);';
  M.grass=std('leafy_grass',{},{key:'lawn',fpars:'uniform sampler2D grassT,greenMap;',uniforms:{greenMap:GREEN,grassT:{value:T('leafy_grass_c',1)}},color:LAWN+'float gm=texture2D(greenMap,(vWp.xz-gb.xz)/(gb.yw-gb.xz)).r;diffuseColor.rgb=mix(vec3(.050,.043,.032)*(.5+l*2.),k,smoothstep(.25,.8,gm+(n2-.45)*.5));}'});M.yard=std2('asphalt_04',{},{key:'yard',fpars:'uniform sampler2D landMap,greenMap,grassT;'+GRASSAT,uniforms:{landMap:OPEN,greenMap:GREEN,grassT:{value:M.grass.map}},color:LAWN+'float g=grassAt(vWp.xz),n9=texture2D(sootMap,vWp.xz*.4).g;float n7=texture2D(sootMap,vWp.xz*.06).r,ly=dot(diffuseColor.rgb,vec3(.33));vec3 tm=mix(vec3(ly),diffuseColor.rgb,.35)*vec3(.33,.345,.36)*(.72+.62*n7)*(.85+.3*n9);tm=mix(tm,k*.8,.55*smoothstep(.60,.85,n9*.7+n7*.5));diffuseColor.rgb=mix(tm*(1.-.4*smoothstep(0.,.5,g+n9*.2)),k,g);}'});
  M.metal=std('corrugated_iron_02',{},{});M.plank=std2('wood_planks_grey',{},{key:'plank',color:'{float d=texture2D(sootMap,vWp.xz*.7+vWp.y*.6).g;diffuseColor.rgb*=.7+.7*d;}'});M.hedgec=dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),{});
  M.harl=std2('plastered_wall',{normalScale:new THREE.Vector2(1.6,1.6)},{key:'harl',color:'{float n=textureLod(sootMap,vec2((vWp.x+vWp.z)/2.7,vWp.y/19.),2.).g,b=textureLod(sootMap,vec2(vWp.x+vWp.z,vWp.y)/7.,3.).g,g=dot(texture2D(macro,vec2(vWp.x+vWp.z,vWp.y)/.9).rgb,vec3(.33))/.128,h=vWp.y-gH(vWp.xz);diffuseColor.rgb*=(.72+.28*g)*mix(1.,.52,smoothstep(.40,.72,n*.7+b*.4+.25*smoothstep(1.3,0.,h)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.07,.04),.45*smoothstep(.7,0.,h)*b);}'});M.shutter=std('painted_metal_shutter',{},{});
  M.paint=dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42}),{});
  M.kerb=std('concrete_pavement',{},{key:'kerb',color:'diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.25,1.24,1.20);'});
  // panelled front doors: bevelled panels, letterbox, handle, scuffs
  M.door=dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32}),{key:'door',vpars:'varying vec2 vD;',vbegin:'vD=uv;',
    fpars:`varying vec2 vD;float dbx(vec2 p,vec4 b){vec2 d=abs(p-(b.xy+b.zw)*.5)-(b.zw-b.xy)*.5;return length(max(d,0.))+min(max(d.x,d.y),0.);}
      float pan(float d){return -.012*smoothstep(.0,-.014,d)+.010*smoothstep(-.028,-.06,d);}
      float dh(vec2 p){float h=0.;h+=pan(dbx(p,vec4(.12,.18,.46,.86)));h+=pan(dbx(p,vec4(.56,.18,.90,.86)));h+=pan(dbx(p,vec4(.12,1.12,.46,1.98)));h+=pan(dbx(p,vec4(.56,1.12,.90,1.98)));h-=.006*smoothstep(.006,.0,abs(p.x-.51)-.001)*0.;return h;}
      float dm=0.,dg=0.;`,
    color:`{vec2 p=vD;float lb=dbx(p,vec4(.37,.94,.65,1.02)),kn=length(p-vec2(.93,1.02))-.028,yl=length(p-vec2(.94,1.22))-.022,num=dbx(p,vec4(.45,1.52,.57,1.60));dm=step(min(lb,min(kn,yl)),0.);float n=texture2D(sootMap,vWp.xz*.9+vWp.y*1.3).g,n2=texture2D(sootMap,vec2((vWp.x+vWp.z)*.8,vWp.y*.12)).r;
      dg=clamp(smoothstep(.55,0.,p.y)*(n*1.7)+smoothstep(.45,.7,n2)*.12,0.,.7);diffuseColor.rgb=mix(diffuseColor.rgb*(.9+.25*n2),vec3(.13,.115,.095),dg*.7);float gv=smoothstep(.0,-.012,dbx(p,vec4(.12,.18,.46,.86)))*0.;float ao=1.;vec4 bb[4];bb[0]=vec4(.12,.18,.46,.86);bb[1]=vec4(.56,.18,.90,.86);bb[2]=vec4(.12,1.12,.46,1.98);bb[3]=vec4(.56,1.12,.90,1.98);for(int i=0;i<4;i++){float d=dbx(p,bb[i]);ao*=1.-.45*smoothstep(.016,0.,abs(d+.012));}diffuseColor.rgb*=ao;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.45,.18),dm);diffuseColor.rgb*=1.-.75*step(abs(lb),.004)-.6*dm*step(abs(p.y-.98),.004)*step(lb,0.);}`,
    rough:'roughnessFactor=mix(mix(.34,.75,dg),.25,dm);',normal:'{vec3 tg=normalize(cross(vec3(0.,1.,0.),vWn));float e=.004,h0=dh(vD);vec2 g=vec2(dh(vD+vec2(e,0.))-h0,dh(vD+vec2(0.,e))-h0)/e;vec3 wn=normalize(vWn-tg*g.x*.8-vec3(0.,1.,0.)*g.y*.8);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}'});
  M.line=dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{key:'line',color:'{float w=textureLod(sootMap,vWp.xz*1.7,1.).g;diffuseColor.a*=smoothstep(.02,.2,w)*.85;}'});
  // sash windows: painted frame, parallax room behind, real sky in the glass
  M.glass=dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:0}),{key:'glass',
    color:`vec2 sz=vColor.rg*8.;float sd=vColor.b;vec2 p=vMapUvM*sz;vec3 vd=normalize(vWp-cameraPosition);vec3 tg=normalize(cross(vec3(0.,1.,0.),vWn));
     float fr=0.;vec2 e=min(p,sz-p);bool shop=sz.x>1.9;
     if(!shop){fr=max(fr,step(min(e.x,e.y),.07));fr=max(fr,step(abs(p.y-sz.y*.5),.035));if(fract(sd*7.)>.45)fr=max(fr,step(abs(p.x-sz.x*.5),.014)*step(sz.y*.5,p.y));}
     else{fr=max(fr,step(min(e.x,e.y),.05));fr=max(fr,step(abs(p.x-sz.x*.5),.03));fr=max(fr,step(abs(p.y-sz.y*.76),.025));}
     float dn=max(dot(vd,-vWn),.12);vec2 q=p+vec2(dot(vd,tg),vd.y)/dn*(shop?.9:.22);
     // a photographed room behind the glass, projected onto the walls of a box so it shifts as you walk past
     float k=fract(sd*13.7);vec3 ld=vec3(dot(vd,tg),vd.y,dot(vd,-vWn));vec3 hb3=shop?vec3(sz.x*.5+1.2,1.7,3.2):vec3(1.9,1.45,2.1);vec3 o3=vec3(p.x-sz.x*.5,p.y-(shop?1.35:.75),-hb3.z);
     vec3 iv=1./(ld+vec3(1e-5));vec3 tm=max((hb3-o3)*iv,(-hb3-o3)*iv);float th=min(tm.x,min(tm.y,tm.z));vec3 hp=o3+ld*th;float yaw=fract(sd*41.3)*6.283;vec3 hd=normalize(hp);float el=asin(clamp(hd.y,-1.,1.));
     float row=shop?floor(fract(sd*7.7)*3.):3.+floor(fract(sd*7.7)*5.);vec2 ruv=vec2(fract((atan(hd.z,hd.x)+yaw)/6.2832),1.-(row+clamp(.5-el/1.5708,.004,.996))/8.);
     vec3 room=texture2D(rooms,ruv).rgb;room=mix(vec3(dot(room,vec3(.3,.6,.1))),room,shop?.8:.30);room*=room*.6+.4;room*=(shop?.48:.13*(.35+fract(sd*5.3)))*(.25+.75*smoothstep(-.80,-.55,el));
     if(!shop){float cw=sz.x*(.13+.2*fract(sd*31.));float fold=.75+.25*sin(q.x*42.+sd*50.);
       if(k<.30&&(q.x<cw||q.x>sz.x-cw))room=mix(vec3(.42,.38,.31),vec3(.12,.07,.06),step(.75,fract(sd*91.)))*fold*.55;
       else if(k>.30&&k<.42)room=mix(room,vec3(.44,.43,.40)*(.8+.2*fold),step(sz.y*(.35+.4*fract(sd*17.)),q.y));
       else if(k>.42&&k<.50)room=mix(room,vec3(.5,.48,.44)*(.55+.45*smoothstep(.2,.3,abs(fract(q.y*22.)-.5))),.9);
       else if(k>.50&&k<.66)room=mix(room,vec3(.30,.30,.29)*(.75+.25*fold),.5);}
     vec3 paintc=shop?vec3(.05):mix(vec3(.62,.61,.57),vec3(.10,.13,.12),step(.93,fract(sd*57.)));
     diffuseColor.rgb=mix(room,paintc,fr);`,
    vpars:'varying vec2 vMapUvM;',vbegin:'vMapUvM=uv;',fpars:'varying vec2 vMapUvM;uniform sampler2D rooms;',
    rough:'roughnessFactor=mix(.04,.5,fr);',normal:'if(fr<.5){float w=sin(vWp.x*1.7+vWp.y*2.3+sd*40.)*.012;normal=normalize(normal+vec3(w,w*.7,0.));}',
    emissive:'if(fr<.5&&!shop&&fract(sd*77.)>.94)totalEmissiveRadiance+=vec3(.55,.34,.14)*(.4+room*2.);if(fr<.5&&shop)totalEmissiveRadiance+=room*vec3(.9,.82,.7)*(.25+.75*step(.3,fract(sd*23.)));',
    spec:'if(fr<.5){vec3 rf=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float h=vWp.y-gH(vWp.xz);float up=rf.y/max(length(rf.xz),.05)*14.+h;float roof=11.5+1.5*sin(floor(rf.x*9.+vWp.x*.06)*4.);float bl=smoothstep(roof,roof+.8,up);vec2 wq=vec2(atan(rf.z,rf.x)*14.+vWp.x*.2+vWp.z*.2,up);float win=step(.62,fract(wq.x*.36))*step(.4,fract(wq.y/3.35));reflectedLight.indirectSpecular=mix(vec3(dot(reflectedLight.indirectSpecular,vec3(.3,.6,.1))),reflectedLight.indirectSpecular,.35)*mix(.04,1.5,bl)+vec3(.035,.031,.026)*(1.-bl)*(1.-.3*win);}'});
}
W.shrubs=[];W.rail=[];W.bar=[];W.dish=[];W.shopf=[];W.doors=[];const SC={harl:2.2,plank:1.5,stone:1.7,ashlar:2.1,rubble:1.7,brick:1.05,metal:2.4,smooth:3,trim:3,shutter:2,dark:3};
// drawing tools for one flat stretch of wall; seg remembers what is where so paint can land on it
function kit(bx,bz,dx,dz,nx,nz,mx,mz,uo,trim,R,seg,ymax){const N=[nx,0,nz],P=(s,y,o=0)=>[bx+dx*s+nx*o,y,bz+dz*s+nz*o];
  const rec=(mat,s0,s1,ya,yb,o)=>{if(seg&&ya<ymax)(seg.ar||(seg.ar=[])).push([s0,s1,ya,yb,o,mat,uo])};
  const q=(mat,s0,s1,ya,yb,o,col,sc=SC[mat]||1)=>{if(s1-s0<.01||yb-ya<.01)return;rec(mat,s0,s1,ya,yb,o);mb(mat,mx,mz).quad(P(s0,ya,o),P(s1,ya,o),P(s1,yb,o),P(s0,yb,o),N,[(s0+uo)/sc,ya/sc,(s1+uo)/sc,ya/sc,(s1+uo)/sc,yb/sc,(s0+uo)/sc,yb/sc],col)};
  const ledge=(mat,s0,s1,ya,yb,o,col)=>{q(mat,s0,s1,ya,yb,o,col);const sc=SC[mat]||1,m=mb(mat,mx,mz);if(o<.001)return;m.quad(P(s0,yb,o),P(s1,yb,o),P(s1,yb,0),P(s0,yb,0),[0,1,0],[s0/sc,0,s1/sc,0,s1/sc,o/sc,s0/sc,o/sc],col);m.quad(P(s0,ya,0),P(s1,ya,0),P(s1,ya,o),P(s0,ya,o),[0,-1,0],[s0/sc,0,s1/sc,0,s1/sc,o/sc,s0/sc,o/sc],col);
    m.quad(P(s1,ya,o),P(s1,ya,0),P(s1,yb,0),P(s1,yb,o),[dx,0,dz],[0,0,.1,0,.1,.1,0,.1],col);m.quad(P(s0,ya,0),P(s0,ya,o),P(s0,yb,o),P(s0,yb,0),[-dx,0,-dz],[0,0,.1,0,.1,.1,0,.1],col)};
  const glass=(s0,s1,ya,yb,o)=>{rec('glass',s0,s1,ya,yb,o);mb('glass',mx,mz).quad(P(s0,ya,o),P(s1,ya,o),P(s1,yb,o),P(s0,yb,o),N,[0,0,1,0,1,1,0,1],[(s1-s0)/8,(yb-ya)/8,R()])};
  const hole=(s0,s1,ya,yb,d,c2,m2)=>{const m=mb(m2,mx,mz),k=[0,0,.1,0,.1,.8,0,.8];m.quad(P(s0,ya,0),P(s0,ya,-d),P(s0,yb,-d),P(s0,yb,0),[dx,0,dz],k,c2);m.quad(P(s1,ya,-d),P(s1,ya,0),P(s1,yb,0),P(s1,yb,-d),[-dx,0,-dz],k,c2);
    m.quad(P(s0,ya,0),P(s1,ya,0),P(s1,ya,-d),P(s0,ya,-d),[0,1,0],k,c2);m.quad(P(s0,yb,-d),P(s1,yb,-d),P(s1,yb,0),P(s0,yb,0),[0,-1,0],k,c2)};
  const sur=(s0,s1,ya,yb,hood)=>{const w=.17,o=.065,hd=((s0*7+ya*3)|0)%2;ledge('trim',s0-w,s0,ya-.02,yb+w,o,trim);ledge('trim',s1,s1+w,ya-.02,yb+w,o,trim);ledge('trim',s0-w,s1+w,yb,yb+w*1.3,o+.01,trim);if(hood)ledge('trim',s0-w-.06,s1+w+.06,yb+w*1.3,yb+w*1.3+.12,.20,trim)};
  const door=(s0,s1,ya,yb,o,c2,gl)=>{if(!gl){rec('paint',s0,s1,ya,yb,o);mb('door',mx,mz).quad(P(s0,ya,o),P(s1,ya,o),P(s1,yb,o),P(s0,yb,o),N,[0,0,1.02,0,1.02,2.12,0,2.12],c2);return}q('paint',s0,s1,ya,yb,o,c2);if(gl){glass(s0+.12,s1-.12,ya+.8,yb-.15,o+.02);return}const w=(s1-s0);for(const[u0,u1,v0,v1]of[[.12,.46,.08,.42],[.54,.88,.08,.42],[.12,.46,.5,.92],[.54,.88,.5,.92]]){const h=yb-ya;q('paint',s0+w*u0,s0+w*u1,ya+h*v0,ya+h*v1,o+.02,c2.map(v=>v*1.35+.004))}
    q('paint',s0+w*.47,s0+w*.53,ya+1.02,ya+1.08,o+.05,[.5,.38,.12])};
  return{P,q,ledge,glass,hole,sur,door}}
const DOORS=[[.16,.02,.035],[.02,.07,.05],[.02,.04,.10],[.03,.03,.03],[.20,.03,.02],[.05,.08,.10]];
// a hipped roof for blocks the map gives only an outline: every free side leans in, shared walls stay upright
function hip(b){if(b.i||b.r.length!==1||!/flats|house/.test(b.k))return;const c=b.r[0].c,n=c.length/2,e=b.r[0].e;if(!b.tv||b.tv.length!==c.length)return;for(let i=0;i<c.length;i++)if(Math.abs(b.tv[i]-c[i])>.02)return;
  for(const d of[4,3.2,2.4,1.6]){const E=[];let ok=true;for(let i=0;i<n;i++){const j=(i+1)%n,x=c[j*2]-c[i*2],z=c[j*2+1]-c[i*2+1],L=Math.hypot(x,z)||1;E.push([x/L,z/L,e[i]&1?0:d])}
    const o=[];for(let i=0;i<n&&ok;i++){const p=E[(i+n-1)%n],q=E[i],x=c[i*2],z=c[i*2+1],cr=p[0]*q[1]-p[1]*q[0];
      if(Math.abs(cr)<.05){if(Math.abs(p[2]-q[2])>.01){ok=false;break}o.push(x-q[1]*q[2],z+q[0]*q[2]);continue}
      const ax=x-p[1]*p[2],az=z+p[0]*p[2],bx=x-q[1]*q[2],bz=z+q[0]*q[2],t=((bx-ax)*q[1]-(bz-az)*q[0])/cr;o.push(ax+p[0]*t,az+p[1]*t);if(Math.hypot(o[i*2]-x,o[i*2+1]-z)>d*2.2)ok=false}
    for(let i=0;i<n&&ok;i++){const j=(i+1)%n;if((o[j*2]-o[i*2])*E[i][0]+(o[j*2+1]-o[i*2+1])*E[i][1]<.05)ok=false}
    if(ok){b.i={c:o,d};b.tv=o;W.hips=(W.hips||0)+1;return}}}
function building(b,bi,shops){hip(b);
  const R=rng(b.s*7+bi),ten=b.k==='tenement',y0=b.y0-.6,top=b.y+b.h;
  const tones=[[.90,.75,.55],[.70,.67,.62],[.98,.80,.56],[.47,.45,.43],[.80,.70,.57],[.92,.60,.45],[.62,.55,.46]],tv=.84+R()*.30,tone=tones[Math.floor(R()*7)].map(v=>v*tv+R()*.02);const face=R()<.5?'stone':'ashlar',bay=ten&&R()<.62,railed=R()<.6;
  const front=ten||b.k==='school'?face:b.k==='house'?'stone':b.k==='flats'?(R()<.55?'harl':'brick'):b.k==='stand'?'metal':['brick','harl','metal'][Math.floor(R()*3)];const paintC=b.k==='flats'?[[.95,.86,.70],[.82,.80,.76],[.78,.62,.48],[.92,.90,.84]][Math.floor(R()*4)]:[[.80,.76,.68],[.62,.63,.62],[.86,.82,.72]][Math.floor(R()*3)],tinC=[[2.6,2.8,2.7],[1.2,2.0,1.6],[1.3,1.7,2.5],[3.2,3.1,2.8]][Math.floor(R()*4)],plain=c=>c==='metal'?tinC:c==='harl'?paintC:null;
  const maroon=[.34,.045,.075],dress2=face==='stone'?[.95*tv,.82*tv,.60*tv]:tone.map(v=>Math.min(1,v*1.12));if(ten&&face==='stone')for(let k=0;k<3;k++)tone[k]*=[.78,.65,.53][k];
  b.r.forEach((ring,ri)=>{const c=ring.c,n=c.length/2;for(let i=0;i<n;i++){
    const ax=c[i*2],az=c[i*2+1],j=(i+1)%n,bx=c[j*2],bz=c[j*2+1],L=Math.hypot(bx-ax,bz-az);if(L<.05)continue;
    const shared=ring.e[i]&1,fr=ring.e[i]>>1,dx=(ax-bx)/L,dz=(az-bz)/L,nx=-dz*1,nz=dx*1;           // left->right seen from outside
    const N=[nx,0,nz],mx=(ax+bx)/2,mz=(az+bz)/2,seg={ax:bx,az:bz,dx,dz,L,nx,nz,y0:H(mx,mz)-.3,y1:top,fr,b:bi};
    addSeg(seg);
    const uo=R()*9,trim=ten?dress2:tone;
    const {P,q,ledge,glass,hole,sur,door}=kit(bx,bz,dx,dz,nx,nz,mx,mz,uo,trim,R,fr?seg:null,b.y0+4.4);
    if(b.k==='stand'){const base=y0+4.2;q('brick',0,L,y0,base,0,[.75,.6,.6]);q('metal',0,L,base,top,0,maroon);if(L>9){ledge('paint',0,L,top-1.1,top-.5,.12,[.75,.74,.72]);ledge('paint',0,L,base,base+.25,.1,[.6,.6,.6])}
      for(let s=1.5;s<L-.5;s+=3)ledge('paint',s,s+.16,base+.25,top-1.1,.14,[.055,.006,.014]);
      if(L>12){for(let s=2;s<L-4;s+=6){glass(s,s+3.6,b.y0+.9,b.y0+3.3,.02);ledge('paint',s-.1,s+3.7,b.y0+3.3,b.y0+3.45,.1,[.6,.6,.6])}
        if(L>30){const m=L/2,w=Math.min(17,L*.36);for(let s=m-w;s<m+w-1;s+=2.9)for(let k=0;k<2;k++)glass(s,s+2.7,base+1+k*2.6,base+3.4+k*2.6,.16);
          ledge('paint',m-w,m+w,top-4.6,top-1.6,.2,[.05,.006,.013]);const M2=mb('stad',mx,mz);M2.quad(P(m-w+.4,top-4.3,.215),P(m+w-.4,top-4.3,.215),P(m+w-.4,top-1.9,.215),P(m-w+.4,top-1.9,.215),N,[0,0,1,0,1,1,0,1],[1,1,1])}}
      continue}
    if(b.k==='shed'&&!fr&&!shared&&L>=1.5){const h=top-b.y0,g=b.y0,c=plain(front)||[.85,.8,.78];q(front,0,L,g+(front==='metal'?.9:0),top,0,c);q('brick',0,L,y0,g+(front==='metal'?.9:0),front==='metal'?.03:0,[.7,.62,.6]);
      if(L>5.5&&h>2.6){const w=Math.min(3.4,L*.4),m=L*(.3+R()*.4),t=Math.min(h-.35,3);q('shutter',m-w/2,m+w/2,g-.2,g+t,.05,(k=>[[.62,.64,.66],[.46,.49,.53],[.30,.36,.33],[.24,.29,.40],[.52,.50,.46]][k])(Math.min(4,Math.floor((R()+R()+R())*1.67))),2);ledge('paint',m-w/2-.1,m+w/2+.1,g+t,g+t+.14,.13,[.08,.08,.085]);ledge('paint',m-w/2-.1,m-w/2,g-.2,g+t,.1,[.08,.08,.085]);ledge('paint',m+w/2,m+w/2+.1,g-.2,g+t,.1,[.08,.08,.085]);
        for(let s=.7;s+1.3<L;s+=2.6)if(s+1.4<m-w/2||s>m+w/2+.2){glass(s,s+1.3,g+1.35,g+2.15,.035);ledge('smooth',s-.08,s+1.38,g+1.25,g+1.35,.09,[.7,.68,.64])}}
      else if(L>2.2){const m=L/2;door(m-.45,m+.45,g+.02,Math.min(top-.2,g+2),.03,DOORS[Math.floor(R()*6)])}
      ledge('paint',0,L,top-.16,top+.05,.16,[.05,.05,.055]);if(L>4)ledge('paint',.25,.34,g,top-.1,.1,[.05,.05,.055]);continue}
    if(shared||L<1.5){q(b.k==='shed'?front:shared?'rubble':front,0,L,y0,top,0,shared?tone:plain(front)||tone);continue}
    const mat=ten&&!fr?'rubble':front,col=mat==='rubble'?tone:mat==='brick'?[.9+R()*.3,.85+R()*.2,.8+R()*.2]:plain(mat)||tone,_=0;
    const room=m=>{const p=P(m,0,2.1);return cell(p[0],p[2])===0};const g0=b.y0,fh=ten?3.35:b.k==='school'?3.8:2.9,floors=Math.max(1,Math.round(b.lv));
    const mine=shops&&shops.filter(s=>s[0]===ri&&s[1]===i).map(s=>({kind:s[2],n:s[3],u:(s[4]-bx)*dx+(s[5]-bz)*dz})).sort((a,b)=>a.u-b.u),shopf=ten&&L>4&&(fr===2||(mine&&mine.length));
    let bays=Math.floor((L-.5)/(ten?2.55:3.1));const pitch=L/Math.max(1,bays),ww=ten?1.12:b.k==='school'?1.7:1.3,wh=ten?1.95:b.k==='school'?2.3:1.35;
    let y=g0;
    for(let f=0;f<floors;f++){const yt=f===floors-1?top:g0+(ten?.55:.3)+fh*(f+1),ybot=f?y:y0;
      if(f===0&&shopf){ // shopfronts with stair doors between
        const units=Math.max(1,Math.round(L/6.2),Math.min(mine?mine.length:0,Math.floor(L/3.3))),uw=L/units,slot=[];if(mine)mine.slice(0,units).forEach((m,j)=>{const lo=j?slot.lastIndexOf(slot.filter(Boolean).at(-1))+1:0;slot[Math.max(lo,Math.min(units-(Math.min(mine.length,units)-j),Math.floor(m.u/uw)))]=m});for(let k=0;k<units;k++){const s0=k*uw,s1=s0+uw,dw=k%2===0&&L>5&&uw>4.4?1.35:0,gy=Math.max(H(...(p=>[p[0],p[2]])(P((s0+s1)/2,0))),g0-.2);
          const me=slot[k],kind=me?me.kind:'other',sty=shopStyle(me&&me.n,R),fas=yt-.86,c2=sty.frame;
          if(dw){const d0=s0+.18,d1=d0+1.0;q('smooth',s0,d0,y0,yt,0,trim);q('smooth',d1,s0+dw,y0,yt,0,trim);q('smooth',d0,d1,gy+2.75,yt,0,trim);hole(d0,d1,gy+.12,gy+2.75,.32,trim,'smooth');door(d0,d1,gy+.12,gy+2.25,-.32,DOORS[Math.floor(R()*6)]);glass(d0,d1,gy+2.25,gy+2.75,-.3);q('smooth',d0,d1,y0,gy+.12,0,trim)}
          const a=s0+dw,z=s1;const closed=sty.x.includes('d')||R()<(sty.real?.07:.5);if(dw)W.doors.push({x:P(s0+.68,0)[0],z:P(s0+.68,0)[2],y:gy+.12,w:1,nx,nz,dx,dz});W.shopf.push({P,a,z,gy,closed,kind,nx,nz,dx,dz,real:sty.real});
          for(const[A,B]of[[a,a+.24],[z-.24,z]]){ledge('paint',A,B,y0,yt,.10,c2);ledge('paint',A-.02,B+.02,y0,gy+.34,.14,c2);ledge('paint',A-.03,B+.03,fas-.16,yt+.02,.24,c2)}ledge('paint',a+.1,z-.1,fas-.08,yt-.05,.16,c2);
          {const uv=shopSign(sty,z-a-.5,.73,R),m=mb('sign',mx,mz),lean=.05;m.quad(P(a+.25,fas,.175),P(z-.25,fas,.175),P(z-.25,yt-.13,.175+lean),P(a+.25,yt-.13,.175+lean),N,[uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]],[1,1,1]);ledge('paint',a+.05,z-.05,yt-.08,yt+.06,.36,c2);
            // the little sign that hangs out over the pavement
            if(sty.x.includes('p')){const u=z-.12,y=yt+.10,h=.46,l=.86,o=.12,K=(b,yy,t)=>P(u+t,yy,o+b),v=shopSign(sty,l,h,R),T=[v[0],v[1],v[2],v[1],v[2],v[3],v[0],v[3]];m.quad(K(l,y,-.03),K(0,y,-.03),K(0,y+h,-.03),K(l,y+h,-.03),[-dx,0,-dz],T,[1,1,1]);m.quad(K(0,y,.03),K(l,y,.03),K(l,y+h,.03),K(0,y+h,.03),[dx,0,dz],T,[1,1,1]);const F=mb('paint',mx,mz),e=[0,0,.1,0,.1,.1,0,.1];F.quad(P(u-.03,y,o+l),P(u+.03,y,o+l),P(u+.03,y+h,o+l),P(u-.03,y+h,o+l),N,e,c2);F.quad(K(0,y+h,.03),K(l,y+h,.03),K(l,y+h,-.03),K(0,y+h,-.03),[0,1,0],e,c2)}}
          if(closed){q('shutter',a+.24,z-.24,y0,fas,0,[.75+R()*.3,.78+R()*.25,.8+R()*.2],2)}
          else{const dd=z-1.35,tile=sty.x.includes('t');q('paint',a+.24,dd,y0,gy+.55,0,tile?[.72,.72,.70]:c2);ledge('paint',a+.24,dd,gy+.50,gy+.57,.07,c2);glass(a+.24,dd,gy+.55,fas-.05,.003);{const sp=dd-a-.24,nb=Math.max(1,Math.round(sp/1.5));for(let b=1;b<nb;b++){const u=a+.24+sp*b/nb;ledge('paint',u-.028,u+.028,gy+.57,fas-.05,.05,c2)}ledge('paint',a+.24,dd,fas-.62,fas-.56,.05,c2);ledge('paint',dd-.05,dd+.02,y0,fas-.05,.08,c2)}door(dd+.06,z-.3,gy+.05,gy+2.2,-.35,c2,1);glass(dd+.06,z-.3,gy+2.2,fas-.05,-.3);hole(dd,z-.24,gy+.02,fas-.05,.38,c2,'paint');q('paint',dd,z-.24,y0,gy+.03,0,[.2,.2,.2])}
        }}
      else{ let s=0;const ya=(f?y:g0)+(ten?.78:b.k==='school'?1:.95),yb=Math.min(ya+wh,yt-.25),dk=f===0&&fr&&bays>0?Math.floor(bays/2):-1;
        const dc=Math.floor(bays/2);
        for(let k=0;k<bays;k++){const m=(k+.5)*pitch;
          if(bay&&fr&&bays>2&&(k-dc)%2!==0&&room(m)){const bw=Math.min(pitch-.12,2.5),l=m-bw/2,rr=m+bw/2,dp=.74,cut=.52;q(mat,s,l,ybot,yt,0,col);s=rr;const f0=f===(shopf?1:0),last=f===floors-1,yc=last?top-.5:yt;
            for(const[A,B]of[[P(l,0),P(l+cut,0,dp)],[P(l+cut,0,dp),P(rr-cut,0,dp)],[P(rr-cut,0,dp),P(rr,0)]]){const w=Math.hypot(B[0]-A[0],B[2]-A[2]),ex=(B[0]-A[0])/w,ez=(B[2]-A[2])/w,sg={ax:A[0],az:A[2],dx:ex,dz:ez,L:w,nx:-ez,nz:ex,y0:f0?(shopf?ybot:H(mx,mz)-.3):ybot,y1:top-.5,fr,b:bi};const K=kit(A[0],A[2],ex,ez,-ez,ex,mx,mz,uo+m,trim,R,f0&&!shopf?sg:null,b.y0+4.4);if(f0)addSeg(sg);
              const e=w>1?.2:.17,a0=e,a1=w-e;K.q(mat,0,a0,ybot,yc,0,col);K.q(mat,a1,w,ybot,yc,0,col);K.q(mat,a0,a1,ybot,ya,0,col);K.q(mat,a0,a1,yb,yc,0,col);K.hole(a0,a1,ya,yb,.17,trim,'smooth');K.glass(a0,a1,ya,yb,-.14);K.ledge('smooth',0,w,ya-.15,ya-.01,.07,trim);K.q('smooth',0,a0,yb,yb+.22,.02,trim);K.q('smooth',a0,w,yb,yb+.22,.02,trim);
              if(!last)K.ledge('smooth',0,w,yt-.02,yt+.2,.07,trim);else K.ledge('smooth',0,w,yc-.2,yc,.1,trim)}
            const cap=(y,up,c2,mt)=>{const M3=mb(mt,mx,mz),p=[P(l,y),P(l+cut,y,dp),P(rr-cut,y,dp),P(rr,y)];const n=[0,up,0],t=[0,0,.2,0,.2,.2,0,.2];if(up>0)M3.quad(p[0],p[1],p[2],p[3],n,t,c2);else M3.quad(p[3],p[2],p[1],p[0],n,t,c2)};if(last)cap(yc,1,[.2,.21,.22],'paint');if(f0&&shopf)cap(ybot,-1,trim,'smooth');continue}
          const s0=m-ww/2,s1=m+ww/2;q(mat,s,s0,ybot,yt,0,col);s=s1;if(ten&&f>0&&R()<.05)W.dish.push([...P(s1+.32,ya+.5,.02),Math.atan2(nx,nz)]);
          if(k===dk&&(ten||b.k!=='shed')){const gy=H(P(m,0)[0],P(m,0)[2])+.14,dt=gy+2.7;q(mat,s0,s1,dt,yt,0,col);hole(s0,s1,gy,dt,.36,trim,'smooth');door(s0,s1,gy,gy+2.15,-.36,DOORS[Math.floor(R()*6)]);glass(s0,s1,gy+2.15,dt,-.33);q('smooth',s0,s1,y0,gy,.0,trim);if(ten)sur(s0,s1,gy,dt);if(ten)W.doors.push({x:P(m,0)[0],z:P(m,0)[2],y:gy,w:ww,nx,nz,dx,dz,sur:1});continue}
          q(mat,s0,s1,ybot,ya,0,col);q(mat,s0,s1,yb,yt,0,col);hole(s0,s1,ya,yb,.27,trim,'smooth');glass(s0,s1,ya,yb,-.24);if((ten&&fr)||b.k==='school'){sur(s0,s1,ya,yb,ten&&f===1)}ledge('smooth',s0-.2,s1+.2,ya-.15,ya,.15,trim)}
        q(mat,s,L,ybot,yt,0,col);
        if(f===0&&ten&&fr&&railed&&L>4&&!shopf&&cell(P(L/2,0,3.4)[0],P(L/2,0,3.4)[2])===0){const dm=(Math.floor(bays/2)+.5)*pitch;for(const[a,z]of[[.05,dm-.8],[dm+.8,L-.05]])if(z-a>.9){const A=P(a,0,1.5),yy=H(A[0],A[2]),sg={ax:A[0],az:A[2],dx,dz,L:z-a,nx,nz,y0:yy-.3,y1:yy+.42,fr:0,b:bi};addSeg(sg);const K=kit(A[0],A[2],dx,dz,nx,nz,mx,mz,uo,trim,R,sg,99);K.ledge('smooth',0,z-a,yy-.3,yy+.42,.0,trim);const M3=mb('smooth',mx,mz);M3.quad(P(a,yy+.42,1.52),P(z,yy+.42,1.52),P(z,yy+.42,1.26),P(a,yy+.42,1.26),[0,1,0],[0,0,(z-a)/3,0,(z-a)/3,.1,0,.1],trim);M3.quad(P(z,yy-.3,1.28),P(a,yy-.3,1.28),P(a,yy+.42,1.28),P(z,yy+.42,1.28),[-nx,0,-nz],[0,0,(z-a)/3,0,(z-a)/3,.24,0,.24],trim);
          const cn=Math.round((z-a)/.125);for(let i=0;i<=cn;i++)W.rail.push([...P(a+(z-a)*i/cn,yy+.42,1.39)]);W.bar.push([...P((a+z)/2,yy+1.12,1.39),z-a,Math.atan2(-dz,dx)])}}
        if(ten&&fr&&f===0)ledge('smooth',0,L,y0,g0+.5,.11,trim)}
      if(ten&&fr&&f<floors-1&&L>2){ledge('smooth',0,L,yt-.02,yt+.14,.09+(f===0?.05:0),trim);ledge('smooth',0,L,yt+.14,yt+.22,.17+(f===0?.05:0),trim)};
      y=yt}
    if(ten||b.k==='school'){ledge('smooth',0,L,top-.62,top-.30,.10,trim);ledge('smooth',0,L,top-.30,top-.14,.44,trim);ledge('smooth',0,L,top-.14,top-.02,.52,trim);ledge('paint',0,L,top-.02,top+.1,.58,[.02,.02,.022]);
      if(fr&&L>2.5){for(let s=.35;s<L-.2;s+=.72)ledge('trim',s,s+.17,top-.56,top-.30,.36,trim);
        const qh=.34;for(let y=g0+(shopf?4.3:.5),k=0;y<top-.98;y+=qh,k++)for(const e of[0,1]){const w=k%2?.52:.32;ledge('trim',e?L-w:0,e?L:w,y+.012,y+qh-.012,.035,trim)}}
      if(fr&&L>6){const m=.35;ledge('paint',m+.25,m+.35,g0+(shopf?4.1:.1),top-.3,.15,[.03,.03,.032]);for(let y=g0+1.4;y<top-1;y+=2.1)ledge('paint',m+.21,m+.39,y,y+.07,.17,[.03,.03,.032]);if(R()<.5)ledge('paint',L-m,L-m+.09,g0+(shopf?4.1:.1),top-.5,.11,[.035,.035,.036])}}
    else if(b.k!=='shed'){ledge('smooth',0,L,top-.34,top-.10,.10,[.62,.60,.56]);ledge('paint',0,L,top-.13,top-.03,.27,[.055,.057,.06]);ledge('paint',0,L,top-.03,top+.05,.33,[.03,.031,.034]);if(b.k==='flats'&&L>2){for(let f=1;f<floors;f++)ledge('smooth',0,L,g0+.3+fh*f-.12,g0+.3+fh*f+.05,.06,[.60,.57,.52]);ledge('smooth',0,L,y0,g0+.45,.07,[.42,.41,.39]);if(L>6)ledge('paint',.3,.4,g0,top-.3,.12,[.05,.05,.055])}}
  }});
  // roof
  const ry=b.i?top+.08+b.i.d*(b.k==='house'?.95:b.k==='flats'?.6:.80):top;const fm=mb(b.k==='shed'||b.k==='stand'?'metal':'road',b.r[0].c[0],b.r[0].c[1]);
  const fc=b.k==='stand'?[.5,.5,.5]:b.k==='shed'?[.5,.52,.5]:[.8,.8,.85];for(let i=0;i<b.ti.length;i+=3){const p=[0,2,1].map(k=>b.ti[i+k]).map(k=>[b.tv[k*2],ry,b.tv[k*2+1]]);const cr=(p[1][0]-p[0][0])*(p[2][2]-p[0][2])-(p[1][2]-p[0][2])*(p[2][0]-p[0][0]);if(cr>0)p.reverse();fm.tri(p,[0,1,0],p.map(v=>[v[0]/3,v[2]/3]),fc)}
  if(b.i){const c=b.r[0].c,d=b.i.c,n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,A=[c[i*2],top+.05,c[i*2+1]],B=[c[j*2],top+.05,c[j*2+1]],A2=[d[i*2],ry,d[i*2+1]],B2=[d[j*2],ry,d[j*2+1]],L=Math.hypot(B[0]-A[0],B[2]-A[2]);if(L<.05)continue;
      const ex=(B[0]-A[0])/L,ez=(B[2]-A[2])/L,nn=[ez,0,-ex];const sh=b.r[0].e[i]&1;
      if(sh){mb('rubble',A[0],A[2]).quad(B,A,A2,B2,nn,[L/2.5,0,0,0,0,1,L/2.5,1],tone);
        const key=Math.round((A[0]+B[0]))+','+Math.round((A[2]+B[2]));if(L>5&&!seen.has(key)){seen.add(key);chimney((A[0]+B[0])/2,(A[2]+B[2])/2,ex,ez,Math.min(3.6,L*.4),top,ry+1.7,R,tone)}continue}
      const sl=Math.hypot(b.i.d,ry-top),NN=[nn[0]*(ry-top)/sl,b.i.d/sl,nn[2]*(ry-top)/sl],u=p=>((p[0]-A[0])*ex+(p[2]-A[2])*ez)/3;
      mb('slate',A[0],A[2]).quad(B,A,A2,B2,NN,[u(B),0,u(A),0,u(A2),sl/3*.97,u(B2),sl/3*.97],[.95,.97,1.05])}
    if(b.k==='house'){const A=b.r[0].c;chimney((d[0]+d[2])/2,(d[1]+d[3])/2,1,0,.9,ry-1,ry+1.3,R,tone)}}
}
const seen=new Set();
function box(mat,cx,cz,ex,ez,l,w,y0,y1,col,sc){const m=mb(mat,cx,cz),h=l/2,k=w/2,p=(a,b,y)=>[cx+ex*a-ez*b,y,cz+ez*a+ex*b];
  for(const[a0,b0,a1,b1,n]of[[-h,k,h,k,[-ez,0,ex]],[h,k,h,-k,[ex,0,ez]],[h,-k,-h,-k,[ez,0,-ex]],[-h,-k,-h,k,[-ex,0,-ez]]]){const e=Math.hypot(a1-a0,b1-b0);m.quad(p(a0,b0,y0),p(a1,b1,y0),p(a1,b1,y1),p(a0,b0,y1),n,[0,y0/sc,e/sc,y0/sc,e/sc,y1/sc,0,y1/sc],col)}
  m.quad(p(-h,k,y1),p(h,k,y1),p(h,-k,y1),p(-h,-k,y1),[0,1,0],[0,0,l/sc,0,l/sc,w/sc,0,w/sc],col)}
function chimney(x,z,ex,ez,l,y0,y1,R,tone){box('stone',x,z,ex,ez,l,.85,y0,y1,tone.map(v=>v*.8),2.3);box('smooth',x,z,ex,ez,l+.2,1.05,y1-.25,y1,tone.map(v=>v*.7),3);
  const n=Math.max(2,Math.round(l/.5));for(let i=0;i<n;i++){const a=(i+.5)/n*l-l/2;W.pots.push([x+ex*a,y1,z+ez*a,.8+R()*.5])}}
W.pots=[];
function addSeg(s){const x0=Math.min(s.ax,s.ax+s.dx*s.L),x1=Math.max(s.ax,s.ax+s.dx*s.L),z0=Math.min(s.az,s.az+s.dz*s.L),z1=Math.max(s.az,s.az+s.dz*s.L);
  for(let i=Math.floor((x0-1)/10);i<=Math.floor((x1+1)/10);i++)for(let j=Math.floor((z0-1)/10);j<=Math.floor((z1+1)/10);j++){const k=i+','+j;(W.segs.get(k)||W.segs.set(k,[]).get(k)).push(s)}}
export function near(x,z){return W.segs.get(Math.floor(x/10)+','+Math.floor(z/10))||[]}
// first wall hit by a ray
export function rayWall(o,d,max){let best=null;const hit=new Set();for(let t=0;t<=max+5;t+=5)for(const s of near(o.x+d.x*t,o.z+d.z*t)){if(hit.has(s))continue;hit.add(s);const den=d.x*s.nx+d.z*s.nz;if(den>-1e-4)continue;const k=((s.ax-o.x)*s.nx+(s.az-o.z)*s.nz)/den;if(k<0||k>max||(best&&k>best.t))continue;
    const x=o.x+d.x*k,z=o.z+d.z*k,y=o.y+d.y*k,u=(x-s.ax)*s.dx+(z-s.az)*s.dz;if(u<0||u>s.L||y<s.y0||y>s.y1)continue;best={t:k,s,u,x,y,z}}return best}
export function pushOut(p,r){for(let k=0;k<2;k++)for(const s of near(p.x,p.z)){const u=Math.max(0,Math.min(s.L,(p.x-s.ax)*s.dx+(p.z-s.az)*s.dz)),x=p.x-(s.ax+s.dx*u),z=p.z-(s.az+s.dz*u),d=Math.hypot(x,z);if(d<r&&d>1e-5){const sd=x*s.nx+z*s.nz;if(sd>-.25){const m=(r-d)/d*(sd<0?-1:1);p.x+=x*m;p.z+=z*m}}}
  for(const c of W.cars){const dx=p.x-c.x,dz=p.z-c.z;if(Math.abs(dx)+Math.abs(dz)>5)continue;const a=dx*c.ux+dz*c.uz,b=-dx*c.uz+dz*c.ux,A=c.l+r,B=c.w+r;if(Math.abs(a)<A&&Math.abs(b)<B){if(A-Math.abs(a)<B-Math.abs(b)){const m=(A-Math.abs(a))*Math.sign(a||1);p.x+=c.ux*m;p.z+=c.uz*m}else{const m=(B-Math.abs(b))*Math.sign(b||1);p.x-=c.uz*m;p.z+=c.ux*m}}}}
// which way the nearest street runs, so slabs are laid along it
const OPEN={value:null};
// how far each bit of open yard is from a road or a wall: the middles go to rough grass and trees
function openLand(map){const S=2,w=Math.ceil(gw/S),h=Math.ceil(gh/S),d=new Float32Array(w*h),D=1.414;for(let j=0;j<h;j++)for(let i=0;i<w;i++)d[j*w+i]=cell(gb[0]+i*S+1,gb[2]+j*S+1)===0?99:0;const f=(o,q,c)=>{if(q>=0&&q<d.length&&d[q]+c<d[o])d[o]=d[q]+c};for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=j*w+i;f(o,o-1,1);f(o,o-w,1);f(o,o-w-1,D);f(o,o-w+1,D)}for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--){const o=j*w+i;f(o,o+1,1);f(o,o+w,1);f(o,o+w+1,D);f(o,o+w-1,D)}
  const b=new Uint8Array(w*h);for(let o=0;o<b.length;o++)b[o]=Math.min(255,d[o]*S*8);const t=LAND.value=new THREE.DataTexture(b,w,h,THREE.RedFormat);t.unpackAlignment=1;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;OPEN.value=t;
  const yd=new Uint8Array(w*h);for(const[g,mk]of[[map.G.grass,2],[map.G.yard,1]])for(let i=0;i<g.i.length;i+=3){const[a,b2,c]=[0,1,2].map(k=>[g.v[g.i[i+k]*2],g.v[g.i[i+k]*2+1]]),sg=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]);const x0=Math.min(a[0],b2[0],c[0]),x1=Math.max(a[0],b2[0],c[0]),z0=Math.min(a[1],b2[1],c[1]),z1=Math.max(a[1],b2[1],c[1]);for(let j=Math.max(0,Math.floor((z0-gb[2])/S));j<h&&gb[2]+j*S<=z1;j++)for(let k=Math.max(0,Math.floor((x0-gb[0])/S));k<w&&gb[0]+k*S<=x1;k++){const p=[gb[0]+k*S+1,gb[2]+j*S+1],u=sg(p,a,b2),v=sg(p,b2,c),q=sg(p,c,a);if((u>=0&&v>=0&&q>=0)||(u<=0&&v<=0&&q<=0))yd[j*w+k]=mk}}
  W.grassy=(x,z)=>{const i=Math.floor((x-gb[0])/S),j=Math.floor((z-gb[2])/S);if(i<0||j<0||i>=w||j>=h)return false;const o=j*w+i;return yd[o]===2||yd[o]===1&&d[o]*S>1.6||d[o]>0&&(yd[o-1]===2||yd[o+1]===2||yd[o-w]===2||yd[o+w]===2)};const R=rng(77);let n=0;for(let j=0;j<h;j+=5)for(let i=0;i<w;i+=5){const x=gb[0]+(i+R()*5)*S,z=gb[2]+(j+R()*5)*S,o=Math.floor((z-gb[2])/S)*w+Math.floor((x-gb[0])/S);if(yd[o]&&d[o]*S>9&&R()<.8){W.shrubs.push([x+(R()-.5)*7,z+(R()-.5)*7])}if(yd[o]&&d[o]*S>(yd[o]>1?7:9)&&R()<(yd[o]>1?.34:.6)&&!map.trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5)){map.trees.push([x,z]);n++}}W.newTrees=n}
function dirs(map){openLand(map);const S=2,w=Math.ceil(gw/S),h=Math.ceil(gh/S),d=new Uint8Array(w*h*4),B=new Float32Array(w*h).fill(1e9);
  for(const r of map.roads)for(let i=0;i<r.l.length-2;i+=2){const ax=r.l[i],az=r.l[i+1],dx=r.l[i+2]-ax,dz=r.l[i+3]-az,L=Math.hypot(dx,dz);if(L<.5)continue;const ex=dx/L,ez=dz/L,R=14,i0=Math.max(0,Math.floor((Math.min(ax,ax+dx)-R-gb[0])/S)),i1=Math.min(w-1,Math.ceil((Math.max(ax,ax+dx)+R-gb[0])/S)),j0=Math.max(0,Math.floor((Math.min(az,az+dz)-R-gb[2])/S)),j1=Math.min(h-1,Math.ceil((Math.max(az,az+dz)+R-gb[2])/S));
    for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){const x=gb[0]+(k+.5)*S-ax,z=gb[2]+(j+.5)*S-az,t=Math.max(0,Math.min(L,x*ex+z*ez)),q=Math.hypot(x-ex*t,z-ez*t),o=j*w+k;if(q<B[o]-.01){B[o]=q;d[o*4]=127.5+ex*127;d[o*4+1]=127.5+ez*127}}}
  for(let o=0;o<w*h;o++)if(B[o]>1e8)d[o*4]=255,d[o*4+1]=127;
  const t=new THREE.DataTexture(d,w,h);t.needsUpdate=true;U.dirMap.value=t;W.dirAt=(x,z)=>{const k=Math.floor((x-gb[0])/S),j=Math.floor((z-gb[2])/S),o=(j*w+k)*4;return[(d[o]-127.5)/127,(d[o+1]-127.5)/127]}}
function ground(map){const add=(g,mat,sc,dy,col)=>{if(!g)return;for(let i=0;i<g.i.length;i+=3){let p=[0,1,2].map(k=>g.i[i+k]).map(k=>{const x=g.v[k*2],z=g.v[k*2+1];return[x,H(x,z)+dy,z]});const cr=(p[1][0]-p[0][0])*(p[2][2]-p[0][2])-(p[1][2]-p[0][2])*(p[2][0]-p[0][0]);if(cr>0)p.reverse();mb(mat,p[0][0],p[0][2]).tri(p,[0,1,0],p.map(v=>[v[0]/sc,v[2]/sc]),col)}};
  const G=map.G;add(G.road,'road',3.2,-.12,[.82,.82,.84]);add(G.setts,'setts',1.5,-.12,[.8,.8,.83]);dirs(map);add(G.pave,'pave',2.4,0,[1,1,1]);add(G.yard,'yard',4.6,0,[1.05,1.02,.98]);add(G.grass,'grass',2.6,0,[.62,.86,.54]);add(G.pitch,'grass',2.2,0,[.7,1.15,.55]);
  for(const r of map.kerb)for(let i=0;i<r.length-2;i+=2){const a=[r[i],0,r[i+1]],b=[r[i+2],0,r[i+3]],L=Math.hypot(b[0]-a[0],b[2]-a[2]);if(L<.02||L>300)continue;{const kx=(b[2]-a[2])/L*.8,kz=-(b[0]-a[0])/L*.8,X=(a[0]+b[0])/2,Z=(a[2]+b[2])/2;if(cell(X+kx,Z+kz)!==1&&cell(X-kx,Z-kz)!==1)continue}const ya=H(a[0],a[2]),yb=H(b[0],b[2]),nx=(b[2]-a[2])/L,nz=-(b[0]-a[0])/L,m=mb('kerb',a[0],a[2]),c=[1,1,1];
    {const rs=cell((a[0]+b[0])/2+nx*.8,(a[2]+b[2])/2+nz*.8)===1?1:-1,p=[[a[0],ya-.14,a[2]],[b[0],yb-.14,b[2]],[b[0],yb+.012,b[2]],[a[0],ya+.012,a[2]]];if((b[2]-a[2])*nx*rs-(b[0]-a[0])*nz*rs>0)[p[0],p[1],p[2],p[3]]=[p[1],p[0],p[3],p[2]];m.quad(...p,[nx*rs,0,nz*rs],[0,0,L/2.3,0,L/2.3,.06,0,.06],c)}
    for(const sg of[1,-1])if(cell((a[0]+b[0])/2+nx*sg*.8,(a[2]+b[2])/2+nz*sg*.8)!==1){const o=.15*sg;const p=[[a[0],ya+.012,a[2]],[b[0],yb+.012,b[2]],[b[0]+nx*o,yb+.012,b[2]+nz*o],[a[0]+nx*o,ya+.012,a[2]+nz*o]];const cr=(p[1][0]-p[0][0])*(p[2][2]-p[0][2])-(p[1][2]-p[0][2])*(p[2][0]-p[0][0]);if(cr>0)p.reverse();m.quad(...p,[0,1,0],[0,0,L/2.3,0,L/2.3,.06,0,.06],c)}}
  // dark earth under everything, so a hairline gap never shows daylight
  for(let x=gb[0];x<gb[1];x+=18)for(let z=gb[2];z<gb[3];z+=18){const X=Math.min(gb[1],x+18),Z=Math.min(gb[3],z+18),p=(a,b)=>[a,H(a,b)-.2,b];mb('road',x,z).quad(p(x,Z),p(X,Z),p(X,z),p(x,z),[0,1,0],[x/3.2,Z/3.2,X/3.2,Z/3.2,X/3.2,z/3.2,x/3.2,z/3.2],[.6,.58,.55])}
  // road paint
  for(const r of map.roads){const pr=r.c==='primary'||r.c==='tertiary';if(r.c==='service')continue;let t=0;for(let i=0;i<r.l.length-2;i+=2){const ax=r.l[i],az=r.l[i+1],bx=r.l[i+2],bz=r.l[i+3],L=Math.hypot(bx-ax,bz-az);if(L<.1)continue;const dx=(bx-ax)/L,dz=(bz-az)/L;
      const st=(s0,s1,o,w,c,ed)=>{const p=(s,k)=>{const x=ax+dx*s-dz*k,z=az+dz*s+dx*k;return[x,H(x,z)-.106,z]};const x=ax+dx*(s0+s1)/2-dz*o,z=az+dz*(s0+s1)/2+dx*o;if(cell(x,z)!==1||!ed&&cell(x-dz*Math.sign(o)*.5,z+dx*Math.sign(o)*.5)!==1)return;mb('line',ax,az).quad(p(s0,o+w/2),p(s1,o+w/2),p(s1,o-w/2),p(s0,o-w/2),[0,1,0],[0,0,1,0,1,1,0,1],c)};
      const kb=[1,-1].map(sg=>{const a=[];for(let s=0;s<L;s+=1){const m=Math.min(L,s+.5),at=k=>cell(ax+dx*m-dz*k*sg,az+dz*m+dx*k*sg);let k=r.w/2-1.2;while(k<r.w/2+2.4&&at(k)===1)k+=.1;a.push(k>r.w/2+2.2?null:k)}return a.map((k,i)=>{if(k===null)return null;const b=a.slice(Math.max(0,i-7),i+8).filter(v=>v!==null).sort((p,q)=>p-q);return b[b.length>>1]})});for(let s=0;s<L;s+=1){const e=Math.min(L,s+1),k=(t+s)%6;if(pr&&k<2&&(kb[0][Math.floor(s)]||kb[1][Math.floor(s)]))st(s,e,0,.12,[.56,.56,.54]);if(pr){for(const sg of[1,-1]){const k=kb[sg>0?0:1][Math.floor(s)];if(k===null||k===undefined)continue;for(const o of[k-.62,k-.42])st(s,e,sg*o,.065,r.n==='Gorgie Road'?[.36,.055,.05]:[.50,.33,.04],1)}}}t+=L}}
}
W.tarps=[];
W.lod=[];export function inst(scene,g,mat,list,sh=true,far=200){const cs={};for(const l of list){const k=Math.floor(l[0]/55)+','+Math.floor(l[2]/55);(cs[k]||(cs[k]=[])).push(l)}for(const k in cs)inst1(scene,g,mat,cs[k],sh,far)}
function inst1(scene,g,mat,list,sh,far){const I=new THREE.InstancedMesh(g,mat,list.length),m=new THREE.Matrix4(),q=new THREE.Quaternion();list.forEach((l,i)=>{m.compose(new THREE.Vector3(l[0],l[1],l[2]),q.setFromEuler(new THREE.Euler(0,l[4]||0,0)),new THREE.Vector3(l[3]||1,l[3]||1,l[3]||1));I.setMatrixAt(i,m)});I.castShadow=sh;I.receiveShadow=true;I.computeBoundingSphere();scene.add(I);W.lod.push([I,far]);return I}
async function props(scene,map){const R=rng(9);
  const pot=new THREE.CylinderGeometry(.13,.16,.7,8,1);pot.translate(0,.35,0);inst(scene,pot,dress(new THREE.MeshStandardMaterial({color:0x8a5a3a,roughness:.9}),{}),W.pots);
  const pole=[new THREE.CylinderGeometry(.05,.085,7.2,8).translate(0,3.6,0),new THREE.CylinderGeometry(.11,.12,1.1,10).translate(0,.55,0),new THREE.CylinderGeometry(.035,.035,1.3,6).rotateZ(Math.PI/2).translate(.6,7.15,0),new THREE.BoxGeometry(.62,.1,.24).translate(1.3,7.15,0)].map(g=>g.toNonIndexed());
  const nr=(x,z)=>{let b=[1e9,0];for(const r of map.roads)for(let i=0;i<r.l.length-2;i+=2){const dx=r.l[i+2]-r.l[i],dz=r.l[i+3]-r.l[i+1],l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-r.l[i])*dx+(z-r.l[i+1])*dz)/l)),X=r.l[i]+dx*t-x,Z=r.l[i+1]+dz*t-z,d=X*X+Z*Z;if(d<b[0])b=[d,Math.atan2(-Z,X)]}return b[1]};
  inst(scene,mergeGeometries(pole),dress(new THREE.MeshStandardMaterial({color:0x23272a,roughness:.55,metalness:.4}),{}),map.lamps.filter(l=>cell(...l)!==2).map(l=>[l[0],H(...l),l[1],1,nr(...l)]));
  const G=new GLTFLoader(),load=async(n,pick)=>{const g=await G.loadAsync(`props/${n}/${n}.gltf`);g.scene.updateMatrixWorld(true);const a=[];g.scene.traverse(o=>{if(o.isMesh&&(!pick||pick(o)))a.push(o)});return a};
  for(const o of await load('covered_car')){const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.computeBoundingBox();inst(scene,g,dress(o.material,{}),W.tarps.map(t=>[t[0],H(t[0],t[1])-.12,t[1],1,t[2]+Math.PI/2]),true,45)}
  for(const[n,l,f]of[['utility_box_02',W.st.cab,80],['water_manhole_cover',W.st.man,50]])for(const o of await load(n))inst(scene,o.geometry.clone().applyMatrix4(o.matrixWorld),dress(o.material,{}),l,false,f);
  const bags=[],crd=[];for(const b of map.B){if(b.k!=='tenement'||R()<.55)continue;const r=b.r[0],n=r.c.length/2;for(let i=0;i<n;i++){if(!(r.e[i]>>1))continue;const j=(i+1)%n,t=R(),x=r.c[i*2]*(1-t)+r.c[j*2]*t,z=r.c[i*2+1]*(1-t)+r.c[j*2+1]*t,l=Math.hypot(r.c[j*2]-r.c[i*2],r.c[j*2+1]-r.c[i*2+1]);if(l<4)continue;const nx=(r.c[j*2+1]-r.c[i*2+1])/l,nz=-(r.c[j*2]-r.c[i*2])/l;if(R()<.5){const X=x+nx*.5+nz*1.4,Z=z+nz*.5-nx*1.4;crd.push([X,H(X,Z),Z,1,R()*6])}for(let k=0;k<1+R()*3;k++){const X=x+nx*(.55+R()*.4)+nz*k*.5,Z=z+nz*(.55+R()*.4)-nx*k*.5;bags.push([X,H(X,Z),Z,.8+R()*.4,R()*6])}break}}
  for(const o of await load('trashbag'))inst(scene,lite(o.geometry.clone().applyMatrix4(o.matrixWorld),.014),dress(o.material,{}),bags,true,60);
  for(const o of await load('cardboard_box_01'))inst(scene,o.geometry.clone().applyMatrix4(o.matrixWorld),dress(o.material,{}),crd,true,50);

}
export function lod(p,big){lod1(p,big);W.hid=occlude(p,big)}
function lod1(p,big){if(big){for(const[m,f]of W.lod){const s=m.boundingSphere||m.geometry.boundingSphere,d=Math.hypot(s.center.x-p.x,s.center.y-p.y,s.center.z-p.z)-s.radius,u=m.userData;if(m.isInstancedMesh&&u.sh===undefined)u.sh=m.castShadow;m.visible=m.isInstancedMesh?((u.near!==undefined&&!(u.car&&d>300))||(u.sd&&!(f===38)&&d<650)||(f===170&&!u.sd&&d<260)):f>=200&&!(m.userData.fine&&d>m.userData.fine);if(u.sh)m.castShadow=u.near!==undefined&&d<900}if(W.blades)W.blades.visible=false;return}for(const[m,f]of W.lod){const s=m.boundingSphere||m.geometry.boundingSphere;const d=Math.hypot(s.center.x-p.x,s.center.y-p.y,s.center.z-p.z)-s.radius;m.userData.lv=m.visible=d<f&&d>=(m.userData.near??-1e9);if(m.isInstancedMesh&&m.userData.sh===undefined)m.userData.sh=m.castShadow;if(m.userData.sh)m.castShadow=d<(m.userData.sd||60)}}
export async function build(scene,r){
  const map=W.map=await(await fetch('data/map.json')).json();co=map.co;gb=map.b;U.gco.value=co;U.gb.value.set(gb[0],gb[1],gb[2],gb[3]);
  const T=new THREE.TextureLoader();U.openMap.value=await T.loadAsync('data/open.png');U.openMap.value.minFilter=THREE.LinearFilter;U.openMap.value.generateMipmaps=false;
  const im=await new Promise(k=>{const i=new Image;i.onload=()=>k(i);i.src='data/grid.png'}),c=document.createElement('canvas');c.width=gw=im.width;c.height=gh=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,gw,gh).data;gd=new Uint8Array(gw*gh);for(let i=0;i<gd.length;i++)gd[i]=Math.round(d[i*4]/100);
  materials(r);ground(map);map.B.forEach((b,i)=>building(b,i,map.shops[i]));
  const at=new THREE.CanvasTexture(signCanvas());at.colorSpace=THREE.SRGBColorSpace;at.anisotropy=8;M.sign=dress(new THREE.MeshStandardMaterial({map:at,vertexColors:true,roughness:.5}),{});
  {const c=document.createElement('canvas');c.width=2048;c.height=160;const x=c.getContext('2d');x.fillStyle='#4a0a18';x.fillRect(0,0,2048,160);x.fillStyle='#efe7d6';x.font='800 132px "Arial Narrow",Arial';x.textAlign='center';x.textBaseline='middle';x.letterSpacing='22px';x.fillText('TYNECASTLE PARK',1024,88);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;M.stad=dress(new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.45}),{})}
  W.sun=SUN.toArray();{const g=await T.loadAsync('data/green.png');g.flipY=false;g.colorSpace=THREE.NoColorSpace;g.generateMipmaps=false;g.minFilter=THREE.LinearFilter;GREEN.value=g}cars(scene,map);bars(scene,map);blades(scene);W.st=furniture(scene,map);await detail(scene);
  let tris=0;for(const k in chunks){const mat=k.split('|')[0],fn=chunks[k].f;if(fn){const q=new THREE.Mesh(fn.geo(),M[mat]);q.receiveShadow=true;q.castShadow=true;q.userData.sh=true;q.userData.sd=26;q.matrixAutoUpdate=false;q.geometry.computeBoundingSphere();W.lod.push([q,72]);scene.add(q)}if(!chunks[k].x.length){delete chunks[k];continue}const g=chunks[k].geo();tris+=g.index.count/3;const m=new THREE.Mesh(g,M[mat]);m.receiveShadow=true;m.castShadow=!['line','tag','dmg','patch','sign','setts','grass','yard','pave','kerb','fall','iron','road','door','shutter','stad'].includes(mat);{const sd={trim:38,paint:60,plank:70,metal:90,smooth:110}[mat];if(sd){m.userData.sh=true;m.userData.sd=sd}}m.matrixAutoUpdate=false;{const fi={smooth:240,paint:240,plank:260,kerb:380,line:520}[mat];if(fi)m.userData.fine=fi}if(mat==='line')m.renderOrder=2;if(mat==='dmg'||mat==='patch')m.renderOrder=1;if(mat==='tag')m.renderOrder=2.5;g.computeBoundingSphere();const lim={smooth:320,trim:120,paint:430,line:260,kerb:300,plank:260,dmg:70,patch:90,tag:80,glass:420,fall:55,iron:70}[mat];if(lim)W.lod.push([m,lim]);scene.add(m);delete chunks[k]}
  W.tris=tris;
  W.city=await city(scene);
  await props(scene,map);W.M=M;initOcc(scene,map,gb);return W}
