// Lighting, sky, shared material shader and the finishing passes.
import * as THREE from 'three';
import {CSM} from './../vendor/jsm/csm/CSM.js';
import {RGBELoader} from '../vendor/jsm/loaders/RGBELoader.js';
// one haze for street and skyline: thin close up, blue-grey by the castle, nearly gone by the Pentlands
THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 float fd_=vFogDepth;float fogFactor=.90*(1.-exp(-fd_/4300.))+.20*min(1.,fogDensity/.0017)*(1.-exp(-fd_/420.))*exp(-fd_/2500.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(1.),vec3(.88,.97,1.12),smoothstep(600.,4000.,fd_)*.7),fogFactor);
#endif`;
export const SUN=new THREE.Vector3(-.52,0,.85).normalize();
export function makeRenderer(){
  const r=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.NoToneMapping;
  r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.autoClear=false;return r}
export async function sky(renderer,scene){
  const[t,bg]=await Promise.all([new RGBELoader().setDataType(THREE.FloatType).loadAsync('sky/kloofendal_48d_partly_cloudy_puresky.hdr'),new THREE.TextureLoader().loadAsync('sky/blue.jpg')]);bg.colorSpace=THREE.SRGBColorSpace;
  const d=t.image.data,w=t.image.width,h=t.image.height;let best=0,bi=0;
  for(let i=0;i<w*h;i++){const l=d[i*4]+d[i*4+1]+d[i*4+2];if(l>best){best=l;bi=i}}
  // turn the photographed sky so its sun sits where ours does
  const u=((bi%w)+.5)/w,v=(Math.floor(bi/w)+.5)/h,el=(.5-v)*Math.PI,az=(u-.5)*2*Math.PI; // three: dir=(cos(az),.,sin(az))
  SUN.multiplyScalar(Math.cos(el));SUN.y=Math.sin(el);SUN.normalize();
  const want=Math.atan2(SUN.z,SUN.x),rot=az-want;
  const e=t.clone();e.image={data:new Float32Array(d),width:w,height:h};const c=e.image.data;
  for(let i=0;i<c.length;i++)if(i%4<3)c[i]=Math.min(c[i],6);e.needsUpdate=true;
  for(const q of[t,e,bg]){q.mapping=THREE.EquirectangularReflectionMapping}
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(e).texture;scene.background=bg;scene.environmentIntensity=.62;scene.backgroundIntensity=3.1;
  scene.backgroundRotation.y=rot;scene.environmentRotation.y=rot;
  // horizon colour for the haze
  const f=[0,0,0];let n=0;for(let x=0;x<w;x+=8){const i=(Math.floor(h*.475)*w+x)*4;for(let k=0;k<3;k++)f[k]+=c[i+k];n++}
  const fog=new THREE.Color(f[0]/n,f[1]/n,f[2]/n).multiplyScalar(.8);scene.fog=new THREE.FogExp2(fog,.0017);
  return{el,best,rot,fog}}
export const U={openMap:{value:null},gco:{value:[0,0,0,0,0,0]},gb:{value:new THREE.Vector4()},time:{value:0},sootMap:{value:null},dirMap:{value:null},rooms:{value:null},macro:{value:null},crackMap:{value:null}};
let csm;
export function makeCSM(scene,camera,intensity=17){
  csm=new CSM({maxFar:240,cascades:3,shadowMapSize:2048,lightDirection:SUN.clone().negate(),camera,parent:scene,mode:'custom',lightMargin:120,
    customSplitsCallback:(c,n,f,b)=>b.push(.07,.27,1)});
  csm.fade=true;csm.lights.forEach((l,i)=>{l.intensity=intensity;l.color.set(0xffe0bb);l.shadow.bias=-.00025*(1+i*1.6);l.shadow.normalBias=.03+.05*i;l.shadow.radius=2.2-i*.6});
  return csm}
// Adds shadows, sky openness, soot and wet ground to a standard material.
export function dress(m,o={}){if(m.side===0)m.shadowSide=o.solid?null:2;
  if(o.csm!==false)csm.setupMaterial(m);const prev=o.csm!==false?m.onBeforeCompile:null;
  m.onBeforeCompile=(s,r)=>{prev&&prev(s,r);Object.assign(s.uniforms,U);if(o.uniforms)Object.assign(s.uniforms,o.uniforms);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec3 vWn;'+(o.vpars||''))
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vbegin||''))
      .replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wp_=vec4(transformed,1.);vec3 wn_=objectNormal;
      #ifdef USE_INSTANCING
      wp_=instanceMatrix*wp_;wn_=mat3(instanceMatrix)*wn_;
      #endif
      vWp=(modelMatrix*wp_).xyz;vWn=normalize(mat3(modelMatrix)*wn_);`);
    let f=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vWp;varying vec3 vWn;uniform sampler2D openMap,sootMap,macro,crackMap,dirMap;uniform float gco[6];uniform vec4 gb;uniform float time;float gWet=0.;
      float gH(vec2 p){p/=500.;return gco[0]+gco[1]*p.x+gco[2]*p.y+gco[3]*p.x*p.x+gco[4]*p.x*p.y+gco[5]*p.y*p.y;}
      float openAt(){vec2 q=vWp.xz+vWn.xz*2.;vec2 uv=(q-gb.xz)/(gb.yw-gb.xz);float inb=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
        float a=mix(.75,texture2D(openMap,vec2(uv.x,1.-uv.y)).r,inb);return mix(a,1.,smoothstep(1.,17.,vWp.y-gH(vWp.xz)));}
      `+(o.fpars||''));
    if(o.uv)for(const k of['map_fragment','roughnessmap_fragment','normal_fragment_begin','normal_fragment_maps'])f=f.replace('#include <'+k+'>',THREE.ShaderChunk[k].replace(/v(Map|RoughnessMap|NormalMap)Uv/g,'pUv')+(k==='map_fragment'||k==='normal_fragment_begin'?'':'\n//#'+k));
    if(o.uv)f=f.replace('void main() {','vec2 pUv;\nvoid main() {\n'+o.uv).replace('//#roughnessmap_fragment',o.rough||'').replace('//#normal_fragment_maps',o.normal||'');
    if(o.grad)f=f.replace(/texture2D\(\s*(map|normalMap|roughnessMap),\s*pUv\s*\)/g,'textureGrad($1,pUv,dFdx(qUv),dFdy(qUv))').replace(/normal,\s*pUv\s*\)/g,'normal,qUv)');
    f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+(o.color||''))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.rough||''))
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(o.normal||''))
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(o.emissive||''))
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
      {float op=openAt();reflectedLight.indirectDiffuse*=mix(.62,1.06,op)*vec3(.99,1.0,1.02);
       reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.15,.125,.10)*(1.-op);reflectedLight.indirectSpecular*=mix(.1,1.,op*op);`+(o.spec||'')+`}`);
    s.fragmentShader=f};
  m.customProgramCacheKey=()=>(o.key||'std')+(o.csm===false?'n':'');return m}
export const SOOT=`{vec2 q=vec2(vWp.x+vWp.z,vWp.y);vec3 big=textureLod(sootMap,q/23.,5.5).rgb;float l=dot(big,vec3(.33));
  float runs=textureLod(sootMap,vec2(q.x/1.3,q.y/21.+.4),2.).g;vec3 streak=textureLod(sootMap,vec2(q.x/5.,q.y/46.),4.).rgb;float h=vWp.y-gH(vWp.xz);diffuseColor.rgb*=1.-.34*smoothstep(.40,.62,runs)*smoothstep(1.,5.,h);diffuseColor.rgb*=1.-.38*smoothstep(1.5,0.,h+runs*.8-.3);
  float soot=clamp((.30-l)*4.6+(.27-dot(streak,vec3(.33)))*3.4+.10+.3*smoothstep(1.2,0.,h),0.,1.);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.34,.33,.34),soot*(.36+.64*hb*hb));}`;
export const WET=`{float n=textureLod(sootMap,vWp.xz/17.,4.5).g+textureLod(sootMap,vWp.xz/5.3+.37,3.5).g*.6;
  float mc=dot(texture2D(macro,vWp.xz/9.).rgb,vec3(.33))/.128,m2=dot(textureLod(macro,vWp.xz/41.+.3,3.).rgb,vec3(.33))/.128;
  vec2 cu=mat2(.8,.6,-.6,.8)*vWp.xz/4.6;float cr=dot(texture2D(crackMap,cu).rgb,vec3(.33))/.098,cm=smoothstep(.40,.62,n+.25*(textureLod(sootMap,vWp.xz/31.+.7,4.).r-.3));
  float g=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(vec3(g),diffuseColor.rgb,.2)*vec3(.236,.250,.268);
  diffuseColor.rgb*=mix(1.,mc,.8)*mix(1.,m2,.6)*mix(1.,min(cr,1.25),.35+.65*cm)*mix(1.06,.74,smoothstep(.36,.6,n));
  float tr=textureLod(sootMap,vWp.xz/2.1,1.).b;diffuseColor.rgb*=1.-.35*smoothstep(.52,.7,tr);
  // where the road has been dug up and put back: squared-off patches along the street, darker or paler, with a tar seam
  {vec2 du=(vWp.xz-gb.xz)/(gb.yw-gb.xz),a=texture2D(dirMap,du).rg*2.-1.;float al=length(a);a/=max(al,.01);vec2 p=vec2(dot(vWp.xz,a),dot(vWp.xz,vec2(-a.y,a.x)))/vec2(9.,3.4),id=floor(p),f=fract(p);float r1=fract(sin(dot(id,vec2(12.98,78.23)))*4375.5),r2=fract(r1*37.7),r3=fract(r1*91.3);
   if(r1<.34){vec2 lo=vec2(.08+.3*r2,.10+.35*r3),hi=lo+vec2(.22+.35*r3,.28+.25*r2);vec2 dd=max(lo-f,f-hi)*vec2(9.,3.4);float e=max(dd.x,dd.y),fw=fwidth(vWp.x)+fwidth(vWp.z)+.004;float in_=smoothstep(fw,-fw,e),sm=smoothstep(.035+fw,.01,abs(e))*clamp(.05/fw,0.,1.);diffuseColor.rgb*=mix(1.,r2<.6?.66:1.22,in_);diffuseColor.rgb*=1.-.55*sm;}}
  // oil and rubber
  {float o=textureLod(sootMap,vWp.xz/3.1+.6,3.).r*textureLod(sootMap,vWp.xz/13.+.2,4.).g;diffuseColor.rgb*=1.-.30*smoothstep(.16,.30,o);}}`;

const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fs=(f,u)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
export class Finish{
  constructor(r){this.r=r;const o={type:THREE.HalfFloatType};this.a=new THREE.WebGLRenderTarget(4,4,{...o,samples:4});this.a.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
    this.ao=new THREE.WebGLRenderTarget(4,4);this.ao2=new THREE.WebGLRenderTarget(4,4);this.bl=[0,1,2,3,4].map(()=>new THREE.WebGLRenderTarget(4,4,o));this.bu=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,o));
    this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.c=new THREE.Camera();
    const T=()=>({value:null}),V2=()=>({value:new THREE.Vector2()});
    this.mao=fs(`varying vec2 v;uniform sampler2D d;uniform mat4 ip;uniform vec2 px;uniform float fy,near,far;
      vec3 P(vec2 u){float z=texture2D(d,u).x;vec4 q=ip*vec4(vec3(u,z)*2.-1.,1.);return q.xyz/q.w;}
      void main(){vec3 p=P(v);if(-p.z>120.){gl_FragColor=vec4(1.);return;}
       vec3 r=P(v+vec2(px.x,0.))-p,l=p-P(v-vec2(px.x,0.)),t=P(v+vec2(0.,px.y))-p,b=p-P(v-vec2(0.,px.y));
       vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
       float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,occ=0.;float R=.85;float rad=clamp(R*fy/-p.z,.004,.16);
       for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float an=a+float(i)*2.39996;vec2 o=vec2(cos(an)*px.x/px.y,sin(an))*rad*k;
        vec3 q=P(v+o)-p;float L=length(q);occ+=max(0.,dot(n,q)/max(L,.001)-.08)*smoothstep(R*1.6,R*.3,L);}
       gl_FragColor=vec4(vec3(pow(clamp(1.-occ/14.*3.2,0.,1.),1.35)),1.);}`,{d:T(),ip:{value:new THREE.Matrix4()},px:V2(),fy:{value:1},near:{value:.1},far:{value:1}});
    this.mbl=fs(`varying vec2 v;uniform sampler2D t,d;uniform vec2 px;uniform float near,far;float Z(vec2 u){float z=texture2D(d,u).x;return near*far/(far-z*(far-near));}
      void main(){float z=Z(v),w=0.,s=0.;for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++){vec2 u=v+(vec2(i,j)+.5)*px;float k=exp(-abs(Z(u)-z)/(z*.03+.02));s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/max(w,.001)),1.);}`,{t:T(),d:T(),px:V2(),near:{value:.1},far:{value:1}});
    this.mdn=fs(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)c+=min(texture2D(t,v+vec2(i,j)*px).rgb,vec3(20.));c*=.25;c*=th>0.?smoothstep(th,th*2.5,max(c.r,max(c.g,c.b))):1.;gl_FragColor=vec4(c,1.);}`,{t:T(),px:V2(),th:{value:0}});
    this.mup=fs(`varying vec2 v;uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(t,v+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(c/16.+texture2D(b,v).rgb,1.);}`,{t:T(),b:T(),px:V2()});
    // the camera meters the scene the way a body-worn one does: slowly, and mostly from the middle
    this.mev=fs(`varying vec2 v;uniform sampler2D t,p;uniform float k;void main(){float s=0.,w=0.;for(int i=0;i<8;i++)for(int j=0;j<8;j++){vec2 u=(vec2(i,j)+.5)/8.;vec2 q=u-.5;float g=1.-1.5*dot(q,q);vec3 c=min(texture2D(t,u).rgb,vec3(6.));s+=log(dot(c,vec3(.25,.65,.1))+.01)*g;w+=g;}gl_FragColor=vec4(mix(texture2D(p,vec2(.5)).r,exp(s/w),k),0.,0.,1.);}`,{t:T(),p:T(),k:{value:1}});
    this.ev=[0,1].map(()=>new THREE.WebGLRenderTarget(1,1,{...o,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}));this.fwd=new THREE.Vector3();this.hot=1;
    this.mf=fs(`varying vec2 v;uniform sampler2D t,ao,bl,d,ev;uniform float time,hurt,exposure,lens,asp,hands;uniform vec2 px,vel;
      vec3 agx(vec3 c){const mat3 m=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
       c=m*c;c=clamp((log2(max(c,1e-10))+12.47393)/(4.026069+12.47393),0.,1.);vec3 x2=c*c,x4=x2*x2;
       c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
       float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.42));c=l+1.24*(c-l);
       const mat3 n=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(n*c,0.,1.);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+time)*43758.5);}
      void main(){vec2 e=v-.5;float r2=dot(e*vec2(asp,1.),e*vec2(asp,1.))*4./(asp*asp+1.);
       // short wide lens: straight lines bow, colours part a little at the rim
       vec2 u=.5+e*(1.+lens*r2)/(1.+lens);float hand=hands*step(texture2D(d,u).x,.99999);
       vec2 ca=e*r2*.0022*step(.001,lens);vec3 c=vec3(texture2D(t,u-ca).r,texture2D(t,u).g,texture2D(t,u+ca).b);
       if(dot(vel,vel)>1e-6&&hand<.5){vec3 s=c;float w=1.;float j=h(gl_FragCoord.xy)-.5;for(int i=-3;i<=3;i++){vec2 q=u+vel*(float(i)+j)/7.;float k=1.-hands*step(texture2D(d,q).x,.99999);s+=min(texture2D(t,q).rgb,vec3(12.))*k;w+=k;}c=s/w;}
       vec3 nb=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((texture2D(t,u).rgb-nb)*.22,-.07,.07),0.);
       // the wall's corner shading belongs to the wall, never to the hand in front of it
       c*=mix(1.,texture2D(ao,u).r,.92*(1.-hand));c+=texture2D(bl,u).rgb*.05;c*=exposure*mix(1.,clamp(pow(.42/max(texture2D(ev,vec2(.5)).r,.02),.5),.72,1.9),step(.001,lens));vec2 q=v-.5;c*=1.-(lens>0.?.62*smoothstep(.35,1.25,r2):dot(q,q)*.4);c=agx(c);
       if(lens>0.){float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,.95);c=mix(c,c*vec3(.96,1.,1.03),1.-l);c*=1.-.07*smoothstep(.7,1.,l);}
       c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.1,.7,.7),hurt*.5*smoothstep(.1,.7,length(q)));float gl=dot(c,vec3(.3,.6,.1));c+=(h(floor(gl_FragCoord.xy/1.5))-.5)*mix(.020,.007,smoothstep(0.,.6,gl))*(lens>0.?1.:.5);gl_FragColor=vec4(c,1.);}`,{t:T(),ao:T(),bl:T(),time:{value:0},hurt:{value:0},exposure:{value:1.44},px:V2(),d:T(),ev:T(),lens:{value:.2},asp:{value:1},hands:{value:0},vel:V2()});
  }
  size(w,h){this.w=w;this.h=h;this.a.setSize(w,h);this.ao.setSize(w>>1,h>>1);this.ao2.setSize(w>>1,h>>1);this.bl.forEach((b,i)=>b.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))));this.bu.forEach((b,i)=>b.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))))}
  go(m,t){this.q.material=m;this.r.setRenderTarget(t);this.r.render(this.q,this.c)}
  render(scene,cam,vs,vc){const r=this.r,A=this.a,now=performance.now(),el=Math.min(.2,(now-(this.lt||now))/1e3);this.lt=now;r.setRenderTarget(A);r.clear();r.render(scene,cam);
    let u=this.mao.uniforms;u.d.value=A.depthTexture;u.ip.value.copy(cam.projectionMatrixInverse);u.px.value.set(1/this.w,1/this.h);u.fy.value=cam.projectionMatrix.elements[5]/2;this.go(this.mao,this.ao);
    u=this.mbl.uniforms;u.t.value=this.ao.texture;u.d.value=A.depthTexture;u.px.value.set(2/this.w,2/this.h);u.near.value=cam.near;u.far.value=cam.far;this.go(this.mbl,this.ao2);
    {const m=this.mev.uniforms;m.t.value=A.texture;m.p.value=this.ev[0].texture;m.k.value=this.hot?1:1-Math.exp(-el*1.7);this.hot=0;this.go(this.mev,this.ev[1]);this.ev.reverse()}
    if(vs){r.setRenderTarget(A);r.clearDepth();r.render(vs,vc)}
    let src=A.texture;this.bl.forEach((b,i)=>{const n=this.mdn.uniforms;n.t.value=src;n.px.value.set(.5/b.width,.5/b.height);n.th.value=i?0:1.6;this.go(this.mdn,b);src=b.texture});
    for(let i=3;i>=0;i--){const n=this.mup.uniforms;n.t.value=src;n.b.value=this.bl[i].texture;n.px.value.set(1/this.bl[i].width,1/this.bl[i].height);this.go(this.mup,this.bu[i]);src=this.bu[i].texture}
    u=this.mf.uniforms;u.d.value=A.depthTexture;u.ev.value=this.ev[0].texture;u.asp.value=this.w/this.h;u.hands.value=vs?1:0;{const p=this.fwd.clone().add(cam.position).project(cam);if(p.z<1&&Math.hypot(p.x,p.y)<.6&&this.fwd.lengthSq()>0&&u.lens.value>0)u.vel.value.set(p.x*.26,p.y*.26).clampLength(0,.045);else u.vel.value.set(0,0);cam.getWorldDirection(this.fwd);this.fwd.multiplyScalar(50)}u.t.value=A.texture;u.ao.value=this.ao2.texture;u.bl.value=src;u.px.value.set(1/this.w,1/this.h);u.time.value=(performance.now()%1e4)/1e3;this.go(this.mf,null)}
}

// where a point on the undistorted picture ends up once the lens has bent it (screen -1..1 in and out)
export function bend(v,k,asp){if(!k)return v;const X=v.x,Y=v.y;let x=X,y=Y;for(let i=0;i<6;i++){const r=(x*x*asp*asp+y*y)/(asp*asp+1),m=(1+k)/(1+k*r);x=X*m;y=Y*m}v.x=x;v.y=y;return v}
