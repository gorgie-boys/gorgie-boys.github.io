// The printed map of Edinburgh. The whole city is drawn once, from the game's own data and in the game's own colours, for the big map (M)
// and for the little one in the corner. ground.js says whose each part of it is. Nothing here is drawn again until something has changed.
import {always} from './plug.js';
import {gz,T as TILE,INDEX,best,CORE} from './tile.js';
import {built} from './plots.js';
import {unpack} from './park.js';
import {PL,X} from './state.js';
import {W} from './world.js';
import {M as MAP} from './map.js';
import * as HUD from './hud.js';
import * as JB from './jobs.js';
import {LITE} from './pix.js';
import * as GR from './ground.js';
import {PUBS,pubName} from './pubdata.js';
import {SV} from './save.js';
const TEST=new URLSearchParams(location.search).has('test'),cl=(v,a,b)=>v<a?a:v>b?b:v,now=()=>performance.now();
/* ---------- the sheet: 15.6 by 10.4 km, Cramond to Musselburgh, the Forth to the bypass ---------- */
const BOX=[-6500,9100,-5800,4600],SW=BOX[1]-BOX[0],SH=BOX[3]-BOX[2],CS=400,NX=Math.ceil(SW/CS),NZ=Math.ceil(SH/CS),NC=NX*NZ;
const PAPER='#efe9dc',INK='#161412',BLD='#cfc5b3',BLDE='#b0a590',ROAD='#ffffff',ROADA='#f7e4ae',EDGEA='#a88d57',EDGE='#998e7b',EDGE2='#c4baa8',RAIL='#3b3833',TRAM='#2f4a66',SHORE='#86a8b7',MAROON='#7d1130';
const FILL={farm:'#eae5d0',rough:'#d8d6ae',park:'#c6d6a8',golf:'#d3deb5',cem:'#c9d3b7',wood:'#a8c08e',pitch:'#bad09b',beach:'#eadfb8',rock:'#bfb7a9',sea:'#a5c3d0',water:'#9cbfce'},ORDER=['farm','rough','park','golf','cem','wood','pitch','beach','rock','sea','water'];
const D={ok:0,blk:null,lab:[],stops:[]};
// lines as they are stored: how many points each, then steps of half a metre
function fam(cnt,d,q){const n=cnt.length,o=new Int32Array(n+1),bb=new Float32Array(n*4);let t=0;for(let i=0;i<n;i++){o[i]=t;t+=cnt[i]}o[n]=t;const P=new Float32Array(t*2);let k=0;
  for(let i=0;i<n;i++){let x=0,z=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let j=cnt[i];j>0;j--){x+=d[k];z+=d[k+1];const a=x/q,b=z/q;P[k]=a;P[k+1]=b;k+=2;if(a<x0)x0=a;if(a>x1)x1=a;if(b<z0)z0=b;if(b>z1)z1=b}bb[i*4]=x0;bb[i*4+1]=z0;bb[i*4+2]=x1;bb[i*4+3]=z1}
  return{n,o,P,bb}}
// which things lie in which 400 m square
const ci=v=>cl(Math.floor((v-BOX[0])/CS),0,NX-1),cj=v=>cl(Math.floor((v-BOX[2])/CS),0,NZ-1);
function index(n,bb){const s=new Int32Array(NC+1);for(let i=0;i<n;i++){const a=ci(bb[i*4]),b=ci(bb[i*4+2]),d=cj(bb[i*4+3]);for(let j=cj(bb[i*4+1]);j<=d;j++)for(let q=a;q<=b;q++)s[j*NX+q+1]++}
  for(let i=0;i<NC;i++)s[i+1]+=s[i];const l=new Int32Array(s[NC]),f=s.slice(0,NC);
  for(let i=0;i<n;i++){const a=ci(bb[i*4]),b=ci(bb[i*4+2]),d=cj(bb[i*4+3]);for(let j=cj(bb[i*4+1]);j<=d;j++)for(let q=a;q<=b;q++)l[f[j*NX+q]++]=i}
  return{s,l,m:new Uint32Array(n),t:0}}
function each(ix,x0,z0,x1,z1,f){const a=ci(x0),b=ci(x1),d=cj(z1),t=++ix.t,s=ix.s,l=ix.l,m=ix.m;for(let j=cj(z0);j<=d;j++)for(let q=a;q<=b;q++)for(let p=s[j*NX+q],e=s[j*NX+q+1];p<e;p++){const i=l[p];if(m[i]!==t){m[i]=t;f(i)}}}
const line=(c,F,i)=>{const P=F.P;let p=F.o[i]*2;const e=F.o[i+1]*2;c.moveTo(P[p],P[p+1]);for(p+=2;p<e;p+=2)c.lineTo(P[p],P[p+1])};
// back to where the ring began. Not closePath(): a browser measures the whole path again at every one, which is most of a second for a city
const shutp=(c,p,i)=>c.lineTo(p[i],p[i+1]);
const poly=(c,i)=>{const P=D.poly;for(let r=P.ro[i];r<P.ro[i+1];r++){line(c,P.F,r);shutp(c,P.F.P,P.F.o[r]*2)}};
let relief=null;
async function hills(){const W=580,H=406,g=new Int16Array(await gz('data/ground.gz')),h=new Float32Array(W*H);for(let j=0;j<H;j++){let a=0;for(let i=0;i<W;i++)h[j*W+i]=(a+=g[j*W+i])/20}
  const c=cv(W,H),x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data;for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const o=j*W+i,s=(h[o+1]-h[o-1]+h[o+W]-h[o-W])/60,v=.62*(1-Math.exp(-Math.max(0,Math.abs(s)-.03)*2.6));if(!v)continue;const q=o*4;if(s<0){d[q]=74;d[q+1]=58;d[q+2]=44;d[q+3]=v*255}else{d[q]=d[q+1]=255;d[q+2]=240;d[q+3]=v*255}}
  x.putImageData(im,0,0);relief=c}
async function load(){
  await hills().catch(()=>{});
  const o=unpack(await gz('data/atlas.gz').catch(e=>{if(!TEST)throw e;return gz('/new/data/atlas.gz')})),meta=JSON.parse(new TextDecoder().decode(o.meta)),q=meta.q;D.meta=meta;
  {const F=fam(o.pl,o.pp,q),np=o.pk.length,ro=new Int32Array(np+1),bb=new Float32Array(np*4),ks=new Int32Array(meta.kinds.length+1);let r=0,k=0;for(let i=0;i<np;i++){ro[i]=r;bb.set(F.bb.subarray(r*4,r*4+4),i*4);r+=o.pn[i];while(k<=o.pk[i])ks[k++]=i}ro[np]=r;while(k<=meta.kinds.length)ks[k++]=np;D.poly={F,ro,pk:o.pk,ks,ix:index(np,bb)}}
  {const R=fam(o.rl,o.rp,q);R.rc=o.rc;R.rn=o.rn;R.cs=new Int32Array(7);let k=0;for(let i=0;i<R.n;i++)while(k<=(o.rc[i]&7))R.cs[k++]=i;while(k<7)R.cs[k++]=R.n;R.ix=index(R.n,R.bb);D.road=R}
  const F=(l,p)=>{const f=fam(l,p,q);f.ix=index(f.n,f.bb);return f};D.path=F(o.fl,o.fp);D.rail=F(o.tl,o.tp);D.rail.tc=o.tc;D.ww=F(o.wl,o.wp);D.ww.wc=o.wc;D.ww.wn=o.wn;D.cliff=F(o.cl,o.cp);
  Object.assign(GR.NEED,meta.need);GR.refresh();labels();D.ok=1;if(mm)mini(mm.bs,mm.bx,mm.bz,mm.BM,mm.BP);
  // every row of houses in the city, as the far view has them
  const b=unpack(await gz('data/blocks2.gz')).b,n=b.length/9,qd=new Float32Array(n*8),c=new Float32Array(n*2),bb=new Float32Array(n*4);
  for(let i=0;i<n;i++){const x=b[i],z=b[n+i],l=b[3*n+i]*.1,w=b[4*n+i]*.1,a=b[7*n+i]/1000,ca=Math.cos(a),sa=Math.sin(a),e=i*8,r=Math.hypot(l,w);c[i*2]=x;c[i*2+1]=z;
    qd[e]=x-ca*l+sa*w;qd[e+1]=z-sa*l-ca*w;qd[e+2]=x+ca*l+sa*w;qd[e+3]=z+sa*l-ca*w;qd[e+4]=x+ca*l-sa*w;qd[e+5]=z+sa*l+ca*w;qd[e+6]=x-ca*l-sa*w;qd[e+7]=z-sa*l+ca*w;bb[i*4]=x-r;bb[i*4+1]=z-r;bb[i*4+2]=x+r;bb[i*4+3]=z+r}
  D.blk={n,q:qd,c,ix:index(n,bb)};Q.push({bg:1,s:net(),i:0,then(){NET.ok=1}});Q.push({bg:1,s:plots(),i:0,then(){own.ok=1;wdirty=1;dirty=1}});if(!LITE)mkBase()}
/* ---------- the names on it ---------- */
const SIG={'Edinburgh Castle':['Edinburgh Castle','castle',125,0],'Tynecastle Park':['Tynecastle','heart',130,0],'Easter Road Stadium':['Easter Road','ground',124,0],'Murrayfield Stadium':['Murrayfield Stadium','ground',118,0],'Palace of Holyroodhouse':['Holyrood Palace','castle',80,.14],
  'Scott Monument':['Scott Monument','spire',64,.3],"St Giles' Cathedral":['St Giles\u2019','spire',60,.42],'National Monument of Scotland':['National Monument','cols',50,.5],'Nelson Monument':['Nelson Monument','spire',30,1.1],'Royal Observatory, Edinburgh':['Royal Observatory','dome',48,.3],
  'Craigmillar Castle':['Craigmillar Castle','castle',52,.22],'Lauriston Castle':['Lauriston Castle','castle',46,.3],"St Mary's Episcopal Cathedral":['St Mary\u2019s','spire',40,.6],'Old College':['Old College','dome',30,.9]};
function labels(){const m=D.meta,L=D.lab,seen=new Set(),add=(t,x,z,p,k0,sz,o)=>{seen.add(t);L.push({t,x,z,p,k0,sz,w:0,...o})};L.length=0;
  for(const n in m.sights){const s=SIG[n];if(s)add(s[0],m.sights[n][0],m.sights[n][1],s[2],s[3],11.5,{ic:s[1],col:s[1]==='heart'?MAROON:INK})}
  for(const[n,x,z,r]of m.places)add(n.toUpperCase(),x,z,[100,72,52,36,26][r],[0,.15,.3,.55,.9][r],[13.5,11.5,10.5,10,10][r],{caps:1});
  add('FIRTH OF FORTH',-1900,-5350,96,0,15,{caps:2,col:'#3f6b85',wt:400});add('FIRTH OF FORTH',7500,-3250,95,0,15,{caps:2,col:'#3f6b85',wt:400});
  for(const[n,x,z,e,r]of m.peaks)if(n!=='Castle Rock')add(n,x,z,[92,58,30][r],[0,.2,.5][r],11,{ic:'hill',col:'#4f4234',sub:e?e+' m':''});
  for(const[n,x,z]of m.stations){const big=n==='Waverley'||n==='Haymarket';add(n,x,z,big?97:60,big?.1:.22,11,{ic:'stn'})}
  for(const[n0,x,z,a,wet]of m.green){const n=n0.replace(/ \(.*\)$/,'').replace(/^George Watson's Playing Fields, /,'');if(seen.has(n)||/Planned|Former|Youngs|Bigside|Hagrid|Central Woodlands|North Field|South Field|Paddock/.test(n))continue;add(n,x,z,34+Math.min(30,Math.sqrt(a)/55),36/Math.sqrt(a),10.5,{col:wet?'#34607b':'#3c5a2a',wt:400})}
  // the river and the canal, named along their length
  {const F=D.ww,N=m.names,done=[];for(let i=0;i<F.n;i++){const id=F.wn[i];if(id<0||F.o[i+1]-F.o[i]<2)continue;const P=F.P,a=F.o[i]*2,e=F.o[i+1]*2-2,len=Math.hypot(P[e]-P[a],P[e+1]-P[a+1]);if(len<260)continue;const j=((a+e)>>2)*2,x=P[j],z=P[j+1],far=F.wc[i]===2?900:1500;if(done.some(d=>d[0]===id&&Math.hypot(d[1]-x,d[2]-z)<far))continue;done.push([id,x,z]);
    let r=Math.atan2(P[j+3]-P[j+1],P[j+2]-P[j]);if(Math.cos(r)<0)r+=Math.PI;L.push({t:N[id],x,z,p:F.wc[i]===2?24:46,k0:F.wc[i]===2?.6:.16,sz:10,w:0,col:'#34607b',wt:400,rot:r})}}
  for(const[n,x,z]of m.tram){D.stops.push(x,z);L.push({t:n,x,z:z,p:18,k0:1.05,sz:9.5,w:0,col:TRAM,dy:-11})}
  L.sort((a,b)=>b.p-a.p)}
/* ---------- drawing a piece of it: a list of small jobs, so no one of them holds a picture up ---------- */
const RW=[15,12.5,10.5,9,6.2,6],RMIN=[2.3,2,1.6,1.2,.5,.8];
function plan(c,x0,z0,x1,z1,k,all){const S=[],px=1/k,P=D.poly,R=D.road,B=D.blk,K=D.meta.kinds;
  S.push(()=>{c.fillStyle=PAPER;c.fillRect(x0,z0,x1-x0,z1-z0);c.lineJoin=c.lineCap='round'});
  const hit=[];if(!all)each(P.ix,x0,z0,x1,z1,i=>hit.push(i));
  const water=()=>{const F=D.ww;for(const q of[0,1,2]){c.beginPath();let n=0;const f=i=>{if(F.wc[i]===q){line(c,F,i);n++}};if(all)for(let i=0;i<F.n;i++)f(i);else each(F.ix,x0,z0,x1,z1,f);if(!n)continue;c.strokeStyle=FILL.water;c.lineWidth=Math.max([2.6,2.1,.7][q]*px,[11,9,2.5][q]);c.stroke()}};
  for(const kn of ORDER){const ki=K.indexOf(kn);if(kn==='sea')S.push(water);S.push(()=>{c.beginPath();let n=0;if(all)for(let i=P.ks[ki];i<P.ks[ki+1];i++){poly(c,i);n++}else for(const i of hit)if(P.pk[i]===ki){poly(c,i);n++}if(!n)return;c.fillStyle=FILL[kn];c.fill('evenodd');if(ki<2){c.strokeStyle=SHORE;c.lineWidth=px*.9;c.stroke()}})}
  if(relief)S.push(()=>{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(relief,-7200,-6800,17400,12180)});
  if(B&&k>=.09){const L=[];if(!all)each(B.ix,x0,z0,x1,z1,i=>L.push(i));const n=all?B.n:L.length,q=B.q;for(let a=0;a<n;a+=5000)S.push(()=>{c.beginPath();for(let j=a,e=Math.min(n,a+5000);j<e;j++){const o=(all?j:L[j])*8;c.moveTo(q[o],q[o+1]);c.lineTo(q[o+2],q[o+3]);c.lineTo(q[o+4],q[o+5]);c.lineTo(q[o+6],q[o+7]);shutp(c,q,o)}c.fillStyle=BLD;c.fill();if(k>=1.5){c.strokeStyle=BLDE;c.lineWidth=px*.7;c.stroke()}})}
  if(!all&&k>=.4)S.push(()=>{const F=D.path;c.beginPath();each(F.ix,x0,z0,x1,z1,i=>line(c,F,i));c.strokeStyle='#fbf8f1';c.lineWidth=Math.max(px,1.7);c.stroke()});
  const by=[[],[],[],[],[],[]];if(all)for(let q=0;q<6;q++)for(let i=R.cs[q];i<R.cs[q+1];i++){if(!(R.rc[i]&8))by[q].push(i)}else each(R.ix,x0,z0,x1,z1,i=>{const f=R.rc[i];if(!(f&8))by[f&7].push(i)});
  const road=(q,w,col)=>{const l=by[q];for(let a=0;a<l.length;a+=2500)S.push(()=>{c.beginPath();for(let j=a,e=Math.min(l.length,a+2500);j<e;j++)line(c,R,l[j]);c.strokeStyle=col;c.lineWidth=w;c.stroke()})},wd=q=>Math.max(RMIN[q]*px,RW[q]);
  for(const q of[4,5,3,2,1,0])if(wd(q)*k>=1.5)road(q,wd(q)+(q<4?1.7:1.1)*px,q<2?EDGEA:q<4?EDGE:EDGE2);
  for(const q of[4,5,3,2,1,0])road(q,wd(q),q<2?ROADA:ROAD);
  S.push(()=>{const F=D.rail;for(const q of[1,0,2]){c.beginPath();let n=0;const f=i=>{if(F.tc[i]===q){line(c,F,i);n++}};if(all)for(let i=0;i<F.n;i++)f(i);else each(F.ix,x0,z0,x1,z1,f);if(!n)continue;const w=Math.max((q===2?1.5:1.3)*px,q===2?2.2:2.6);
      if(q===1){c.setLineDash([4*px,3*px]);c.strokeStyle='#8a8378'}else c.strokeStyle=q?TRAM:RAIL;c.lineWidth=w;c.stroke();c.setLineDash([]);
      if(q===0&&k>=.45){c.lineCap='butt';c.setLineDash([5*px,5*px]);c.strokeStyle=PAPER;c.lineWidth=w*.45;c.stroke();c.setLineDash([]);c.lineCap='round'}}
    {const F=D.cliff;c.beginPath();let n=0;const f=i=>{line(c,F,i);n++};if(all)for(let i=0;i<F.n;i++)f(i);else each(F.ix,x0,z0,x1,z1,f);if(n){c.strokeStyle='#8c7c68';c.lineWidth=Math.max(1.2*px,2.4);c.stroke()}}});
  if(!all&&k>=.22*dpr)S.push(()=>names(c,x0,z0,k,by));
  return S}
// street names, each lying along its own street
const NW=new Map();
function names(c,x0,z0,k,by){const u=dpr,kc=k/u,put=[],N=D.meta.names,R=D.road,P=R.P;c.save();c.setTransform(1,0,0,1,0,0);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if('letterSpacing' in c)c.letterSpacing='0px';
  for(const q of[0,1,2,3,4]){if(kc<[.22,.22,.3,.45,.9][q])continue;const sz=q<2?11.5:q<4?10.5:9.5;c.font=`700 ${sz*u}px Heros,Arial,sans-serif`;
    for(const i of by[q]){const id=R.rn[i];if(id<0)continue;const a=R.o[i]*2,e=R.o[i+1]*2;let L=0;for(let p=a;p<e-2;p+=2)L+=Math.hypot(P[p+2]-P[p],P[p+3]-P[p+1]);if(L*k<44*u)continue;
      let w=NW.get(id);if(w===undefined){c.font=`700 ${10*u}px Heros,Arial,sans-serif`;w=c.measureText(N[id]).width/u;NW.set(id,w);c.font=`700 ${sz*u}px Heros,Arial,sans-serif`}w*=sz/10*u;if(L*k<w*.62)continue;
      let g=L/2,mx=0,mz=0,dx=1,dz=0;for(let p=a;p<e-2;p+=2){const s=Math.hypot(P[p+2]-P[p],P[p+3]-P[p+1]);if(g<=s||p===e-4){const t=s>0?Math.min(1,g/s):0;mx=P[p]+(P[p+2]-P[p])*t;mz=P[p+1]+(P[p+3]-P[p+1])*t;dx=(P[p+2]-P[p])/(s||1);dz=(P[p+3]-P[p+1])/(s||1);break}g-=s}
      if(dx<0){dx=-dx;dz=-dz}const sx=(mx-x0)*k,sy=(mz-z0)*k;let ok=1;for(const o of put){const ex=sx-o[0],ey=sy-o[1];if(o[3]===id&&ex*ex+ey*ey<(430*u)**2){ok=0;break}const al=Math.abs(ex*o[4]+ey*o[5]),ac=Math.abs(ex*o[5]-ey*o[4]);if(al<o[2]+w/2+5*u&&ac<13*u){ok=0;break}}if(!ok)continue;put.push([sx,sy,w/2,id,dx,dz]);
      c.save();c.translate(sx,sy);c.rotate(Math.atan2(dz,dx));c.strokeStyle='rgba(255,253,246,.9)';c.lineWidth=3*u;c.strokeText(N[id],0,0);c.fillStyle='#4b453c';c.fillText(N[id],0,0);c.restore()}}
  c.restore()}
/* ---------- work in hand: a little each picture ---------- */
const Q=[];
function work(ms){const t=now();while(Q.length){const j=Q[0];while(j.i<j.s.length){j.s[j.i++]();if(now()-t>ms)return 1}Q.shift();j.then&&j.then()}return 0}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// the whole sheet, once: five metres to a dot on a computer, eight on a phone
let base=null,base2=null,baseK=0,baseOK=0;
function mkBase(){if(base||!D.ok||!D.blk)return;const r=LITE?8:5;baseK=1/r;base=cv(Math.round(SW/r),Math.round(SH/r));const c=base.getContext('2d',{alpha:false});c.setTransform(baseK,0,0,baseK,-BOX[0]*baseK,-BOX[2]*baseK);
  Q.push({s:plan(c,BOX[0],BOX[2],BOX[1],BOX[3],baseK,1),i:0,then(){base2=cv(base.width>>1,base.height>>1);const x=base2.getContext('2d',{alpha:false});x.imageSmoothingQuality='high';x.drawImage(base,0,0,base2.width,base2.height);baseOK=1;dirty=1}})}
// whose ground: the houses of every held district, washed over in its colour
// Each street belongs to the district its middle lies in (the rule in claims.js); every bit of ground belongs to its nearest street. So the edges of a place run along the backs of its streets, not along a grid.
let wash=null,wdirty=1,wany=0;const WR=LITE?20:10,OW=Math.round(SW/WR),OH=Math.round(SH/WR),own={ok:0,k:null,b:null,keys:[]};
function plots(){const S=[],R=D.road,B=D.blk,n=OW*OH,k=new Uint8Array(n),d=new Uint16Array(n).fill(60000),id={},keys=own.keys,sp=[];own.k=k;let f=null;for(const q in INDEX){keys.push(q);id[q]=keys.length;if(INDEX[q].s)sp.push(q)}
  const key=(x,z)=>{for(const q of sp){const o=INDEX[q].o;if(x>o[0]-425&&x<o[0]+485&&z>o[1]-335&&z<o[1]+335)return id[q]}return id[Math.floor((x+425)/910)+'_'+Math.floor((z+335)/670)]||0};
  for(let a=0;a<R.n;a+=2500)S.push(()=>{for(let i=a,e=Math.min(R.n,a+2500);i<e;i++){const c=R.rc[i]&7;if(R.rn[i]<0||c===0||c>4||R.rc[i]&8)continue;const m=(R.o[i]+R.o[i+1]>>1)*2,q=key(R.P[m],R.P[m+1]);if(!q)continue;
    for(let p=R.o[i]*2;p<R.o[i+1]*2-2;p+=2){const x=R.P[p],z=R.P[p+1],dx=R.P[p+2]-x,dz=R.P[p+3]-z,s=Math.ceil(Math.hypot(dx,dz)/WR*1.2)||1;for(let g=0;g<=s;g++){const u=Math.floor((x+dx*g/s-BOX[0])/WR),v=Math.floor((z+dz*g/s-BOX[2])/WR);if(u<0||v<0||u>=OW||v>=OH)continue;k[v*OW+u]=q;d[v*OW+u]=0}}}});
  const W1=OW,at=(o,p,c)=>{const e=d[p]+c;if(e<d[o]){d[o]=e;k[o]=k[p]}};
  for(let a=0;a<OH;a+=130)S.push(()=>{for(let v=a,e=Math.min(OH,a+130);v<e;v++)for(let u=0;u<OW;u++){const o=v*W1+u;if(u)at(o,o-1,5);if(v){at(o,o-W1,5);if(u)at(o,o-W1-1,7);if(u<OW-1)at(o,o-W1+1,7)}}});
  for(let a=OH-1;a>=0;a-=130)S.push(()=>{for(let v=a,e=Math.max(-1,a-130);v>e;v--)for(let u=OW-1;u>=0;u--){const o=v*W1+u;if(u<OW-1)at(o,o+1,5);if(v<OH-1){at(o,o+W1,5);if(u<OW-1)at(o,o+W1+1,7);if(u)at(o,o+W1-1,7)}}});
  // how built up it is: parks, water and fields are nobody's
  S.push(()=>{f=new Float32Array(n)});for(let a=0;a<B.n;a+=12000)S.push(()=>{const q=B.q;for(let i=a,e=Math.min(B.n,a+12000);i<e;i++){const p=i*8,x=q[p],z=q[p+1],ax=q[p+2]-x,az=q[p+3]-z,bx=q[p+6]-x,bz=q[p+7]-z,A=Math.hypot(ax,az),C=Math.hypot(bx,bz),s=Math.ceil(A/WR)||1,h=Math.ceil(C/WR)||1,w=A*C/(s*h*WR*WR);for(let g=0;g<s;g++)for(let j=0;j<h;j++){const m=(g+.5)/s,l=(j+.5)/h,u=Math.floor((x+ax*m+bx*l-BOX[0])/WR),v=Math.floor((z+az*m+bz*l-BOX[2])/WR);if(u>=0&&v>=0&&u<OW&&v<OH)f[v*OW+u]+=w}}});
  const r=Math.round(40/WR),blur=(st,len,cnt,jump)=>{const L=new Float32Array(len);for(let c=0;c<cnt;c++){const o=c*jump;let s=0;for(let i=0;i<len;i++)L[i]=f[o+i*st];for(let i=0;i<r;i++)s+=L[i];for(let i=0;i<len;i++){if(i+r<len)s+=L[i+r];if(i-r-1>=0)s-=L[i-r-1];f[o+i*st]=s/(2*r+1)}}};
  for(let i=0;i<2;i++){S.push(()=>blur(1,OW,OH,OW));S.push(()=>blur(OW,OH,OW,1))}
  S.push(()=>{const b=own.b=new Uint8Array(n);for(let o=0;o<n;o++){const v=(f[o]-.035)/.05;b[o]=d[o]>5*320/WR?0:v<=0?0:v>=1?255:v*255}f=null});return S}
const placeAt=(x,z)=>{if(own.ok){const u=Math.floor((x-BOX[0])/WR),v=Math.floor((z-BOX[2])/WR);if(u>=0&&v>=0&&u<OW&&v<OH){const q=own.k[v*OW+u];if(q&&own.b[v*OW+u]>20)return GR.of(own.keys[q-1])}}return GR.at(x,z)};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],mix=(h,t,f)=>{const a=hex(h),b=hex(t);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*f).toString(16).padStart(2,'0')).join('')};
const them=()=>mix(HUD.rival(),'#0c2a16',.42),WASH=h=>h.st===2?'#c25a79':h.st===1?mix('#f5dbe1','#dd9aac',h.n/h.m):h.st===3?mix(mix(HUD.rival(),'#ffffff',.5),'#c25a79',h.n/h.m*.4):null,LINE=h=>h.st===3?them():MAROON;
function mkWash(){if(!own.ok)return;wdirty=0;wany=0;if(!wash)wash=cv(OW,OH);const c=wash.getContext('2d'),im=c.createImageData(OW,OH),d=new Uint32Array(im.data.buffer),k=own.k,b=own.b,r=Math.round(55/WR),mine=new Uint8Array(own.keys.length+1);
  for(const h of GR.hoods()){const w=WASH(h);if(!w)continue;wany=1;mine.fill(0);let x0=1e9,x1=0,z0=1e9,z1=0;for(const q of h.ks){mine[own.keys.indexOf(q)+1]=1;const o=INDEX[q].o;x0=Math.min(x0,o[0]-725);x1=Math.max(x1,o[0]+785);z0=Math.min(z0,o[1]-635);z1=Math.max(z1,o[1]+635)}
    const X=cl(Math.floor((x0-BOX[0])/WR),0,OW-1),Z=cl(Math.floor((z0-BOX[2])/WR),0,OH-1),w1=cl(Math.ceil((x1-BOX[0])/WR),X+1,OW)-X,h1=cl(Math.ceil((z1-BOX[2])/WR),Z+1,OH)-Z,m=new Float32Array(w1*h1),L=new Float32Array(Math.max(w1,h1));
    for(let v=0,o=0;v<h1;v++)for(let u=0;u<w1;u++,o++){const p=(v+Z)*OW+u+X;if(mine[k[p]])m[o]=b[p]/255}
    // rounded off, as a hand would draw it round the backs of the houses
    const soft=(st,len,cnt,jump)=>{for(let q=0;q<cnt;q++){const o=q*jump;let s=0;for(let i=0;i<len;i++)L[i]=m[o+i*st];for(let i=0;i<r&&i<len;i++)s+=L[i];for(let i=0;i<len;i++){if(i+r<len)s+=L[i+r];if(i>r)s-=L[i-r-1];m[o+i*st]=s/(2*r+1)}}};
    for(let i=0;i<2;i++){soft(1,w1,h1,w1);soft(w1,h1,w1,1)}
    const F=hex(w),E=hex(LINE(h));for(let v=0,o=0;v<h1;v++)for(let u=0;u<w1;u++,o++){const e=m[o];if(e<.4)continue;const p=(v+Z)*OW+u+X;const q=e<.5?0:e>.57?1:(e-.5)/.07,a=e<.46?(e-.4)/.06*.8:.8+q*.2;if(d[p]>>>24>a*255)continue;d[p]=Math.round(E[0]+(F[0]-E[0])*q)|Math.round(E[1]+(F[1]-E[1])*q)<<8|Math.round(E[2]+(F[2]-E[2])*q)<<16|Math.round(a*255)<<24}}
  c.putImageData(im,0,0);if(!wany)return;c.save();c.setTransform(1/WR,0,0,1/WR,-BOX[0]/WR,-BOX[2]/WR);c.globalCompositeOperation='destination-out';c.beginPath();const P=D.poly;for(let i=P.ks[0];i<P.ks[2];i++)poly(c,i);c.fill('evenodd');c.restore()}
/* ---------- the way there: along the streets, not through the houses ---------- */
const NET={ok:0,x:[],z:[],sa:[],sb:[],cut:[],cell:new Map(),h:null,to:null,w:null,g:null,from:null,seen:null,stamp:0},GC=100,gk=(x,z)=>Math.floor((x-BOX[0])/GC)*1000+Math.floor((z-BOX[2])/GC);
function net(){const S=[],R=D.road,G=NET,id=new Map(),fl=[],node=(x,z)=>{const k=(Math.round(x*2)+30000)*70000+Math.round(z*2)+30000;let i=id.get(k);if(i===undefined){i=G.x.length;id.set(k,i);G.x.push(x);G.z.push(z)}return i};
  for(let a=0;a<R.n;a+=1200)S.push(()=>{for(let i=a,e=Math.min(R.n,a+1200);i<e;i++){const c=R.rc[i];let p=R.o[i],q=node(R.P[p*2],R.P[p*2+1]);for(p++;p<R.o[i+1];p++){const m=node(R.P[p*2],R.P[p*2+1]);if(m===q)continue;const s=G.sa.length,x0=G.x[q],z0=G.z[q],x1=G.x[m],z1=G.z[m];G.sa.push(q);G.sb.push(m);G.cut.push(null);fl.push(c);
      const u0=Math.floor((Math.min(x0,x1)-2-BOX[0])/GC),u1=Math.floor((Math.max(x0,x1)+2-BOX[0])/GC),v0=Math.floor((Math.min(z0,z1)-2-BOX[2])/GC),v1=Math.floor((Math.max(z0,z1)+2-BOX[2])/GC);for(let u=u0;u<=u1;u++)for(let v=v0;v<=v1;v++){const k=u*1000+v,l=G.cell.get(k);l?l.push(s):G.cell.set(k,[s])}q=m}}});
  // two streets that cross on the level meet there, and so does one that ends against another
  let ks=null;const pair=(s,t)=>{const a=G.sa[s],b=G.sb[s],c=G.sa[t],e=G.sb[t];if(a===c||a===e||b===c||b===e)return;if((fl[s]|fl[t])&24&&(fl[s]&24)!==(fl[t]&24))return;const x=G.x[a],z=G.z[a],rx=G.x[b]-x,rz=G.z[b]-z,sx=G.x[e]-G.x[c],sz=G.z[e]-G.z[c],q=rx*sz-rz*sx,L=Math.hypot(rx,rz),M=Math.hypot(sx,sz);if(Math.abs(q)<.05*L*M)return;const ox=G.x[c]-x,oz=G.z[c]-z;let u=(ox*sz-oz*sx)/q,v=(ox*rz-oz*rx)/q;if(u*L<-2||u*L>L+2||v*M<-2||v*M>M+2)return;u=cl(u,0,1);v=cl(v,0,1);
      const n=u<.5/L?a:u>1-.5/L?b:v<.5/M?c:v>1-.5/M?e:node(x+rx*u,z+rz*u);if(n!==a&&n!==b&&!(G.cut[s]||=[]).some(y=>y[1]===n))G.cut[s].push([u,n]);if(n!==c&&n!==e&&!(G.cut[t]||=[]).some(y=>y[1]===n))G.cut[t].push([v,n])};
  S.push(()=>{ks=[...G.cell.values()]});for(let a=0;a<24;a++)S.push(()=>{const e=ks.length;for(let i=Math.floor(e*a/24);i<Math.floor(e*(a+1)/24);i++){const l=ks[i];for(let p=0;p<l.length;p++)for(let q=p+1;q<l.length;q++)pair(l[p],l[q])}});
  S.push(()=>{const N=G.x.length,E=[],dg=new Int32Array(N+1);for(let s=0;s<G.sa.length;s++){const c=[[0,G.sa[s]],...(G.cut[s]||[]).sort((a,b)=>a[0]-b[0]),[1,G.sb[s]]];if(G.cut[s])G.cut[s]=c;for(let i=0;i<c.length-1;i++){const a=c[i][1],b=c[i+1][1];if(a===b)continue;E.push(a,b,(fl[s]&7)===0?3:1);dg[a+1]++;dg[b+1]++}}
    for(let i=0;i<N;i++)dg[i+1]+=dg[i];const f=dg.slice(),to=new Int32Array(dg[N]),w=new Float32Array(dg[N]);for(let i=0;i<E.length;i+=3){const a=E[i],b=E[i+1],l=Math.hypot(G.x[a]-G.x[b],G.z[a]-G.z[b])*E[i+2];to[f[a]]=b;w[f[a]++]=l;to[f[b]]=a;w[f[b]++]=l}G.h=dg;G.to=to;G.w=w;G.g=new Float32Array(N);G.from=new Int32Array(N);G.seen=new Uint32Array(N)});return S}
// the nearest bit of street to a point: where on it, and the junctions either side
function onto(x,z){const G=NET;let b=null,bd=1e9;const u=Math.floor((x-BOX[0])/GC),v=Math.floor((z-BOX[2])/GC);for(let r=1;r<9&&!b;r+=2)for(let i=u-r;i<=u+r;i++)for(let j=v-r;j<=v+r;j++){const l=G.cell.get(i*1000+j);if(l)for(const s of l){const a=G.sa[s],e=G.sb[s],ax=G.x[a],az=G.z[a],dx=G.x[e]-ax,dz=G.z[e]-az;let t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz);t=cl(t,0,1);const px=ax+dx*t,pz=az+dz*t,d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;b={s,t,x:px,z:pz}}}}
  if(!b)return null;let a=G.sa[b.s],e=G.sb[b.s];const c=G.cut[b.s];if(c)for(let i=0;i<c.length-1;i++)if(b.t>=c[i][0]&&b.t<=c[i+1][0]){a=c[i][1];e=c[i+1][1];break}b.a=a;b.b=e;return b}
function route(x0,z0,x1,z1){const G=NET;if(!G.ok)return null;const A=onto(x0,z0),B=onto(x1,z1);if(!A||!B)return null;const X=G.x,Z=G.z,g=G.g,seen=G.seen,from=G.from,t=G.stamp+=2,he=[],hf=[],push=(n,f)=>{let i=he.length;he.push(n);hf.push(f);while(i){const p=i-1>>1;if(hf[p]<=f)break;he[i]=he[p];hf[i]=hf[p];i=p}he[i]=n;hf[i]=f},pop=()=>{const r=he[0],n=he.pop(),f=hf.pop(),L=he.length;if(L){let i=0;for(;;){let c=i*2+1;if(c>=L)break;if(c+1<L&&hf[c+1]<hf[c])c++;if(hf[c]>=f)break;he[i]=he[c];hf[i]=hf[c];i=c}he[i]=n;hf[i]=f}return r},est=n=>Math.hypot(X[n]-B.x,Z[n]-B.z);
  const p=[];let end=-1;if(A.s===B.s&&A.a===B.a)end=-2;else{for(const n of[A.a,A.b]){const d=Math.hypot(X[n]-A.x,Z[n]-A.z);if(seen[n]<t||d<g[n]){seen[n]=t;g[n]=d;from[n]=-1;push(n,d+est(n))}}
    let best=1e9;while(he.length){if(hf[0]>=best)break;const n=pop();if(seen[n]===t+1)continue;const gn=g[n];seen[n]=t+1;if(n===B.a||n===B.b){const d=gn+est(n);if(d<best){best=d;end=n}}for(let i=G.h[n];i<G.h[n+1];i++){const m=G.to[i];if(seen[m]===t+1)continue;const d=gn+G.w[i];if(seen[m]<t||d<g[m]){seen[m]=t;g[m]=d;from[m]=n;push(m,d+est(m))}}}if(end<0)return null}
  p.push(B.z,B.x);for(let n=end;n>=0;n=from[n])p.push(Z[n],X[n]);p.push(A.z,A.x);p.reverse();let L=Math.hypot(x0-A.x,z0-A.z)+Math.hypot(x1-B.x,z1-B.z);for(let i=0;i<p.length-2;i+=2)L+=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]);return{p,L,x:x1,z:z1}}
// the way to whoever wants you, or to your own mark: looked at once a second, made again when you have left it or the place has moved
let way=null,wayT=0,wayI=0,pick1=null;
function along(){const T=JB.targets();let b=null;for(const q of T)if(q.main&&(!b||q.pin))b=q;if(!b&&!X.job){const j=JB.nextJob&&JB.nextJob();if(j&&j.k===TILE.k)b=JB.who(j.who)}if(!b||!NET.ok||W.room){way=null;return}const ox=TILE.o[0],oz=TILE.o[1],x=PL.x+ox,z=PL.z+oz,tx=b.x+ox,tz=b.z+oz;if(Math.hypot(tx-x,tz-z)<24){way=null;return}
  if(way&&Math.hypot(way.x-tx,way.z-tz)<9){const p=way.p;let d=1e9;for(let i=0;i<p.length-2;i+=2){const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],q=dx*dx+dz*dz||1,t=cl(((x-p[i])*dx+(z-p[i+1])*dz)/q,0,1),e=Math.hypot(p[i]+dx*t-x,p[i+1]+dz*t-z);if(e<d){d=e;wayI=i;way.ax=p[i]+dx*t;way.az=p[i+1]+dz*t}}if(d<34)return}
  way=route(x,z,tx,tz);if(way){wayI=0;way.ax=way.p[0];way.az=way.p[1]}}
/* ---------- the pubs: a pint puts you back to full, so every door that pulls one is on here ---------- */
const PB={l:[],at:null,k:0,show:[],mini:[],low:null},STOUT='#33211a';
// the doors themselves in the streets that are loaded; everywhere else, the edges of this district too, the city's own list
function pubs(){const G=X.G,at=W.shopf&&G&&G.pubList?W.shopf:0;if(PB.at===at&&PB.l.length)return PB.l;PB.at=at;PB.k=0;
  const l=PB.l=[],[ox,oz]=TILE.o,own=new Set();
  if(at)for(const p of G.pubList()){own.add(p.id);if(!p.shut)l.push({id:p.id,t:p.name,x:p.x+ox,z:p.z+oz,w:0})}
  PUBS.forEach((p,i)=>{const x=p[1]-ox,z=p[2]-oz;if(own.has(i)||at&&core(x,z))return;l.push({id:i,t:pubName(p[0]).replace(/'/g,'\u2019'),x:p[1],z:p[2],w:0})});return l}
// all of them close to, a few from far off, where the names have to be read
function thin(){const l=pubs(),k=v.k;if(PB.k===k)return PB.show;PB.k=k;const r=(k<.2?60:k<.45?42:k<.9?20:12)/k,o=PB.show=[];
  for(const p of l){let ok=1;for(const q of o)if(Math.abs(q.x-p.x)<r&&Math.abs(q.z-p.z)<r){ok=0;break}if(ok)o.push(p)}return o}
// under half your health: the nearest one, and how far through its beat it is
function sore(){if(!(PL.hp<50)||W.room)return PB.low=null;const x=PL.x+TILE.o[0],z=PL.z+TILE.o[1];let b=null,d=1e12;for(const p of pubs()){const e=(p.x-x)**2+(p.z-z)**2;if(e<d){d=e;b=p}}return PB.low=b}
const beat=()=>SV.set.calm?.6:.5+.5*Math.sin(now()*.0042),beer=p=>SV.pubs&&SV.pubs[p.id]===2?MAROON:STOUT;
function ring(c,x,y,u,b){c.beginPath();c.arc(x,y,(10.5+3.5*b)*u,0,7);c.fillStyle=`rgba(255,255,255,${.85-.25*b})`;c.fill();c.lineWidth=2.2*u;c.strokeStyle=MAROON;c.stroke()}
const pubAt=(x,z,r)=>{let b=null,d=(r/v.k)**2;for(const p of PB.low&&!PB.show.includes(PB.low)?[PB.low,...PB.show]:PB.show){const e=(p.x-x)**2+(p.z-z)**2;if(e<d){d=e;b=p}}return b};
/* ---------- how many streets ---------- */
// A place can be several districts on the ground. In the one you stand in, the map gives the count in the corner of the game (this district's own), then the whole place
const mine1=h=>{if(!h||h.ks.length<2||h.st===2||!X.win||!h.ks.includes(TILE.k))return null;return[Math.min(X.win,Object.keys(X.claims).length),X.win]};
const tally=h=>{const q=mine1(h);return q&&q[0]<q[1]?q[0]+'/'+q[1]:h.n+'/'+h.m};
const says=h=>{const q=mine1(h);if(!q||h.st===4)return GR.says(h);const all=`${h.n?h.n+' of ':''}${h.m} in the whole of it`;return h.st===3?`${h.name}: Hibs ground. ${q[0]} of ${q[1]} streets here, ${all}`:`${h.name}: ${q[0]} of ${q[1]} streets here, ${all}`};
const told=()=>{const h=GR.of(TILE.k),t=GR.line();return h?t.replace(GR.says(h),says(h)):t};
/* ---------- the big map ---------- */
let el=null,cvs,cx,tipE,aw,keyE,boxes=[],h2,hint,hintT=0,name0='',on=0,was=0,mine=0,tOn=0,dirty=1,dpr=1,cw=0,ch=0,kmin=.1,KLIVE=1.3,KBACK=.8,KMAX=3,calm=0,anc=null,det=null,spare=null,djob=0,rev0=-1,selWas=null,lastF='';
const v={x:2300,z:-1500,k:.2},g={x:2300,z:-1500,k:.2};
function fit(o){o.k=cl(o.k,kmin,KMAX);const hw=innerWidth/2/o.k+1,hh=innerHeight/2/o.k+1;o.x=hw*2>=SW?(BOX[0]+BOX[1])/2:cl(o.x,BOX[0]+hw,BOX[1]-hw);o.z=hh*2>=SH?(BOX[2]+BOX[3])/2:cl(o.z,BOX[2]+hh,BOX[3]-hh)}
function size(){dpr=Math.min(LITE?1.5:2,devicePixelRatio||1);cw=Math.round(innerWidth*dpr);ch=Math.round(innerHeight*dpr);if(cvs.width!==cw||cvs.height!==ch){cvs.width=cw;cvs.height=ch;det=spare=null}kmin=Math.max(innerWidth/(SW-4),innerHeight/(SH-4));KLIVE=innerWidth/1250;KBACK=innerWidth/2100;KMAX=Math.max(3,KLIVE*2);fit(g);dirty=1}
function dom(){el=document.querySelector('#big');if(!el)return false;const st=document.createElement('style'),GL='linear-gradient(#fff 0 26%,'+STOUT+' 26%)';
  st.textContent='#big canvas.atl{position:absolute;inset:0;width:100%;height:100%;z-index:1;opacity:0;visibility:hidden;transition:opacity .28s,visibility 0s .28s;touch-action:none}#big.at canvas.atl{opacity:1;visibility:visible;transition:opacity .28s}#big.at .lbs,#big.at .tip{visibility:hidden!important}#big .cr{z-index:2}'+
   '#big .atip{position:absolute;z-index:5;pointer-events:none;transform:translate(14px,14px);white-space:nowrap;background:#0a0a0a;color:#fff;padding:calc(3*var(--u)) calc(9*var(--u)) calc(4*var(--u));display:none}#big .top .aw{display:none;width:max-content;max-width:100%;margin:0;background:#fff;color:#000;padding:calc(7*var(--u)) calc(16*var(--u)) calc(9*var(--u));font-size:calc(17*var(--u));line-height:1.35}#big.at .top .aw{display:block}'+
   // a pub: a pint of stout. In the street view the ones you have been in are maroon and carry their name (pubs.js)
   '#big .key .pt{width:calc(10*var(--u));height:calc(14*var(--u));padding:0 1px 1px;box-sizing:border-box;background:'+GL+' content-box,#fff;clip-path:polygon(0 0,100% 0,84% 100%,16% 100%)}#big .lb.pub.by b::before{width:calc(12*var(--u));height:calc(17*var(--u));padding:0 1.5px 1.5px;box-sizing:border-box;background:'+GL+' content-box,#fff}'+
   '#big .key{display:none;position:absolute;z-index:2;left:calc(24*var(--u));bottom:calc(24*var(--u));margin:0;background:#0a0a0a;color:#fff;pointer-events:none;font:700 calc(15*var(--u))/1 var(--f);padding:calc(9*var(--u)) calc(14*var(--u)) calc(10*var(--u));gap:calc(16*var(--u))}#big.at .key{display:flex}#big .key span{display:flex;align-items:center;gap:calc(6*var(--u))}#big .key i{width:calc(14*var(--u));height:calc(14*var(--u));background:var(--c)}';
  document.head.append(st);cvs=document.createElement('canvas');cvs.className='atl';el.prepend(cvs);cx=cvs.getContext('2d',{alpha:false});tipE=document.createElement('div');tipE.className='atip';el.append(tipE);aw=document.createElement('p');aw.className='aw';el.querySelector('.top').append(aw);keyE=document.createElement('p');keyE.className='key';keyE.innerHTML='<span><i style="--c:#c25a79"></i>Ours</span><span><i style="--c:#ecc3cd"></i>Started</span><span><i class="hb"></i>Hibs</span><span><i class="ce"></i>Celtic</span><span><i style="--c:'+BLD+'"></i>Naebody\u2019s</span><span><i class="pt"></i>Pub</span>';el.append(keyE);h2=el.querySelector('h2');hint=el.querySelector('.top p');
  try{document.fonts.load('400 12px Heros')}catch{}addEventListener('resize',()=>{if(MAP.on)size()});
  // drag, wheel, two fingers; a press that did not move picks the spot
  const F=new Map();let d0=null,two=null;const meas=()=>{const[a,b]=[...F.values()];return{d:Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1])),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}};
  cvs.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();zoom(Math.exp(-e.deltaY*.0011),e.clientX,e.clientY,1)},{passive:false});
  cvs.addEventListener('pointerdown',e=>{e.stopPropagation();F.set(e.pointerId,[e.clientX,e.clientY]);if(F.size===2){two=meas();d0=null;return}if(F.size>2)return;d0={x:e.clientX,y:e.clientY,m:0,b:e.button};try{cvs.setPointerCapture(e.pointerId)}catch{}});
  cvs.addEventListener('pointermove',e=>{e.stopPropagation();if(F.has(e.pointerId))F.set(e.pointerId,[e.clientX,e.clientY]);
    if(two&&F.size>1){const n=meas();zoom(n.d/two.d,n.x,n.y,0);g.x-=(n.x-two.x)/g.k;g.z-=(n.y-two.y)/g.k;fit(g);v.x=g.x;v.z=g.z;v.k=g.k;two=n;dirty=1;calm=0;return}
    if(!d0){if(e.pointerType==='mouse')hover(e);return}const dx=e.clientX-d0.x,dy=e.clientY-d0.y;d0.m+=Math.abs(dx)+Math.abs(dy);d0.x=e.clientX;d0.y=e.clientY;if(d0.m<5)return;el.classList.add('drag');tipE.style.display='none';anc=null;g.k=v.k;g.x=v.x-dx/v.k;g.z=v.z-dy/v.k;fit(g);v.x=g.x;v.z=g.z;dirty=1;calm=0});
  const up=e=>{e.stopPropagation();F.delete(e.pointerId);if(F.size<2)two=null;const d=d0;d0=null;el.classList.remove('drag');if(!d||d.m>=5||e.type==='pointercancel'||d.b===2||!on)return;pickAt(e)};
  cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);cvs.addEventListener('pointerleave',()=>{tipE.style.display='none'});size();return true}
function zoom(f,px,py,smooth){const k0=g.k,wx=g.x+(px-innerWidth/2)/k0,wz=g.z+(py-innerHeight/2)/k0;g.k=cl(k0*f,kmin,KMAX);g.x=wx-(px-innerWidth/2)/g.k;g.z=wz-(py-innerHeight/2)/g.k;fit(g);anc=smooth?[px,py,wx,wz]:null;calm=0;
  // far enough in, over the streets that are loaded, and it is the street itself
  if(f>1&&g.k>=KLIVE&&core(g.x-TILE.o[0],g.z-TILE.o[1]))toLive()}
const core=(x,z)=>x>CORE[0]&&x<CORE[1]&&z>CORE[2]&&z<CORE[3]&&built(x,z);
function hover(e){const X0=v.x+(e.clientX-innerWidth/2)/v.k,Z0=v.z+(e.clientY-innerHeight/2)/v.k,h=placeAt(X0,Z0),p=pubAt(X0,Z0,11),t=p?p.t+': a pint, and full health':h?says(h):'';if(tipE.t!==t){tipE.t=t;tipE.textContent=t}tipE.style.display=t&&!MAP.v().sel?'block':'none';if(t){tipE.style.left=Math.min(e.clientX,innerWidth-tipE.offsetWidth-24)+'px';tipE.style.top=e.clientY+'px'}}
function pickAt(e){const ox=TILE.o[0],oz=TILE.o[1],x=v.x+(e.clientX-innerWidth/2)/v.k-ox,z=v.z+(e.clientY-innerHeight/2)/v.k-oz;let L=null;for(const t of JB.targets())if(t.label&&Math.hypot(t.x-x,t.z-z)*v.k<16){L={t:t.label,k:t.pin?'pin':'job',x:t.x,z:t.z};break}
  if(!L){const p=pubAt(x+ox,z+oz,e.pointerType==='mouse'?12:22);if(p)L={t:p.t,k:'pub',x:p.x-ox,z:p.z-oz}}
  tipE.style.display='none';MAP.choose(L?L.x:x,L?L.z:z,L,e);dirty=1}
function enter(s){on=1;tOn=0;hintT=0;calm=0;anc=null;dirty=1;name0=h2.textContent;if(s.mode!=='cab')h2.textContent='Edinburgh';aw.textContent=told();const r=them();keyE.querySelector('.hb').style.background=HUD.rival();keyE.querySelector('.ce').style.background=`repeating-linear-gradient(#fff 0 25%,${r} 25% 50%)`}
function leave(){on=0;el.classList.remove('at');tipE.style.display='none';if(mine&&X.G){X.G.still=0;mine=0}if(h2.textContent==='Edinburgh')h2.textContent=name0;if(/in for the streets\.$/.test(hint.textContent))hint.textContent=HUD.touch()?'Pick a spot. Pinch to see the whole city.':'Pick a spot. Drag to move, scroll to see the whole city.'}
// opened: the town, with you in it
function begin(s){mkBase();size();const px=PL.x+TILE.o[0],pz=PL.z+TILE.o[1],k=s.mode==='cab'?kmin*1.2:Math.max(kmin,innerWidth/5600);let dx=2450-px,dz=-1500-pz;const d=Math.hypot(dx,dz),m=Math.min(d*.5,innerWidth/k*.24);if(d>1){dx*=m/d;dz*=m/d}g.k=k;g.x=px+dx;g.z=pz+dz;fit(g);v.x=g.x;v.z=g.z;v.k=g.k;enter(s)}
function toLive(){const s=MAP.v(),x=g.x-TILE.o[0],z=g.z-TILE.o[1];Object.assign(s.goal,{x,z,d:760,y:0});Object.assign(s.T,{x,z,d:860,y:0});MAP.bound();MAP.moved=3;g.k=v.k=KBACK;leave()}
// where the panels stand, so no name is hidden under one
function panels(){const o=[];for(const e of[...el.querySelectorAll('.top>*'),el.querySelector(':scope>button'),keyE,el.querySelector('.cr')]){const r=e.getBoundingClientRect();if(r.width)o.push([r.left-4,r.top-4,r.right+4,r.bottom+4])}if(o.join()!==boxes.join()){boxes=o;dirty=1}}
/* ---------- one picture of it ---------- */
function icon(c,ic,x,y,u,col){c.save();c.translate(x,y);c.scale(u,u);c.lineJoin='round';c.strokeStyle=PAPER;c.lineWidth=2.6;c.fillStyle=col||INK;c.beginPath();
  if(ic==='castle'){c.rect(-7,-2,14,7);c.rect(-7,-5.5,3.2,3.5);c.rect(-1.6,-6.8,3.2,4.8);c.rect(3.8,-5.5,3.2,3.5)}
  else if(ic==='heart'){c.moveTo(0,7);c.bezierCurveTo(-10.5,-.7,-5.6,-8.4,0,-2.5);c.bezierCurveTo(5.6,-8.4,10.5,-.7,0,7)}
  else if(ic==='ground'){if(c.roundRect)c.roundRect(-8.5,-6,17,12,3.2);else c.rect(-8.5,-6,17,12)}
  else if(ic==='spire'){c.moveTo(0,-9);c.lineTo(3,2);c.lineTo(4.6,2);c.lineTo(4.6,5);c.lineTo(-4.6,5);c.lineTo(-4.6,2);c.lineTo(-3,2);c.closePath()}
  else if(ic==='dome'){c.arc(0,0,5.6,Math.PI,0);c.rect(-6.6,0,13.2,4.6)}
  else if(ic==='cols'){c.rect(-7.4,-5.4,14.8,2.2);for(let i=-6.2;i<6;i+=3.5)c.rect(i,-3.2,1.9,7.2);c.rect(-7.8,4,15.6,1.6)}
  else if(ic==='stn')c.rect(-5.6,-5.6,11.2,11.2);
  else if(ic==='pint'){c.moveTo(-4.3,-6.4);c.lineTo(4.3,-6.4);c.lineTo(3,6.4);c.lineTo(-3,6.4);c.closePath()}
  else{c.moveTo(0,-5.6);c.lineTo(5.8,4.2);c.lineTo(-5.8,4.2);c.closePath()}
  c.stroke();c.fill();
  if(ic==='ground'){c.strokeStyle='#fff';c.lineWidth=1;c.strokeRect(-5.5,-3.4,11,6.8);c.beginPath();c.moveTo(0,-3.4);c.lineTo(0,3.4);c.stroke()}
  if(ic==='pint'){c.fillStyle='#fff';c.beginPath();c.moveTo(-3.3,-5.4);c.lineTo(3.3,-5.4);c.lineTo(3,-2.2);c.lineTo(-3,-2.2);c.closePath();c.fill()}
  if(ic==='stn'){c.fillStyle='#fff';c.fillRect(-3.6,-2.7,7.2,1.6);c.fillRect(-3.6,1.1,7.2,1.6)}
  c.restore()}
const font=(c,wt,sz)=>{const f=`${wt} ${Math.round(sz*dpr*10)/10}px Heros,Arial,sans-serif`;if(f!==lastF){c.font=f;lastF=f}};
// a strip of the game's own: white on black, white on maroon
function strip(c,t,x,y,bg,fg,put,sz=12,force=0,try1=0){const u=dpr;font(c,700,sz);if('letterSpacing' in c)c.letterSpacing='0px';const w=c.measureText(t).width+12*u,h=(sz+9)*u;let ok=0;for(const o of try1?AWAY:HERE){const X=x+o[0]*(w/2+14*u),Y=y+o[1]*u,b=[X-w/2,Y-h/2,X+w/2,Y+h/2];if(!force&&hits(put,b))continue;put.push(b);x=X;y=Y;ok=1;c.fillStyle=bg;c.fillRect(b[0],b[1],w,h);break}if(!ok)return 0;c.fillStyle=fg;c.fillText(t,x,y+.5*u);return 1}
const tie=(c,a,b,put,u)=>{const r=put[put.length-1];c.save();for(const q of put)if(q!==r&&!(a>q[0]&&a<q[2]&&b>q[1]&&b<q[3])){c.beginPath();c.rect(0,0,cw,ch);c.rect(q[0],q[1],q[2]-q[0],q[3]-q[1]);c.clip('evenodd')}c.beginPath();c.moveTo(a,b);c.lineTo(Math.max(r[0],Math.min(r[2],a)),Math.max(r[1],Math.min(r[3],b)));c.strokeStyle=MAROON;c.lineWidth=1.8*u;c.stroke();c.restore()};
const HERE=[[0,0]],AWAY=[[0,0],[0,-30],[0,30],[-1,0],[1,0],[0,-54],[0,54],[1,-30],[-1,-30]];
// one name off the sheet, with its small drawing. `sure`: the drawing goes on even when there is no room for the words
function name(c,l,x,y,put,sure){const u=dpr;font(c,l.wt||700,l.sz);if('letterSpacing' in c)c.letterSpacing=l.caps?(l.caps*l.sz*.09*u)+'px':'0px';
  const w=(l.w||(l.w=c.measureText(l.t).width/u))*u,hh=l.sz*.62*u;let ty=0,b,ok=0;if(l.rot){const ca=Math.abs(Math.cos(l.rot)),sa=Math.abs(Math.sin(l.rot)),ex=ca*w/2+sa*hh,ey=sa*w/2+ca*hh;b=[x-ex,y-ey,x+ex,y+ey];ok=!hits(put,b)}
  else for(const s of l.ic&&!l.sub?[1,-1]:[1]){ty=y+(l.ic?15*u*s:l.dy?l.dy*u:0);b=[x-w/2-3*u,Math.min(l.ic?y-9*u:ty-hh,ty-hh),x+w/2+3*u,Math.max(ty+hh,l.ic?y+7*u:ty+hh)+(l.sub?11*u:0)];if(!hits(put,b)){ok=1;break}}
  if(!ok){if(!sure)return;b=[x-9*u,y-9*u,x+9*u,y+9*u];if(!sure||hits(put,b)&&l.ic!=='heart')return}put.push(b);if(l.ic)icon(c,l.ic,x,y,(l.ic==='heart'?1.25:1)*u,l.t==='Easter Road'?them():l.col);if(!ok)return;c.strokeStyle='rgba(239,233,220,.92)';c.lineWidth=3.4*u;c.fillStyle=l.col||INK;
  if(l.rot){c.save();c.translate(x,y);c.rotate(l.rot);c.strokeText(l.t,0,0);c.fillText(l.t,0,0);c.restore()}else{c.strokeText(l.t,x,ty);c.fillText(l.t,x,ty);if(l.sub){font(c,400,9.5);c.strokeText(l.sub,x,ty+12*u);c.fillText(l.sub,x,ty+12*u)}}}
const hits=(put,b)=>{for(const o of put)if(b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1])return 1;return 0};
function paint(){dirty=0;const c=cx,u=dpr,kk=v.k*u,x0=v.x-cw/2/kk,z0=v.z-ch/2/kk,vw=cw/kk,vh=ch/kk,ox=TILE.o[0],oz=TILE.o[1],S=(x,z)=>[(x-x0)*kk,(z-z0)*kk];lastF='';
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(baseOK){const b=kk<baseK*.62?base2:base,r=b===base?baseK:baseK/2;c.drawImage(b,(x0-BOX[0])*r,(z0-BOX[2])*r,vw*r,vh*r,0,0,cw,ch)}else{c.fillStyle=PAPER;c.fillRect(0,0,cw,ch)}
  if(det){const f=kk/det.k;if(f>.45&&f<2.6)c.drawImage(det.cv,(det.x0-x0)*kk,(det.z0-z0)*kk,cw*f,ch*f)}
  if(wdirty)mkWash();if(wany){c.globalCompositeOperation='multiply';c.drawImage(wash,(x0-BOX[0])/WR,(z0-BOX[2])/WR,vw/WR,vh/WR,0,0,cw,ch);c.globalCompositeOperation='source-over'}
  // tram stops
  if(v.k>=.25){c.fillStyle='#fff';c.strokeStyle=TRAM;c.lineWidth=1.6*u;const r=(v.k>.7?3.6:2.6)*u,T=D.stops;for(let i=0;i<T.length;i+=2){const[x,y]=S(T[i],T[i+1]);if(x<-9||y<-9||x>cw+9||y>ch+9)continue;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke()}}
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const put=boxes.map(b=>[b[0]*u,b[1]*u,b[2]*u,b[3]*u]),s=MAP.v(),sel=s.sel,[mx,my]=S(PL.x+ox,PL.z+oz),tg=JB.targets();
  // the way: to the spot you picked, or to whoever wants you
  {const q=sel?pick1:way,path=()=>{c.beginPath();c.moveTo(mx,my);if(q)for(let i=q===way?wayI+2:0;i<q.p.length;i+=2)c.lineTo((q.p[i]-x0)*kk,(q.p[i+1]-z0)*kk);if(sel||q)c.lineTo((sel?sel.x+ox:q.x)*kk-x0*kk,(sel?sel.z+oz:q.z)*kk-z0*kk)};
    if(sel||q){c.lineCap=c.lineJoin='round';path();c.strokeStyle='#fff';c.lineWidth=7*u;c.stroke();path();c.strokeStyle=sel?INK:MAROON;c.lineWidth=3.4*u;c.stroke();c.lineCap='butt'}
    if(sel){const[a,b]=S(sel.x+ox,sel.z+oz);c.beginPath();c.arc(a,b,9*u,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=3*u;c.stroke();put.push([a-12*u,b-12*u,a+12*u,b+12*u])}}
  put.push([mx-11*u,my-11*u,mx+11*u,my+11*u]);for(const t of tg){const[a,b]=S(t.x+ox,t.z+oz);put.push([a-9*u,b-9*u,a+9*u,b+9*u])}
  // your own name first, then whoever has something for you, each where there is room: names on top of each other cannot be read
  {const up=!tg.some(t=>{const[a,b]=S(t.x+ox,t.z+oz);return Math.hypot(a-mx,b-my)<70*u&&b<=my+6*u}),you=f=>strip(c,'You',mx,my+(up?-26:24)*u,'#fff',MAROON,put,13,f,1);you(0)||you(1);
    for(const t of[...tg].sort((a,b)=>!!a.done-!!b.done)){if(!t.label)continue;const[a,b]=S(t.x+ox,t.z+oz);if(a<0||a>cw||b<0||b>ch)continue;const by=Math.hypot(a-mx,b-my)<70*u;if(by&&v.k<.2)continue;strip(c,t.label+(t.title&&!t.done&&v.k>=.45?': '+t.title:''),a,b+(by&&b>my+6*u?22:-22)*u,t.done?'#fff':MAROON,t.done?'#000':'#fff',put,12,0,1)&&tie(c,a,b,put,u)}}
  for(const l of D.lab)if(l.ic==='heart'){const[a,b]=S(l.x,l.z);if(a<-60*u||a>cw+60*u||b<-20*u||b>ch+20*u)continue;name(c,l,a,b,put,1)}
  // the pubs: close to, they go on first and the names find room round them; from far off, only where there is room left
  const near=v.k>=.6,low=sore(),pints=()=>{for(const p of thin()){const x=(p.x-x0)*kk,y=(p.z-z0)*kk;if(p===low||x<-9*u||x>cw+9*u||y<-9*u||y>ch+9*u)continue;const b=[x-6*u,y-8*u,x+6*u,y+8*u];if(!near&&hits(put,b))continue;put.push(b);icon(c,'pint',x,y,u,beer(p))}};
  // the nearest one when you are hurt; held clear of your own mark when you are all but at its door
  let lx=0,ly=0;if(low){[lx,ly]=S(low.x,low.z);const a=lx-mx,b=ly-my,d=Math.hypot(a,b);if(d<26*u){lx=mx+(d?a/d:1)*26*u;ly=my+(d?b/d:0)*26*u}put.push([lx-15*u,ly-15*u,lx+15*u,ly+15*u])}
  if(near)pints();
  // whose ground: the count on every place that is held, and the one to take next
  {const H=GR.hoods(),nx=GR.next(),riv=them();let hx=0,hz=0,hn=0;
    for(const h of H){const[a,b]=S(h.x,h.z);if(h.st===3){hx+=h.x;hz+=h.z;hn++}if(a<-80*u||a>cw+80*u||b<-20*u||b>ch+20*u)continue;
      if(h===nx)strip(c,`Next: ${h.name}  ${tally(h)}`,a,b,INK,'#fff',put,13,0,1);else if(h.st===2)strip(c,h.name,a,b,MAROON,'#fff',put,13,0,1);else if(h.st===1)strip(c,`${h.name}  ${h.n}/${h.m}`,a,b,'#fff',MAROON,put);else if(h.st===3&&v.k>=.2)strip(c,h.n?`${h.name}  ${h.n}/${h.m}`:h.name,a,b,riv,'#fff',put);
      else if(h.st===4){const y=b-30*u;c.save();c.beginPath();c.arc(a,y,9*u,0,7);c.clip();c.fillStyle='#fff';c.fillRect(a-10*u,y-10*u,20*u,20*u);c.fillStyle=riv;for(let i=-9;i<9;i+=6)c.fillRect(a-10*u,y+i*u,20*u,3*u);c.restore();c.lineWidth=1.6*u;c.strokeStyle=INK;c.beginPath();c.arc(a,y,9*u,0,7);c.stroke();put.push([a-10*u,y-10*u,a+10*u,y+10*u]);if(v.k>=.2)strip(c,'Celtic',a,y-20*u,'#fff',riv,put,11)}}
    if(hn&&v.k<.2){const[a,b]=S(hx/hn,hz/hn);strip(c,'Hibs ground',a,b,riv,'#fff',put,13)}}
  // the names
  for(const l of D.lab){if(v.k<l.k0||l.ic==='heart')continue;const x=(l.x-x0)*kk,y=(l.z-z0)*kk;if(x<-70*u||x>cw+70*u||y<-24*u||y>ch+24*u)continue;name(c,l,x,y,put,l.p>=97&&l.ic)}
  if(!near)pints();else if(v.k>=.9)for(const p of PB.show){const x=(p.x-x0)*kk,y=(p.z-z0)*kk;if(p===low||x<0||x>cw||y<0||y>ch)continue;p.sz=9.5;p.col=beer(p);p.dy=14;name(c,p,x,y,put)}
  if('letterSpacing' in c)c.letterSpacing='0px';
  if(low){const x=lx,y=ly,b=beat();if(x>0&&x<cw&&y>0&&y<ch){ring(c,x,y,u,b);icon(c,'pint',x,y,(1.05+.12*b)*u,beer(low));strip(c,low.t,x,y+27*u,'#fff',MAROON,put,12,0,1)}}
  // the jobs, a raid on one of your hearts, and you
  for(const t of tg){const[a,b]=S(t.x+ox,t.z+oz);c.fillStyle=t.done?'#0a0a0a':'#fff';c.fillRect(a-7*u,b-7*u,14*u,14*u);c.fillStyle=t.done?'#fff':MAROON;c.fillRect(a-4.8*u,b-4.8*u,9.6*u,9.6*u)}
  if(X.G&&X.G.alert){const[a,b]=S(X.G.alert.p.px+ox,X.G.alert.p.pz+oz);c.strokeStyle=them();c.lineWidth=3*u;c.beginPath();c.arc(a,b,12*u,0,7);c.stroke();c.beginPath();c.arc(a,b,5*u,0,7);c.stroke()}
  c.beginPath();c.arc(mx,my,8*u,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(mx,my,5.6*u,0,7);c.fillStyle=MAROON;c.fill();
  {const a=-Math.sin(PL.yaw),b=-Math.cos(PL.yaw);c.beginPath();c.moveTo(mx+a*15*u,my+b*15*u);c.lineTo(mx+a*8*u-b*4.5*u,my+b*8*u+a*4.5*u);c.lineTo(mx+a*8*u+b*4.5*u,my+b*8*u-a*4.5*u);c.closePath();c.fillStyle=MAROON;c.fill()}}
// the view has stopped moving: draw what is in it at full sharpness, a piece a picture, then swap it in
function sharpen(){const kk=v.k*dpr,x0=v.x-cw/2/kk,z0=v.z-ch/2/kk,n=spare||cv(cw,ch);spare=null;const c=n.getContext('2d',{alpha:false});c.setTransform(kk,0,0,kk,-x0*kk,-z0*kk);const d={cv:n,x0,z0,k:kk};djob=1;
  Q[baseOK?'push':'unshift']({own:1,s:plan(c,x0,z0,x0+cw/kk,z0+ch/kk,kk,0),i:0,then(){spare=det&&det.cv.width===cw?det.cv:null;det=d;djob=0;dirty=1}})}
// the big pictures are let go when the map is shut: a Retina screen's worth is 60 MB
function shut(){for(let i=Q.length-1;i>=0;i--)if(Q[i].own)Q.splice(i,1);djob=0;for(const c of[det&&det.cv,spare,cvs])if(c)c.width=c.height=0;det=spare=null}
always.push(function atlas(dt){
  if(!el&&!dom())return;if(!hook)little();
  if(GR.rev!==rev0){rev0=GR.rev;wdirty=1;dirty=1;if(on&&!selWas)aw.textContent=told();if(mm)mini(mm.bs,mm.bx,mm.bz,mm.BM,mm.BP)}
  if(!MAP.on){if(was){was=0;if(on)leave();shut()}if(Q.length)if(HUD.M.on&&!LITE)work(6);else if(!LITE||Q[0].bg)work(1.2);if((wayT-=dt)<0){wayT=1;along()}return}
  if(!MAP.v||!D.ok)return;const s=MAP.v();
  if(!was){was=1;GR.refresh();begin(s)}
  if(s.fly&&!s.fly.up){if(on)leave();return}if(!base)mkBase();
  // the street view, pulled back as far as it goes: the paper takes over
  if(!on){if(s.goal.d>1150){g.k=v.k=KBACK;g.x=v.x=s.T.x+TILE.o[0];g.z=v.z=s.T.z+TILE.o[1];fit(g);v.x=g.x;v.z=g.z;s.goal.d=820;enter(s)}return}
  if((tOn+=dt)>.45&&!s.fly&&X.G&&!X.G.still){X.G.still=1;mine=1}
  if((hintT-=dt)<0){hintT=.3;panels();if(/the whole city\.$/.test(hint.textContent))hint.textContent=HUD.touch()?'Pick a spot. Pinch in for the streets.':'Pick a spot. Drag to move, scroll in for the streets.'}
  if(v.k!==g.k){const r=Math.log(g.k/v.k);if(Math.abs(r)<.004){v.k=g.k;v.x=g.x;v.z=g.z}else{v.k*=Math.exp(r*Math.min(1,dt*14));if(anc){v.x=anc[2]-(anc[0]-innerWidth/2)/v.k;v.z=anc[3]-(anc[1]-innerHeight/2)/v.k;fit(v)}else{v.x=g.x;v.z=g.z}}dirty=1;calm=0}
  if(s.sel!==selWas){selWas=s.sel;dirty=1;const q=s.sel;if(q){pick1=route(PL.x+TILE.o[0],PL.z+TILE.o[1],q.x+TILE.o[0],q.z+TILE.o[1]);const d=pick1?pick1.L:Math.hypot(q.x-PL.x,q.z-PL.z),h=placeAt(q.x+TILE.o[0],q.z+TILE.o[1]);aw.textContent=`${d<950?Math.round(d/10)*10+' m':(d/1000).toFixed(1)+' km'}${pick1?' by the streets':''}.${h?' '+says(h)+'.':''}`}else aw.textContent=told()}
  calm+=dt;const kk=v.k*dpr;if(PB.low&&!SV.set.calm&&(pulT-=dt)<0){pulT=.06;dirty=1}
  if(!djob&&(calm>.12||!baseOK&&!det)&&D.blk&&(kk>baseK*1.12||!baseOK)&&(!det||Math.abs(det.k/kk-1)>.01||Math.abs(det.x0-(v.x-cw/2/kk))*kk>1.5||Math.abs(det.z0-(v.z-ch/2/kk))*kk>1.5))sharpen();
  // the paper only covers the street view once there is a drawn map on it
  if(Q.length)work(baseOK?12:40);if(dirty&&(baseOK||det)){paint();el.classList.add('at')}});
/* ---------- the little map: the same sheet, with this district's own houses and streets on it ---------- */
let mm=null,pulT=0;
function mini(bs,bx,bz,BM,BP){const c=bs.getContext('2d'),r=BM/2,ox=TILE.o[0],oz=TILE.o[1],x0=bx-r,z0=bz-r,x1=bx+r,z1=bz+r,h=GR.of(TILE.k),st=h?h.st:0;mm={bs,bx,bz,BM,BP,rs:[]};
  c.setTransform(BP,0,0,BP,-x0*BP,-z0*BP);c.fillStyle=PAPER;c.fillRect(x0,z0,BM,BM);c.lineJoin=c.lineCap='round';
  if(D.ok){const P=D.poly,K=D.meta.kinds,hit=[],a=x0+ox,b=z0+oz,d=x1+ox,e=z1+oz;c.save();c.translate(-ox,-oz);each(P.ix,a,b,d,e,i=>hit.push(i));
    for(const kn of ORDER){const ki=K.indexOf(kn);c.beginPath();let n=0;for(const i of hit)if(P.pk[i]===ki){poly(c,i);n++}if(n){c.fillStyle=FILL[kn];c.fill('evenodd')}
      if(kn==='rock'){const F=D.ww;c.beginPath();each(F.ix,a,b,d,e,i=>line(c,F,i));c.strokeStyle=FILL.water;c.lineWidth=6;c.stroke()}}c.restore()}
  c.beginPath();for(const B of W.map.B){if(!B.r||!B.r[0]||B.void)continue;const q=B.r[0].c;if(q[0]<x0-90||q[0]>x1+90||q[1]<z0-90||q[1]>z1+90)continue;for(const g of B.r){const p=g.c;c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);shutp(c,p,0)}}
  c.fillStyle=st===2?'#cba3b0':st===3?mix(mix(HUD.rival(),'#ffffff',.5),BLD,.45):BLD;c.fill('evenodd');c.strokeStyle=st===2?'#a97f8d':BLDE;c.lineWidth=.6;c.stroke();
  const rs=W.map.roads.filter(o=>{for(let i=0;i<o.l.length;i+=2)if(Math.abs(o.l[i]-bx)<r+40&&Math.abs(o.l[i+1]-bz)<r+40)return true}),small=o=>/service|foot|path|steps|cycle|pedes/.test(o.c);
  for(const pass of[0,1])for(const o of rs){const sm=small(o),w=sm?Math.min(3,(o.w||3)*.7):o.w||5;c.strokeStyle=pass?(sm?'#faf6ee':ROAD):sm?EDGE2:EDGE;c.lineWidth=w+(pass?0:sm?1:1.7);c.beginPath();for(let i=0;i<o.l.length;i+=2)c.lineTo(o.l[i],o.l[i+1]);c.stroke()}
  for(const o of rs)if(o.n&&!small(o))mm.rs.push(o);
  if(D.ok){const F=D.rail;c.save();c.translate(-ox,-oz);for(const q of[0,2]){c.beginPath();let n=0;each(F.ix,x0+ox,z0+oz,x1+ox,z1+oz,i=>{if(F.tc[i]===q){line(c,F,i);n++}});if(!n)continue;c.strokeStyle=q?TRAM:RAIL;c.lineWidth=q?1.6:2.2;c.stroke();if(!q){c.lineCap='butt';c.setLineDash([3,3]);c.strokeStyle=PAPER;c.lineWidth=1;c.stroke();c.setLineDash([]);c.lineCap='round'}}c.restore()}
  return true}
// over the little map: the place colouring in when it turns maroon, the names of the streets round you, the sights
const cand=[];let candT=0,hook=0;
function streets(){cand.length=0;const ca=Math.cos(PL.yaw),sa=Math.sin(PL.yaw);
  for(const o of mm.rs){const l=o.l;let bd=1e9,bx=0,bz=0,ux=1,uz=0;for(let i=0;i<l.length-2;i+=2){const ax=l[i]-PL.x,az=l[i+1]-PL.z,dx=l[i+2]-l[i],dz=l[i+3]-l[i+1],q=dx*dx+dz*dz;if(q<1)continue;let f=-(ax*dx+az*dz)/q;f=f<0?0:f>1?1:f;const px=ax+dx*f,pz=az+dz*f,d=px*px+pz*pz;if(d<bd){const s=Math.sqrt(q);bd=d;bx=px;bz=pz;ux=dx/s;uz=dz/s}}
    if(bd>72*72)continue;const big=/primary|secondary|tertiary/.test(o.c)?0:1;let e=null;for(const q of cand)if(q.n===o.n){e=q;break}if(e){if(bd<e.d){e.d=bd;e.x=bx;e.z=bz;e.ux=ux;e.uz=uz}}else cand.push({n:o.n,d:bd,x:bx,z:bz,ux,uz,big,on:0,w:0,sx:0,sy:0})}
  cand.sort((a,b)=>a.big-b.big||a.d-b.d);let n=0;
  for(let i=0;i<cand.length;i++){const q=cand[i],ux=q.ux,uz=q.uz;q.on=0;if(n>4)continue;
    // the street you are on: its name sits ahead of you, not under the arrow
    if(q.d<15*15){const f=(-sa*ux-ca*uz)>0?1:-1;const l=Math.min((NW2.get(q.n)||40)/2+15,Math.max(24,80-(NW2.get(q.n)||40)/2));q.x+=ux*f*l;q.z+=uz*f*l}const sx=q.x*ca-q.z*sa,sy=q.x*sa+q.z*ca,w=(NW2.get(q.n)||40)/2;if(Math.abs(sx)+w*Math.abs(ux*ca-uz*sa)>82||Math.abs(sy)+w*Math.abs(ux*sa+uz*ca)>82)continue;
    let ok=1;for(let j=0;j<i;j++){const o=cand[j];if(o.on&&Math.hypot(o.sx-sx,o.sy-sy)<Math.min(46,o.w+w)*.95){ok=0;break}}q.sx=sx;q.sy=sy;q.w=w;if(ok){q.on=1;n++}q.x+=PL.x;q.z+=PL.z}
  // and the pubs
  const px=PL.x+TILE.o[0],pz=PL.z+TILE.o[1],l=PB.mini=[];sore();for(const p of pubs())if(p!==PB.low&&Math.abs(p.x-px)<115&&Math.abs(p.z-pz)<115&&!l.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<12))l.push(p)}
const NW2=new Map();
function over(x){const ox=TILE.o[0],oz=TILE.o[1],ca=Math.cos(PL.yaw),sa=Math.sin(PL.yaw),t=(now()-GR.wonAt)/1000;
  if(t>=0&&t<2.8){x.save();x.globalCompositeOperation='multiply';x.globalAlpha=t<2.1?1:1-(t-2.1)/.7;x.fillStyle='#c4607e';x.beginPath();x.arc(0,0,Math.min(1,t/1.5)*135,0,7);x.fill();x.restore()}
  if(!mm)return;const T=now();x.textAlign='center';x.textBaseline='middle';x.lineJoin=x.lineCap='round';x.font='700 8.6px Heros,Arial,sans-serif';
  // the way
  if(way){const p=way.p;for(const s of[0,1]){x.beginPath();x.moveTo(way.ax-ox-PL.x,way.az-oz-PL.z);let i=wayI+2;for(;i<p.length;i+=2){const a=p[i]-ox-PL.x,b=p[i+1]-oz-PL.z;x.lineTo(a,b);if(a*a+b*b>19600)break}if(i>=p.length)x.lineTo(way.x-ox-PL.x,way.z-oz-PL.z);x.strokeStyle=s?INK:'#fff';x.lineWidth=s?3:6;x.stroke()}}
  if(T-candT>220||T<candT){candT=T;for(const o of mm.rs)if(!NW2.has(o.n))NW2.set(o.n,x.measureText(o.n).width);streets()}
  for(const p of PB.mini){x.save();x.translate(p.x-ox-PL.x,p.z-oz-PL.z);x.rotate(-PL.yaw);icon(x,'pint',0,0,1,beer(p));x.restore()}
  for(const q of cand){if(!q.on)continue;const f=q.ux*ca-q.uz*sa<0?-1:1;x.save();x.translate(q.x-PL.x,q.z-PL.z);x.rotate(Math.atan2(q.uz*f,q.ux*f));x.strokeStyle='rgba(255,253,246,.94)';x.lineWidth=2.8;x.strokeText(q.n,0,0);x.fillStyle=INK;x.fillText(q.n,0,0);x.restore()}
  for(const l of D.lab){if(!l.ic||l.ic==='hill')continue;const X0=l.x-ox-PL.x,Z0=l.z-oz-PL.z;if(X0>120||X0<-120||Z0>120||Z0<-120)continue;x.save();x.translate(X0,Z0);x.rotate(-PL.yaw);icon(x,l.ic,0,0,1.3,l.t==='Easter Road'?them():l.col);x.restore()}
  // hurt: the nearest pint, held at the edge of the map when it is further off than that
  if(PB.low){let X0=PB.low.x-ox-PL.x,Z0=PB.low.z-oz-PL.z;const sx=X0*ca-Z0*sa,sy=X0*sa+Z0*ca,l=Math.max(Math.abs(sx),Math.abs(sy)),b=beat();if(l>72){X0*=72/l;Z0*=72/l}x.save();x.translate(X0,Z0);x.rotate(-PL.yaw);ring(x,0,0,.9,b);icon(x,'pint',0,0,1+.12*b,beer(PB.low));x.restore()}}
// the canvas is made when the game's own panels are, which is after this file has arrived
function little(){const mp=document.querySelector('#mp');if(!mp)return;hook=1;mp.base=mini;mp.over=over;mp.bg=PAPER;mp.stale=1}
setTimeout(()=>load().catch(e=>console.warn('no map sheet',e)),300);
if(TEST)window.ATLAS={D,Q,v,g,work,flush(){mkBase();while(Q.length)work(1e9);dirty=1},get on(){return on},get base(){return base},zoom,mini:()=>mm,lim:()=>[kmin,KLIVE,KBACK,KMAX,dpr,baseK],to(x,z,k){g.x=x;g.z=z;g.k=k;fit(g);v.x=g.x;v.z=g.z;v.k=g.k;anc=null;calm=0;dirty=1},route,NET,own,placeAt,get way(){return way},pubs,PB,time(n,read){const t=now();for(let i=0;i<n;i++){paint();if(read)cx.getImageData(0,0,1,1)}return(now()-t)/n},over};
