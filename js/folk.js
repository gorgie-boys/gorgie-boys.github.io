// Everybody who is just out and about: on their own or in twos and threes, along the pavements, over the crossings, at the bus stop, outside the pub, on a bench.
// Far away they are part of the crowd (crowd.js); whoever comes within a few steps of you gets a full body until you have passed.
import {PL,X,fans,folk,cl,R,pick,turn} from './state.js';
import {W,H,cell,pushOut} from './world.js';
import {T as TILE} from './tile.js';
import {Person,ready,isFem} from './people.js';
import {Mob,clubLook,legOf,DRESS,free,take} from './crowd.js';
import {speak,clear} from './say.js';
import {BK} from './bike.js';
import * as K from './walk.js';
import {FEW} from './few.js';
import {keepOff} from './shut.js';
import {onEsplanade} from './castle.js';
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// The ground under somebody's feet. (footY also climbs up beside low garden walls so that you can step over them; people who only stand there would float.)
export const ground=(x,z)=>{const d=W.deck&&W.deck(x,z);return d!==undefined?d:H(x,z)-(cell(x,z)===1?.12:0)};
/* ---------- faces and clothes ---------- */
const EVERY=['Female_Adult_05','Male_Adult_02','Female_Adult_09','Male_Adult_07','Female_Adult_14','Male_Adult_12','Female_Adult_07','Business_Male_07','Female_Adult_15','Male_Adult_08','Female_Adult_01','Delivery_Male_01','Female_Adult_11','Male_Adult_04','Business_Female_03','Male_Adult_17','Female_Adult_08','Male_Adult_01','Female_Adult_03'];
let FOLK=[];export const faces=()=>{if(FOLK.length)return FOLK;let h=7;for(const c of TILE.k)h=(h*31+c.charCodeAt(0))%9973;const n=EVERY.length;return FOLK=[...Array(TILE.k==='castle'||TILE.k==='3_-2'?FEW.fest:FEW.faces)].map((_,i)=>EVERY[(h+i*(h%2?1:n-1))%n])};
// patterns a new colour would spoil, and hair that is right as it is
const OWN=/Female_Adult_03|Business_(Male|Female_02)/,HAIR0=/Male_Adult_(04|12|20)|Female_Adult_(11|14|12)|Business_Female_02|Delivery/;
const TOP=[[.020,.030,.065],[.030,.032,.036],[.012,.012,.014],[.14,.14,.15],[.34,.34,.35],[.075,.08,.038],[.26,.20,.115],[.07,.12,.21],[.125,.020,.030],[.022,.065,.042],[.36,.215,.045],[.56,.53,.47],[.38,.20,.19],[.03,.115,.125],[.23,.075,.030],[.21,.32,.46],[.045,.045,.05],[.018,.022,.03]],
 LEG=[[.034,.045,.076],[.014,.014,.016],[.045,.047,.052],[.072,.095,.142],[.022,.026,.042],[.20,.155,.09],[.10,.10,.105],[.040,.050,.078]],HAIR=[[.018,.012,.008],[.045,.022,.010],[.10,.05,.02],[.24,.13,.05],[.30,.17,.065],[.17,.055,.015],[.012,.010,.010],[.30,.29,.28]];
export function dressed(n){if(DRESS.test(n)){const t=R()<.7?pick(TOP.slice(0,11)):pick(TOP),on=R()<.8?.93:0;return{a:t,am:on,b:t,bot:t,bm:on,hair:pick(HAIR),hm:HAIR0.test(n)?0:.45+R()*.4,pat:n==='Business_Female_03'?4:3,sc:0}}const own=OWN.test(n)||R()<.28,t=pick(TOP);return{a:t,am:own?0:.80+R()*.17,b:t,bot:pick(LEG),bm:OWN.test(n)||own&&n==='Delivery_Male_01'||R()<.35?0:.9,hair:pick(HAIR),hm:HAIR0.test(n)?0:.45+R()*.4,pat:0,sc:0}}
// match-goers: near half of them in maroon, the rest in dark coats, one in three with a scarf
const DARK=['Male_Adult_07','Male_Adult_04','Female_Adult_09','Female_Adult_07','Male_Adult_09','Male_Adult_20','Male_Adult_11','Female_Adult_14'];
export function fanLook(n){const c=clubLook('hearts'),top=!DARK.includes(n)||R()<.4;return{...c,am:top?1:0,sc:R()<.45||!top?1:0,bot:pick(LEG),bm:OWN.test(n)?0:.85}}
// whoever has not been seen near here
function face(x,z,l){let f=(l||faces()).filter(n=>ready(n)&&free(n));if(!f.length)f=faces().filter(n=>ready(n)&&free(n));if(!f.length)return'Male_Adult_06';let b=null,bd=-1;for(let i=0;i<5;i++){let n=pick(f);if(OWN.test(n)&&R()<.5)n=pick(f);let d=60;for(const o of folk)if(o.name===n)d=Math.min(d,Math.hypot(o.x-x,o.z-z));if(d>bd){bd=d;b=n}}return b}
/* ---------- full bodies, lent to whoever is close ---------- */
const pool=[];let made=0;const HERE=FEW.near,OUT=13;
function lend(w){const m=w.m,t=w.team==='hearts'?'hearts':null,top=!!m.look.am;let i=pool.findIndex(p=>p.name===w.name&&p.team===t&&(!t||p.top===top)),p;if(i>=0)p=pool.splice(i,1)[0];else{if(made||!ready(w.name))return;made=1;p=new Person(w.name,t,X.scene,t?top:true,false,m.look);p.top=top}
  p.sh=1;p.cold=t?!m.look.sc:undefined;p.root.visible=true;p.take(m,legOf(w.name));m.p=p;w.p=p;p.stag=w.q.stag;w.show()}
function back(w){const p=w.p;if(p.stub)return;w.p=w.q;w.q.stag=0;w.m.p=null;p.root.visible=false;pool.push(p);if(pool.length>FEW.spare)pool.shift().dispose()}
/* ---------- somebody ---------- */
let T=0,wt=0,want=0,px=1e9,pz=1e9,walks=null,fresh=1,since=0;let about=[],fight=null,clk=0;const me={x:0,z:0,sp:0,yaw:0,big:.12};
// what a day may add: a share of the people who are all going to one place, and more places to stand
export const day={share:0,goal:null,gate:null,from:null,rings:[]},more=[];
export const isFresh=()=>fresh;
export class Walker{
  constructor(k,o={}){const t=this.team=o.team||'folk';this.x=k.x;this.z=k.z;take(this.name=o.name||face(k.x,k.z,o.from));const m=this.m=new Mob(this.name,{pop:!fresh,look:o.look||(o.own?undefined:t==='hearts'?fanLook(this.name):dressed(this.name))});if(o.style)m.style=o.style;
    this.yaw=this.ty=o.yaw??R()*6.28;this.sp=this.v=this.want=this.fear=this.wu=this.gawk=this.bump=this.hy=0;this.a={x:0,z:0};this.state='walk';this.net=o.net;this.pal=o.pal;this.i=o.i||0;this.side=R()<.5?1:-1;this.rest=o.rest||0;this.does=o.does||'idle';this.act=o.act;this.pace=o.pace||(m.f?1.06+R()*.3:m.style==='cool'?.95+R()*.2:1.2+R()*.3)*(o.slow||1);this.nosy=R()<.6;this.idle=8+R()*40;this.goal=o.goal;this.lift=o.lift||0;this.fixed=o.fixed;this.stay=o.stay;
    this.tall=m.sc;this.p=this.q={stag:0,stub:1,fall:0,g:{scale:{x:m.sc*.01}}};this.d=gap(this,PL);this.way=o.way||null;if(this.way)this.o=this.lane(this.way);folk.push(this)}
  say(k,i){speak(this,k,i)}
  // people here keep to the left, more or less; two abreast need the middle
  lane(y){const s=y.s,i=cl(Math.round(y.u),0,s.n-1),l=(s.z[Math.min(i+1,s.n-1)]-s.z[Math.max(i-1,0)])*y.dir*s.nx[i]-(s.x[Math.min(i+1,s.n-1)]-s.x[Math.max(i-1,0)])*y.dir*s.nz[i];const g=Math.sign(l||1),h=s.h[i],n=this.co||1,o=Math.max(0,h-.35*(Math.min(n,3)-1))*g*(this.goal?R()*1.7-.7:.1+R()*.75);return n>1&&h>.3?o-(n===2?.35*this.side*g:0):o}
  // where is the nearest pavement?
  join(far=30){const y=K.locate(this.x,this.z,far);if(!y){if(this.d>30)this.gone=1;else{this.rest=5;this.does='lookabout'}return}this.way={s:y.s,u:y.u,dir:R()<.5?1:-1};if(this.goal)this.head();this.o=this.lane(this.way)}
  // which way is the ground from here?
  head(){const y=this.way,s=y.s,g=this.goal;if(g.s===s){y.dir=g.u>y.u?1:-1;return}let a=0,b=0;for(let i=0;i<s.n-1;i++)i<y.u?a+=s.d[i]:b+=s.d[i];y.dir=b+s.E[1].D<a+s.E[0].D?1:-1}
  along(pace){const y=this.way;if(!y)return this.join();let tx,tz;const L=1.2+pace*.55;
    if(!y.l){const s=y.s,i=cl(Math.floor(y.u),0,s.n-2),ex=s.x[i+1]-s.x[i],ez=s.z[i+1]-s.z[i],t=((this.x-s.x[i])*ex+(this.z-s.z[i])*ez)/s.d[i]/s.d[i];y.u=cl(i+cl(t,-1,2),0,s.n-1);
      for(const c of s.xs){const g=(c[0]-y.u)*y.dir*2.4;if(g>-.3&&g<1.6&&y.seen!==c[1]){y.seen=c[1];const x=c[1],B=c[2]?x.A:x.B;if(this.goal?K.far(B.s,B.u,this.goal)+x.L+9<K.far(s,y.u,this.goal)-1:R()<.2&&!this.fear){const a=c[2]?x.b:x.a,b=c[2]?x.a:x.b,q=c[2]?-1:1,P=K.spot(B.s,B.u,0);y.l={p:[[a[0]-x.ux*q*.75,a[1]-x.uz*q*.75],[b[0]+x.ux*q*.8,b[1]+x.uz*q*.8],[P.x,P.z]],i:0,x,s:B.s,u:B.u,dir:R()<.5?1:-1,k:'x'};break}}}
      if(this.goal&&this.goal.s===s&&Math.abs(this.goal.u-y.u)<1.5&&day.gate)for(const f of this.grp||[this]){if(f.gone)continue;f.pal=null;f.way={s,u:y.u,dir:y.dir,l:day.gate(f)};f.o=0}if(this.way!==y)return;
      const e=(y.dir>0?s.n-1-y.u:y.u)*2.4;if(!y.l&&e<.7){const E=s.E[y.dir>0?1:0],n=K.after(E,this.goal);if(n)y.l={p:[[n.t.x,n.t.z]],i:0,s:n.t.s,u:n.t.e?n.t.s.n-1:0,dir:n.t.e?-1:1,k:n.k,from:[this.x,this.z]};else{y.dir*=-1;this.o=this.lane(y)}}
      if(!y.l){const P=K.spot(s,y.u+y.dir*L/s.d[i],this.o);tx=P.x;tz=P.z;this.room=P.h;this.road=0;let sk=0;for(const c of day.rings){const dx=tx-c.x,dz=tz-c.z,e=c.r+3;if(dx*dx+dz*dz>e*e)continue;const a=dx*P.tx+dz*P.tz,b=dx*P.nx+dz*P.nz,h=c.r*Math.sqrt(Math.max(0,1-a*a/e/e));if(this.rc!==c){this.rc=c;this.rs=Math.abs(b)>.5?Math.sign(b):this.side}if(b*this.rs<h){tx+=P.nx*(h*this.rs-b);tz+=P.nz*(h*this.rs-b);sk=1}}if(!sk&&!s.open){const lo=(this.x-s.x[i])*s.nx[i]+(this.z-s.z[i])*s.nz[i],h=P.h+.2;if(lo>h||lo<-h){const k=(lo>0?lo-h:lo+h)*.25;this.x-=s.nx[i]*k;this.z-=s.nz[i]*k}}}}
    if(y.l){const l=y.l,p=l.p[l.i];tx=p[0];tz=p[1];const d=Math.hypot(tx-this.x,tz-this.z);this.room=.9;
      // wait at the kerb till it is your turn
      if(l.k==='x'&&l.i===0&&d<.8){l.x.t=clk+.6;l.w=(l.w||0)+1/60;if(!K.mayCross(l.x)&&l.w<40){this.want=0;const b=l.p[1];this.ty=Math.atan2(b[0]-this.x,b[1]-this.z);this.does='wait';this.wait=1;return}this.wait=0;l.i=1;this.road=1;return this.along(pace)}
      if(l.k==='x'&&l.i===1){l.x.t=clk+.6;pace=Math.max(pace,1.3)}
      if(l.k==='m'&&!l.ok){l.w=(l.w||0)+1/60;if(l.w<7&&!this.fear&&!K.quiet(this.x,this.z,tx,tz)){this.want=0;this.ty=Math.atan2(tx-this.x,tz-this.z);this.does='wait';return}l.ok=1;this.road=1}
      if(l.k==='g'&&l.i===l.p.length-1&&d<1.1){this.m.out=1;this.shy=1}if(d<(l.k==='g'?.35:.75)){if(++l.i>=l.p.length){if(l.k==='g'){this.gone=1;l.i--;return}y.s=l.s;y.u=l.u;y.dir=l.dir;y.l=null;y.seen=l.x;this.road=0;if(this.goal)this.head();this.o=this.lane(y)}else if(l.i===2)this.road=0}}
    this.ty=Math.atan2(tx-this.x,tz-this.z);this.want=pace}
  // beside whoever you are out with; behind them where it is narrow; round them when they stop
  follow(l){const j=this.i,sd=this.side,s=Math.sin(l.yaw),c=Math.cos(l.yaw);let off=(j===2?-1:1)*.70*(l.side)*(j===3?.4:1),bk=j===3?1:0;const still=l.want<.1&&l.sp<.3&&!l.wait;
    if(still){const a=(j===1?0:j===2?.95:-.95),r=.92;off=Math.sin(a)*r;bk=-Math.cos(a)*r}else if((l.room||1)<(j===2?1.2:.55)||this.nar>clk){off=.14*sd;bk=.95*j}
    if(!still&&this.d<50&&!(this.nc>clk)){this.nc=clk+.4;const X1=l.x+c*off-s*bk,Z1=l.z-s*off-c*bk;if(cell(X1,Z1)!==1&&K.wall(X1,Z1))this.nar=clk+2.4}
    const tx=l.x+c*off-s*bk-this.x,tz=l.z-s*off-c*bk-this.z,L=Math.hypot(tx,tz);this.road=l.road;if(L>9&&this.d>25){this.x+=tx;this.z+=tz;return}
    if(still){if(L>.3){this.ty=Math.atan2(tx,tz);this.want=cl(L*1.4,.35,1.5)}else{this.want=0;this.ty=Math.atan2(l.x-this.x,l.z-this.z);if(!(this.ch>clk)){this.ch=clk+4+R()*6;this.does=l.act||pick(['chat','talk','idle','stand','laugh'])}}return}
    if(l.wait&&L<.5){this.want=0;this.ty=l.yaw;this.does='idle';return}
    const a=tx*s+tz*c;this.want=cl(l.sp+a*1.5,L>1?.9:.2,l.sp*1.35+.45);this.ty=Math.atan2(tx+s*1.5,tz+c*1.5)}
  // round each other, you, and anybody standing about
  dodge(){const s=Math.sin(this.yaw),c=Math.cos(this.yaw),gr=this.pal||this;let st=0,k=1;for(const p of about){if(p===this||p===gr||p.pal===gr)continue;const rx=p.x-this.x,rz=p.z-this.z,a=rx*s+rz*c;if(a<-.1||a>3.3)continue;const b=rx*c-rz*s,w=.6+(p.big||0);if(b>w||b<-w)continue;if(a>.7&&this.sp-(p.sp||0)*Math.cos((p.yaw||0)-this.yaw)<.2)continue;st+=(b>.04?-1:1)*(1-a/3.4)*(1-Math.abs(b)/w*.55);if(a<.7&&Math.abs(b)<.36)k=.2}
    if(st){this.ty=this.yaw+turn(this.ty,this.yaw)*.5+cl(st*1.25,-.95,.95);this.want*=k}}
  think(dt){const d=this.d;this.wait=0;
    if(this.fear>0){this.fear-=dt;const y=this.way;if(y&&!y.l&&!this.fled){this.fled=1;const P=K.spot(y.s,y.u,0);y.dir=(P.tx*(this.x-PL.x)+P.tz*(this.z-PL.z))>0?1:-1}this.pal=null;this.fixed=0;this.along(3.1);return}this.fled=0;
    if(this.gawk>0){this.gawk-=dt;this.want=0;this.ty=Math.atan2(PL.x-this.x,PL.z-this.z);return}
    if(this.rest>0){this.rest-=dt;this.want=0;if(this.stand&&!(this.ch>clk)){this.ch=clk+6+R()*9;this.does=pick(this.stand)}if(this.rest<=0&&!this.stay){this.fixed=0;this.lift=0;this.act=null;if(this.sat){this.sat=0;this.x+=Math.sin(this.yaw)*.5;this.z+=Math.cos(this.yaw)*.5}}return}
    const l=this.pal;if(l&&!l.gone&&l.fear<=0)this.follow(l);else{if(l)this.pal=null;this.along(this.pace);
      // now and then somebody stops: a message, a look in a window, a word with a friend
      if((this.idle-=dt)<0&&!this.goal){this.idle=22+R()*50;const y=this.way;if(y&&!y.l&&R()<.6&&d>7){const P=K.spot(y.s,y.u,9);this.rest=keepOff(this.x,this.z)?0:6+R()*10;this.does=pick(TILE.k==='castle'||TILE.k==='2_-1'?['photo','lookabout','text','wait','photo']:['text','text','phone','lookabout','wait','stand']);this.ty=Math.atan2(-P.nx,-P.nz)+(R()-.5)*1.6+(this.does==='lookabout'?Math.PI:0);this.o=9}}}
    if(this.want>0&&d<46)this.dodge()}
  // what they make of you
  mind(dt){const d=this.d,dx=PL.x-this.x,dz=PL.z-this.z;
    if(d<14&&!this.stay&&(PL.atk<1||fight&&fight.near))this.fear=Math.max(this.fear,4+R()*2);else if(this.fear<=0&&d>=14&&d<34&&(PL.atk<1||fight)&&!(this.g0>clk)&&!this.sat){this.g0=clk+20;if(cell(this.x,this.z)!==1&&R()<(this.goal?.4:.75)){this.gawk=5+R()*6;this.does=pick(['lookabout','wait','stand','photo','phone'])}}
    if(BK.on&&Math.abs(BK.v)>3&&d<1.1&&!(this.cr>X.t)){this.cr=X.t+4;BK.v*=.55;this.p.stag=.7;this.say('bike')}
    if(X.on&&d<9&&this.fear<=0){if(PL.on){if(!(this.g1>clk)&&!this.sat){this.g1=clk+30;const r=R();if(r<.6&&!this.stay&&cell(this.x,this.z)!==1&&!keepOff(this.x,this.z)){this.gawk=4+R()*6;this.does=pick(['wait','lookabout','stand','photo','text'])}else if(r<.8)this.pace*=1.2}if(d<7&&!(this.tut>X.t)&&R()<dt*.25){this.tut=X.t+30;this.say('folk');if(!X.calm)PL.heat=Math.min(100,PL.heat+3)}}else if(d<7&&X.spat>X.t-1.2&&!(this.tut>X.t)&&R()<.6){this.tut=X.t+20;this.say('spit')}}
    // walked into: they say so, and get out of your way
    if(d<.66&&!BK.on){this.bump+=dt;const k=(.66-d)*(this.sat?0:.6);this.x-=dx/d*k;this.z-=dz/d*k;if(this.bump>.22&&!(this.b0>clk)){this.b0=clk+5;this.p.stag=Math.max(this.p.stag,.3);if(X.on)this.say('shove');if(!this.sat&&!this.stay){this.rest=0;this.gawk=0;this.sp=Math.max(this.sp,.8);if(this.way)this.o=-this.o||.6}}}else this.bump=Math.max(0,this.bump-dt);
    // a look at you as you go by; at each other the rest of the time
    let t=0;const r=turn(Math.atan2(dx,dz),this.yaw);if(d<4.6&&this.nosy&&Math.abs(r)<1.35||this.b0>clk+2)t=cl(r,-1.1,1.1);else{const p=this.pal||this.grp&&this.grp[1];if(p&&p.d<30&&gap(p,this)<1.6&&(clk+this.i*2.3)%6.5<3.2)t=cl(turn(Math.atan2(p.x-this.x,p.z-this.z),this.yaw),-1,1)}this.hy+=(t-this.hy)*Math.min(1,dt*5)}
  // just put down: nobody starts inside a pavement table, a bench or the corner of a house
  settle(){this.set=1;if(this.sat||this.stay)return;const q={x:0,z:0},at=(x,z)=>{q.x=x;q.z=z;for(let k=0;k<3;k++)pushOut(q,.3);const a=q.x,b=q.z;pushOut(q,.28);return cell(a,b)!==2&&Math.hypot(q.x-a,q.z-b)<.03};if(at(this.x,this.z)){this.x=q.x;this.z=q.z;return}const a0=R()*6.28;for(const r of[.8,1.4,2.1])for(let k=0;k<8;k++){const x=this.x+Math.sin(a0+k*.785)*r,z=this.z+Math.cos(a0+k*.785)*r;if(cell(x,z)===0&&at(x,z)&&cell(q.x,q.z)===0){this.x=q.x;this.z=q.z;return}}if(unseen(this.x,this.z,Math.hypot(this.x-PL.x,this.z-PL.z)))this.gone=1}
  update(dt){if(!this.set)this.settle();const ox=this.x,oz=this.z,d=this.d=Math.hypot(this.x-PL.x,this.z-PL.z)||.01,m=this.m;this.acc=(this.acc||0)+dt;
    if(this.net)this.round(dt);else{if(d<42||(this.fr=(this.fr||0)+1)%3===0){this.think(this.acc);if(d<36)this.mind(this.acc);this.acc=0}
      const e=turn(this.ty,this.yaw);this.yaw+=cl(e,-dt*3.2,dt*3.2);const v=this.want*(Math.abs(e)>.7?Math.max(.15,Math.cos(e)):1);this.sp+=(v-this.sp)*Math.min(1,dt*4.5);if(this.sp<.02)this.sp=0;this.x+=Math.sin(this.yaw)*this.sp*dt;this.z+=Math.cos(this.yaw)*this.sp*dt}
    if(d<44&&!this.fixed&&(this.sp>.05||d<1)){const q=this.a;q.x=this.x;q.z=this.z;pushOut(q,.3);if(!(cell(q.x,q.z)===2&&cell(ox,oz)!==2)){this.x=q.x;this.z=q.z}else{this.x=ox;this.z=oz}}
    const v=dt?Math.hypot(this.x-ox,this.z-oz)/dt:0;this.v+=(v-this.v)*Math.min(1,dt*9);
    m.go(this.v,this.does||'idle');m.step(dt);m.x=this.x;m.z=this.z;if(d<60||this.y===undefined||this.fr%3===0)this.y=ground(this.x,this.z)+this.lift;m.y=this.y;m.yaw=this.yaw;m.hy=this.hy;
    // stuck behind something
    if(this.want>.5&&this.v<.12){this.stk=(this.stk||0)+dt;if(this.stk>2.5){this.stk=0;if(this.way){this.way.l=null;this.way.dir*=-1;this.o=this.lane(this.way)}if(d>40)this.gone=1}}else this.stk=0;
    if(!this.p.stub){this.show();this.p.hy=this.hy;if(this.p.act[m.k]&&!m.bl&&Math.abs(this.p.act[m.k].time-m.ph)>.12)this.p.act[m.k].time=m.ph;this.p.update(dt);if(this.pose)this.pose(this.p,dt)}else if(this.p.stag>0)this.p.stag=Math.max(0,this.p.stag-dt)}
  show(){const p=this.p,m=this.m;p.play(m.k,m.ts);p.root.position.set(this.x,this.y??ground(this.x,this.z),this.z);p.root.rotation.y=this.yaw}
  // round the castle there are paths of its own
  round(dt){const d=this.d;if(d<14&&(PL.atk<1||fight))this.fear=5;this.fear=Math.max(0,this.fear-dt);const l=this.pal;if(this.fear<=0&&this.rest>0){this.rest-=dt;this.sp*=.8}else if(l&&!l.gone&&this.fear<=0){this.follow(l);const e=turn(this.ty,this.yaw);this.yaw+=cl(e,-dt*3.2,dt*3.2);this.sp+=(this.want-this.sp)*Math.min(1,dt*4.5);this.x+=Math.sin(this.yaw)*this.sp*dt;this.z+=Math.cos(this.yaw)*this.sp*dt}
    else{const n=this.node;this.want=this.fear>0?3.3:this.pace;this.path(dt,this.want);if(this.node!==n&&this.fear<=0&&R()<.14){this.rest=5+R()*9;this.want=0;this.does=pick(['photo','photo','lookabout','wait','text'])}}if(d<36)this.mind(dt)}
  remove(){if(!this.p.stub){const p=this.p;back(this)}this.m.off();this.gone=1;const i=folk.indexOf(this);if(i>=0)folk.splice(i,1)}}
/* ---------- how many, and where they come from ---------- */
export function party(k,n,o={}){const l=[];for(let i=0;i<n;i++){const w=new Walker(k,{...o,look:o.lookOf?o.lookOf():o.look,way:i?null:o.way,pal:l[0],i,slow:n>1?.88:1,name:o.names?o.names[i]:undefined});if(!i)w.co=n;if(!i&&o.way)w.o=w.lane(w.way);if(i){if(o.rest)w.rest=0;const a=l[0].side*(i===2?-1:1)*.7;w.x+=Math.cos(l[0].yaw)*a;w.z-=Math.sin(l[0].yaw)*a;w.yaw=w.ty=l[0].yaw;w.side=l[0].side}l.push(w)}if(n>1)l[0].grp=l;return l}
const howMany=()=>{const r=R();return r<.76?1:r<.94?2:r<.985?3:4};

export function beginFolk(map){K.begin(map);fresh=1;walks=null;W.seats=null}
// every bench in town, and both sides of the tables
const seats=()=>{const l=[];for(const c of W.cars){if(c.dyn)continue;const yaw=Math.atan2(-c.uz,c.ux);if(c.l===.86&&c.w===.26)l.push({x:c.x,z:c.z,yaw,f:.02});else if(c.l===.9&&c.w===.75){l.push({x:c.x+c.uz*-.62*-1,z:c.z+c.ux*-.62*1,yaw,f:0});l.push({x:c.x+c.uz*.62*-1,z:c.z+c.ux*.62,yaw:yaw+Math.PI,f:0})}}return l};
export const castleNet=()=>{const C=W.castle;if(walks||!C||!C.paths.length)return walks;walks=[];const N=(x,z)=>{for(const n of walks)if(Math.hypot(n.x-x,n.z-z)<1.6)return n;const n={x,z,e:[]};walks.push(n);return n};for(const p of C.paths){let q=null;for(const[a,b]of p){const n=N(a+C.o[0],b+C.o[1]);if(q&&q!==n){q.e.push([n,-2.2]);n.e.push([q,-2.2])}q=n}}return walks};
// out of sight, or too far off to be noticed
export const unseen=(x,z,d)=>d>64||d>20&&((x-PL.x)*-Math.sin(PL.yaw)+(z-PL.z)*-Math.cos(PL.yaw)<-4||!clear(x,z,PL.x,PL.z));
let posts=[],pt=0,few=0;
// places to stand and sit: bus stops, pub doors, shop windows, benches
function places(){posts=posts.filter(p=>p.w&&!p.w.gone&&p.w.rest>0);const on=(x,z)=>posts.some(p=>Math.hypot(p.x-x,p.z-z)<.9),put=(k,x,z,yaw,o={})=>{if(Math.hypot(x-PL.x,z-PL.z)<96&&!on(x,z)&&(k==='sit'||cell(x,z)===0)&&!keepOff(x,z))posts.push({k,x,z,yaw,...o})},r=90;for(const f of more)f(put);
  for(const s of W.stopAt||[]){if(Math.hypot(s.x-PL.x,s.z-PL.z)>r||s.k==='t')continue;const y=K.locate(s.x,s.z,5);if(!y)continue;for(const a of[-1.5,.9,2.1,3.2]){const P=K.spot(y.s,y.u+a/2.4,(a*7.3%1)*1.2-.3);put('bus',P.x,P.z,Math.atan2(-P.nx,-P.nz)+(a*3.7%1)*.9)}}
  for(const s of W.shopf||[]){if(s.closed)continue;const p=s.P((s.a+s.z)/2,0,.8);if(Math.hypot(p[0]-PL.x,p[2]-PL.z)>r)continue;const pub=/pub|bar/.test(s.kind||'');const h=Math.abs(Math.floor(p[0]*7+p[2]*13))%10;if(pub)for(const e of[.2,.8]){const c=s.P(s.a+(s.z-s.a)*e,0,1.15);put('pub',c[0],c[2],Math.atan2(s.dx,s.dz),{g:2+h%2})}else if(h<3){const c=s.P(s.a+(s.z-s.a)*(.3+h*.12),0,.95);put('shop',c[0],c[2],Math.atan2(-s.nx,-s.nz)+(h-1)*.3)}}
  for(const b of W.seats||(W.seats=seats())){if(Math.hypot(b.x-PL.x,b.z-PL.z)>r)continue;for(const o of[-.45,.4])put('sit',b.x+Math.cos(b.yaw)*o+Math.sin(b.yaw)*b.f,b.z-Math.sin(b.yaw)*o+Math.cos(b.yaw)*b.f,b.yaw,{lift:b.lift||0})}}
const ACT={bus:['text','wait','stand','text','phone','lookabout','idle'],shop:['lookabout','stand','text','phone','idle'],pub:['drink','talk','laugh','chat','drink'],sit:['sit']};
function stand(p){// a knot of supporters round the pub door
  if(p.k==='pub'&&day.sing&&p.g>1&&Math.abs(Math.floor(p.x*3+p.z))%3<2){const n=4+Math.floor(R()*3),l=[],cx=p.x+Math.sin(p.yaw+1.57)*0,cz=p.z;for(let i=0;i<n;i++){const a=i/n*6.283+R()*.4,r=.75+n*.09,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(cell(x,z)!==0||K.wall(x,z))continue;const w=new Walker({x,z},{team:'hearts',from:day.from,yaw:a+Math.PI+(R()-.5)*.5,rest:90+R()*120,does:'talk'});w.post=p;l.push(w)}if(l.length){p.w=l[0];if(l.length>2)day.knot(l);return l[0]}}
  if(p.k==='meet'||p.k==='steward'||p.k==='police'){const act=pick(p.does),l=party(p,p.g||1,{yaw:p.yaw,team:p.team,from:p.from,names:p.names,look:p.look,own:p.own,rest:p.stay?1e6:50+R()*90,does:act});l.forEach((w,i)=>{w.post=p;w.stand=p.does;if(p.stay)w.stay=w.keep=1;if(!i)return;if(p.k==='police'){w.pal=null;w.rest=1e6;w.x=p.x+Math.cos(p.yaw)*.85;w.z=p.z-Math.sin(p.yaw)*.85;w.yaw=w.ty=p.yaw+.35;w.does=pick(p.does);return}const a=i===1?0:i===2?.95:-.95;w.x=p.x+Math.sin(p.yaw+a)*.95;w.z=p.z+Math.cos(p.yaw+a)*.95;w.yaw=w.ty=Math.atan2(p.x-w.x,p.z-w.z)});return p.w=l[0]}
  const o={yaw:p.yaw,rest:25+R()*70,does:pick(ACT[p.k])};let l;if(p.k==='pub'){l=party(p,p.g,{yaw:p.yaw,rest:40+R()*80,does:'talk'});l.forEach((w,i)=>{if(!i)return;const a=i===1?0:i===2?.95:-.95;w.x=p.x+Math.sin(p.yaw+a)*.92;w.z=p.z+Math.cos(p.yaw+a)*.92;w.yaw=w.ty=Math.atan2(p.x-w.x,p.z-w.z)})}else l=[new Walker(p,o)];const w=l[0];if(p.k==='sit'){w.sat=1;w.fixed=1;w.lift=p.lift||0}p.w=w;w.post=p;return w}
export function folkTick(dt){K.clock.t=clk+=dt;made=0;const jump=Math.hypot(PL.x-px,PL.z-pz)>38;px=PL.x;pz=PL.z;if(jump){fresh=1;T=0;since=clk;wt=0}const inC=X.inCastle&&!onEsplanade(PL.x,PL.z)&&castleNet();
  const done=inC||W.room||K.work(PL.x,PL.z,fresh?120:150,fresh?45:1.6);if(fresh&&!done&&T++<20)wt=0;
  me.x=PL.x;me.z=PL.z;me.sp=Math.hypot(PL.vx,PL.vz);me.yaw=Math.atan2(PL.vx,PL.vz);about=[me];for(const n of X.G&&X.G.npcs||[])if(!n.hide&&n.d<50)about.push(n);for(const l of[folk,fans])for(const f of l)if(f.d<50&&!(f.state==='down'))about.push(f);
  fight=null;for(const f of fans)if(f.state==='chase'&&!f.law&&f.d<26){fight=fight||{near:0};if(f.d<9)fight.near=1}
  if((wt-=dt)<0){wt=1.2;places();const q=X.job&&X.job.g&&X.job.g.t==='quietly',c=inC?22:K.crowdFor(PL.x,PL.z,82);want=Math.min(X.crowd||day.max||FEW.folk,q?12:c*(X.busy||1),fresh?faces().filter(ready).length*(day.max?11:6):999);
    // hardly anybody to be seen from here: the next ones come out of the nearest corner, and somebody far off makes room for them
    let n=0;const sx=-Math.sin(PL.yaw),sz=-Math.cos(PL.yaw),calm=!day.max||K.side(PL.x,PL.z);if(!fresh&&!inC&&calm)for(const f of folk)if(f.d<45&&(f.x-PL.x)*sx+(f.z-PL.z)*sz>f.d*.5&&clear(f.x,f.z,PL.x,PL.z))n++;few=!fresh&&!inC&&calm&&n<Math.min(9,want*.17);
    if(few&&folk.length-folk.filter(f=>f.keep).length>=want-1){let b=null;for(const f of folk)if(f.d>58&&!f.keep&&!f.stay&&!f.post&&(!b||f.d>b.d)&&unseen(f.x,f.z,f.d))b=f;if(b)for(const f of new Set([b,b.pal,...(b.grp||[])]))if(f&&!f.gone&&!f.keep&&f.d>45&&unseen(f.x,f.z,f.d))f.remove()}}
  if(!X.quiet&&!W.room&&faces().some(ready)){for(const p of posts)if(p.must&&!p.w&&(!p.names||p.names.every(ready))){const d=Math.hypot(p.x-PL.x,p.z-PL.z);if(fresh||unseen(p.x,p.z,d))stand(p)}let k=fresh?70:folk.length<want*.5?3:1;const kept=folk.filter(f=>f.keep).length;while(k-->0&&folk.length-kept<want){if(inC){const c=walks.filter(k=>{const d=gap(k,PL);return d<95&&(fresh||unseen(k.x,k.z,d))});if(!c.length)break;const n=pick(c),l=party(n,howMany(),{net:walks});for(const w of l){w.node=n;w.pick()}continue}
      // about three in ten are not going anywhere
      const st=folk.filter(f=>f.post).length,c=st<want*.3?posts.filter(p=>!p.w&&!p.must&&Math.hypot(p.x-PL.x,p.z-PL.z)>5&&(fresh||unseen(p.x,p.z,Math.hypot(p.x-PL.x,p.z-PL.z)))):[];if(c.length&&R()<.45){stand(pick(c));continue}
      if(!K.strips.length)break;let y=null;for(let i=0;i<14&&!y;i++){const c=K.anySpot(PL.x,PL.z,few&&i<10?46:92);if(!c)break;const P=K.spot(c.s,c.u,0),d=Math.hypot(P.x-PL.x,P.z-PL.z);if(d>88||d<(fresh?5:16)||fresh&&d>55&&R()<.5||!(fresh||unseen(P.x,P.z,d)))continue;if(folk.some(f=>Math.hypot(f.x-P.x,f.z-P.z)<(fresh?3.2:7)))continue;const to=P.tx*(PL.x-P.x)+P.tz*(PL.z-P.z)>0?1:-1;y={...c,dir:R()<((d>50||few)&&!fresh?.85:.5)?to:-to,x:P.x,z:P.z,yaw:0};y.yaw=Math.atan2(P.tx*y.dir,P.tz*y.dir)}
      if(!y)break;const fan=day.share&&R()<day.share&&(!day.goal||K.far(y.s,y.u,day.goal)<1e6),l=party(y,fan?1+Math.floor(1+R()*3.2):howMany(),{way:{s:y.s,u:y.u,dir:y.dir},yaw:y.yaw,...(fan?{team:'hearts',from:day.from,goal:day.goal}:{})});if(fan&&day.goal){l[0].head();l[0].yaw=l[0].ty=y.yaw+(l[0].way.dir!==y.dir?Math.PI:0)}for(const w of l)w.sp=w.v=w.pace*.95}
    // a new place may fill up in front of your eyes only for the first moments
    if(done&&X.on&&(folk.length-kept>=want-2&&clk-since>.5&&faces().filter(ready).length>9||clk-since>15))fresh=0}
  for(const f of[...folk]){f.update(dt);if(f.gone||f.d>112)f.remove()}
  if(folk.length-folk.filter(f=>f.keep).length>want+5){let b=null;for(const f of folk)if(!f.stay&&!f.keep&&(!b||f.d>b.d)&&unseen(f.x,f.z,f.d))b=f;if(b)b.remove()}
  // the closest get real bodies
  let n=0;const fx=-Math.sin(PL.yaw),fz=-Math.cos(PL.yaw);for(const f of folk)if(!f.p.stub){const s=(f.x-PL.x)*fx+(f.z-PL.z)*fz;if(f.shy||f.d>OUT+2.5||s<-2.5&&f.d>4)back(f);else n++}
  if(n<HERE){let b=null;for(const f of folk)if(f.p.stub&&!f.shy&&f.d<OUT&&(!b||f.d<b.d)&&((f.x-PL.x)*fx+(f.z-PL.z)*fz>-1.5||f.d<3))b=f;if(b)lend(b)}}
