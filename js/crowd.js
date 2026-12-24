// Many people for little. Everybody who is not right beside you is drawn from here: one draw per body and distance, however many wear it.
// How they move is read from a picture of poses (one row for each moment of each movement), what they wear is a few numbers each.
import * as THREE from 'three';
import {dress} from './render.js';
import {body,moves,DO,CAST,CLUB,WEAR,after,isFem} from './people.js';
import {W,H,footY} from './world.js';
import {X,fans} from './state.js';
import {FEW} from './few.js';
import {bitmap} from './pix.js';
// the bones worth keeping; fingers go with the hand (bent the way they hang), the face with the head
const BN=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L_Thigh','L_Calf','L_Foot','L_Toe0','R_Thigh','R_Calf','R_Foot','R_Toe0','L_Clavicle','L_UpperArm','L_Forearm','L_Hand','R_Clavicle','R_UpperArm','R_Forearm','R_Hand'].map(s=>'Bip01_'+s),NB=BN.length,RH=256,CO=15,TW=NB*3*CO;
const M4=()=>new THREE.Matrix4(),V3=()=>new THREE.Vector3(),Q4=()=>new THREE.Quaternion();
let pD,pT,rows=0;const SEX=[null,null];
/* ---------- the picture of poses ---------- */
function skel(S){const bones=[];let mesh;S.g.traverse(o=>{if(o.isBone)bones.push(o);if(o.isSkinnedMesh)mesh=o});const ix=new Map(bones.map((b,i)=>[b.name,i]));return{bones,mesh,ix,par:bones.map(b=>ix.has(b.parent.name)?ix.get(b.parent.name):-1),P:bones.map(b=>b.position.clone()),Q:bones.map(b=>b.quaternion.clone())}}
const q1=Q4(),q2=Q4(),v1=V3();
// where every bone is at one moment of a movement
function pose(K,p,t,only,wp,wq){const f=t*p.fr,i0=Math.min(p.fr,Math.floor(f)),i1=Math.min(p.fr,i0+1),k=f-i0;for(let b=0;b<K.bones.length;b++){if(only&&!only[b])continue;q1.copy(K.Q[b]);v1.copy(K.P[b]);const n=K.bones[b].name,tr=p.map.get(n),tp=p.map.get(n+'!');
    if(tr){const I=tr.I,a=tr.n>1?i0*4:0,c=tr.n>1?i1*4:0;q1.set(I[a],I[a+1],I[a+2],I[a+3]).normalize();q2.set(I[c],I[c+1],I[c+2],I[c+3]).normalize();q1.slerp(q2,k)}
    if(tp){const I=tp.I,a=tp.n>1?i0*3:0,c=tp.n>1?i1*3:0;v1.set(I[a]+(I[c]-I[a])*k,I[a+1]+(I[c+1]-I[a+1])*k,I[a+2]+(I[c+2]-I[a+2])*k).multiplyScalar(.01)}
    const o=K.par[b];if(o<0){wp[b].copy(v1);wq[b].copy(q1)}else{wp[b].copy(v1).applyQuaternion(wq[o]).add(wp[o]);wq[b].copy(wq[o]).multiply(q1)}}}
function sex(f,n){if(SEX[f])return SEX[f];const S=body(n),K=skel(S),pk=moves(),inv=K.mesh.skeleton.boneInverses,sb=K.mesh.skeleton.bones,at={},keep=BN.map(b=>K.ix.get(b)),only=K.bones.map(()=>0);for(let b of keep)while(b>=0){only[b]=1;b=K.par[b]}
  const CB=BN.map(b=>inv[sb.findIndex(o=>o.name===b)].clone()),wp=K.bones.map(V3),wq=K.bones.map(Q4),one=new THREE.Vector3(1,1,1),m=M4();
  if(!pT){pD=new Uint16Array(TW*RH*4);pT=new THREE.DataTexture(pD,TW,RH,THREE.RGBAFormat,THREE.HalfFloatType);pT.minFilter=pT.magFilter=THREE.NearestFilter;poseU.value=pT}
  for(const k in DO){const c=DO[k][f]||DO[k][0];if(at[c]||!pk[c])continue;const p=pk[c];if(!p.map)p.map=new Map(p.l.map(([b,cn,o])=>[b,{n:cn,I:new Int16Array(p.buf,o,cn*(b.endsWith('!')?3:4))}]));const nf=p.dur>4?Math.round(p.dur*7.5):p.fr;at[c]={r:rows,n:nf,dur:p.dur,sp:p.sp};
    for(let i=0;i<=nf;i++,rows++){pose(K,p,i/nf,only,wp,wq);const X0=Math.floor(rows/RH)*NB*3,y=rows%RH;if(X0>=TW)throw Error('no room for more poses');for(let b=0;b<NB;b++){m.compose(wp[keep[b]],wq[keep[b]],one).multiply(CB[b]);const e=m.elements,o=(y*TW+X0+b*3)*4;for(let r=0;r<3;r++)for(let c2=0;c2<4;c2++)pD[o+r*4+c2]=THREE.DataUtils.toHalfFloat(e[c2*4+r])}}}
  // how the small bones sit on the big ones when somebody is just standing there
  pose(K,pk[DO.idle[f]||DO.idle[0]],.1,null,wp,wq);const W0=K.bones.map((_,i)=>M4().compose(wp[i],wq[i],one));pT.needsUpdate=true;
  return SEX[f]={at,CB:CB.map(c=>c.clone().invert()),K,W0}}
export const clipAt=(f,k)=>{const s=SEX[f],d=DO[k]||DO.idle;return s&&(s.at[d[f]||d[0]]||s.at[DO.idle[0]])};
/* ---------- the bodies, cut down ---------- */
const AT=FEW.pic,RG=[[0,0,320,512],[320,0,192,256],[320,256,192,128],[320,384,192,128]].map(r=>r.map(v=>v*AT/512)),GT=i=>i<2?AT/64:0;
let crT,crD,layers=0;const LMAX=FEW.layers,B={},book=new Set();
// there is room for so many different bodies and no more: ask before using one that is not in the book yet (the last two are kept for whoever must be there)
export const free=n=>book.has(n)||book.size<LMAX-2,take=n=>{book.add(n)};
function slim(n){const f=isFem(n),S=body(n),sx=sex(f,n),K=skel(S),sk=K.mesh.skeleton,bind=K.mesh.bindMatrix,T=[],kp=[];
  sk.bones.forEach((b,j)=>{let i=K.ix.get(b.name),p=i;while(p>=0&&BN.indexOf(K.bones[p].name)<0)p=K.par[p];const k=p<0?0:BN.indexOf(K.bones[p].name);kp[j]=k;const m=sx.CB[k].clone();if(p<0){T[j]=m.multiply(sk.boneInverses[sk.bones.findIndex(o=>o.name===BN[0])]).multiply(bind);return}if(p!==i){const a=sx.K.ix.get(K.bones[p].name),c=sx.K.ix.get(b.name);m.multiply(sx.W0[a].clone().invert()).multiply(sx.W0[c])}T[j]=m.multiply(sk.boneInverses[j]).multiply(bind)});
  const cut=l=>{const g=S.lod[l],A=g.attributes,ix=g.index,P=[],N=[],U=[],I=[],J=[],w=[],p=V3(),q=V3(),v=V3(),r=V3();for(const G of g.groups){const map=new Map(),R=RG[G.materialIndex]||RG[3],e=GT(G.materialIndex)||1.5;for(let i=G.start;i<G.start+G.count;i++){const a=ix.getX(i);let k=map.get(a);if(k===undefined){k=P.length/3;map.set(a,k);p.set(0,0,0);q.set(0,0,0);const wt=new Map();let sum=0;for(let c=0;c<4;c++){const ww=A.skinWeight.getComponent(a,c);if(ww<=0)continue;const j=A.skinIndex.getComponent(a,c);v.fromBufferAttribute(A.position,a).applyMatrix4(T[j]);p.addScaledVector(v,ww);r.fromBufferAttribute(A.normal,a).transformDirection(T[j]);q.addScaledVector(r,ww);wt.set(kp[j],(wt.get(kp[j])||0)+ww);sum+=ww}p.multiplyScalar(1/(sum||1));q.normalize();P.push(p.x,p.y,p.z);N.push(q.x,q.y,q.z);
          let u=A.uv.getX(a),w2=1-A.uv.getY(a);if(n===TIE&&!G.materialIndex&&u>.37&&u<.64&&w2>.84){const x=A.position.getX(a),h=A.position.getZ(a);if(h>80&&Math.abs(x)<9){u=.5+x*.0072;w2=.48+(152-h)*.0062}}
          U.push((R[0]+e+u*(R[2]-2*e))/AT,(R[1]+e+w2*(R[3]-2*e))/AT,G.materialIndex);const s=[...wt].sort((a,b)=>b[1]-a[1]).slice(0,3),t=s.reduce((a,b)=>a+b[1],0)||1;for(let c=0;c<3;c++){J.push(s[c]?s[c][0]:0);w.push(s[c]?s[c][1]/t:0)}}I.push(k)}}return{P,N,U,I,J,w}};
  const a=cut(1),b=cut(2);if(n===TIE)for(const o of[a,b])tie(o,a,sx);for(const o of[a,b])wool(o,a,sx);return{f,geo:[a,b,weld(b,9.5,1,4)],sh:weld(b,7.5,0)}}
// the only one in a shirt and tie: in the lighter copies the tie had sunk into the shirt in places, so there it is taken off and laid on again as a strip
const TIE='Business_Male_07';
function tie(o,a,sx){const nk=sx.CB[4].elements[13],b0=o.P.length/3,e=GT(0)||1.5,R=RG[0],row=[[151,1.5,.39],[140,2.4,.427],[127,3.3,.484],[112,4.1,.56],[105,4.2,.588],[100,.5,.625]];row.forEach(([y,w,u],i)=>{let z=0;for(let k=0;k<a.P.length;k+=3)if(a.U[k+2]<1&&Math.abs(a.P[k+1]-y)<5&&Math.abs(a.P[k])<6)z=Math.max(z,a.P[k+2]);for(const s of[-1,1]){o.P.push(s*w,y,z+1);o.N.push(s*.25,0,.97);o.U.push((R[0]+e+u*(R[2]-2*e))/AT,(R[1]+e+(.893-s*.022)*(R[3]-2*e))/AT,0);const bn=y>nk-12?3:y>nk-27?2:1;o.J.push(bn,0,0);o.w.push(1,0,0)}if(i){const k=b0+i*2;o.I.push(k-2,k,k-1,k-1,k,k+1)}})}
// a supporter's scarf: once round the neck and both ends down the front. It shrinks to nothing on everybody else
function wool(o,a,sx){const nk=V3().setFromMatrixPosition(sx.CB[4]),zc=nk.y+1,near=(y,x,h,w,f)=>{let m=-1e9;for(let i=0;i<a.P.length;i+=3)if(a.U[i+2]<2&&Math.abs(a.P[i+1]-y)<h&&Math.abs(a.P[i]-x)<w)m=Math.max(m,f(a.P[i],a.P[i+2]));return m>-1e8?m:9};
  const fr=Math.min(12,near(zc+2,0,2,5,(x,z)=>z)),bk=Math.min(10,near(zc+3,0,2,5,(x,z)=>-z)),sd=Math.min(8.8,near(zc+4,0,2,12,(x,z)=>Math.abs(z)<5?Math.abs(x):0)),cz=(fr-bk)/2,rz=(fr+bk)/2,add=(x,y,z,nx,ny,nz,u,v,b1,w1,b2)=>{o.P.push(x,y,z);const l=Math.hypot(nx,ny,nz)||1;o.N.push(nx/l,ny/l,nz/l);o.U.push(u,v,4);o.J.push(b1,b2,0);o.w.push(w1,1-w1,0)},n=11,m=5,b0=o.P.length/3;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n*6.2832,g=j/m*6.2832,ro=2.4*Math.cos(g),c=Math.cos(t),s=Math.sin(t);add((sd+2+ro)*c,zc+1.4-3*s+4*Math.sin(g),cz+(rz+1.8+ro)*s,Math.cos(g)*c,Math.sin(g),Math.cos(g)*s,i/n*1.5,j/m,3,.75,4);if(i<n&&j<m){const k=b0+i*(m+1)+j;o.I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}
  for(const s of[-1,1]){const L=s<0?46:52,R=4,b1=o.P.length/3;for(let i=0;i<=R;i++){const t=i/R,y=zc-3-L*t,x=s*(1.5+4.6*Math.min(1,t*1.7)),z=Math.max(near(y,x,4,4,(x,z)=>z),i?near(y+6,x,4,4,(x,z)=>z)-1:0)+1.5+(s>0?.7:0),w=3.2+3.6*Math.min(1,t*3),bn=y>nk.y-12?3:y>nk.y-27?2:1;add(x-w,y,z-1.3,-.4,0,1,t*.8,0,bn,1,0);add(x,y,z+.4,0,0,1,t*.8,.5,bn,1,0);add(x+w,y,z-1.3,.4,0,1,t*.8,1,bn,1,0);if(i<R){const k=b1+i*3;o.I.push(k,k+3,k+1,k+1,k+3,k+4,k+1,k+4,k+2,k+2,k+4,k+5)}}}}
// points that share a small box become one, and two bones are enough for them
function weld(o,s,uv,uk=7){const map=new Map(),rep=[],q=v=>Math.round(v/s),P=o.P,U=o.U,I=[],use=new Map(),r={P:[],N:[],U:[],I:[],J:[],w:[]};for(let i=0;i<P.length/3;i++){if(U[i*3+2]>3){rep[i]=-1;continue}const k=q(P[i*3])+'|'+q(P[i*3+1])+'|'+q(P[i*3+2])+(uv?'|'+U[i*3+2]+'|'+Math.round(U[i*3]*uk)+','+Math.round(U[i*3+1]*uk)+'|'+Math.round(o.N[i*3])+','+Math.round(o.N[i*3+2]):'');let g=map.get(k);if(g===undefined)map.set(k,g=i);rep[i]=g}
  const c=i=>{let k=use.get(i);if(k===undefined){k=r.P.length/3;use.set(i,k);for(const[a,b]of[['P',P],['N',o.N],['U',U],['J',o.J]])r[a].push(b[i*3],b[i*3+1],b[i*3+2]);const p=o.w[i*3],q=o.w[i*3+1];r.w.push(p/(p+q),q/(p+q),0)}return k};for(let t=0;t<o.I.length;t+=3){const a=rep[o.I[t]],b=rep[o.I[t+1]],d=rep[o.I[t+2]];if(a<0||a===b||b===d||a===d)continue;const e=(i,j)=>q(P[i*3])===q(P[j*3])&&q(P[i*3+1])===q(P[j*3+1])&&q(P[i*3+2])===q(P[j*3+2]);if(e(a,b)||e(b,d)||e(a,d))continue;r.I.push(c(a),c(b),c(d))}return r}
/* ---------- one small picture for each body ---------- */
// The pictures have black between the pieces of cloth. The simpler bodies reach a little into it, and from far off everything does: so all black that hangs together with
// the empty part of the sheet is painted over from the nearest cloth or skin
function edges(d,o){const t=document.createElement('canvas');t.width=t.height=AT;const g=t.getContext('2d',{willReadFrequently:true});g.beginPath();for(let i=0;i<o.I.length;i+=3){const a=o.I[i]*3,b=o.I[i+1]*3,e=o.I[i+2]*3;if(o.U[a+2]>1)continue;const w=(o.U[b]-o.U[a])*(o.U[e+1]-o.U[a+1])-(o.U[e]-o.U[a])*(o.U[b+1]-o.U[a+1])>0,p=w?b:e,q=w?e:b;g.moveTo(o.U[a]*AT,o.U[a+1]*AT);g.lineTo(o.U[p]*AT,o.U[p+1]*AT);g.lineTo(o.U[q]*AT,o.U[q+1]*AT);g.closePath()}g.fillStyle='#000';g.fill('nonzero');
  const M=g.getImageData(0,0,AT,AT).data,N=AT*AT,X1=RG[1][0],Y1=RG[1][3],R=new Uint8Array(N),b=new Uint8Array(N),st=[],dark=i=>d[i*4]<11&&d[i*4+1]<11&&d[i*4+2]<11,n4=[-1,1,-AT,AT],n8=[-1,1,-AT,AT,-AT-1,-AT+1,AT-1,AT+1];let rim=[];
  for(let i=0;i<N;i++){const r=i%AT<X1?1:i<Y1*AT?2:0;R[i]=r;if(r&&M[i*4+3]<128){b[i]=1;st.push(i)}}while(st.length){const i=st.pop();for(const s of n4){const q=i+s;if(q>=0&&q<N&&R[q]===R[i]&&!b[q]&&dark(q)){b[q]=1;st.push(q);rim.push(q)}}}
  for(let p=0;p<2;p++){const l=[];for(const i of rim)for(const s of n4){const q=i+s;if(q>=0&&q<N&&R[q]===R[i]&&!b[q]){b[q]=1;l.push(q)}}rim=l}
  let F=[];const S3=[0,0,0,0];for(let i=0;i<N;i++){if(!R[i])continue;if(!b[i]){if(i%7===0&&R[i]===1){for(let c=0;c<3;c++)S3[c]+=d[i*4+c];S3[3]++}continue}for(const s of n8){const q=i+s;if(q>=0&&q<N&&R[q]===R[i]&&!b[q]){F.push(i);break}}}
  for(let p=0;p<14&&F.length;p++){const C=new Uint8Array(F.length*3);for(let k=0;k<F.length;k++){const i=F[k];let r=0,h=0,l=0,m=0;for(const s of n8){const q=i+s;if(q>=0&&q<N&&R[q]===R[i]&&!b[q]){r+=d[q*4];h+=d[q*4+1];l+=d[q*4+2];m++}}C[k*3]=r/m;C[k*3+1]=h/m;C[k*3+2]=l/m}const G=[];for(let k=0;k<F.length;k++){const i=F[k];d[i*4]=C[k*3];d[i*4+1]=C[k*3+1];d[i*4+2]=C[k*3+2];d[i*4+3]=255;b[i]=0}for(const i of F)for(const s of n8){const q=i+s;if(q>=0&&q<N&&R[q]===R[i]&&b[q]===1){b[q]=2;G.push(q)}}F=G}
  const m=S3[3]||1;for(let i=0;i<N;i++)if(b[i]){for(let c=0;c<3;c++)d[i*4+c]=S3[c]/m;d[i*4+3]=255}}
function layer(n,o,F0){const c=document.createElement('canvas');c.width=c.height=AT;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';const P=['body','head','opacity','extra'];P.forEach((k,i)=>{const im=F0[k];if(!im||!im.width)return;x.save();x.beginPath();x.rect(...RG[i]);x.clip();const g=GT(i),r=RG[i];x.drawImage(im,r[0]+g,r[1]+g,r[2]-2*g,r[3]-2*g);x.restore();if(im.close)im.close()});const d=x.getImageData(0,0,AT,AT).data;edges(d,o);
  if(!crT){crD=new Uint8Array(AT*AT*4*LMAX);crT=new THREE.DataArrayTexture(crD,AT,AT,LMAX);crT.colorSpace=THREE.SRGBColorSpace;crT.minFilter=THREE.LinearMipmapLinearFilter;crT.magFilter=THREE.LinearFilter;crT.generateMipmaps=true;crT.anisotropy=2;colU.value=crT}
  const l=layers++;crD.set(d,l*AT*AT*4);crT.addLayerUpdate(l);crT.needsUpdate=true;return{l,d}}
const poseU={value:null},colU={value:null};
/* ---------- the one material ---------- */
const VP=`attribute vec4 iA,iB,iC,iD,iE,iF;attribute vec3 cuv,skI,skW;uniform highp sampler2D poseT;
void bn_(int b,float w,float r,inout vec4 a,inout vec4 c,inout vec4 d){int i=int(r+.002),x=(i/${RH})*${NB*3}+b*3,y=i%${RH},j=i+1,X=(j/${RH})*${NB*3}+b*3,Y=j%${RH};float f=(r-float(i))*w,g=w-f;
 if(r-float(i)<.004){a+=texelFetch(poseT,ivec2(x,y),0)*w;c+=texelFetch(poseT,ivec2(x+1,y),0)*w;d+=texelFetch(poseT,ivec2(x+2,y),0)*w;return;}
 a+=texelFetch(poseT,ivec2(x,y),0)*g+texelFetch(poseT,ivec2(X,Y),0)*f;c+=texelFetch(poseT,ivec2(x+1,y),0)*g+texelFetch(poseT,ivec2(X+1,Y),0)*f;d+=texelFetch(poseT,ivec2(x+2,y),0)*g+texelFetch(poseT,ivec2(X+2,Y),0)*f;}
void sk_(float r,out vec4 a,out vec4 c,out vec4 d){a=c=d=vec4(0.);bn_(int(skI.x+.5),skW.x,r,a,c,d);if(skW.y>.02)bn_(int(skI.y+.5),skW.y,r,a,c,d);if(skW.z>.02)bn_(int(skI.z+.5),skW.z,r,a,c,d);}
`,BODY=`vec4 a_,c_,d_;sk_(iA.x,a_,c_,d_);if(iA.z>.004){vec4 e_,f_,g_;sk_(iA.y,e_,f_,g_);a_=mix(a_,e_,iA.z);c_=mix(c_,f_,iA.z);d_=mix(d_,g_,iA.z);}
 vec4 p4_=vec4(position,1.);vec3 P_=vec3(dot(a_,p4_),dot(c_,p4_),dot(d_,p4_)),N_=vec3(dot(a_.xyz,normal),dot(c_.xyz,normal),dot(d_.xyz,normal));
 if(abs(iA.w)>.01&&skI.x>4.5&&skI.x<5.5){vec4 k_=vec4(0.,150.,-2.,1.);vec3 o_=vec3(dot(a_,k_),dot(c_,k_),dot(d_,k_)),z_=P_-o_;float s_=sin(iA.w),r_=cos(iA.w);P_=o_+vec3(z_.x*r_+z_.z*s_,z_.y,z_.z*r_-z_.x*s_);N_=vec3(N_.x*r_+N_.z*s_,N_.y,N_.z*r_-N_.x*s_);}
 if(cuv.z>3.5&&iD.w<.5)P_=vec3(0.,120.,0.);
`;
let mat,dep;function mats(){if(mat)return;mat=dress(new THREE.MeshStandardMaterial({roughness:.88}),{key:'crowd',vpars:VP+'varying vec3 vB;varying vec4 vCu,vT1,vT3,vT4,vT5;varying vec3 vT2;',vbegin:'transformed=P_;vB=vec3(position.x,-position.z,position.y);vCu=vec4(cuv,iB.x);vT1=iC;vT2=iD.rgb;vT3=iE;vT4=iF;vT5=iB;',fpars:'uniform sampler2DArray crT;varying vec3 vB;varying vec4 vCu,vT1,vT3,vT4,vT5;varying vec3 vT2;'+WEAR,uniforms:{poseT:poseU,crT:colU},
    color:`{float fd=fract(vCu.w+.0005);if(fd>.004){vec2 g=mod(floor(gl_FragCoord.xy),4.);float a=mod(g.x*2.+g.y*3.+floor(g.y*.5)*g.x,4.)*.25+mod(g.x+g.y*2.,4.)*.0625+.03;if(a<fd)discard;}vec3 k=vec3(.5);if(vCu.z>3.5)k=mix(vT1.rgb,vT2,step(.5,fract(vCu.x*8.)))*.8;else{vec4 t=texture(crT,vec3(vCu.xy,floor(vCu.w+.0005)));k=t.rgb;if(vCu.z>1.5&&t.a<.42)discard;
      if(vCu.z<.5)k=wear_(k,vB,vT1,vT2,vT3,vec4(vT5.y,step(0.,vT5.z),abs(vT5.z)-1.,vT5.w));else if(vCu.z<2.5)k=hair_(k,vB,vT4,vCu.z);}diffuseColor.rgb=k;}`,
    spec:'reflectedLight.indirectSpecular*=.6;'});const f=mat.onBeforeCompile;mat.onBeforeCompile=s=>{f(s);s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',BODY+'vec3 objectNormal=N_;')};
  dep=new THREE.MeshDepthMaterial({colorWrite:false});dep.onBeforeCompile=s=>{s.uniforms.poseT=poseU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VP).replace('#include <begin_vertex>',BODY+'vec3 transformed=P_;')};dep.customProgramCacheKey=()=>'crowddep'}
const CAP=FEW.most,IN=['iA','iB','iC','iD','iE','iF'];
function mesh(o,cap,sh){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.BufferAttribute(new Float32Array(a),n);g.setAttribute('position',F(o.P,3));g.setAttribute('normal',F(o.N,3));g.setAttribute('cuv',F(o.U,3));{const j=new Uint8Array(o.J.length/3*4);for(let i=0;i<o.J.length/3;i++)for(let c=0;c<3;c++)j[i*4+c]=o.J[i*3+c];g.setAttribute('skI',new THREE.BufferAttribute(j,4))};g.setAttribute('skW',F(o.w,3));g.setIndex(o.I);for(const k of IN){const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}
  const I=new THREE.InstancedMesh(g,mat,cap);I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);I.frustumCulled=false;I.userData.noocc=1;I.count=0;I.receiveShadow=true;I.castShadow=!!sh;I.customDepthMaterial=dep;I.visible=false;I.matrixAutoUpdate=false;I.at=IN.map(k=>g.attributes[k]);X.scene.add(I);return I}
const LB={};
// average brightness of what they have on their legs, off their own picture, so a new colour keeps the folds
function legs(o,d){let s=0,n=0;const L=v=>Math.pow(v/255,2.2);for(let i=0;i<o.P.length;i+=3){if(o.U[i+2]!==0||o.P[i+1]<25||o.P[i+1]>85||Math.abs(o.P[i])>26)continue;const a=(Math.floor(o.U[i+1]*AT)*AT+Math.floor(o.U[i]*AT))*4;s+=.3*L(d[a])+.6*L(d[a+1])+.1*L(d[a+2]);n++}return n?Math.max(.012,s/n):.05}
// the first time a body is asked for, its pictures are unpacked again, the right way up, to paint the small one from; it turns up a moment later
const busy=new Set();async function flat(n){const m=body(n).m,o={};await Promise.all(['body','head','opacity','extra'].map(async k=>{const f=m[k]?.map?.userData.file;if(f)o[k]=await bitmap(f,0)}));return o}
export function get(n){const b=B[n];if(b)return b;if(busy.has(n)||!body(n)||!X.scene||layers+busy.size>=LMAX)return null;busy.add(n);flat(n).then(F=>{if(!B[n])make(n,F)}).catch(e=>console.warn(n,e)).finally(()=>busy.delete(n));return null}
function make(n,F){mats();const s=slim(n),{l,d}=layer(n,s.geo[0],F);return B[n]={n,l,f:s.f,leg:LB[n]=DRESS.test(n)?CAST[n][0]:legs(s.geo[1],d),m:s.geo.map((g,i)=>mesh(g,CAP)),sh:mesh(s.sh,CAP,1),tri:s.geo.map(g=>g.I.length/3)}}
export const legOf=n=>LB[n]||.05,DRESS=/Female_Adult_11|Business_Female_03/;
export const stats=()=>({bodies:Object.values(B).map(b=>[b.n,...b.tri,b.sh.geometry.index.count/3]),rows,layers,MB:+((pD?pD.byteLength:0)/1e6+layers*0+(crD?crD.byteLength*1.33:0)/1e6).toFixed(1)});
/* ---------- somebody ---------- */
export const mobs=[];
// where a spot on one of the bones is just now (cm along the bone, and to its two sides)
const hf=THREE.DataUtils.fromHalfFloat,bp=V3();export const BONE=n=>BN.indexOf('Bip01_'+n);
export function boneAt(m,b,x,y,z,out){const s=SEX[m.f],a=clipAt(m.f,m.k);if(!a)return null;bp.set(x,y,z).applyMatrix4(s.CB[b]);const r=a.r+Math.min(.9999,m.ph/a.dur)*a.n,i=Math.floor(r),f=r-i;let X=0,Y=0,Z=0;for(let e=0;e<2;e++){const j=i+e,w=e?f:1-f,o=((j%RH)*TW+Math.floor(j/RH)*NB*3+b*3)*4,q=k=>hf(pD[o+k])*bp.x+hf(pD[o+k+1])*bp.y+hf(pD[o+k+2])*bp.z+hf(pD[o+k+3]);X+=w*q(0);Y+=w*q(4);Z+=w*q(8)}const S=m.sc*.01,c=Math.cos(m.yaw)*S,n=Math.sin(m.yaw)*S;return out.set(m.x+X*c+Z*n,m.y+Y*S,m.z-X*n+Z*c)}
export class Mob{
  constructor(n,o={}){this.n=n;this.f=isFem(n);this.x=o.x||0;this.z=o.z||0;this.y=o.y||0;this.yaw=o.yaw||0;this.sc=o.sc||.97+Math.random()*.07;this.k='idle';this.ph=Math.random()*8;this.ts=1;this.k0='idle';this.ph0=0;this.bl=0;this.hy=0;this.look=o.look||PLAIN;this.style=this.f?'walk':Math.random()<.45?'cool':'walk';this.hid=false;this.fd=o.pop?.98:0;this.p=null;mobs.push(this)}
  play(k,ts=1){if(k!==this.k){const a=clipAt(this.f,this.k),b=clipAt(this.f,k);this.k0=this.k;this.ph0=this.ph;this.bl=1;this.ph=a&&b?(a.sp>.3&&b.sp>.3?this.ph/a.dur*b.dur:Math.random()*b.dur):0;this.k=k}this.ts=ts}
  go(v,rest='idle',ts=1){if(v<.28)return this.play(rest,ts);const k=v>4.3?'sprint':v>2.3?'run':v<.95?'stroll':this.style,c=clipAt(this.f,k);this.play(k,c?v/(c.sp*this.sc):1)}
  step(dt){if(this.out)this.fd=Math.min(.98,this.fd+dt*2.6);else if(this.fd>0)this.fd=Math.max(0,this.fd-dt*1.8);const a=clipAt(this.f,this.k);if(!a)return;this.ph=(this.ph+dt*this.ts)%a.dur;if(this.ph<0)this.ph+=a.dur;if(this.bl>0){const b=clipAt(this.f,this.k0);this.ph0=(this.ph0+dt*this.ts)%b.dur;if(this.ph0<0)this.ph0+=b.dur;this.bl=Math.max(0,this.bl-dt*4.5)}}
  off(){const i=mobs.indexOf(this);if(i>=0)mobs.splice(i,1)}}
const PLAIN={a:[0,0,0],am:0,b:[0,0,0],bot:[0,0,0],bm:0,hair:[0,0,0],hm:0,pat:0,sc:0};
// what somebody has on: a club's colours, or a colour for the top, the legs and the hair
export const clubLook=(t,scarf=1)=>{const c=CLUB[t];return{a:c.a,am:1,b:c.b,bot:[0,0,0],bm:0,hair:[0,0,0],hm:0,pat:c.hoops,sc:scarf&&!c.bare?1:0}};
let blob;function pool(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.35,'rgba(0,0,0,.62)');g.addColorStop(.7,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);blob=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-6}),320);blob.instanceMatrix.setUsage(THREE.DynamicDrawUsage);blob.frustumCulled=false;blob.renderOrder=1.5;blob.userData.noocc=1;blob.matrixAutoUpdate=false;blob.count=0;X.scene.add(blob)}
const put=(b,I,m,a0,a1)=>{if(I.count>=CAP)return;const i=I.count++,M=I.instanceMatrix.array,o=i*16,s=m.sc*.01,c=Math.cos(m.yaw)*s,n=Math.sin(m.yaw)*s,A=I.at,w=m.look,q=i*4;M[o]=c;M[o+1]=0;M[o+2]=-n;M[o+4]=0;M[o+5]=s;M[o+6]=0;M[o+8]=n;M[o+9]=0;M[o+10]=c;M[o+12]=m.x;M[o+13]=m.y;M[o+14]=m.z;M[o+15]=1;
  let v=A[0].array;v[q]=a0;v[q+1]=a1;v[q+2]=m.bl;v[q+3]=m.hy;if(I===b.sh)return;const C=CAST[b.n]||[.1,1];v=A[1].array;v[q]=b.l+m.fd;v[q+1]=C[0];v[q+2]=(C[1]>.5?1:-1)*(1+(w.pat||0));v[q+3]=b.leg;v=A[2].array;v[q]=w.a[0];v[q+1]=w.a[1];v[q+2]=w.a[2];v[q+3]=w.am;v=A[3].array;v[q]=w.b[0];v[q+1]=w.b[1];v[q+2]=w.b[2];v[q+3]=w.sc&&!m.cold?1:0;v=A[4].array;v[q]=w.bot[0];v[q+1]=w.bot[1];v[q+2]=w.bot[2];v[q+3]=w.bm;v=A[5].array;v[q]=w.hair[0];v[q+1]=w.hair[1];v[q+2]=w.hair[2];v[q+3]=w.hm};
const done=(I,sh)=>{if(I.count)for(const a of sh?[I.instanceMatrix,I.at[0]]:[I.instanceMatrix,...I.at]){a.clearUpdateRanges();a.addUpdateRange(0,I.count*a.itemSize);a.needsUpdate=true}};
// others who draw things only for their shadow, or fill their lists just before the picture: f(cam,shots)
export const late=[];let shots=[];export const seen={near:0,far:0,all:0};
// called by the picture itself, once a frame, just before it is taken
function fill(cam){if(!X.scene)return;if(!blob)pool();const s=X.G&&X.G.csm;if(s&&s.pass&&!s.pass.cr){const o=s.pass,f=(...a)=>{for(const I of shots)I.visible=true;o(...a)};f.cr=1;s.pass=f}
  for(const k in B){for(const I of B[k].m)I.count=0;B[k].sh.count=0;B[k].sh.visible=false}shots=[];let nb=0;const e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],h=Math.hypot(fx,fz)||1,down=-e[9]<-.75,cx=cam.position.x,cz=cam.position.z,cy=cam.position.y,zoom=Math.max(.35,Math.tan(cam.fov*Math.PI/360)/.839),tn=Math.tan(cam.fov*Math.PI/360)*cam.aspect*1.12;const lots=mobs.length>105,D1=lots?14:24,D2=lots?32:50,DS=lots?26:44;seen.near=seen.far=seen.all=0;
  const ground=(x,y,z,r)=>{if(nb>=320)return;const M=blob.instanceMatrix.array,o=nb++*16;M[o]=r;M[o+1]=M[o+2]=M[o+4]=M[o+6]=M[o+8]=M[o+9]=0;M[o+5]=1;M[o+10]=r;M[o+12]=x;M[o+13]=y+.012;M[o+14]=z;M[o+15]=1;M[o+3]=M[o+7]=M[o+11]=0};
  if(!W.room)for(const m of mobs){if(m.hid)continue;const dx=m.x-cx,dz=m.z-cz,d=Math.hypot(dx,dz),b=get2(m.n);if(!b||d>170)continue;const f=(dx*fx+dz*fz)/h,s=Math.abs(dx*fz-dz*fx)/h,vis=down||cy-m.y>12||f>-.5&&s<f*tn+1.4,a=clipAt(m.f,m.k),c=m.bl>0?clipAt(m.f,m.k0):a;if(!a)continue;const a0=a.r+Math.min(.9999,m.ph/a.dur)*a.n,a1=c.r+Math.min(.9999,(m.bl>0?m.ph0:m.ph)/c.dur)*c.n;
    if(d<DS&&!(m.p&&m.p.own))put(b,b.sh,m,Math.round(a0),Math.round(a1));if(!vis)continue;seen.all++;if(d<70)ground(m.x,m.y,m.z,.95*m.sc);if(m.p){seen.near++;continue}seen.far++;const D=Math.hypot(d,cy-m.y>4?cy-m.y:0)*zoom;if(D<D2)put(b,b.m[D<D1?0:1],m,a0,a1);else put(b,b.m[2],m,Math.round(a0),Math.round(a1))}
  if(!W.room)for(const l of[fans,X.G&&X.G.JB?X.G.JB.npcs:[]])for(const f of l){const p=f.p;if(!p||!p.root.visible||f.hide)continue;const q=p.root.position;if(Math.hypot(q.x-cx,q.z-cz)<60)ground(q.x+Math.sin(p.root.rotation.y)*-(p.fall||0)*.75,q.y,q.z+Math.cos(p.root.rotation.y)*-(p.fall||0)*.75,.95+(p.fall||0)*.7)}
  for(const k in B){const b=B[k];for(const I of b.m){I.visible=I.count>0;done(I)}if(b.sh.count){shots.push(b.sh);done(b.sh,1)}}for(const f of late)f(cam,shots);for(const I of W.shots||[]){I.visible=false;if(I.count)shots.push(I)}
  blob.count=nb;blob.visible=nb>0;if(nb){const a=blob.instanceMatrix;a.clearUpdateRanges();a.addUpdateRange(0,nb*16);a.needsUpdate=true}}
// cut a new body down when it is first wanted, one a frame at most
let made=0;const get2=n=>B[n]||(performance.now()-made>60?(made=performance.now(),get(n)):null);
after.cull=fill;
