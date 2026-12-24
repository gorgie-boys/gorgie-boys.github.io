// The sun: four shadow maps, one inside the other, centred on you. The two near ones are redrawn all the time and catch anything
// that moves; the two far ones hold only what stands still, and are redrawn once you have gone a little way.
// Each pixel finds the sharpest map that covers it, takes a handful of samples, and is lit once.
import * as THREE from 'three';
const R=[8,33,135,520],FWD=[3.5,13,0,0],LIFT=[260,280,360,760],V=()=>new THREE.Vector3(),NONE=new THREE.Matrix4().set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1);
export const SU={shA:{value:null},shB:{value:null},shC:{value:null},shD:{value:null},shM:{value:[0,1,2,3].map(()=>NONE)},shK:{value:[0,1,2,3].map(()=>new THREE.Vector4())},shE:{value:Array.from({length:9},V)}};
const glsl=(d,S)=>`
#if defined( USE_CSM ) && defined( USE_SHADOWMAP ) && !defined( FARLIT )
uniform highp sampler2DShadow shA,shB,shC,shD;uniform mat4 shM[4];uniform vec4 shK[4];
#define ST(o) textureLod(m,vec3(b+(o)/S,z+dot((o)/S+e,g)),0.)
float pc3(highp sampler2DShadow m,vec2 p,float z,vec2 g){const float S=${S}.;vec2 u=p*S+.5,k=floor(u),f=u-k,b=(k-.5)/S,e=b-p,w0=3.-2.*f,w1=1.+2.*f,o0=(2.-f)/w0-1.,o1=f/w1+1.;
  return(w0.x*w0.y*ST(o0)+w1.x*w0.y*ST(vec2(o1.x,o0.y))+w0.x*w1.y*ST(vec2(o0.x,o1.y))+w1.x*w1.y*ST(o1))/16.;}
float pc5(highp sampler2DShadow m,vec2 p,float z,vec2 g){const float S=${S}.;vec2 u=p*S+.5,k=floor(u),f=u-k,b=(k-.5)/S,e=b-p,w0=4.-3.*f,w1=vec2(7.),w2=1.+3.*f,o0=(3.-2.*f)/w0-2.,o1=(3.+f)/7.,o2=f/w2+2.;
  return(w0.x*w0.y*ST(o0)+w1.x*w0.y*ST(vec2(o1.x,o0.y))+w2.x*w0.y*ST(vec2(o2.x,o0.y))+w0.x*w1.y*ST(vec2(o0.x,o1.y))+w1.x*w1.y*ST(o1)+w2.x*w1.y*ST(vec2(o2.x,o1.y))+w0.x*w2.y*ST(vec2(o0.x,o2.y))+w1.x*w2.y*ST(vec2(o1.x,o2.y))+w2.x*w2.y*ST(o2))/144.;}
// each sample is compared against the slope of the surface itself, so a sill can shade the wall it is fixed to
#define TRY(i,F,T) p=(shM[i]*vec4(wP+N*(shK[i].x*k),1.)).xyz;if(max(abs(p.x-.5),abs(p.y-.5))<.485-j&&p.z<.999){vec3 q=mat3(shM[i])*N;return F(T,p.xy,p.z,clamp(-(q.xy*shK[i].y)/(q.z*shK[i].z),-shK[i].w,shK[i].w));}
float sunlit(){vec3 N=normalize(vWn),p,wP=vWp;
#ifdef LEAF
  N=${d};wP+=N*.75;
#endif
  float c=dot(N,${d});if(c<0.){N=-N;c=-c;}float k=.55+1.15*sqrt(max(0.,1.-c*c)),j=.05*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  TRY(0,pc5,shA)TRY(1,pc5,shB)TRY(2,pc3,shC)
  p=(shM[3]*vec4(wP+N*(shK[3].x*k),1.)).xyz;float e=max(abs(p.x-.5),abs(p.y-.5));if(e>.49||p.z>.999)return 1.;vec3 q=mat3(shM[3])*N;return mix(pc3(shD,p.xy,p.z,clamp(-(q.xy*shK[3].y)/(q.z*shK[3].z),-shK[3].w,shK[3].w)),1.,smoothstep(.40,.49,e));}
#endif
`;
const LIT=`#if defined( USE_CSM ) && defined( RE_Direct )
	getDirectionalLightInfo( directionalLights[ 0 ], directLight );
	#ifdef FARLIT
		directLight.color*=3.;
	#endif
	#ifdef LEAF
	// a leaf is lit on both sides: soft round the turn of the mass, and yellow-green where the sun comes through
	{float nl=dot(geometryNormal,directLight.direction);
		#if defined( USE_SHADOWMAP ) && !defined( FARLIT )
			gSun=receiveShadow?sunlit():1.;
		#endif
		gSun*=lfS;reflectedLight.directDiffuse+=directLight.color*gSun*RECIPROCAL_PI*material.diffuseColor*.74*(max(0.,(nl+.30)/1.30)+vec3(1.0,1.16,.34)*.36*max(0.,.62-nl));vec3 hv=normalize(directLight.direction+geometryViewDir);reflectedLight.directSpecular+=directLight.color*gSun*pow(max(0.,dot(hv,geometryNormal)),22.)*.022;}
	if(false){
	#else
	if(dot(geometryNormal,directLight.direction)>0.){
	#endif
		#if defined( USE_SHADOWMAP ) && !defined( FARLIT )
			gSun=receiveShadow?sunlit():1.;directLight.color*=gSun;
		#endif
		if(gSun>0.)RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}else gSun=0.;
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )`;
// light from the whole sky, boiled down to nine numbers a channel: for matt surfaces that is all there is to see
const SKYL=`
#ifdef USE_CSM
uniform vec3 shE[9];vec3 skyE(vec3 n){return max(vec3(0.),shE[0]+shE[1]*n.y+shE[2]*n.z+shE[3]*n.x+shE[4]*(n.x*n.y)+shE[5]*(n.y*n.z)+shE[6]*(3.*n.z*n.z-1.)+shE[7]*(n.x*n.z)+shE[8]*(n.x*n.x-n.y*n.y));}
#endif
`;
export class Sun{
  constructor(scene,dir,I,size){this.d=dir.clone();this.size=size;this.on=true;const up=new THREE.Vector3(0,1,0);this.X=V().crossVectors(up,dir).normalize();this.Y=V().crossVectors(dir,this.X);this.at=R.map(()=>V().set(1e6,0,0));this.r=[...R];this.fr=0;
    this.lights=R.map((_,i)=>{const l=new THREE.DirectionalLight(0xffebd2,i?0:I),s=l.shadow;l.castShadow=true;s.mapSize.set(size,size);s.autoUpdate=false;const um=s.updateMatrices;s.updateMatrices=(...a)=>{um.apply(s,a);if(this.pass)this.pass(s,i)};const t=new THREE.DepthTexture(size,size,THREE.UnsignedIntType);t.compareFunction=THREE.LessEqualCompare;t.minFilter=t.magFilter=THREE.LinearFilter;
      s.map=new THREE.WebGLRenderTarget(size,size,{format:THREE.RedFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false,depthTexture:t});SU['sh'+'ABCD'[i]].value=t;scene.add(l,l.target);return l});
    const C=THREE.ShaderChunk,d=`vec3(${dir.toArray().map(v=>v.toFixed(5)).join(',')})`,no=s=>s.replace(/#if NUM_DIR_LIGHT_SHADOWS > 0/g,'#if NUM_DIR_LIGHT_SHADOWS > 0 && !defined( USE_CSM )');
    C.shadowmap_pars_fragment='float gSun=1.;\n'+glsl(d,size)+no(C.shadowmap_pars_fragment);C.shadowmap_pars_vertex=no(C.shadowmap_pars_vertex);C.shadowmap_vertex=no(C.shadowmap_vertex);
    C.lights_fragment_begin=C.lights_fragment_begin.replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )',LIT);
    C.envmap_physical_pars_fragment=C.envmap_physical_pars_fragment.replace('#ifdef USE_ENVMAP',SKYL+'#ifdef USE_ENVMAP')
      .replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );','\n#ifdef USE_CSM\nreturn skyE(worldNormal)*envMapIntensity;\n#endif\nvec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );')
      .replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );','\n#ifdef USE_CSM\nfloat mt_=smoothstep(.62,.82,roughness);vec3 sk_=skyE(reflectVec)*.3183*envMapIntensity;if(mt_>=1.)return sk_;return mix(textureCubeUV(envMap,envMapRotation*reflectVec,roughness).rgb*envMapIntensity,sk_,mt_);\n#endif\nvec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );');
    // depth is all a shadow map needs: no colour is written, and still, planted and walking things each keep their own small program
    const D=()=>{const m=new THREE.MeshDepthMaterial({colorWrite:false});for(const k of['map','alphaMap','displacementMap'])Object.defineProperty(m,k,{get:()=>null,set(){}});Object.defineProperty(m,'alphaTest',{get:()=>0,set(){}});return m};this.dm={s:D(),i:D()};this.am=new Map()}
  // which depth material a mesh should cast with (leaves and railings keep their holes)
  caster(o){const m=o.material;if(!m||Array.isArray(m)||o.isSkinnedMesh||o.customDepthMaterial)return;const cut=m.alphaTest>0&&(m.map||m.alphaMap),k=o.isInstancedMesh?'i':'s';if(!cut){o.customDepthMaterial=this.dm[k];return}const id=m.uuid+k;let d=this.am.get(id);if(!d)this.am.set(id,d=new THREE.MeshDepthMaterial({colorWrite:false,map:m.map,alphaMap:m.alphaMap,alphaTest:m.alphaTest}));o.customDepthMaterial=d}
  setup(m,far){m.defines={...(m.defines||{}),USE_CSM:1,...(far?{FARLIT:1}:{})}}
  put(i,p,look){const l=this.lights[i],r=this.r[i],t=2*r/this.size,s=l.shadow,c=s.camera,H=Math.max(LIFT[i],r*1.5),q=V().copy(p);if(look&&FWD[i]&&!this.w)q.addScaledVector(look,FWD[i]);this.at[i].copy(p);
    const a=Math.round(q.dot(this.X)/t)*t,b=Math.round(q.dot(this.Y)/t)*t,z=q.dot(this.d);l.target.position.set(0,0,0).addScaledVector(this.X,a).addScaledVector(this.Y,b).addScaledVector(this.d,z);l.position.copy(l.target.position).addScaledVector(this.d,H);
    const D=H+r*2+80;if(c.right!==r||c.far!==D+.5){c.left=c.bottom=-r;c.right=c.top=r;c.near=.5;c.far=D+.5;c.updateProjectionMatrix()}
    SU.shK.value[i].set(t,4*r*r,D*D,5*2*r/D);SU.shM.value[i]=s.matrix;s.needsUpdate=true}
  // seen from above, on the map: two maps spread over what the camera can see
  wide(on,p,r){this.w=on;if(on){this.r=[8,33,r*.42,r];SU.shM.value[0]=SU.shM.value[1]=NONE}else this.r=[...R];this.at.forEach(a=>a.set(1e6,0,0))}
  // call once a frame before drawing; still(fn) must hide everything that moves, draw nothing, and put it back afterwards
  update(p,look,slow){this.fr++;this.far=-1;if(!this.on)return;for(const i of[3,2])if(this.at[i].distanceTo(p)>this.r[i]*(this.w?.10:.075)){if(this.at[i].x<9e5&&this.fr%4)continue;this.far=i;break}
    if(this.far>=0){this.put(this.far,p,look);if(this.at[0].x<9e5)return}if(this.w)return;
    // the two near ones by the clock, whichever has waited longer, never both in one picture
    const t=performance.now();if(this.at[0].x>9e5||this.at[1].x>9e5){this.put(0,p,look);this.put(1,p,look);this.t0=this.t1=t;return}const a=(t-this.t0)/(slow?60:30),b=(t-this.t1)/(slow?130:66);if(a>=1||b>=1){const i=a>=b?0:1;this.put(i,p,look);this['t'+i]=t}}
  // the sky as nine numbers: px holds linear rgba in the usual wrapped layout, rot turns it the way the scene does
  sky(px,w,h,rot){const c=Array.from({length:9},V),A=[.282095,.488603,.488603,.488603,1.092548,1.092548,.315392,1.092548,.546274],B=[Math.PI,2.094395,2.094395,2.094395,.785398,.785398,.785398,.785398,.785398],n=V(),k=[];
    for(let j=0;j<h;j++){const th=(j+.5)/h*Math.PI,sy=Math.sin(th),da=2*Math.PI/w*Math.PI/h*sy;for(let i=0;i<w;i++){const a=((i+.5)/w-.5)*2*Math.PI-rot,x=Math.cos(a)*sy,y=Math.cos(th),z=Math.sin(a)*sy,o=(j*w+i)*4;k[0]=1;k[1]=y;k[2]=z;k[3]=x;k[4]=x*y;k[5]=y*z;k[6]=3*z*z-1;k[7]=x*z;k[8]=x*x-y*y;for(let q=0;q<9;q++){const f=A[q]*k[q]*da;c[q].x+=px[o]*f;c[q].y+=px[o+1]*f;c[q].z+=px[o+2]*f}}}
    c.forEach((v,q)=>SU.shE.value[q].copy(v).multiplyScalar(A[q]*B[q]))}
}
