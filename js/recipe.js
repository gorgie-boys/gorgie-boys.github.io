// A paint the page has never had (?ahead): the rock of the castle, the turf of a football ground, the side of the hill. The worker that builds the block writes down how it is made, in full:
// the finished text of its shader, its numbers and its pictures; the page makes it from that, once. What both have by name (the light, the ground, the soot) goes by name.
import * as THREE from '../vendor/three.module.js';
import {U} from './render.js';
import {GREEN} from './yard.js';
import {OPEN} from './world.js';
import {LAND} from './yard.js';
import {L as HILL,looks} from './park.js';
import {load,pic} from './pix.js';
const BOTH=()=>{const o={};for(const k in U)o['u.'+k]=U[k];o.green=GREEN;o.open=OPEN;o.land=LAND;for(const k in HILL)if(HILL[k]&&typeof HILL[k]==='object'&&'value'in HILL[k])o['h.'+k]=HILL[k];return o};
const LIB={MeshStandardMaterial:'physical',MeshPhysicalMaterial:'physical',MeshBasicMaterial:'basic',MeshLambertMaterial:'lambert',MeshPhongMaterial:'phong'};
const FORM=['wrapS','wrapT','magFilter','minFilter','anisotropy','format','type','colorSpace','flipY','premultiplyAlpha','unpackAlignment','generateMipmaps','name'];
async function tex(t,T){if(!t||!t.isTexture)return null;const q={f:Object.fromEntries(FORM.map(k=>[k,t[k]])),r:t.repeat.toArray(),o:t.offset.toArray()},i=t.image;if(t.src9){q.src=t.src9;return q}
  if(!i)return null;if(i.data){const d=i.data.slice();T.push(d.buffer);return{...q,d,w:i.width,h:i.height,z:t.isDataArrayTexture?i.depth:0}}if(i.getContext){q.pic=await createImageBitmap(i,{imageOrientation:t.flipY?'flipY':'none',premultiplyAlpha:'none'});q.w=i.width;q.h=i.height;T.push(q.pic);return q}return null}
const val=async(v,T)=>v===null||v===undefined||typeof v!=='object'?{v}:v.isTexture?{t:await tex(v,T)}:v.isMatrix4||v.isMatrix3?{m:[...v.elements],c:v.isMatrix4?4:3}:v.isColor?{a:v.toArray(),c:'c'}:v.isVector2||v.isVector3||v.isVector4?{a:v.toArray(),c:v.isVector2?2:v.isVector3?3:4}:ArrayBuffer.isView(v)?{l:[...v],c:'f'}:Array.isArray(v)?{l:await Promise.all(v.map(q=>val(q,T))),c:'l'}:{v:null};
// (in the worker)
export async function write(m,T){m=m.of||m;const lib=THREE.ShaderLib[LIB[m.type]];if(!lib)return null;const s={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,defines:{}};m.onBeforeCompile(s,null);
  const by=new Map(Object.entries(BOTH()).map(([k,o])=>[o,k])),u={},p={},q={};for(const k in s.uniforms){const o=s.uniforms[k];u[k]=by.has(o)?{by:by.get(o)}:await val(o.value,T)}
  for(const k of Object.keys(m)){const v=m[k];if(/^(uuid|name|id|version|type|userData|defines|onBeforeCompile|customProgramCacheKey|of|isMaterial)$|^_/.test(k)||typeof v==='function')continue;if(v&&v.isTexture)q[k]=await tex(v,T);else if(v&&(v.isColor||v.isVector2||v.isVector3||v.isVector4))p[k]={a:v.toArray()};else if(v===null||typeof v!=='object')p[k]=v}
  return{type:m.type,key:m.customProgramCacheKey(),vs:s.vertexShader,fs:s.fragmentShader,defines:{...m.defines},u,p,q}}
// (on the page) dx, dz: how far that district lies from the page's
const SRC=new Map(),untex=q=>{if(!q)return null;let t;if(q.src){const k=JSON.stringify(q.src);t=SRC.get(k);if(!t)SRC.set(k,t=q.src.n?pic(q.src.n,q.src.o):load(q.src.u,q.src.o));return t}
  if(q.d)t=q.z?new THREE.DataArrayTexture(q.d,q.w,q.h,q.z):new THREE.DataTexture(q.d,q.w,q.h);else{t=new THREE.Texture(q.pic);t.onUpdate=()=>{t.onUpdate=null;t.image={width:q.w,height:q.h};q.pic.close&&q.pic.close()}}Object.assign(t,q.f);if(q.pic)t.flipY=false;t.repeat.fromArray(q.r);t.offset.fromArray(q.o);t.needsUpdate=true;return t};
const unval=q=>q.t!==undefined?untex(q.t):q.m?new(q.c===4?THREE.Matrix4:THREE.Matrix3)().fromArray(q.m):q.c==='c'?new THREE.Color().fromArray(q.a):q.a?new[0,0,THREE.Vector2,THREE.Vector3,THREE.Vector4][q.c]().fromArray(q.a):q.c==='f'?Float32Array.from(q.l):q.c==='l'?q.l.map(unval):q.v;
// numbers that say where something lies, in the metres of its own district
const PLACE=/^(cgB)$/;
export function cook(r,name,dx,dz){const B=BOTH(),m=new THREE[r.type](),u={};for(const k in r.p){const v=r.p[k];if(v&&v.a)m[k]&&m[k].fromArray?m[k].fromArray(v.a):0;else m[k]=v}for(const k in r.q)m[k]=untex(r.q[k]);m.defines={...r.defines};
  for(const k in r.u){const q=r.u[k];if(q.by){if(q.by[0]==='h')looks(1);u[k]=B[q.by]||{value:null}}else{u[k]={value:unval(q)};if(PLACE.test(k)){u[k].value.x+=dx;u[k].value.y+=dz}}}
  m.onBeforeCompile=s=>{s.vertexShader=r.vs;s.fragmentShader=r.fs;Object.assign(s.uniforms,u)};m.customProgramCacheKey=()=>r.key;m.userData.nm=name;m.u9=u;return m}
