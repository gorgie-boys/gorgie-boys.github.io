// Thirteen thousand pieces of this district never move. three.js would walk through every one of them four times a picture: once to see
// whether it had moved, once for the picture and once for each shadow map. This keeps their places in one flat list, picks out the few
// hundred that can be seen (or can throw a shadow on something), and hands over only those.
import * as THREE from 'three';
let S=null,all=null,F=[],B=new Float32Array(0),n=0,rest=[],at=0;const see=[],cast=[],pl=new Float64Array(24),Fr=new THREE.Frustum(),PM=new THREE.Matrix4(),sp=new THREE.Sphere();
export const count={seen:0,cast:0,loose:0};
// what hangs from what is looked up once, and again whenever something is picked up or put down
const top=o=>{while(o.parent&&!o.parent.isScene)o=o.parent;return o};
{const P=THREE.Object3D.prototype,add=P.add,rem=P.remove;P.add=function(...a){const r=add.apply(this,a);top(this).flat_=null;return r};P.remove=function(...a){const t=top(this),r=rem.apply(this,a);t.flat_=null;return r}}
const moves=o=>o.userData.dyn||o.isSkinnedMesh||(o.isInstancedMesh&&o.instanceMatrix.usage===THREE.DynamicDrawUsage),shown=o=>o.isMesh||o.isLine||o.isPoints||o.isSprite;
function flat(root){const l=[],go=(o,d)=>{d=d||moves(o);if(shown(o)||o.isLight)l.push({o,d:!!d});for(const c of o.children)go(c,d)};go(root,0);return root.flat_=l}
const open=o=>{for(;o&&o!==S;o=o.parent)if(!o.visible)return false;return true};
function fix(o){if(o.fx_!==undefined)return;const i=n++;if(n*4>B.length){const b=new Float32Array(Math.max(1024,B.length*2));b.set(B);B=b}F[i]=o;o.fx_=i;o.fc_=o.frustumCulled;const g=o.geometry,b=o.isInstancedMesh?(o.boundingSphere||(o.computeBoundingSphere(),o.boundingSphere)):(g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere));
  if(o.frustumCulled&&b&&b.radius>=0&&isFinite(b.radius)){sp.copy(b).applyMatrix4(o.matrixWorld);B[i*4]=sp.center.x;B[i*4+1]=sp.center.y;B[i*4+2]=sp.center.z;B[i*4+3]=sp.radius+.05}else B[i*4+3]=1e9;o.frustumCulled=false}
function loose(o){const i=o.fx_;if(i===undefined)return;F[i]=null;o.fx_=undefined;o.frustumCulled=o.fc_}
// places: only what can move, and a look at a few of the still ones in turn in case one of them has started to
function places(force){S.children=all;for(const r of rest)if(r.visible)r.updateMatrixWorld(force);
  for(let k=0;k<160&&n;k++){at=(at+1)%n;const o=F[at];if(!o||o.parent!==S)continue;if(o.matrixAutoUpdate)o.updateMatrix();const a=o.matrix.elements,b=o.matrixWorld.elements;if(Math.abs(a[12]-b[12])+Math.abs(a[13]-b[13])+Math.abs(a[14]-b[14])+Math.abs(a[0]-b[0])+Math.abs(a[10]-b[10])>1e-3){loose(o);rest.push(o);count.loose++;o.updateMatrixWorld(true)}}}
function pick(fr,out,sun,still){let m=0;for(let k=0;k<6;k++){const p=fr.planes[k];pl[k*4]=p.normal.x;pl[k*4+1]=p.normal.y;pl[k*4+2]=p.normal.z;pl[k*4+3]=p.constant}
  for(let i=0,q=0;i<n;i++,q+=4){const r=B[q+3];if(r<1e8){const x=B[q],y=B[q+1],z=B[q+2];let j=0;for(;j<24;j+=4)if(pl[j]*x+pl[j+1]*y+pl[j+2]*z+pl[j+3]<-r)break;if(j<24)continue}
    const o=F[i];if(!o||!o.visible)continue;if(sun?!o.castShadow:o.oc&&!o.oc.v)continue;if(o.parent!==S&&!open(o.parent))continue;out[m++]=o}
  for(const r of rest){if(!r.visible)continue;for(const e of r.flat_||flat(r)){const o=e.o;if(sun?!o.castShadow||o.isLight||(still&&e.d):o.oc&&!o.oc.v)continue;if(open(o))out[m++]=o}}
  out.length=m;return out}
export function settle(scene,sun){S=scene;all=scene.children;scene.updateMatrixWorld(true);F=[];n=0;rest=[];
  for(const c of all){if(shown(c)&&!c.children.length&&!moves(c))fix(c);else if(!c.matrixWorldAutoUpdate&&!moves(c))c.traverse(o=>{if(shown(o))fix(o)});else rest.push(c)}
  scene.updateMatrixWorld=places;
  scene.addEventListener('childadded',e=>rest.push(e.child));scene.addEventListener('childremoved',e=>{const c=e.child,i=rest.indexOf(c);if(i>=0)rest.splice(i,1);else c.traverse(loose)});
  scene.onBeforeRender=(r,s,cam)=>{Fr.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));S.children=pick(Fr,see,0,0);count.seen=see.length};
  scene.onAfterRender=()=>{S.children=all};
  // the two far shadow maps are kept for a while, so nothing that moves may be drawn into them
  sun.pass=(shadow,i)=>{S.children=pick(shadow.getFrustum(),cast,1,i>1);count.cast=cast.length};
  return{fixed:n,rest:rest.length}}
// put a new, still thing (paint on a wall) with the still ones
export const still=o=>{const i=rest.indexOf(o);if(i<0||!S)return;rest.splice(i,1);o.updateMatrixWorld(true);fix(o)};
export{see,cast};
