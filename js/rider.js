// The rider. One body sat on the bike, both hands shut round the grips whichever way the bars are turned, two fingers over each brake lever.
// Seen from outside he sits where a rider sits. Seen through his own eyes the same body hangs from the eye: the shoulders are where your own
// shoulders are (below and behind what you can see), so the arms always come up out of the bottom of the picture and never start in mid air,
// and the legs stay on the real saddle and pedals. The eye itself is given in the bike's own space, so camera and body cannot drift apart.
import * as THREE from 'three';
import {ik,aim} from './people.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),t1=V(),t2=V(),t3=V(),t4=V(),t5=V(),t6=V(),q1=new THREE.Quaternion(),Z1=V(0,0,1);
// where your eyes are on the bike: left, up, forward of the point on the road under the saddle. hard: head down, going for it
export const EYE=V(0,1.36,-.16),eyeAt=(o,hard=0)=>o.set(EYE.x,EYE.y-hard*.04,EYE.z+hard*.05);
// the eye above and in front of the bottom of the neck, standing
const NECK=[.165,.106],MOVED=['L_UpperArm','R_UpperArm','L_Thigh','R_Thigh'];
// off the bike: every joint back where it grows
export function stand(me){if(me.B.Head)me.B.Head.scale.setScalar(1);for(const k of MOVED){const U=me.B[k];if(U&&U.userData.p)U.position.copy(U.userData.p)}}
const keep=U=>{if(!U.userData.p)U.userData.p=U.position.clone()};
// what you can see of yourself: shoulders, arms and hands in one piece, and the legs. No belly to look down into; the head is kept, but folded away
// to a point on top of the neck (sit() shrinks its bone), which closes the collar when you look down over your shoulder
function bust(me){const ge=me.full||me.mesh.geometry;if(ge.userData.bust)return ge.userData.bust;const si=ge.attributes.skinIndex,sw=ge.attributes.skinWeight,ok=new Set();me.mesh.skeleton.bones.forEach((b,i)=>{let h=0;for(let p=b;p&&p.isBone;p=p.parent)if(/Head$/.test(p.name))h=1;if(h||/_(Clavicle|UpperArm|Forearm|Hand|Finger|Thigh|Calf|Foot|Toe)|Spine2$|Neck$/.test(b.name))ok.add(i)});
  const on=i=>{let s=0;for(let k=0;k<4;k++)if(ok.has(si.getComponent(i,k)))s+=sw.getComponent(i,k);return s>.6},ix=ge.index,ng=new THREE.BufferGeometry(),l=[];for(const k in ge.attributes)ng.setAttribute(k,ge.attributes[k]);
  for(const G of ge.groups){if(G.materialIndex===2)continue;const s0=l.length;for(let i=G.start;i<G.start+G.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);if(on(a)&&on(b)&&on(c))l.push(a,b,c)}ng.addGroup(s0,l.length-s0,G.materialIndex)}ng.setIndex(l);ng.boundingSphere=ge.boundingSphere;return ge.userData.bust=ng}
// fingers shut round the grip, the first two hooked over the brake lever and pulling it when you brake
function curl(B,L,pull){for(let i=1;i<5;i++){const k=i<3?.52+.30*pull:.95;for(const s of['','1','2']){const f=B[L+'_Finger'+i+s];if(f)f.quaternion.multiply(q1.setFromAxisAngle(Z1,1.25*k*(s===''?1.15:1.35)))}}for(const s of['1','2']){const f=B[L+'_Finger0'+s];if(f)f.quaternion.multiply(q1.setFromAxisAngle(Z1,.62))}}
export function sit(me,dt,bk,b,look=0,fp=false,brake=0){const B=me.B,R=me.root,sc=me.g.scale.x*100;me.play('idle');for(const k in me.act){me.w[k]=k==='idle'?1:0;me.act[k].setEffectiveWeight(me.w[k])}me.anim(dt*.4);me.p.t+=dt;me.fall=0;stand(me);
  if(fp){const g=bust(me);if(me.mesh.geometry!==g)me.mesh.geometry=g;if(B.Head)B.Head.scale.setScalar(.001)}
  R.position.copy(bk.g.position);bk.body.getWorldQuaternion(R.quaternion);me.tilt.rotation.x=0;me.tilt.position.set(0,0,0);me.g.rotation.y=0;R.updateMatrixWorld(true);
  const hard=cl((b.v-9)/3,0,1)*(b.ped?1:0);me.hard=(me.hard||0)+(hard-(me.hard||0))*Math.min(1,dt*3);me.brk=(me.brk||0)+(brake-(me.brk||0))*Math.min(1,dt*14);const h=me.hard,sw=Math.sin(b.crank)*.03*(.4+h),st=b.steer||0,as=Math.abs(st);
  // the back: down to the bars, further when he is trying, and the shoulders go round with the bars
  if(fp){me.rot('Pelvis',.10+h*.05,0);me.rot('Spine',.10+h*.06,0);me.rotY('Spine1',st*.42)}
  else{me.rot('Pelvis',.36+h*.12+as*.10,sw);me.rot('Spine',.22+h*.16+as*.08,-sw);me.rotY('Spine1',st*.45);me.rot('Neck',-.36-h*.2-as*.1,0);
    // the head goes where he is looking, a little further into the bend, and stays nearer upright than the bike does
    if(B.Head){me.rotY('Head',cl(look*.8+cl((b.om||0)*.22,-.3,.3)-st*.3,-1,1));me.rot('Head',0,-(b.lean||0)*.5)}}
  R.updateMatrixWorld(true);const p=R.worldToLocal(B[fp?'Neck':'Pelvis'].getWorldPosition(t1)),hy=bk.seat.y+.085+h*.05,hz=bk.seat.z+.03+h*.10;
  if(fp){eyeAt(t2,h);me.tilt.position.set(-p.x,t2.y-NECK[0]*sc-p.y,t2.z-NECK[1]*sc-p.z)}else me.tilt.position.set(bk.seat.x-p.x+sw*.8,hy-p.y,hz-p.z);R.updateMatrixWorld(true);
  for(const s of[1,-1]){const L=s>0?'L':'R',T=B[L+'_Thigh'],U=B[L+'_UpperArm'],Hd=B[L+'_Hand'];
    // your own legs are on the real saddle, wherever your shoulders have been hung
    if(fp){keep(T);T.parent.updateWorldMatrix(true,false);T.position.copy(T.parent.worldToLocal(R.localToWorld(t1.set(s*.088*sc,hy,hz))))}
    const l=R.worldToLocal(bk.pedal(s,t1));l.y+=.105;l.z-=.075;ik(T,B[L+'_Calf'],B[L+'_Foot'],R.localToWorld(t2.copy(l)),R.localToWorld(t3.set(s*.16,1.0,1.4)));const toe=B[L+'_Toe0'];if(toe)aim(B[L+'_Foot'],toe,R.localToWorld(t2.copy(l).add(t3.set(0,-.075,.14))));
    // the wrist behind and above the grip, the knuckles over the top of it: both given on the bar itself, so they turn with it
    const w=bk.grip(s,t4,.031,-.066),k=bk.grip(s,t5,.037,.027);U.updateWorldMatrix(true,false);const A=U.getWorldPosition(t1),over=A.distanceTo(w)-.532*sc;
    // a long reach brings the shoulder forward, as it does
    if(over>0){keep(U);A.addScaledVector(t2.copy(w).sub(A).normalize(),Math.min(over,.08));U.position.copy(U.parent.worldToLocal(A))}
    ik(U,B[L+'_Forearm'],Hd,w,R.localToWorld(fp?t3.set(s*.60,.50,-.30):t3.set(s*.75,.75,-.25)));const f2=B[L+'_Finger2'];if(f2)aim(Hd,f2,k);me.palm(L,bk.out(s,t6));curl(B,L,me.brk)}
  me.wear()}
