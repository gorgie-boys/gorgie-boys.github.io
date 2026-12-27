// Everybody who is just out and about: on their own or in twos and threes, along the pavements, over the crossings, at the bus stop, outside the pub, on a bench.
// Far away they are part of the crowd (crowd.js); whoever comes within a few steps of you gets a full body until you have passed.
import {PL,X,fans,folk,cl,R,pick,turn} from './state.js';
import {W,H,cell,pushOut,near as walls,go as walkTo} from './world.js';
import {T as TILE,off} from './tile.js';
import {Person,ready,isFem,CLUB,HOLD} from './people.js';
import {Mob,legOf,DRESS,free,take,hang} from './crowd.js';
import {KIT,prams,dogs,PAD,MOV,COATS} from './carry.js';
import {speak,clear} from './say.js';
import {notice,busy,mild,tut} from './polis.js';
import {BK} from './bike.js';
import {spill} from './bump.js';
import * as K from './walk.js';
import {FEW} from './few.js';
import {keepOff} from './shut.js';
import {onEsplanade} from './castle.js';
import {top as hillTop} from './hill.js';
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// The ground under somebody's feet. (footY also climbs up beside low garden walls so that you can step over them; people who only stand there would float.)
export const ground=(x,z)=>{const d=W.deck&&W.deck(x,z);return d!==undefined?d:H(x,z)-(cell(x,z)===1?.12:0)};
/* ---------- faces and clothes ---------- */
// coats, jackets and hooded tops are every other one, so that any dozen in a row is a fair mix. (Male_Adult_04 stays at home: his curls look like wire. Male_Adult_05 is Big Shug, and there is one of him)
const EVERY=['Female_Adult_09','Male_Adult_08','Male_Adult_07','Female_Adult_05','Male_Adult_12','Female_Adult_07','Male_Adult_02','Female_Adult_14','Male_Adult_17','Female_Adult_01','Business_Male_04','Female_Adult_15','Male_Adult_20','Female_Adult_08','Male_Adult_14','Female_Adult_04','Delivery_Male_01','Female_Adult_11','Male_Adult_13','Business_Female_03','Male_Adult_01','Business_Male_07','Female_Adult_03'];
let FOLK=[];export const faces=()=>{if(FOLK.length)return FOLK;let h=7;for(const c of TILE.k)h=(h*31+c.charCodeAt(0))%9973;const n=EVERY.length;return FOLK=[...Array(TILE.k==='castle'?FEW.fest-1:TILE.k==='3_-2'?FEW.fest:FEW.faces)].map((_,i)=>EVERY[(h+i*(h%2?1:n-1))%n]).filter(n=>n!=='Delivery_Male_01')/* he is the wee man of the films (scenes.js), and there is one of him */};
// patterns a new colour would spoil, and hair that is right as it is
// men with thick loose strands: in the sun they throw hard little shadows on each other, which light hair shows as spots
const LOOSE=/Male_Adult_(02|05|08|09|10)$|Female_Adult_(07|14)/;
const OWN=/Female_Adult_(03|12)|Business_(Male|Female_02)|Male_Adult_13/,HAIR0=/Male_Adult_(01|04|12|20)|Female_Adult_(11|14|12)|Business_Female_02|Delivery/,COAT=/Male_Adult_(05|07|12|14|17|20)$|Female_Adult_(04|07|09|12|14|15)$|Business_/;
// what Edinburgh wears: half of it black, navy, charcoal, dark green and brown; then the quiet colours; now and then something light
const DK=[[.018,.022,.030],[.020,.030,.065],[.030,.032,.036],[.012,.012,.014],[.046,.047,.052],[.050,.054,.030],[.050,.034,.024],[.056,.013,.020],[.020,.044,.034],[.022,.034,.048],[.014,.018,.026]],MD=[[.14,.14,.15],[.07,.12,.21],[.26,.20,.115],[.085,.09,.045],[.22,.075,.032],[.035,.105,.115],[.34,.21,.05],[.32,.18,.17],[.21,.31,.44],[.125,.022,.032],[.16,.11,.07]],LT=[[.34,.34,.35],[.54,.51,.45],[.42,.44,.47]],
 LEG=[[.034,.045,.076],[.014,.014,.016],[.045,.047,.052],[.072,.095,.142],[.022,.026,.042],[.20,.155,.09],[.10,.10,.105],[.040,.050,.078],[.030,.040,.066]],HAIR=[[.018,.012,.008],[.045,.022,.010],[.10,.05,.02],[.24,.13,.05],[.30,.17,.065],[.17,.055,.015],[.012,.010,.010]],GREY=[.30,.29,.28],MAROON=CLUB.hearts.a;
const shade=n=>{const r=R();return n==='Female_Adult_11'?pick(DK):COAT.test(n)?r<.74?pick(DK):r<.96?pick(MD):pick(LT):r<.38?pick(DK):r<.81?pick(MD):pick(LT)},hairOf=n=>LOOSE.test(n)||n==='Male_Adult_17'?pick(HAIR.filter(c=>c[0]<.05)):R()<(isFem(n)?.17:.15)?GREY:pick(HAIR);
export function dressed(n){const t=shade(n),hair=hairOf(n),hm=HAIR0.test(n)?0:.45+R()*.4;if(DRESS.test(n)){const on=R()<.85?.93:0;return{a:t,am:on,b:t,bot:t,bm:on,hair,hm,pat:n==='Business_Female_03'?4:3,sc:0}}const own=OWN.test(n)||R()<.22;return{a:t,am:own?0:.82+R()*.16,b:t,bot:pick(LEG),bm:OWN.test(n)||n==='Male_Adult_14'||own&&n==='Delivery_Male_01'||R()<.35?0:.9,hair,hm,pat:0,sc:0}}
// match-goers: not one in three in a maroon top, the others in what they always wear; most have a scarf, one of three ways
const way=()=>{const r=R();return r<.46?1:r<.82?2:3};
export function fanLook(n){const c=dressed(n);return R()<.30&&!OWN.test(n)&&!DRESS.test(n)?{...c,a:MAROON,b:MAROON,am:1,sc:R()<.35?way():0}:{...c,sc:R()<.8?way():0}}
// nobody has the same body and the same clothes as somebody close by: of a few tries the one least like the others
const apart=(p,q)=>{const d=(a,b)=>Math.abs(Math.sqrt(a[0])-Math.sqrt(b[0]))+Math.abs(Math.sqrt(a[1])-Math.sqrt(b[1]))+Math.abs(Math.sqrt(a[2])-Math.sqrt(b[2]));return(p.am>.1&&q.am>.1?d(p.a,q.a):p.am>.1||q.am>.1?.4:0)+(p.bm>.1&&q.bm>.1?d(p.bot,q.bot)*.5:p.bm>.1||q.bm>.1?.15:0)+(Math.floor(p.sc)!==Math.floor(q.sc)?.15:0)};
function unlike(n,x,z,f){const l=folk.filter(o=>o.name===n&&!o.gone);let b=null,bs=-1;for(let i=0;i<(l.length?18:1);i++){const k=f(n);let s=9;for(const o of l)s=Math.min(s,(apart(k,o.m.look)+.02)*(.25+Math.min(30,Math.hypot(o.x-x,o.z-z))/20));if(s>bs){bs=s;b=k}}return b}
// whoever has not been seen near here
function face(x,z,l){let f=(l||faces()).filter(n=>ready(n)&&free(n));if(!f.length)f=faces().filter(n=>ready(n)&&free(n));if(!f.length)return'Male_Adult_06';let b=null,bd=-999;for(const n of f){let d=60;for(const o of folk)if(o.name===n&&!o.gone)d=Math.min(d,Math.hypot(o.x-x,o.z-z));/* nor the double of somebody in the story who stands near */for(const q of X.G&&X.G.npcs||[])if(q.body===n&&!q.hide&&Math.hypot(q.x-x,q.z-z)<120)d-=90;d=d*(OWN.test(n)?.75:1)+R()*16-(OWN.test(n)&&d<32?60:0);if(d>bd){bd=d;b=n}}return b}
/* ---------- full bodies, lent to whoever is close ---------- */
const pool=[];let made=0;const HERE=FEW.near,OUT=13;
function lend(w){const m=w.m,s=m.look.sc||0,t=s>0&&s<4?'hearts':null;let i=pool.findIndex(p=>p.name===w.name&&p.team===t&&(!t||p.kind===s)),p;if(i>=0)p=pool.splice(i,1)[0];else{if(made||!ready(w.name))return;made=1;p=new Person(w.name,t,X.scene,false,false,m.look)}
  p.sh=1;p.root.visible=true;p.take(m,legOf(w.name));hang(p,w.name,w.kit,s);m.p=p;w.p=p;p.stag=w.q.stag;w.show()}
function back(w){const p=w.p;if(p.stub)return;w.p=w.q;w.q.stag=0;w.m.p=null;p.root.visible=false;pool.push(p);if(pool.length>FEW.spare)pool.shift().dispose()}
/* ---------- somebody ---------- */
let T=0,wt=0,want=0,px=1e9,pz=1e9,walks=null,fresh=1,since=0;let about=[],fight=null,clk=0;const me={x:0,z:0,sp:0,yaw:0,big:.9};
// what a day may add: a share of the people who are all going to one place, and more places to stand
export const day={share:0,goal:null,gate:null,from:null,rings:[]},more=[];
export const isFresh=()=>fresh;
export class Walker{
  constructor(k,o={}){const t=this.team=o.team||'folk';this.x=k.x;this.z=k.z;take(this.name=o.name||face(k.x,k.z,o.from));const m=this.m=new Mob(this.name,{pop:!fresh&&gap(k,PL)>60&&ahead(k.x,k.z)>0,look:o.look||(o.own?undefined:unlike(this.name,k.x,k.z,t==='hearts'?fanLook:dressed))});if(o.style)m.style=o.style;else if(!o.own&&!m.f&&R()<(COAT.test(this.name)?.34:.12))m.style='walkpk';if(!o.look&&!o.own&&!o.bare)this.pack(o);
    this.yaw=this.ty=o.yaw??R()*6.28;this.sp=this.v=this.want=this.fear=this.wu=this.gawk=this.bump=this.hy=0;this.a={x:0,z:0};this.state='walk';this.net=o.net;this.pal=o.pal;this.i=o.i||0;this.side=R()<.5?1:-1;this.rest=o.rest||0;this.does=o.does||'idle';this.act=o.act;this.pace=o.pace||(m.f?1.06+R()*.3:m.style==='cool'?.95+R()*.2:1.2+R()*.3)*(o.slow||1);this.nosy=R()<.6;this.idle=8+R()*40;this.goal=o.goal;this.lift=o.lift||0;this.fixed=o.fixed;this.stay=o.stay;
    this.tall=m.sc;this.p=this.q={stag:0,stub:1,fall:0,g:{scale:{x:m.sc*.01}}};this.d=gap(this,PL);this.way=o.way||null;if(this.way)this.o=this.lane(this.way);folk.push(this)}
  say(k,i){speak(this,k,i)}
  // about half have something with them
  pack(o){const f=this.m.f,r=R();if(this.m.look.sc>0||o.sit)return;if(o.stay){if(r<.14)this.take('pack');return}const k=this.team==='hearts'?r<.05?'pack':'':f?r<.10?'pack':r<.32?'tote':r<.46?'bag':r<.485?'brolly':r<.56?'cup':'':r<.18?'pack':r<.20?'tote':r<.31?'bag':r<.33?'brolly':r<.41?'cup':'';if(k)this.take(k)}
  take(k){const q=this.kit=KIT[k];this.m.look={...this.m.look,sc:q.k+pick(q.c)/10};if(q.walk)this.m.style=q.walk;else if(this.m.style==='walkpk')this.m.style='walk'}
  push(){this.kit={walk:'push',rest:'pushst',hand:1};this.m.look={...this.m.look,sc:0};this.m.style='push';this.pram=pick([0,1,2,2,3,1,0,4]);this.big=.35;this.pace=Math.min(this.pace,1.25)}
  // a dog on a short lead in the right hand; whoever comes along walks on the other side
  lead(){this.kit={walk:'carry',rest:'hold',hand:1};this.m.look={...this.m.look,sc:0};this.m.style='carry';this.dog={c:Math.floor(R()*COATS.length),s:.80+R()*.24};this.side=1;this.big=.3;this.pace=Math.min(this.pace,1.3)}
  // what the arms can do with something in them; nobody drinks out of an empty hand
  how(k){const q=this.kit;if(!q||!q.rest)return k==='drink'?'pocket':k;return k==='sit'?k:q.hand?q.k===9&&k==='drink'?k:q.rest:/^(idle|stand|wait|pocket|cross)$/.test(k)?q.rest:k==='drink'?q.rest:k}
  // people here keep to the left, more or less; two abreast need the middle
  lane(y){const s=y.s,i=cl(Math.round(y.u),0,s.n-1),l=(s.z[Math.min(i+1,s.n-1)]-s.z[Math.max(i-1,0)])*y.dir*s.nx[i]-(s.x[Math.min(i+1,s.n-1)]-s.x[Math.max(i-1,0)])*y.dir*s.nz[i];const g=Math.sign(l||1),h=s.h[i],n=this.co||1,o=Math.max(0,h-.35*(Math.min(n,3)-1))*g*(this.goal?R()*1.7-.7:.1+R()*.75);return n>1&&h>.3?o-(n===2?.35*this.side*g:0):o}
  // where is the nearest pavement?
  join(far=30){const y=K.locate(this.x,this.z,far);if(!y){if(unseen(this.x,this.z,this.d))this.gone=1;else{this.rest=5;this.does='lookabout'}return}this.way={s:y.s,u:y.u,dir:R()<.5?1:-1};if(this.goal)this.head();this.o=this.lane(this.way)}
  // which way is the ground from here?
  head(){const y=this.way,s=y.s,g=this.goal;if(g.s===s){y.dir=g.u>y.u?1:-1;return}let a=0,b=0;for(let i=0;i<s.n-1;i++)i<y.u?a+=s.d[i]:b+=s.d[i];y.dir=b+s.E[1].D<a+s.E[0].D?1:-1}
  along(pace){const y=this.way;if(!y)return this.join();let tx,tz;const L=1.2+pace*.55;
    if(!y.l){const s=y.s,i=cl(Math.floor(y.u),0,s.n-2),ex=s.x[i+1]-s.x[i],ez=s.z[i+1]-s.z[i],t=((this.x-s.x[i])*ex+(this.z-s.z[i])*ez)/s.d[i]/s.d[i];y.u=cl(i+cl(t,-1,2),0,s.n-1);
      for(const c of s.xs){const g=(c[0]-y.u)*y.dir*2.4;if(g>-.3&&g<1.6&&y.seen!==c[1]){y.seen=c[1];const x=c[1],B=c[2]?x.A:x.B;if(this.goal?K.far(B.s,B.u,this.goal)+x.L+9<K.far(s,y.u,this.goal)-1:R()<.2&&!this.fear){const a=c[2]?x.b:x.a,b=c[2]?x.a:x.b,q=c[2]?-1:1,P=K.spot(B.s,B.u,0);y.l={p:[[a[0]-x.ux*q*.75,a[1]-x.uz*q*.75],[b[0]+x.ux*q*.8,b[1]+x.uz*q*.8],[P.x,P.z]],i:0,x,s:B.s,u:B.u,dir:R()<.5?1:-1,k:'x'};break}}}
      if(this.goal&&this.goal.s===s&&Math.abs(this.goal.u-y.u)<1.5&&day.gate)for(const f of this.grp||[this]){if(f.gone)continue;f.pal=null;f.way={s,u:y.u,dir:y.dir,l:day.gate(f)};f.o=0}if(this.way!==y)return;
      const e=(y.dir>0?s.n-1-y.u:y.u)*2.4;if(!y.l&&e<.7){const E=s.E[y.dir>0?1:0],n=K.after(E,this.goal);if(n)y.l={p:[[n.t.x,n.t.z]],i:0,s:n.t.s,u:n.t.e?n.t.s.n-1:0,dir:n.t.e?-1:1,k:n.k,from:[this.x,this.z]};else{y.dir*=-1;this.o=this.lane(y)}}
      if(!y.l){const P=K.spot(s,y.u+y.dir*L/s.d[i],this.o);tx=P.x;tz=P.z;this.room=P.h;this.road=0;let sk=0;for(const c of day.rings){const dx=tx-c.x,dz=tz-c.z,e=c.r+3;if(dx*dx+dz*dz>e*e)continue;const a=dx*P.tx+dz*P.tz,b=dx*P.nx+dz*P.nz,h=c.r*Math.sqrt(Math.max(0,1-a*a/e/e));if(this.rc!==c){this.rc=c;this.rs=Math.abs(b)>.5?Math.sign(b):this.side}if(b*this.rs<h){tx+=P.nx*(h*this.rs-b);tz+=P.nz*(h*this.rs-b);sk=1}}if(!sk&&!s.open){const lo=(this.x-s.x[i])*s.nx[i]+(this.z-s.z[i])*s.nz[i],h=P.h+.2;if(lo>h||lo<-h){const k=(lo>0?lo-h:lo+h)*(1-Math.pow(.75,(this.tk||.0167)*60));this.x-=s.nx[i]*k;this.z-=s.nz[i]*k}}}}
    if(y.l){const l=y.l,p=l.p[l.i];tx=p[0];tz=p[1];const d=Math.hypot(tx-this.x,tz-this.z);this.room=.9;
      // wait at the kerb till it is your turn
      if(l.k==='x'&&l.i===0&&d<.8){l.x.t=clk+.6;l.w=(l.w||0)+(this.tk||0);if(!K.mayCross(l.x)&&l.w<95){this.want=0;const b=l.p[1];this.ty=Math.atan2(b[0]-this.x,b[1]-this.z);this.does='wait';this.wait=1;return}this.wait=0;l.i=1;this.road=1;return this.along(pace)}
      if(l.k==='x'&&l.i===1){l.x.t=clk+.6;pace=Math.max(pace,1.3)}
      if(l.k==='m'&&!l.ok){l.w=(l.w||0)+(this.tk||0);if(l.w<12&&!this.fear&&!K.quiet(this.x,this.z,tx,tz)){this.want=0;this.ty=Math.atan2(tx-this.x,tz-this.z);this.does='wait';return}l.ok=1;this.road=1}
      if(l.k==='g'&&l.i===l.p.length-1&&d<1.3)this.fixed=1;if(d<(l.k==='g'?.35:.75)){if(++l.i>=l.p.length){if(l.k==='g'){this.gone=1;l.i--;return}y.s=l.s;y.u=l.u;y.dir=l.dir;y.l=null;y.seen=l.x;this.road=0;if(this.goal)this.head();this.o=this.lane(y)}else if(l.i===2)this.road=0}}
    this.ty=Math.atan2(tx-this.x,tz-this.z);this.want=pace}
  // beside whoever you are out with; behind them where it is narrow; round them when they stop
  follow(l){const j=this.i,sd=this.side,s=Math.sin(l.yaw),c=Math.cos(l.yaw);let off=(j===2?-1:1)*.70*(l.side)*(j===3?.4:1),bk=j===3?1:0;const still=l.want<.1&&l.sp<.3&&!l.wait;
    if(still){const a=(j===1?0:j===2?.95:-.95),r=.92;off=Math.sin(a)*r;bk=-Math.cos(a)*r}else if((l.room||1)<(j===2?1.2:.55)||this.nar>clk){off=.14*sd;bk=.95*j}
    if(!still&&this.d<50&&!(this.nc>clk)){this.nc=clk+.4;const X1=l.x+c*off-s*bk,Z1=l.z-s*off-c*bk;if(cell(X1,Z1)!==1&&K.wall(X1,Z1))this.nar=clk+2.4}
    const tx=l.x+c*off-s*bk-this.x,tz=l.z-s*off-c*bk-this.z,L=Math.hypot(tx,tz);this.road=l.road;if(L>9&&unseen(this.x,this.z,this.d)&&unseen(this.x+tx,this.z+tz,this.d)){this.x+=tx;this.z+=tz;return}
    if(still){if(L>.3){this.ty=Math.atan2(tx,tz);this.want=cl(L*1.4,.35,1.5)}else{this.want=0;this.ty=Math.atan2(l.x-this.x,l.z-this.z);if(!(this.ch>clk)){this.ch=clk+4+R()*6;this.does=l.act||pick(['chat','talk','pocket','cross','idle','laugh','stand','pocket'])}}return}
    if(l.wait&&L<.5){this.want=0;this.ty=l.yaw;this.does='idle';return}
    const a=tx*s+tz*c;this.want=cl(l.sp+a*1.5,L>1?.9:.2,l.sp*1.35+.45);this.ty=Math.atan2(tx+s*1.5,tz+c*1.5)}
  // round each other, you, and anybody standing about
  dodge(){const s=Math.sin(this.yaw),c=Math.cos(this.yaw),gr=this.pal||this;let st=0,k=1;for(const p of about){if(p===this||p===gr||p.pal===gr)continue;const rx=p.x-this.x,rz=p.z-this.z,a=rx*s+rz*c;if(a<-.1||a>3.3)continue;const b=rx*c-rz*s,w=.6+(p.big||0);if(b>w||b<-w)continue;if(a>.7&&this.sp-(p.sp||0)*Math.cos((p.yaw||0)-this.yaw)<.2)continue;st+=(b>.04?-1:1)*(1-a/3.4)*(1-Math.abs(b)/w*.55);if(a<.7&&Math.abs(b)<.36)k=.2}
    if(st){this.ty=this.yaw+turn(this.ty,this.yaw)*.5+cl(st*1.25,-.95,.95);this.want*=k}}
  think(dt){const d=this.d;this.tk=dt;this.wait=0;
    if(this.fear>0){this.fear-=dt;const y=this.way;if(y&&!y.l&&!this.fled){this.fled=1;const P=K.spot(y.s,y.u,0);y.dir=(P.tx*(this.x-PL.x)+P.tz*(this.z-PL.z))>0?1:-1}this.pal=null;this.fixed=0;this.along(3.1);return}this.fled=0;
    if(this.gawk>0){this.gawk-=dt;this.want=0;this.ty=Math.atan2(PL.x-this.x,PL.z-this.z);return}
    if(this.rest>0){this.rest-=dt;this.want=0;if(this.stand&&!(this.ch>clk)){this.ch=clk+6+R()*9;this.does=pick(this.stand)}if(this.rest<=0&&!this.stay){this.fixed=0;this.lift=0;this.act=null;if(this.sat){this.sat=0;this.x+=Math.sin(this.yaw)*.5;this.z+=Math.cos(this.yaw)*.5}}return}
    const l=this.pal;if(l&&!l.gone&&l.fear<=0)this.follow(l);else{if(l)this.pal=null;this.along(this.pace);
      // now and then somebody stops: a message, a look in a window, a word with a friend
      if((this.idle-=dt)<0&&!this.goal){this.idle=22+R()*50;const y=this.way;if(y&&!y.l&&R()<.6&&d>7){const P=K.spot(y.s,y.u,9);this.rest=keepOff(this.x,this.z)?0:6+R()*10;this.does=pick(TILE.k==='castle'||TILE.k==='2_-1'?['photo','lookabout','text','pocket','photo']:['text','text','phone','lookabout','pocket','stand']);this.ty=Math.atan2(-P.nx,-P.nz)+(R()-.5)*1.6+(this.does==='lookabout'?Math.PI:0);this.o=9}}}
    if(this.want>0&&d<46)this.dodge()}
  // what they make of you
  mind(dt){const d=this.d,dx=PL.x-this.x,dz=PL.z-this.z;
    if(d<5&&!this.stay&&(PL.atk<1||fight&&fight.near))this.fear=Math.max(this.fear,4+R()*2);else if(this.fear<=0&&d>=5&&d<34&&(PL.atk<1||fight)&&!(this.g0>clk)&&!this.sat){this.g0=clk+20;if(cell(this.x,this.z)!==1&&R()<(this.goal?.4:.75)){this.gawk=5+R()*6;this.does=pick(['lookabout','wait','stand','photo','phone'])}}
    // anybody who can really see what you are at says so, and may phone (polis.js)
    if(X.on&&d<24&&this.fear<=0&&!this.sat)notice(this,d,dt);
    if(X.on&&d<9&&this.fear<=0){if(PL.on){if(!(this.g1>clk)&&!this.sat){this.g1=clk+30;const r=R();if(r<.6&&!this.stay&&cell(this.x,this.z)!==1&&!keepOff(this.x,this.z)){this.gawk=4+R()*6;this.does=pick(['wait','lookabout','stand','photo','text'])}else if(r<.8)this.pace*=1.2}if(d<7&&!(this.tut>X.t)&&R()<dt*.25&&!busy(this)){this.tut=X.t+30;this.say('folk',mild());tut()}}else if(d<7&&X.spat>X.t-1.2&&!(this.tut>X.t)&&R()<.6&&!busy(this)){this.tut=X.t+20;this.say('spit')}}
    // you are solid and so are they: whoever can steps out of your line in good time, whoever cannot (on a bench, at a post) stops you
    const on=BK.on,sp=on?Math.abs(BK.v):Math.hypot(PL.vx,PL.vz),still=this.sat||this.fixed||this.stay;
    if(on||sp>.4){const g=BK.v<0?-1:1,fx=on?-Math.sin(BK.yaw)*g:PL.vx/sp,fz=on?-Math.cos(BK.yaw)*g:PL.vz/sp,a=-(dx*fx+dz*fz),b=dx*fz-dz*fx,wide=on?.8:.62,far=on?1.2+Math.min(7,sp*.9):.6+Math.min(6,sp)*.42;
      if(sp>.4&&!still&&a>-.2&&a<far&&Math.abs(b)<wide){const s=b<0?-1:1,k=Math.min(wide-Math.abs(b),dt*Math.min(2.4,1.1+sp*.25));this.x-=fz*s*k;this.z+=fx*s*k;this.mv=1}
      if(on&&a>-.3&&a<1.1&&Math.abs(b)<.45){if(sp>1.2&&!(this.cr>X.t)){this.cr=X.t+1.5;BK.v*=.55;this.p.stag=.7;X.shake=Math.max(X.shake||0,.2);this.say('bike')}if(still&&a>0&&BK.v*g>0){if(on&&g>0&&sp>4.5){spill(sp*.7,fx,fz,'man');return}BK.v=0;if(a<.9){const q=walkTo({x:BK.x-fx*(.9-a),z:BK.z-fz*(.9-a)},BK.x,BK.z,.36);BK.x=PL.x=q.x;BK.z=PL.z=q.z}}}}
    else if(d<.7&&!still){const k=Math.min(.7-d,dt*1.2);this.x-=dx/d*k;this.z-=dz/d*k;this.mv=1}
    // up against each other: held at arm's length. Keep pushing at somebody who cannot move and after a second or two you squeeze past, so that nobody can shut you in
    const c=-(PL.vx*dx+PL.vz*dz)/d;if(!on&&d<.55&&c>.01)this.bump+=dt;else this.bump=Math.max(0,this.bump-dt);
    if(!on&&d<.55){if(still){const r=.55*cl((1.8-this.bump)/.6,0,1);if(d<r){const q=walkTo({x:PL.x+dx/d*(r-d),z:PL.z+dz/d*(r-d)},PL.x,PL.z,.36);PL.x=q.x;PL.z=q.z}}
      else{const o=(.55-d)*(1-Math.exp(-dt*25));this.x-=dx/d*o;this.z-=dz/d*o;this.mv=1}
      if(c>0&&this.bump<1.8){const q=still?Math.max(0,c-(this.bump<1.2?0:.9)):c*(1-Math.exp(-dt*8));PL.vx+=dx/d*q;PL.vz+=dz/d*q}
      // walked into: they say so, and get out of your way
      if(this.bump>.22&&!(this.b0>clk)){this.b0=clk+5;this.p.stag=Math.max(this.p.stag,.3);if(X.on)this.say('shove');if(!this.sat&&!this.stay){this.rest=0;this.gawk=0;this.sp=Math.max(this.sp,.8);if(this.way)this.o=-this.o||.6}}}
    // a look at you as you go by; at each other the rest of the time
    let t=0;const r=turn(Math.atan2(dx,dz),this.yaw);if(d<4.6&&this.nosy&&Math.abs(r)<1.35||this.b0>clk+2)t=cl(r,-1.1,1.1);else{const p=this.pal||this.grp&&this.grp[1];if(p&&p.d<30&&gap(p,this)<1.6&&(clk+this.i*2.3)%6.5<3.2)t=cl(turn(Math.atan2(p.x-this.x,p.z-this.z),this.yaw),-1,1);else if(!/text|phone|photo|sit/.test(this.does)||this.sp>.3){if(!(this.lk>clk)){this.lk=clk+.9+R()*4;this.lt=R()<.4?0:(R()-.5)*(this.sp>.3?1.35:2)}t=this.lt}}this.hy+=(t-this.hy)*Math.min(1,dt*5)}
  // just put down: nobody starts inside a pavement table, a bench or the corner of a house
  settle(){this.set=1;if(this.sat||this.stay)return;const q={x:0,z:0},at=(x,z)=>{q.x=x;q.z=z;for(let k=0;k<3;k++)pushOut(q,.3);const a=q.x,b=q.z;pushOut(q,.28);return cell(a,b)!==2&&Math.hypot(q.x-a,q.z-b)<.03};if(at(this.x,this.z)){this.x=q.x;this.z=q.z;return}const a0=R()*6.28;for(const r of[.8,1.4,2.1])for(let k=0;k<8;k++){const x=this.x+Math.sin(a0+k*.785)*r,z=this.z+Math.cos(a0+k*.785)*r;if(cell(x,z)===0&&at(x,z)&&cell(q.x,q.z)===0){this.x=q.x;this.z=q.z;return}}if(unseen(this.x,this.z,Math.hypot(this.x-PL.x,this.z-PL.z)))this.gone=1}
  update(dt){if(!this.set)this.settle();const ox=this.x,oz=this.z,d=this.d=Math.hypot(this.x-PL.x,this.z-PL.z)||.01,m=this.m;this.acc=(this.acc||0)+dt;
    if(this.net)this.round(dt);else{if(d<42||(this.fr=(this.fr||0)+1)%3===0){this.think(this.acc);if(d<36)this.mind(this.acc);this.acc=0}
      const e=turn(this.ty,this.yaw);this.yaw+=cl(e,-dt*3.2,dt*3.2);const v=this.want*(Math.abs(e)>.7?Math.max(.15,Math.cos(e)):1);this.sp+=(v-this.sp)*Math.min(1,dt*4.5);if(this.sp<.02)this.sp=0;this.x+=Math.sin(this.yaw)*this.sp*dt;this.z+=Math.cos(this.yaw)*this.sp*dt}
    if(d<72&&!this.fixed&&(this.sp>.05||d<1||this.mv)){const q=this.a;q.x=this.x;q.z=this.z;pushOut(q,.3);if(!(cell(q.x,q.z)===2&&cell(ox,oz)!==2)){this.x=q.x;this.z=q.z}else{this.x=ox;this.z=oz}}this.mv=0;
    const v=dt?Math.hypot(this.x-ox,this.z-oz)/dt:0;this.v+=(v-this.v)*Math.min(1,dt*9);
    m.go(this.v,this.how(this.does||'idle'));m.step(dt);m.x=this.x;m.z=this.z;if(d<60||this.y===undefined||this.fr%3===0)this.y=(this.fy??ground(this.x,this.z))+this.lift;m.y=this.y;m.up=this.lift;m.sat=this.lift<-.3;m.yaw=this.yaw;m.hy=this.hy;
    // stuck behind something
    if(this.want>.5&&this.v<.12){this.stk=(this.stk||0)+dt;if(this.stk>2.5){this.stk=0;if(this.way){this.way.l=null;this.way.dir*=-1;this.o=this.lane(this.way)}if(unseen(this.x,this.z,d))this.gone=1}}else this.stk=0;
    if(!this.p.stub){this.show();this.p.hy=this.hy;if(this.p.act[m.k]&&!m.bl&&Math.abs(this.p.act[m.k].time-m.ph)>.12)this.p.act[m.k].time=m.ph;this.p.update(dt);if(HOLD[m.k])this.p.hold(HOLD[m.k],this.p.w[m.k]||0);if(!this.p.gear&&m.look.sc>=4&&!(this.gk>clk)){this.gk=clk+.5;hang(this.p,this.name,this.kit,m.look.sc)}if(this.pose)this.pose(this.p,dt)}else if(this.p.stag>0)this.p.stag=Math.max(0,this.p.stag-dt)}
  show(){const p=this.p,m=this.m;p.play(m.k,m.ts);p.root.position.set(this.x,this.y??ground(this.x,this.z),this.z);p.root.rotation.y=this.yaw}
  // round the castle there are paths of its own
  round(dt){const d=this.d;if(d<14&&(PL.atk<1||fight))this.fear=5;this.fear=Math.max(0,this.fear-dt);const l=this.pal;if(this.fear<=0&&this.rest>0){this.rest-=dt;this.sp*=Math.pow(.8,dt*60)}else if(l&&!l.gone&&this.fear<=0){this.follow(l);const e=turn(this.ty,this.yaw);this.yaw+=cl(e,-dt*3.2,dt*3.2);this.sp+=(this.want-this.sp)*Math.min(1,dt*4.5);this.x+=Math.sin(this.yaw)*this.sp*dt;this.z+=Math.cos(this.yaw)*this.sp*dt}
    else{const n=this.node;this.want=this.fear>0?3.3:this.pace;this.path(dt,this.want);if(this.node!==n&&this.fear<=0&&R()<.14){this.rest=5+R()*9;this.want=0;this.does=pick(['photo','photo','lookabout','wait','text'])}}if(d<36)this.mind(dt)}
  remove(){if(!this.p.stub){const p=this.p;back(this)}this.m.off();this.gone=1;const i=folk.indexOf(this);if(i>=0)folk.splice(i,1)}}
/* ---------- how many, and where they come from ---------- */
export function party(k,n,o={}){const l=[];for(let i=0;i<n;i++){const w=new Walker(k,{...o,look:o.lookOf?o.lookOf():o.look,way:i?null:o.way,pal:l[0],i,slow:n>1?.88:1,name:o.names?o.names[i]:undefined});if(!i)w.co=n;if(!i&&o.way)w.o=w.lane(w.way);if(i){if(o.rest)w.rest=0;const a=l[0].side*(i===2?-1:1)*.7;w.x+=Math.cos(l[0].yaw)*a;w.z-=Math.sin(l[0].yaw)*a;w.yaw=w.ty=l[0].yaw;w.side=l[0].side}l.push(w)}if(n>1)l[0].grp=l;return l}
const howMany=()=>{const r=R();return r<.76?1:r<.94?2:r<.985?3:4};

export function beginFolk(map){K.begin(map);fresh=1;walks=null;W.seats=null}
// every bench in town, and both sides of the tables
const seats=()=>{const l=[];for(const c of W.cars){if(c.dyn)continue;const yaw=Math.atan2(-c.uz,c.ux);if(c.l===.86&&c.w===.26)l.push({x:c.x,z:c.z,yaw,f:.02});else if(c.l===.9&&c.w===.75){l.push({x:c.x+c.uz*-.62*-1,z:c.z+c.ux*-.62*1,yaw,f:0});l.push({x:c.x+c.uz*.62*-1,z:c.z+c.ux*.62,yaw:yaw+Math.PI,f:0})}}return l};
let ofC=null;export const castleNet=()=>{const C=W.castle;if(ofC!==C){ofC=C;walks=null}if(walks||!C||!C.paths.length)return walks;walks=[];const N=(x,z)=>{for(const n of walks)if(Math.hypot(n.x-x,n.z-z)<1.6)return n;const n={x,z,e:[]};walks.push(n);return n};for(const p of C.paths){let q=null;for(const[a,b]of p){const n=N(a+C.o[0],b+C.o[1]);if(q&&q!==n){q.e.push([n,-2.2]);n.e.push([q,-2.2])}q=n}}return walks};
// how far in front of you something is
const ahead=(x,z)=>(x-PL.x)*-Math.sin(PL.yaw)+(z-PL.z)*-Math.cos(PL.yaw);
// is there a wall between a spot and your eyes, one that hides a whole person?
const behind=(x,z)=>{const ya=H(x,z)+1.95,yb=(PL.y||H(PL.x,PL.z))+1.7,dx=PL.x-x,dz=PL.z-z,n=Math.ceil(Math.hypot(dx,dz)/5);let i0=1e9,j0=1e9;for(let i=0;i<=n;i++){const X1=x+dx*i/n,Z1=z+dz*i/n,a=Math.floor(X1/10),b=Math.floor(Z1/10);if(a===i0&&b===j0)continue;i0=a;j0=b;for(const s of walls(X1,Z1)){const p=(x-s.ax)*s.nx+(z-s.az)*s.nz,r=(PL.x-s.ax)*s.nx+(PL.z-s.az)*s.nz;if(p*r>=0)continue;const t=p/(p-r),u=(x+dx*t-s.ax)*s.dx+(z+dz*t-s.az)*s.dz;if(u<0||u>s.L)continue;const y=ya+(yb-ya)*t;if(s.y1>y+.15&&s.y0<y-1.6)return true}}return false};
// Nobody may turn up or vanish where you could see it: only behind your back, round a corner (both shoulders have to be hidden), or too far off to make out
export const unseen=(x,z,d,far=78)=>{if(d>far)return true;if(d<16)return false;if(ahead(x,z)<-3)return true;if(clear(x,z,PL.x,PL.z))return false;const a=(z-PL.z)/d*-.7,b=(x-PL.x)/d*.7;return behind(x,z)&&behind(x+a,z+b)&&behind(x-a,z-b)};
let posts=[],pt=0,few=0;
// Where the people are spent: near you and in front of you. back: on the move, whoever walks this far behind your back and out of sight makes room; arc: how
// many of the tries for a new place then aim ahead of you; front: the same when you have just arrived and the street fills up; pass: and standing still, how
// many aim at your own street behind your back, to come walking past you; ring: with hardly anybody in view somebody may fade in this far ahead (never
// nearer); door: how often somebody steps out of a shop 20 to 60 m in front of you, the one way to turn up in plain view, and rest: seconds before the same
// door opens again; thin: "hardly anybody" is fewer than this share of everybody there is; lawn: on the move no more than this share of everybody is put on
// the grass (standing still .26, as it was). (two numbers: the second is a phone's.) All of it less the quieter the place is, and on a quiet street next to none of it.
export const BUSY={back:FEW.folk<40?30:45,arc:.85,front:.65,pass:.6,ring:62,door:.5,rest:14,thin:FEW.folk<40?.34:.17,lawn:.13};let lively=1;
// which way you are going and how fast, over the last second or two
const go={x:0,z:0,v:0};
// the shops that are open: the spot on the pavement in front of each door
let DR=null,DS=null,DN=-1;const doors=()=>{const l=W.shopf||[];if(DS!==l||DN!==l.length){DS=l;DN=l.length;DR=[];for(const s of l){if(s.closed)continue;const p=s.P(s.dm??(s.a+s.z)/2,0,.45);DR.push({x:p[0],z:p[2],nx:s.nx,nz:s.nz,t:0})}}return DR};
// may this one go without anybody noticing? Never somebody with a place to be. And somebody far off behind you makes room: alone, or a pair or a group all together
const idle=w=>w.gone||!w.keep&&!w.stay&&!w.post&&w.d>BUSY.back&&unseen(w.x,w.z,w.d);
const room=(hx,hz)=>{let b=null;for(const f of folk)if(f.d>58&&!f.pal&&(!b||f.d>b.d)&&(f.x-PL.x)*hx+(f.z-PL.z)*hz<0&&(f.grp||[f]).every(idle))b=f;if(b)for(const w of b.grp||[b])if(!w.gone)w.remove();return!!b};
// somebody comes out of one of them, alone or with whoever they went in with, and goes off along the street
function stepOut(hx,hz){let b=null,k=0;for(const q of doors()){const dx=q.x-PL.x,dz=q.z-PL.z,d=Math.hypot(dx,dz);if(d<20||d>60||q.t>clk||dx*hx+dz*hz<d*.5)continue;if(R()*++k<1)b=q}if(!b)return;b.t=clk+BUSY.rest*(1+R()*1.5);
  if(cell(b.x,b.z)!==0||keepOff(b.x,b.z)||K.wall(b.x,b.z)||folk.some(f=>Math.hypot(f.x-b.x,f.z-b.z)<2.4))return;const y=K.locate(b.x,b.z,9);if(!y||folk.length-folk.filter(f=>f.keep).length>=want&&!room(hx,hz))return;
  const P=K.spot(y.s,y.u,0),to=P.tx*(PL.x-P.x)+P.tz*(PL.z-P.z)>0?1:-1,l=party(b,howMany(),{way:{s:y.s,u:y.u,dir:R()<.65?to:-to},yaw:Math.atan2(b.nx,b.nz)});for(const w of l){w.door=1;w.m.fd=.98;w.sp=w.v=w.pace*.6}}
// Victoria Terrace (in the castle district's own metres), the public walk on top of the painted shops of Victoria Street: people at its railing, looking down (x, z, which way they face)
const VT=[[219,50.6,.53],[224.6,47.3,.53],[237.2,40,.5],[244.2,36.2,.5],[252.7,31.9,.46],[262.2,27.5,.35],[270.8,24.5,.31],[282.3,21.3,.2],[306.3,20.6,-.13]],VY=87.8;
// the top of Arthur's Seat is never empty: people stand and look out, sit on the rocks, and somebody has the dog along
let TOPS=null;const summit=()=>{if(TOPS)return TOPS;TOPS=[];const t=hillTop();for(let i=0;i<120&&TOPS.length<9;i++){const a=i*2.399,r=3.4+(i%11)*1.3,x=t[0]+Math.sin(a)*r,z=t[1]+Math.cos(a)*r,gx=(H(x+.8,z)-H(x-.8,z))/1.6,gz=(H(x,z+.8)-H(x,z-.8))/1.6,sl=Math.hypot(gx,gz),sit=TOPS.length%3===1;
  if(sl>(sit?.3:.42)||cell(x,z)!==0||!K.bare(x,z,.35)||Math.hypot(x-t[0]-3,z-t[1]-3)<2.4||Math.hypot(x-t[0]+4,z-t[1]-2)<2.4||TOPS.some(q=>Math.hypot(q.x-x,q.z-z)<2.6))continue;TOPS.push(sit?{k:'lawn',x,z,yaw:sl>.06?Math.atan2(-gx,-gz):a,g:1+i%2,sl}:{k:'view',x,z,yaw:a+(i%5-2)*.2,g:TOPS.length%4===0?2:1,dog:TOPS.length===3})}return TOPS};
// places to stand and sit: bus stops, pub doors, shop windows, benches
function places(){posts=posts.filter(p=>p.w&&!p.w.gone&&p.w.rest>0);const on=(x,z)=>posts.some(p=>Math.hypot(p.x-x,p.z-z)<.9),put=(k,x,z,yaw,o={})=>{if(Math.hypot(x-PL.x,z-PL.z)<96&&!on(x,z)&&(k==='sit'||cell(x,z)===0)&&!keepOff(x,z))posts.push({k,x,z,yaw,...o})},r=90;for(const f of more)f(put);
  if(TILE.k==='castle'||TILE.k==='arthurs-seat')for(const q of(TILE.k==='castle'?VT.map(([x,z,yaw])=>({k:'view',x:x+off('castle')[0],z:z+off('castle')[1],yaw,y:VY,g:1})):summit()).filter((q,i)=>FEW.folk>40||i%3===0))if(Math.hypot(q.x-PL.x,q.z-PL.z)<96&&!on(q.x,q.z))posts.push({...q,must:1});
  for(const s of W.stopAt||[]){if(Math.hypot(s.x-PL.x,s.z-PL.z)>r||s.k==='t')continue;const y=K.locate(s.x,s.z,5);if(!y)continue;for(const a of[-1.5,.9,2.1,3.2]){const P=K.spot(y.s,y.u+a/2.4,(a*7.3%1)*1.2-.3);put('bus',P.x,P.z,Math.atan2(-P.nx,-P.nz)+(a*3.7%1)*.9)}}
  for(const s of W.shopf||[]){if(s.closed)continue;const p=s.P((s.a+s.z)/2,0,.8);if(Math.hypot(p[0]-PL.x,p[2]-PL.z)>r)continue;const pub=/pub|bar/.test(s.kind||'');const h=Math.abs(Math.floor(p[0]*7+p[2]*13))%10;if(pub)for(const e of[.2,.8]){const c=s.P(s.a+(s.z-s.a)*e,0,1.15);put('pub',c[0],c[2],Math.atan2(s.dx,s.dz),{g:2+h%2})}else if(h<3){const c=s.P(s.a+(s.z-s.a)*(.3+h*.12),0,.95);put('shop',c[0],c[2],Math.atan2(-s.nx,-s.nz)+(h-1)*.3)}}
  for(const b of W.seats||(W.seats=seats())){if(Math.hypot(b.x-PL.x,b.z-PL.z)>r)continue;for(const o of[-.45,.4])put('sit',b.x+Math.cos(b.yaw)*o+Math.sin(b.yaw)*b.f,b.z-Math.sin(b.yaw)*o+Math.cos(b.yaw)*b.f,b.yaw,{lift:b.lift||0})}
  // parks and squares: people stop at the edge of the path and look out, take pictures, sit down on the grass
  for(const s of K.strips){if(!s.way||s.x0>PL.x+r||s.x1<PL.x-r||s.z0>PL.z+r||s.z1<PL.z-r)continue;const n=s.r.n||'',v=VIEWS.test(n),g=PARKS.test(n);if(!v&&!g)continue;for(let i=3+Math.abs(Math.floor(s.x0*3+s.z0))%7;i<s.n-3;i+=6){const q=Math.abs(Math.floor(s.x[i]*5.1+s.z[i]*3.7)),e=q%2?1:-1,P=K.spot(s,i,e*(s.h[i]-.3)),x=P.x,z=P.z,nx=P.nx*e,nz=P.nz*e;if(Math.hypot(x-PL.x,z-PL.z)>r)continue;
      if(v&&q%3===0){const w=/Esplanade/.test(n)&&q%5<3?P.tx<0?1:-1:0;put('view',x,z,w?Math.atan2(P.tx*w,P.tz*w)+(q%7-3)*.12:Math.atan2(nx,nz)+(q%7-3)*.13,{g:1+q%2})}
      if(g&&q%5<2)for(let k=0;k<6;k++){const f=k%2?-1:1,o=(f<0?.6-2*s.h[i]:0)+f*(2.6+(q+k*3)%7*1.7),X1=x+nx*o,Z1=z+nz*o,h=H(X1,Z1),gx=(H(X1+1,Z1)-H(X1-1,Z1))/2,gz=(H(X1,Z1+1)-H(X1,Z1-1))/2,sl=Math.hypot(gx,gz);if(sl>.28||Math.abs(h-H(x,z))>3.4||![[0,0],[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]].every(([a,b])=>cell(X1+a,Z1+b)===0&&W.turf(X1+a,Z1+b)>.4&&K.bare(X1+a,Z1+b,.3)))continue;put('lawn',X1,Z1,sl>.035?Math.atan2(-gx,-gz):q*.7,{g:1+q%4,sl});break}}}}
const ACT={bus:['text','wait','pocket','text','phone','cross','lookabout','pocket','stand'],shop:['lookabout','pocket','text','phone','cross','idle'],pub:['drink','talk','laugh','chat','drink'],sit:['sit'],view:['photo','lookabout','pocket','cross','photo','text','pocket'],lawn:['lawn','lawn2']};
const PARKS=/Gardens|Meadows|Links|Calton Hill|Holyrood|Park\b|Inverleith|Green/,VIEWS=/Esplanade|Calton Hill|Holyrood|The Mound|Grassmarket|Gardens|Meadows/;
function stand(p){// a knot of supporters round the pub door
  if(p.k==='pub'&&day.sing&&p.g>1&&Math.abs(Math.floor(p.x*3+p.z))%3<2){const n=4+Math.floor(R()*3),l=[],cx=p.x+Math.sin(p.yaw+1.57)*0,cz=p.z;for(let i=0;i<n;i++){const a=i/n*6.283+R()*.4,r=.75+n*.09,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(cell(x,z)!==0||K.wall(x,z))continue;const w=new Walker({x,z},{team:'hearts',from:day.from,yaw:a+Math.PI+(R()-.5)*.5,rest:90+R()*120,does:'talk'});w.post=p;l.push(w)}if(l.length){l.forEach((w,i)=>{if(i%2&&R()<.8)w.take('pint')});p.w=l[0];if(l.length>2)day.knot(l);return l[0]}}
  if(p.k==='meet'||p.k==='steward'||p.k==='police'){const act=pick(p.does),l=party(p,p.g||1,{yaw:p.yaw,team:p.team,from:p.from,names:p.any?[face(p.x,p.z,p.any)]:p.names,look:p.look,own:p.own,rest:p.stay?1e6:50+R()*90,does:act});l.forEach((w,i)=>{w.post=p;w.stand=p.does;if(p.stay)w.stay=w.keep=1;if(!i)return;if(p.k==='police'){w.pal=null;w.rest=1e6;w.x=p.x+Math.cos(p.yaw)*.85;w.z=p.z-Math.sin(p.yaw)*.85;w.yaw=w.ty=p.yaw+.35;w.does=pick(p.does);return}const a=i===1?0:i===2?.95:-.95;w.x=p.x+Math.sin(p.yaw+a)*.95;w.z=p.z+Math.cos(p.yaw+a)*.95;w.yaw=w.ty=Math.atan2(p.x-w.x,p.z-w.z)});return p.w=l[0]}
  // on the grass, for the rest of the afternoon: beside each other, a little turned in
  if(p.k==='lawn'){const n=p.g||1;let a=null;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.95,x=p.x+Math.cos(p.yaw)*o,z=p.z-Math.sin(p.yaw)*o,w=new Walker({x,z},{yaw:p.yaw-o*.45,rest:1e6,stay:1,sit:1,does:pick(ACT.lawn)});w.sat=w.fixed=1;if(p.sl>.07)w.shy=1;w.lift=-.475*w.m.sc;w.post=p;a=a||w}return p.w=a}
  if(p.k==='view'){const l=party(p,p.g,{yaw:p.yaw,rest:p.must?1e6:20+R()*50,does:pick(ACT.view)});l.forEach((w,i)=>{w.stand=ACT.view;w.post=p;if(i){w.x=p.x+Math.cos(p.yaw)*.8;w.z=p.z-Math.sin(p.yaw)*.8;w.yaw=w.ty=p.yaw-.25;w.does=pick(ACT.view)}if(p.must)w.stay=w.keep=w.fixed=1;if(p.y){w.fy=p.y;w.m.flat=1;if(R()<.5){w.kit=null;w.m.look={...w.m.look,sc:0};w.stand=['pushst'];w.does='pushst'}}});if(p.dog)l[0].lead();return p.w=l[0]}
  const o={yaw:p.yaw,rest:25+R()*70,does:pick(ACT[p.k])};let l;if(p.k==='pub'){l=party(p,p.g,{yaw:p.yaw,rest:40+R()*80,does:'talk'});l.forEach((w,i)=>{if(!i)return;const a=i===1?0:i===2?.95:-.95;w.x=p.x+Math.sin(p.yaw+a)*.92;w.z=p.z+Math.cos(p.yaw+a)*.92;w.yaw=w.ty=Math.atan2(p.x-w.x,p.z-w.z)});for(const w of l){w.stand=ACT.pub;if(R()<.6)w.take('pint')}}else l=[new Walker(p,p.k==='sit'?{...o,sit:1}:o)];const w=l[0];if(p.k==='sit'){w.sat=1;w.fixed=1;w.lift=p.lift||0}p.w=w;w.post=p;return w}
export function folkTick(dt){K.clock.t=clk+=dt;made=0;const hop=Math.hypot(PL.x-px,PL.z-pz),jump=hop>38;if(dt>0&&hop<dt*30){const k=Math.min(1,dt*.7);go.x+=((PL.x-px)/dt-go.x)*k;go.z+=((PL.z-pz)/dt-go.z)*k;go.v=Math.hypot(go.x,go.z)}else if(jump)go.x=go.z=go.v=0;px=PL.x;pz=PL.z;if(jump){fresh=1;T=0;since=clk;wt=0}const inC=X.inCastle&&!onEsplanade(PL.x,PL.z)&&castleNet();
  const done=inC||W.room||K.work(PL.x,PL.z,fresh?120:150,fresh?45:1.6);if(fresh&&!done&&T++<20)wt=0;
  me.x=PL.x;me.z=PL.z;me.sp=Math.hypot(PL.vx,PL.vz);me.yaw=Math.atan2(PL.vx,PL.vz);about=[me];for(const n of X.G&&X.G.npcs||[])if(!n.hide&&n.d<50)about.push(n);for(const l of[folk,fans])for(const f of l)if(f.d<50&&!(f.state==='down'))about.push(f);
  fight=null;for(const f of fans)if(f.state==='chase'&&!f.law&&f.d<26){fight=fight||{near:0};if(f.d<9)fight.near=1}
  if((wt-=dt)<0){wt=1.2;places();const q=X.job&&X.job.g&&X.job.g.t==='quietly',c=inC?22:K.crowdFor(PL.x,PL.z,82);want=Math.min(X.crowd||day.max||FEW.folk,q?12:c*(X.busy||1),fresh?faces().filter(ready).length*(day.march?20:day.max?11:6):999);
    // hardly anybody to be seen from here: the next ones come out of the nearest corner, and somebody far off makes room for them
    let n=0;const sx=-Math.sin(PL.yaw),sz=-Math.cos(PL.yaw),calm=!day.max||K.side(PL.x,PL.z);if(!fresh&&!inC&&calm)for(const f of folk)if(f.d<45&&(f.x-PL.x)*sx+(f.z-PL.z)*sz>f.d*.5&&clear(f.x,f.z,PL.x,PL.z))n++;few=!fresh&&!inC&&calm&&n<Math.min(9,want*BUSY.thin);lively=cl((c*(X.busy||1)-20)/40,0,1)*(K.calm(PL.x,PL.z)?.3:1);const mov=go.v>1.2&&!fresh&&!inC&&BUSY.arc>0,hx=mov?go.x/go.v:sx,hz=mov?go.z/go.v:sz,out=BUSY.door>0&&!fresh&&!inC&&calm&&!X.quiet&&R()<(few?1:BUSY.door)*lively&&faces().some(ready);
    if(few&&folk.length-folk.filter(f=>f.keep).length>=want-1){let b=null;for(const f of folk)if(f.d>58&&!f.keep&&!f.stay&&!f.post&&(!b||f.d>b.d)&&!(mov&&(f.x-PL.x)*hx+(f.z-PL.z)*hz>0)&&unseen(f.x,f.z,f.d))b=f;if(b)for(const f of new Set([b,b.pal,...(b.grp||[])]))if(f&&!f.gone&&!f.keep&&f.d>45&&unseen(f.x,f.z,f.d))f.remove()}
    // on the move the people are spent in front of you: whoever walks far behind your back makes room, a few at a time (a pair or a group together or not at all,
    // never somebody with a place to stand or sit, and not while the places ahead cannot be filled); and now and then somebody steps out of a shop ahead
    if(mov&&R()<lively&&folk.length-folk.filter(f=>f.keep).length>=want-3){let m=1+go.v*.6;for(const f of[...folk]){if(m<1)break;if(f.gone||f.pal||(f.x-PL.x)*hx+(f.z-PL.z)*hz>-BUSY.back)continue;const g=f.grp||[f];if(g.every(idle)){for(const w of g)if(!w.gone)w.remove();m--}}}
    if(out)stepOut(hx,hz)}
  if(!X.quiet&&!W.room&&faces().some(ready)){for(const p of posts)if(p.must&&!p.w&&(!p.names||p.names.every(ready))&&(!p.any||p.any.some(ready))){const d=Math.hypot(p.x-PL.x,p.z-PL.z);if(fresh||unseen(p.x,p.z,d))stand(p)}let k=fresh?70:folk.length<want*.5?3:1;const kept=folk.filter(f=>f.keep).length,mov=go.v>1.2&&!fresh&&BUSY.arc>0,hx=mov?go.x/go.v:-Math.sin(PL.yaw),hz=mov?go.z/go.v:-Math.cos(PL.yaw),ring=few?BUSY.ring:78;while(k-->0&&folk.length-kept<want){if(inC){const c=walks.filter(k=>{const d=gap(k,PL);return d<95&&(fresh||unseen(k.x,k.z,d))});if(!c.length)break;const n=pick(c),l=party(n,howMany(),{net:walks});for(const w of l){w.node=n;w.pick()}continue}
      // about three in ten are not going anywhere
      const ok=p=>!p.w&&!p.must&&Math.hypot(p.x-PL.x,p.z-PL.z)>5&&(fresh||(mov?Math.hypot(p.x-PL.x,p.z-PL.z)>ring&&(p.x-PL.x)*hx+(p.z-PL.z)*hz>0:unseen(p.x,p.z,Math.hypot(p.x-PL.x,p.z-PL.z),ring))),ln=folk.filter(f=>f.post&&f.post.k==='lawn').length,st=folk.filter(f=>f.post).length-ln,c=ln<want*(mov?BUSY.lawn:.26)&&R()<.4?posts.filter(p=>p.k==='lawn'&&ok(p)):st<want*.3?posts.filter(p=>p.k!=='lawn'&&ok(p)):[];if(c.length&&(c[0].k==='lawn'||R()<.45)){stand(pick(c));continue}
      if(!K.strips.length)break;let y=null;for(let i=0;i<14&&!y;i++){let c;
        // most tries aim somewhere: on the move in front of you, at the far end of what you can see or where a corner may hide them; just arrived, in front of you;
        // standing, on your own pavement behind your back (a pavement is measured every 2.4 m), to come walking past you
        if(R()<(mov?BUSY.arc:fresh?BUSY.front:BUSY.pass)*lively){if(mov||fresh){const far=mov&&R()<.6,a=far?ring+1+R()*(86-ring):mov?18+R()*68:6+R()*70,b=(R()-.5)*(far?24:mov?56:28);c=K.spotNear(PL.x,PL.z,PL.x+hx*a-hz*b,PL.z+hz*a+hx*b)}else{const o=K.locate(PL.x,PL.z,9);c=o&&{s:o.s,u:cl(o.u+(R()<.5?1:-1)*(7.5+R()*14),.5,o.s.n-1.5)}}if(!c)continue}else{c=K.anySpot(PL.x,PL.z,few&&i<10?46:92);if(!c)break}
        const P=K.spot(c.s,c.u,0),d=Math.hypot(P.x-PL.x,P.z-PL.z);if(d>88||d<(fresh?5:16)||fresh&&d>55&&R()<.5||!(fresh||unseen(P.x,P.z,d,ring))||mov&&(P.x-PL.x)*hx+(P.z-PL.z)*hz<0)continue;if(folk.some(f=>Math.hypot(f.x-P.x,f.z-P.z)<(day.march?2.3:fresh?3.2:7)))continue;const to=P.tx*(PL.x-P.x)+P.tz*(PL.z-P.z)>0?1:-1;y={...c,dir:R()<((d>50||few||BUSY.pass>0&&ahead(P.x,P.z)<0)&&!fresh?.85:.5)?to:-to,x:P.x,z:P.z,yaw:0};y.yaw=Math.atan2(P.tx*y.dir,P.tz*y.dir)}
      if(!y)break;const fan=day.share&&R()<day.share&&(!day.goal||K.far(y.s,y.u,day.goal)<1e6),l=party(y,fan?1+Math.floor(1+R()*3.2):howMany(),{way:{s:y.s,u:y.u,dir:y.dir},yaw:y.yaw,...(fan?{team:'hearts',from:day.from,goal:day.goal}:{})});if(fan&&day.goal){l[0].head();l[0].yaw=l[0].ty=y.yaw+(l[0].way.dir!==y.dir?Math.PI:0);
        // on the way to the match they come in droves: another two or three lots of them close behind
        if(day.march&&R()<.55)for(let j=1,n=1+Math.floor(R()*3);j<=n&&folk.length-kept<want;j++){const e=l[0].way.dir,u=y.u-e*j*(1+R()*.6);if(u<.5||u>y.s.n-1.5)break;const Q=K.spot(y.s,u,0),x=Q.x,z=Q.z;if(!fresh&&!unseen(x,z,Math.hypot(x-PL.x,z-PL.z)))break;const g=party({x,z},1+Math.floor(1+R()*3.2),{way:{s:y.s,u,dir:e},yaw:l[0].yaw,team:'hearts',from:day.from,goal:day.goal});g[0].head();for(const w of g)l.push(w)}}if(!fan&&!W.hill&&R()<.06&&!l[0].kit&&folk.filter(f=>f.pram!==undefined).length<(FEW.folk>40?3:1))l[0].push();else if(!fan&&l.length<3&&!l[0].kit&&!inC&&R()<(y.s.way?.22:.06)&&folk.filter(f=>f.dog).length<(FEW.folk>40?3:1))l[0].lead();
      // and somebody out for a run
      if(!fan&&l.length===1&&y.s.way&&!COAT.test(l[0].name)&&l[0].pram===undefined&&!l[0].dog&&PARKS.test(y.s.r.n||'')&&R()<.2){const w=l[0];w.kit=null;w.m.look={...w.m.look,sc:0};w.m.style='walk';w.pace=2.7+R()*.5}for(const w of l)w.sp=w.v=w.pace*.95}
    // a new place may fill up in front of your eyes only for the first moments
    if(done&&X.on&&(folk.length-kept>=want-2&&clk-since>.5&&faces().filter(ready).length>9||clk-since>15))fresh=0}
  for(const f of[...folk]){f.update(dt);if(f.gone||f.d>112)f.remove()}
  // whoever still ends up at the tip of your nose is not drawn at all: never a face that fills the picture, never one you can see through
  for(const f of folk){if(!(f.d<1.6)&&!f.m.hid)continue;const h=Math.hypot(f.x-PL.x,f.z-PL.z,(f.y||0)+(f.sat?1.25:1.6)*f.m.sc-(PL.y||H(PL.x,PL.z))-1.66)<(f.m.hid?.60:.50);f.m.hid=h;if(!f.p.stub)f.p.root.visible=!h}
  PAD.length=MOV.length=0;if(X.G)X.G.carried=MOV;prams(X.scene,W.room?[]:folk.filter(f=>f.pram!==undefined&&f.d<90),ground);dogs(X.scene,W.room?[]:[...folk.filter(f=>f.dog&&f.d<90),...(W.tied||[]).filter(t=>Math.hypot(t.x-PL.x,t.z-PL.z)<48)],ground,dt);
  if(folk.length-folk.filter(f=>f.keep).length>want+5){let b=null;for(const f of folk)if(!f.stay&&!f.keep&&(!b||f.d>b.d)&&unseen(f.x,f.z,f.d))b=f;if(b)b.remove()}
  // the closest get real bodies
  let n=0;const fx=-Math.sin(PL.yaw),fz=-Math.cos(PL.yaw);for(const f of folk)if(!f.p.stub){const s=(f.x-PL.x)*fx+(f.z-PL.z)*fz;if(f.shy||f.d>OUT+2.5||s<-2.5&&f.d>4)back(f);else n++}
  if(n<HERE){let b=null;for(const f of folk)if(f.p.stub&&!f.shy&&f.d<OUT&&(!b||f.d<b.d)&&((f.x-PL.x)*fx+(f.z-PL.z)*fz>-1.5||f.d<3))b=f;if(b)lend(b)}}
