// Getting knocked down, and coming off the bike: what hits you, how hard, how far you go, how long you lie there, and what the driver has to say.
// The rule all the way through is speed. A crawling car only shoulders you aside. At ten miles an hour you stagger and lose a few points; at thirty
// you are thrown down the road and most of your health goes with you. On the bike, under eight miles an hour a bump only stops you.
import {PL,X,R} from './state.js';
import {BK} from './bike.js';
import {W,cell,footY,go,pushOut,inside} from './world.js';
import * as S from './sound.js';
import {bubble,nag} from './hud.js';
import {SV,soak} from './save.js';
import {FEEL} from './feel.js';
// act.js hands over what happens at no health at all, and what you let go of when you fall. last: the latest crash, in numbers
export const BUMP={floored:null,drop:null,last:null,n:0},MPH=2.237;
// what the driver says once he has stopped. Every word of it written for this.
const SAID={car:['You all right, pal? You walked right out.','Jings. Wiggle something. Anything.','I was only doing twenty. Twenty-ish.','That\u2019s the green man\u2019s whole job, son.','Stay down. No, get up. You\u2019re on a double yellow.','There goes my no-claims. Are you hurt?','I looked left. I looked right. I never looked for you.'],
  bus:['Thirty years on this route and never a mark on her.','You wait AT the stop, son. No under the bus.','Sit down, everybody. He\u2019s up. He\u2019s fine.'],
  cab:['I\u2019ve had some folk in this cab. Never on it.','You all right? The meter\u2019s off, dinnae worry.','That\u2019ll buff out. The bonnet, I mean. No you.'],
  bike:['Lights, pal! Hi-vis! A bell! Anything!','Is the bike all right? Are you? In that order, aye.','You came out of nowhere on that thing.'],
  slow:['In your own time.','Mind yourself, pal.','I can wait. I\u2019ve nowhere to be, apparently.'],
  tram:['It\u2019s on rails, son. It was never going to swerve.','Forty tonnes, and you pick an argument with it.']},
  RAILS='Tram rails. Cross them square.',RAIL='The rail took your front wheel.',KERB='Kerb. Slower, or at an angle.',LYING='Your bike\u2019s lying where it fell. Go and pick it up.';
const jolt=v=>{X.shake=Math.max(X.shake||0,SV.set.shake?v:v*.2)},Q={x:0,z:0},RS=[1,-1];let flashN=0,talk=null,lastSaid='';
// what a vehicle costs you on foot, by the speed it met you at (metres a second)
export const cost=v=>v<2.4?0:75*Math.pow((v-2.4)/11,1.6);
// and what coming off the bike costs
export const tumble=v=>v<3.6?3:4+62*Math.pow((v-3.6)/9.8,1.4);
function hurt(d){PL.hp=Math.max(0,PL.hp-soak(d));PL.hurt=1;flashN=3}
function note(why,v,d){BUMP.last={why,mph:+(v*MPH).toFixed(1),hp:+d.toFixed(1),x:PL.x,z:PL.z,t:X.t,thrown:0,bike:0};BUMP.n++}
// down on the road for a moment: thrown, lying there, getting up. Nothing else can hit you till you are on your feet
function flat(T,fs){PL.flat=PL.flatT=T;PL.fs=fs;PL.stun=T;PL.safe=T+.6;if(BUMP.drop)BUMP.drop()}
// something on wheels has hit you. v: how fast it closed on you; dx,dz: the way it was going
export function struck(v,dx,dz){if(PL.down>0||PL.flat>0||PL.crash>X.t||PL.safe>0)return false;PL.crash=X.t+1.5;
  if(v<2.4){if(!BK.on){PL.vx+=dx*1.6;PL.vz+=dz*1.6}return true}
  S.hit(0,1);S.clatter();if(BK.on){spill(v,dx,dz,'car');return true}
  const d=cost(v);note('foot',v,d);hurt(d);jolt(Math.min(.9,.25+v*.05));PL.vx+=dx*v*.9;PL.vz+=dz*v*.9;PL.fs=-Math.sin(PL.yaw)*dx-Math.cos(PL.yaw)*dz>0?1:-1;
  if(PL.hp<=0)BUMP.floored('car');else if(v>=5.4)flat(2.3+Math.min(1.2,(v-5.4)*.15),PL.fs);else PL.stun=Math.max(PL.stun||0,.4);return true}
// off the bike. v: the speed that counts; ux,uz: the way you are thrown; why: wall, kerb, man (over the bars), car, rail, hit (off the side)
export function spill(v,ux,uz,why){if(!BK.on)return;const sy=Math.sin(BK.yaw),cy=Math.cos(BK.yaw),fx=-sy,fz=-cy,front=why==='wall'||why==='kerb'||why==='man',sp=Math.max(0,BK.v,front?v:0),lat=-ux*cy+uz*sy;
  BK.on=false;S.rideSound(0,1,0,0);S.fall(0);S.clatter();
  // the bike goes down on the side it was pushed to, or the side it was leaning, and slides on with what speed it had
  BK.dn=Math.abs(lat)>.25?(lat>0?-1:1):BK.lean<-.02?-1:BK.lean>.02?1:R()<.5?-1:1;BK.dnT=X.t;const kb=why==='wall'?-.12:why==='car'?.35:.55;
  BK.sx=fx*sp*kb+(front?0:ux*v*.5);BK.sz=fz*sp*kb+(front?0:uz*v*.5);BK.v=0;BK.spin=(R()-.5)*2.4+BK.dn*1.1;
  // you: over the bars if something stopped the front wheel, off the side if it came from the side
  Q.x=BK.x;Q.z=BK.z;pushOut(Q,.5);if(inside(Q.x,Q.z)){Q.x=BK.x;Q.z=BK.z}PL.x=Q.x;PL.z=Q.z;PL.fy=undefined;const k=front?(why==='wall'?.35:.7):.45,t=front?0:Math.max(2.5,v*.8);
  PL.vx=fx*sp*k+ux*t;PL.vz=fz*sp*k+uz*t;if(front)PL.over=.8;{const q=SV.set.shake?1:.25;PL.kp=(PL.kp||0)-(front?.2:.06)*q;PL.ky=(PL.ky||0)+(front?0:lat>0?.2:-.2)*q}
  /* the first few of all are cheap: nobody can ride it yet. After that they cost what they cost */const n=SV.falls||0,d=tumble(v)*(n<FEEL.bike.soft?FEEL.bike.softCost:1);if(n<FEEL.bike.soft)SV.falls=n+1;note(why,v,d);BUMP.last.bike=1;hurt(d);jolt(.8);if(PL.hp<=0){PL.fs=front?1:-1;BUMP.floored('car')}else flat(FEEL.bike.lie+Math.min(1,v*FEEL.bike.lieMore),front?1:-1)}
// B. Lying on the road: no. The bike lying a few steps off: walk over and pick it up. Out of sight or a minute gone: it comes to you as it always did
export function pickUp(){if(PL.flat>0)return true;if(!BK.dn||BK.on)return false;const d=Math.hypot(BK.x-PL.x,BK.z-PL.z);
  if(d>FEEL.bike.pick&&d<45&&X.t-(BK.dnT||0)<60&&X.mine!==false){nag(LYING,1,3);return true}BK.dn=0;BK.lean=0;BK.sx=BK.sz=0;BK.yaw=PL.yaw;BK.y=footY(BK.x,BK.z);return false}
// over an edge you fall; in the air you keep your own height, whatever the ground does under you
function fallen(ox,oz,dt){if(!(dt>0)||W.room||PL.fy===undefined)return;const y=footY(PL.x,PL.z),d=footY(ox,oz)-y,v=Math.hypot(PL.vx,PL.vz);let up=0;
  // a step of up to .6 is taken in the knees (the rows of a stand are .22 to .58). Steeper than 53 degrees both behind and in front is no step: there is nothing to stand on
  if(PL.jy>0)up=Math.max(1e-4,PL.jy+d)-PL.jy;
  else if(v>.6&&d>.02){const a=PL.vx/v*.15,b=PL.vz/v*.15;if(d>.6||footY(PL.x-a,PL.z-b)-y>.2&&y-footY(PL.x+a,PL.z+b)>.2){up=d;PL.jv=0}}
  if(up){PL.jy=(PL.jy||0)+up;PL.fy-=up}
  if(PL.jy>0)PL.fv=PL.jv;else{if(PL.fv<-5){jolt(.35);S.fall(0)}PL.fv=0}}
// what stops you takes your speed as well: nobody walks on the spot against a wall
export function halted(ox,oz,dt){fallen(ox,oz,dt);if(!(dt>0))return;if(PL.dash>0){/* a quick step ends standing: what is left of it is not carried on, or its length hangs on the screen */if(PL.dash<=dt)PL.vx=PL.vz=0;return}const ax=(PL.x-ox)/dt,az=(PL.z-oz)/dt;if(ax*ax+az*az<PL.vx*PL.vx+PL.vz*PL.vz){PL.vx=ax;PL.vz=az}}
// a hill is felt on foot: a tenth slower up a steep one, a touch quicker down. Not while a job is on: its times and its chases stay as they are
export function climb(dt){const v=Math.hypot(PL.vx,PL.vz);let g=0;if(v>.5&&!W.room&&!X.job&&!(PL.jy>0)){const a=PL.vx/v*1.5,b=PL.vz/v*1.5;g=(footY(PL.x+a,PL.z+b)-footY(PL.x-a,PL.z-b))/3}
  PL.gr=(PL.gr||0)+(g-(PL.gr||0))*(1-Math.exp(-dt*1.5));return Math.max(.9,Math.min(1.04,1-1.2*PL.gr))}
// at the water's edge you keep the part of the step that runs along the bank: which way the water lies is asked in a ring round you
export function bank(q,ox,oz){let nx=0,nz=0;for(let i=0;i<16;i++){const a=i*.3927,x=Math.cos(a),z=Math.sin(a);for(const r of[.7,1.4])if(W.wet(ox+x*r,oz+z*r)){nx+=x;nz+=z}}
  const l=Math.hypot(nx,nz);let tx=q.x-ox,tz=q.z-oz,mx=0,mz=0;const r=Math.hypot(PL.vx,PL.vz)/(Math.hypot(tx,tz)||1);if(l>.1){nx/=l;nz/=l;const k=Math.max(0,tx*nx+tz*nz);tx-=nx*k;tz-=nz*k}
  const L=Math.hypot(tx,tz),dry=(x,z)=>!W.wet(ox+x,oz+z),X=Math.sign(tx)*L,Z=Math.sign(tz)*L,f=Math.abs(tx)>=Math.abs(tz);
  if(dry(tx,tz)){mx=tx;mz=tz}else if(f&&dry(X,0))mx=X;else if(dry(0,Z)&&Z)mz=Z;else if(dry(X,0))mx=X;
  /* the speed you keep is the speed along the bank, not along the side of a square of the map */PL.vx=tx*r*.9999;PL.vz=tz*r*.9999;q.x=ox+mx;q.z=oz+mz;go(q,ox,oz,.36);if(W.wet(q.x,q.z)){q.x=ox;q.z=oz}}
// the driver: stops dead, and once he has stopped, says his piece. cv: how fast he met you
export function driver(c,cv){c.stop=Math.max(c.stop||0,cv<2.4?1.6:3.6+R()*1.4);const b=c.box,w=c.who||(c.who={x:0,z:0,stay:1,tall:1});w.x=b.x+b.ux*(b.l+.5);w.z=b.z+b.uz*(b.l+.5);w.tall=c.b?1.25:.82;
  say(w,cv<2.4?'slow':BUMP.last&&BUMP.last.t===X.t&&BUMP.last.bike?'bike':c.b?'bus':c.cab?'cab':'car')}
export function say(w,k){const l=SAID[k]||SAID.car;let t=l[Math.floor(R()*l.length)];if(t===lastSaid)t=l[(l.indexOf(t)+1)%l.length];lastSaid=t;w.stay=1;talk={w,t,in:k==='slow'?.3:1}}
// tram rails, laid flush in the road, each .7175 either side of the middle of its track
let kerbT=-9,RM=null,RG=null,F0x=0,F0z=0,F0t=-9,rat=0,ratOff=0,tick=0;
function railGrid(){RM=W.map;RG=new Map();for(const r of W.map&&W.map.rails||[]){if(r.k!=='tram')continue;const l=r.l;for(let i=0;i+3<l.length;i+=2){const ax=l[i],az=l[i+1],bx=l[i+2],bz=l[i+3],L=Math.hypot(bx-ax,bz-az);if(L<.01)continue;const n=Math.ceil(L/4);let last=null;
  for(let j=0;j<=n;j++){const k=Math.floor((ax+(bx-ax)*j/n)/8)*4096+Math.floor((az+(bz-az)*j/n)/8);if(k===last)continue;last=k;let a=RG.get(k);if(!a)RG.set(k,a=[]);a.push(ax,az,(bx-ax)/L,(bz-az)/L,L)}}}}
// the front wheel. A rail crossed at less than about twenty degrees, faster than a walk, has it. It rattles first
function rails(dt,x,z,fx,fz,v){if(RM!==W.map)railGrid();if(!RG.size)return 0;let near=0;const cx=Math.floor(x/8),cz=Math.floor(z/8);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=RG.get((cx+i)*4096+cz+j);if(!a)continue;for(let n=0;n<a.length;n+=5){const ax=a[n],az=a[n+1],ux=a[n+2],uz=a[n+3],t=(x-ax)*ux+(z-az)*uz;if(t<0||t>a[n+4])continue;const q=-(x-ax)*uz+(z-az)*ux;if(Math.abs(q)>1.2||Math.abs(fx*uz-fz*ux)>.342)continue;const q0=-(F0x-ax)*uz+(F0z-az)*ux;
    for(const s of RS){const e=q-s*.7175,e0=q0-s*.7175;if(Math.abs(e)<.3)near=1;if(e*e0<0&&rat>.1&&cell(x,z)===1){const sd=e>e0?1:-1,tx=fx*.75-uz*sd*.66,tz=fz*.75+ux*sd*.66;rat=0;nag(RAIL,1,6);spill(v*.75,tx,tz,'rail');return 1}}}}
  if(near&&cell(x,z)===1){if((tick-=dt)<=0){tick=.085;S.step();jolt(.13)}rat+=dt;ratOff=.3;BK.wob=1;nag(RAILS,0,14)}else if((ratOff-=dt)<=0)rat=0;return 0}
// how far along the way you are going (from 1.2 behind to 1.2 ahead of x,z) the ground steps up; 9 if it does not
// (a kerb is a short ramp, not a cliff, so the rise is taken over the last 30 cm)
const rise=(x,z,dx,dz)=>footY(x,z)-footY(x-dx*.3,z-dz*.3),edge=(x,z,dx,dz)=>{for(let s=-1.2;s<1.25;s+=.1)if(rise(x+dx*s,z+dz*s,dx,dz)>.075)return s;return 9};
// on the bike, every frame: a kerb met square-on at speed, and the rails
function hazards(dt){if(BK.jy>.04){F0t=-9;return}const sy=Math.sin(BK.yaw),cy=Math.cos(BK.yaw),fx=-sy,fz=-cy,x=BK.x+fx*.5,z=BK.z+fz*.5,v=BK.v,tr=Math.hypot(x-F0x,z-F0z);let done=0;
  if(X.t-F0t<.2&&tr<1.5&&tr>.001){if(v>5.4){const n=Math.ceil(tr/.1);for(let i=1;i<=n;i++){const px=F0x+(x-F0x)*i/n,pz=F0z+(z-F0z)*i/n,up=rise(px,pz,fx,fz);
      if(up>.075&&up<.3){// square-on: a metre to either side the kerb comes at very nearly the same moment
        const a=edge(px-cy,pz+sy,fx,fz),b=edge(px+cy,pz-sy,fx,fz);if(a<9&&b<9&&Math.abs(a-b)<.95){nag(KERB,1,6);done=1;/* over the bars only at a sprint; at an ordinary pace it is a hard bump, and most of your speed */if(v>FEEL.bike.kerb)spill(v*.8,fx,fz,'kerb');else if(X.t-kerbT>.7){kerbT=X.t;BK.v*=FEEL.bike.kerbKeep;BK.wob=1;jolt(.28);S.step()}break}}}}
    if(!done&&v>2.2)rails(dt,x,z,fx,fz,v)}
  F0x=x;F0z=z;F0t=X.t}
// every frame, first thing. True while you are lying in the road and have no say in where you go
export function bumpTick(dt){
  if(flashN>0&&--flashN===0&&!SV.set.calm){const d=document.querySelector('#bars [data-k="hp"]');if(d&&d.animate)d.animate([{filter:'brightness(2.8)',transform:'scale(1.12)'},{filter:'brightness(1)',transform:'scale(1)'}],{duration:520})}
  if(talk&&(talk.in-=dt)<=0){bubble(talk.w,talk.t,3.4);talk=null}
  if(BK.dn){if(BK.on)BK.dn=0;else{const sp=Math.hypot(BK.sx,BK.sz);if(sp>.05){const k=Math.max(0,1-6.5*dt/sp);Q.x=BK.x+BK.sx*dt;Q.z=BK.z+BK.sz*dt;pushOut(Q,.45);
        if(inside(Q.x,Q.z)||cell(Q.x,Q.z)===2||W.wet&&W.wet(Q.x,Q.z))BK.sx=BK.sz=0;else{BK.x=Q.x;BK.z=Q.z;BK.sx*=k;BK.sz*=k;BK.yaw+=BK.spin*dt*Math.min(1,sp/4);BK.roll+=sp*dt*.6;if(BUMP.last)BUMP.last.bikeSlid=+Math.hypot(BK.x-BUMP.last.x,BK.z-BUMP.last.z).toFixed(2)}}
      BK.lean+=(BK.dn*1.44-BK.lean)*Math.min(1,dt*8);BK.steer+=(BK.dn*.5-BK.steer)*Math.min(1,dt*6);BK.pitch*=1-Math.min(1,dt*5);BK.y=footY(BK.x,BK.z)+Math.abs(Math.sin(BK.lean))*.045}}
  if(PL.flat>0||PL.down>0){const sp=Math.hypot(PL.vx,PL.vz);if(sp>.02){const k=Math.max(0,1-8.5*dt/sp),ox=PL.x,oz=PL.z;Q.x=ox+PL.vx*dt;Q.z=oz+PL.vz*dt;go(Q,ox,oz,.36);if(W.wet&&W.wet(Q.x,Q.z)&&!W.wet(ox,oz)){Q.x=ox;Q.z=oz}PL.x=Q.x;PL.z=Q.z;PL.vx*=k;PL.vz*=k}
    if(BUMP.last&&X.t-BUMP.last.t<6)BUMP.last.thrown=+Math.hypot(PL.x-BUMP.last.x,PL.z-BUMP.last.z).toFixed(2);
    if(PL.down>0){PL.flat=0;return false}PL.flat=Math.max(0,PL.flat-dt);if(PL.flat<=0){PL.vx=PL.vz=0;PL.fs=0}return PL.flat>0}
  if(BK.on)hazards(dt);return false}
// the tram and the traffic reach this through the world, so neither has to know about the other
W.bump={struck,driver,say};
