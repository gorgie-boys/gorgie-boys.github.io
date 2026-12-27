// What there is to come back for. Two things, and neither takes anything away if you miss a day.
// 1. The week card: seven days, Monday to Sunday. Do one thing on a day (a job, a side job, the day's dare, a minute of the match) and the day is stamped. Three days pay a little, and five
//    get you that week's pin, which no other week gives. Shown at the top of "Your season".
// 2. The last ten minutes: when the story is over Big Shug still has the final day on pause at 1-1 with ten minutes to go, because for as long as it is paused we are champions. He can stand one minute
//    of it a day, and each has a small errand and somebody else at the door. When all of it has been watched, that is it watched.
// The match, by the clubs' own reports and RTE: 1-1 from first-half stoppage time, off the post in the 79th, 2-1 in the 87th, 3-1 in the seventh minute of added time. No player is named.
import {ticks,always} from './plug.js';
import {X,PL,fans} from './state.js';
import {SV,save} from './save.js';
import {T as TILE} from './tile.js';
import {W,cell,pushOut} from './world.js';
import {WHO,MINUTES,TEXT,NEWS,PAUSE,MORN} from './lines.js';
import {Fan,Flow,openAt} from './crew.js';
import {TYPES,TOOLS,facade} from './missions.js';
import {wall,mine as today,key,dice,book,HAND} from './today.js';
import {BK} from './bike.js';
import {mark as pinAt} from './trips.js';
import {inPage,here} from './places.js';
import * as JB from './jobs.js';
import * as HUD from './hud.js';
import * as S from './sound.js';
const {mark,far,gang,mate,foes,word,muster,mine}=TOOLS,DAY=864e5,R=Math.random,{hypot}=Math;

/* ---------- the week ---------- */
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],page={};
const monday=ms=>key(ms-(new Date(ms).getUTCDay()+6)%7*DAY),sum=o=>{let n=0;for(const k in o||{})if(!/^min_/.test(k))n+=+o[k]||0;return n};
// {k: the Monday, d: a letter for each day, p: the pins, each by the Monday of its week}
function week(ms){const w=HAND||X.test?page.week||(page.week={}):SV.week||(SV.week={}),k=monday(ms);if(!Array.isArray(w.p))w.p=[];
  // a card from a week that has not begun where you are (stamped by Edinburgh's clock, or on the far side of the world) is kept till you get there
  if(w.k!==k&&!ahead(w,ms)){w.k=k;w.d='0000000'}return w}
const ahead=(w,ms)=>{const d=Date.parse(w.k)-ms;return d>0&&d<2*DAY},dayOf=(w,ms)=>ahead(w,ms)?0:(new Date(ms).getUTCDay()+6)%7;
const stamps=w=>[...w.d].filter(c=>c==='1').length;
// everything that counts as having been out: it only ever goes up, but for a new game
const doing=()=>{const ms=wall();return sum(SV.done)+sum(SV.side&&SV.side.n)+tv().n+(ms!==null&&book(ms).w?1:0)};
// what there is to come back for
const morn=()=>{const j=JB.nextJob();return MORN[j?j.who:tv().n<MINUTES.length&&SV.done.hame?'min':'none']||MORN.none};
let was=-1,wk=0,busy=0;
function weekly(ms){
  const n=doing(),w=week(ms),i=dayOf(w,ms);if(was<0||n<was||n>was+3){was=n;return}
  if(n===was||w.d[i]==='1'){was=n;return}
  // not on top of the end of the thing itself
  if(X.job||X.talk||X.shot||HUD.talking()){busy=0;return}if((busy+=1)<6)return;busy=0;was=n;
  w.d=w.d.slice(0,i)+'1'+w.d.slice(i+1);const c=stamps(w);
  if(c===5&&!w.p.includes(w.k)){w.p.push(w.k);S.good(1);S.cheer(.5);HUD.banner(pin(w.k)[0],'Five days oot this week, and that\u2019s this week\u2019s pin. No other week gives it.',4)}
  else if(c===3){SV.quid+=15;S.coin();HUD.toast('Three days oot this week.  +\u00a315. Two more and there\u2019s a pin in it.',1)}
  else{S.tick();HUD.toast(`${DAYS[i]}: stamped. ${c===4?'One more for the pin. ':c>5?'Showing off noo. ':''}${morn()}`)}
  save()}
/* the pins: enamel, gold round the edge. A shape for the week and a colour for the time of year, so it is years before two are alike. [name, drawing] in a square of 48 */
const G='#d9b25a',M9='#6a0f28',I='#f1e6cf',K9='#1c1a1c';
const PINS=[
  ['The pie',c=>`<path d="M7 22h34l-4 17H11z" fill="#c98a3c"/><ellipse cx="24" cy="21" rx="18" ry="7" fill="${c}"/><path d="M20 20q4-3 8 0" fill="none"/><path d="M13 27l1 9M20 29v9M28 29v9M35 27l-1 9"/>`],
  ['The can',c=>`<path d="M15 19h18v22a2 2 0 0 1-2 2H17a2 2 0 0 1-2-2z" fill="${c}"/><path d="M15 19q0-6 5-7h8q5 1 5 7z" fill="${I}"/><path d="M21 12V6h6v6z" fill="${K9}"/><path d="M27 8h6"/>`],
  ['The tram',c=>`<path d="M6 17h36v17H6z" fill="${I}"/><path d="M6 27h36v7H6z" fill="${c}"/><path d="M10 20h7v5h-7zM20.500 20h7v5h-7zM31 20h7v5h-7z" fill="${K9}"/><path d="M24 17V9M17 9h14"/><circle cx="14" cy="36" r="3" fill="${K9}"/><circle cx="34" cy="36" r="3" fill="${K9}"/>`],
  ['The bike',c=>`<circle cx="12" cy="31" r="8" fill="none"/><circle cx="36" cy="31" r="8" fill="none"/><path d="M12 31l7-14h12l5 14M19 17l6 14H12M31 17l-6 14M16 17h6M31 17l-1-5h5" fill="none" stroke="${c}" stroke-width="3"/>`],
  ['The rock',c=>`<path d="M3 41l5-13 4-3 3-9h3v-3h3v3h2V9h3v3h3V9h3v9h4v-3h4v8l3 5 2 13z" fill="${c}"/><path d="M8 28l9 5 8-4 10 4 9-5" fill="none"/>`],
  ['The seat',c=>`<path d="M2 40q7-7 12-16 5-10 10-13 5 1 7 10 6 2 9 9 3 6 6 10z" fill="${c}"/><path d="M14 24q8 1 12 8M31 21q-2 7 2 13" fill="none"/>`],
  ['The scarf',c=>`<path d="M12 9q12 9 24 0l4 7q-5 5-10 6l7 18-8 3-6-17-5 17-8-2 6-19q-5-1-8-6z" fill="${c}"/><path d="M12 35l8 2M14 29l7 2M28 34l7-3M26 28l7-2" stroke="${I}" stroke-width="2.600"/>`],
  ['The drum',c=>`<path d="M8 16v18q16 9 32 0V16" fill="${c}"/><ellipse cx="24" cy="16" rx="16" ry="6" fill="${I}"/><path d="M8 20l8 17 8-15 8 15 8-17" fill="none" stroke="${I}"/>`],
  ['The gun',c=>`<path d="M8 20l30-7 2 7-29 9z" fill="${K9}"/><circle cx="17" cy="32" r="9" fill="${c}"/><circle cx="17" cy="32" r="2.500" fill="${G}"/><path d="M17 23v18M8 32h18" /><path d="M42 12l4-3M43 16h4" />`],
  ['The lum',c=>`<path d="M12 20h24v22H12z" fill="${c}"/><path d="M10 15h28v5H10z" fill="${I}"/><path d="M14 8h5v7h-5zM21.500 8h5v7h-5zM29 8h5v7h-5z" fill="#c98a3c"/><path d="M12 28h24M12 35h24M20 20v8M28 28v7"/>`],
  ['The brolly',c=>`<path d="M4 25Q6 8 24 7q18 1 20 18-5-4-10 0-5-4-10 0-5-4-10 0-5-4-10 0z" fill="${c}"/><path d="M24 25v13q0 4 4 4t4-4" fill="none"/><path d="M14 25q1-12 10-18 9 6 10 18" fill="none"/>`],
  ['The heart in the road',()=>`<path d="M24 42C10 32 5 25 5 17a9 9 0 0 1 19-4 9 9 0 0 1 19 4c0 8-5 15-19 25z" fill="${M9}"/><path d="M24 13v29M9 25h30M14 10l5 15M34 10l-5 15" stroke="${K9}" stroke-width="1.400"/>`]];
const INK=[M9,'#1f4e79','#8a5a14','#5b2a6e'];
const number=k=>Math.round(Date.parse(k)/DAY/7),pin=k=>{const n=number(k);return PINS[(n%PINS.length+PINS.length)%PINS.length]},ink=k=>INK[(Math.floor(number(k)/PINS.length)%4+4)%4];
const draw=(k,s=1)=>`<svg viewBox="0 0 48 48" style="width:${s}em;height:${s}em;vertical-align:-.12em" fill="none" stroke="${G}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-label="${pin(k)[0]}">${pin(k)[1](ink(k))}</svg>`;
// what goes at the top of the page behind "Your season"
X.week=()=>{const ms=today();if(ms===null)return'';const w=week(ms),c=stamps(w),i=dayOf(w,ms),p=w.p,has=p.includes(w.k);
  const d=DAYS.map((n,j)=>`<span style="${w.d[j]==='1'?'color:var(--o)':j===i?'text-decoration:underline;text-decoration-thickness:.07em;text-underline-offset:.14em':'opacity:.28'}">${n[0]}</span>`).join(' ');
  return`<p style="margin:0 0 .5em"><span style="letter-spacing:.02em">${d}</span> ${has?draw(w.k,1.1):''}<br>${has?'This week\u2019s pin is yours.':c?`${['','One day','Two days','Three days','Four days'][c]||'Five days'} oot this week. ${5-c>0?`${['','One','Two','Three','Four'][5-c]} more for the pin.`:''}`:'One job, one dare, anything at all, and the day\u2019s stamped. Five days for the pin.'}${p.length>(has?1:0)?`<br><span style="letter-spacing:.1em">${p.filter(k=>k!==w.k).slice(-14).reverse().map(k=>draw(k)).join(' ')}</span>`:''}${paused(ms)}</p>`};
const paused=ms=>{const t=!SV.done.derby?'':!SV.done.hame?PAUSE.page:tv().n>=MINUTES.length?'':next(ms)?PAUSE.wait:PAUSE.done.replace('{n}',80+tv().n);return t&&`<br>${t}`};
// the seven letters on the opening screen as well, beside where you left off
const letters=()=>{const ms=today(),l=document.querySelector('#menu.title .ld');if(ms===null||!l||!SV.week||l.querySelector('i'))return;const w=week(ms);if(!stamps(w))return;const i=dayOf(w,ms),b=document.createElement('i');b.style.cssText='font-style:normal;white-space:nowrap;letter-spacing:.12em';b.innerHTML=' '+DAYS.map((n,j)=>`<span style="opacity:${w.d[j]==='1'?1:.4}${j===i?';text-decoration:underline':''}">${n[0]}</span>`).join('');b.setAttribute('aria-label',stamps(w)+' of 7 days this week');l.append(b)};
always.push(function seven(){if(X.title&&HUD.M.on&&HUD.M.kind==='title')letters()});

/* ---------- the last ten minutes ---------- */
// {n: how many have been watched, k: the day of the last}
const tv=()=>HAND||X.test?page.tv||(page.tv={n:0,k:''}):SV.tv||(SV.tv={n:0,k:''});
export const next=ms=>{if(!SV.done.hame&&!(X.test&&page.on))return null;const t=tv();return t.n<MINUTES.length&&t.k!==key(ms)?MINUTES[t.n]:null};
// by the green shutter, where it all began: the back shop is behind it
const spot=()=>inPage('0_0',-94.9,134.3),beside=()=>inPage('0_0',-88.6,135.2);
let up=null,told='',tick9=0;
function job(m){const j={id:m.id,m,k:'0_0',who:m.who,t:'minute',title:m.title,pay:12,need:[],say:m.say,end:m.end,xz:openAt(...(m.who==='shug'?spot():beside()),6),kind:m.id,form:'after'};if(WHO[m.who]&&!WHO[m.who][1])WHO[m.who][1]='Female_Adult_09';return j}
function daily(ms){
  const m=next(ms),l=X.side||[],q=spot(),d=hypot(q[0]-PL.x,q[1]-PL.z),there=here(...q)&&d<330&&(TILE.k==='0_0'||X.roam);
  if(up&&(!m||m.id!==up.id)){if(X.job&&X.job.g===up||up.gone>X.t||X.talk)return;X.side=l.filter(j=>j!==up);up=null}
  if(!m||X.job||X.talk||up&&up.gone>X.t)return;
  if(!there){if(up){X.side=l.filter(j=>j!==up);up=null}}
  else if(!up){up=job(m);X.side=[up,...l]}else if(!l.includes(up))X.side=[up,...l];
  if(told!==m.id&&!X.shot&&!HUD.talking()&&X.t>14&&!(PL.down>0)&&!X.chased){told=m.id;S.pick();HUD.toast(TEXT[tv().n],1)}}
/* ---------- the errands ---------- */
// nothing in the way between two spots a few steps apart: no garden wall, no railing, no parked car
const open9=(x,z,X9,Z9)=>{const n=Math.ceil(hypot(X9-x,Z9-z)/.4)||1;for(let i=0;i<=n;i++){const q={x:x+(X9-x)*i/n,z:z+(Z9-z)*i/n},a=q.x,b=q.z;if(cell(a,b)===2)return false;pushOut(q,.3);if(hypot(q.x-a,q.z-b)>.06)return false}return true};
// a place to be sent to: on the street, so far from here by the way one walks it, and the same all day
function places(J,n,lo,hi){const a=J.g.xz,F=new Flow();F.to(a[0],a[1],Math.ceil(hi*.8));const l=X.nodes.filter(q=>{const i=F.id(q.x,q.z),d=i<0?9e9:F.d[i]*2;return d>lo&&d<hi&&hypot(q.x-a[0],q.z-a[1])>lo*.6&&cell(q.x,q.z)!==2&&here(q.x,q.z)}).map(q=>[dice(J.g.id,Math.round(q.x+TILE.o[0]),Math.round(q.z+TILE.o[1])),q]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]),o=[];
  for(const apart of[60,35,15])for(const q of l){if(o.length>=n)break;if(o.some(p=>hypot(p[0]-q.x,p[1]-q.z)<apart))continue;const e=openAt(q.x,q.z,9);if(open9(q.x,q.z,...e))o.push(e)}
  return o}
const person=(J,at,team='hearts',act='lookabout')=>{const f=mine(new Fan(team,at[0],at[1],'min',{state:'hold',shirt:team==='hearts'}));f.act=act;f.look=Math.atan2(PL.x-at[0],PL.z-at[1]);(J.ps||(J.ps=[])).push(f);return f};
const home=J=>{const a=J.g.xz;return{a,d:far(...a)}},quick=()=>BK.on?5:2.6;
const YES=['Is that for Shug? Aye, go on.','The night? Aye. I\u2019ll bring crisps.','He\u2019s still no watched it?','Naw! Has he no?','I\u2019ll get ma scarf.','Is Betty\u2019s chair free?','I was greetin\u2019 for a week.','Tell him I\u2019m coming. Tell him I\u2019m no okay.'];
const DOOR=['Three weeks he\u2019s had ma casserole dish. Aye, take it.','For Isla\u2019s Gran? Say nae more. She kens things.','A chair? It\u2019s got a wobble. So have I.','Who is it? Naw. Who? Oh! Come in! Naw, dinnae. Yer shoes.','I\u2019ll need it back for Sunday.'];
const ERRAND={
  // there and back with something. slow: not at a run
  fetch:{begin(J,m){[J.at]=places(J,1,m.far?170:90,m.far?330:190);if(!J.at)J.at=openAt(J.g.xz[0]+60,J.g.xz[1],30);J.f=person(J,J.at,'hearts','wait');J.late='Too late. He\u2019s lost his nerve. Tomorrow, he says. Or go again.';J.ok=1},
    tick(J,dt,m){const f=J.f;if(!J.got){J.t=[mark(f.x,f.z,m.from,2.3)];J.line=m.thing+': '+Math.round(f.d)+' m';J.hint=m.bike&&!BK.on&&f.d>40?HUD.key('bike')+'Take the bike':'';if(f.d<quick()){J.got=1;J.hint='';S.pick();f.act='wave';word(f,m.slow?'Two hands! TWO HANDS!':m.bike?'You never got them from me.':'There\u2019s broon sauce on it. Run!',3)}return}
      const{a,d}=home(J);J.t=[mark(...a,'Back to the shutter',2.6)];
      if(m.slow){const v=BK.on?Math.abs(BK.v):Math.hypot(PL.vx||0,PL.vz||0);J.ok=Math.max(0,Math.min(1,J.ok-(BK.on?dt*.5:v>3.4?dt*.34:-dt*.05)));J.part=J.ok;J.line=J.ok<.35?'It\u2019s sliding!':BK.on?'No on a bike!':'Walk. It\u2019s no set';if(J.ok<=0){JB.lose('That\u2019s trifle all doon Gorgie Road.');return}}
      else J.line=m.thing+': still '+(J.time>m.time*.35?'warm':'just about warm');if(m.bike&&!m.slow)J.line=m.thing+': get them back';
      if(d<quick()+.6)JB.win()}},
  // where he can see it from the shutter
  paint:{begin(J,m){const a=J.g.xz;J.h=facade(a[0],a[1],8,70)||facade(a[0],a[1],4,120)},
    tick(J){const h=J.h;if(!h){JB.win();return}const d=far(h.x,h.z);J.t=[mark(h.x,h.z,'Where he can see it',2.7)];J.line='One fresh heart, in sight of the telly';J.hint=d<4.4&&!X.sten?HUD.key('heart')+'Hold':''},
    heart(J,p,q,quick9){if(q<(quick9?.45:.56)||hypot(p.px-J.h.x,p.pz-J.h.z)>14)return false;p.team='hearts';JB.win();return true}},
  // chap, wait, and see what comes out. The last one has the chair
  doors:{begin(J,m){const a=J.g.xz,l=(W.doors||[]).map(d=>[hypot(d.x-a[0],d.z-a[1]),d]).filter(q=>q[0]>12&&q[0]<150&&here(q[1].x+q[1].nx,q[1].z+q[1].nz)&&open9(q[1].x+q[1].nx*1.2,q[1].z+q[1].nz*1.2,q[1].x+q[1].nx*5,q[1].z+q[1].nz*5)).sort((p,q)=>dice(J.g.id,Math.round(p[1].x))-dice(J.g.id,Math.round(q[1].x))).map(q=>q[1]);J.ds=[];for(const d of l)if(J.ds.length<m.n&&J.ds.every(q=>hypot(q.x-d.x,q.z-d.z)>22))J.ds.push(d);J.i=0;J.k=0;J.w=0},
    tick(J,dt){J.near=null;const o=J.ds[J.i];if(!o){const{a,d}=home(J);J.t=[mark(...a,'Back to the shutter',2.6)];J.line='One good chair. Mind the paintwork';if(d<3||BK.on&&d<5)JB.win();return}
      const x=o.x+o.nx*1.2,z=o.z+o.nz*1.2,d=far(x,z);J.t=[mark(x,z,'Chap the door',2.4)];J.line=`Doors: ${J.i} of ${J.ds.length}`;
      if(J.w>0){if((J.w-=dt)>0)return;const last=J.i===J.ds.length-1;HUD.bubble({x:x+o.nx*.2,z:z+o.nz*.2,stay:1,tall:.96},last?'Here. That\u2019s Betty\u2019s good chair, that. BETTY!':J.i?DOOR[Math.floor(dice(J.g.id,'d')*3)]:'Naw, sorry. Oh, it\u2019s for HER? Try next door. Say I helped.',4);S.pick();J.i++;return}
      if(d<2.2&&!BK.on)J.near=()=>['Chap the door',()=>{J.w=1.3;S.tap();setTimeout(S.tap,170);setTimeout(S.tap,340)},0]}},
  // round the block with a big man who has not been breathing
  walk:{begin(J){J.f=mate('shug',0);J.ps=[J.f];const l=places(J,4,50,170),a=J.g.xz;l.sort((p,q)=>Math.atan2(p[1]-a[1],p[0]-a[0])-Math.atan2(q[1]-a[1],q[0]-a[0]));J.l=l.slice(0,3);J.i=0;J.air=.35;J.sy=2;J.lost=0},
    tick(J,dt){const f=J.f;if(!fans.includes(f)){JB.lose('Shug\u2019s away home.');return}const q=J.l[J.i],{a,d}=home(J),p=q||a;J.t=[mark(p[0],p[1],q?'Round the block':'Back to the shutter',2.4)];
      const near=f.d<9&&f.v>.7;J.air=Math.min(1,J.air+(near?dt/55:0));J.lost=f.d>22?J.lost+dt:0;J.part=J.air;J.line=f.d>14?'He\u2019s stopped at a pie shop. Go back for him':'In through the nose';J.near=null;
      if(J.lost>14){JB.lose('You lost a man of six foot five.');return}
      if((J.sy-=dt)<0&&f.d<14){J.sy=7+R()*4;const T=['What if I just never watched it?','Ma da never saw us win it either. He\u2019d a good laugh, but.','Is that place still open? Naw. Aye. Right. No shops.','I was that sure. I\u2019d bought a hat.','Do you ever just stand in the shower and go: the eighty-seventh minute?','That\u2019s the lamp post I hugged at one\u2013nil.','You\u2019re awfy quick for somebody wi\u2019 wee legs.'];word(f,T[(J.ti=(J.ti??-1)+1)%T.length],4)}
      if(q?far(...q)<(BK.on?7:4)&&f.d<14:d<4&&f.d<12){if(q){J.i++;S.pick()}else JB.win()}}},
  // two of them, and a letterbox
  fight:{begin(J,m){const a=J.g.xz;J.f=gang('hibs',m.n,TOOLS.corner(a[0],a[1],45,95),{state:'to',shirt:true});J.fl=new Flow();J.fl.to(a[0],a[1],120);for(const f of J.f){f.to=[...a];f.then='to';f.pace=2.6}J.shout=0;S.alert(1)},
    tick(J,dt){const l=foes(),a=J.g.xz;J.t=l.map(f=>mark(f.x,f.z,f.state==='chase'?'':'For the letterbox',2.3));J.part=1-J.shout/6;if(!l.length){JB.win();return}muster(l,dt);let at=0;
      for(const f of l){if(f.state!=='chase'&&f.d<5&&(PL.mode==='fists'&&PL.atk<1||f.d<2.2)){f.state='chase';f.lost=-1e6;word(f,'Who telt you?',2.4)}if(f.state!=='chase'&&hypot(f.x-a[0],f.z-a[1])<4){at=1;f.state='hold';f.act='cheer';f.look=Math.atan2(a[0]-f.x,a[1]-f.z);if((f.sh=(f.sh||0)-dt)<0){f.sh=2.2;word(f,['HERE, SHUG! GUESS WHAT!','It finished THREE\u2026','Is this thing open? SHUG!'][Math.floor(R()*3)],2)}}
        else if(f.state!=='chase'){const v={},n=hypot(f.x-a[0],f.z-a[1])>7&&J.fl.dir(f.x,f.z,v);f.state='to';f.to=n?[f.x+v.x*4,f.z+v.z*4]:[...a]}}
      if(at)J.shout+=dt;J.line=at?'They\u2019re at the letterbox!':'Two of them, wi\u2019 the score';if(J.shout>=6)JB.lose('They got it oot. He says he had his fingers in his ears.')},},
  // five who will come and sit with him
  gather:{begin(J,m){J.l=places(J,m.n,35,150).map((q,i)=>person(J,q,'hearts',['phone','lookabout','wait','idle','talk'][i%5]));J.n=0},
    tick(J,dt){const l=J.l.filter(f=>fans.includes(f)),need=J.g.m.n;for(const f of l){if(!f.in&&f.d<(BK.on?4.5:3)){f.in=1;f.state='mate';f.slot=J.n++;S.pick();word(f,YES[(J.n*3+J.g.id.length)%YES.length],3);HUD.toast(J.n<need?`${J.n} of ${need}. They\u2019re following you.`:'That\u2019s five. Back to the shutter.')}}
      const out=l.filter(f=>!f.in),{a,d}=home(J);if(out.length&&J.n<need){J.t=out.map(f=>mark(f.x,f.z,'',2.3));J.line=`${J.n} of ${need} coming`;return}
      J.t=[mark(...a,'The shutter',2.6)];const wi=l.filter(f=>f.in&&f.d<26).length;J.line=wi<J.n?'Wait for them':'In you go, all of yous';if(d<4&&(wi>=Math.min(3,J.n)||(J.w=(J.w||0)+dt)>12))JB.win()}},
  // four bits of paper, stuck to things
  find:{begin(J,m){J.late='That\u2019s the rain on. They\u2019re away doon the drain.';J.l=places(J,m.n,40,180).map(q=>({q}));J.n=0},
    tick(J){const N=['\u201cShug. It was still the best year of ma life. Big Davie.\u201d','\u201cSecond is still up there. The bookies.\u201d','\u201cMa wee boy asks every night if it\u2019s next year yet.\u201d','\u201cYou owe me \u00a312 for the hat. Yer cousin.\u201d'],l=J.l.filter(p=>!p.on);
      for(const p of l)if(far(...p.q)<(BK.on?3.6:2.4)){p.on=1;S.pick();HUD.toast(N[J.n++%4],1)}
      const o=J.l.filter(p=>!p.on),{a,d}=home(J);if(o.length){J.t=o.map(p=>mark(p.q[0],p.q[1],'A note',1.7));J.line=`${J.n} of ${J.l.length} notes`;return}J.time=Math.max(J.time,40);J.t=[mark(...a,'Back to the shutter',2.6)];J.line='Take them to Shug';if(d<quick()+.6)JB.win()}},
  // round the doors she has missed, against the clock
  round:{begin(J,m){J.late='Half seven\u2019s been and gone.';J.l=places(J,m.n,80,280).map(q=>person(J,q,'hearts','wait'));J.n=0},
    tick(J){const l=J.l.filter(f=>!f.in);for(const f of l)if(f.d<(BK.on?6.5:3)){f.in=1;J.n++;f.act='wave';S.tick();word(f,['Half seven. I ken. She telt me.','She telt me twice!','Crisps. Right. What kind?','I was there, son. Aye, I\u2019ll come.'][J.n%4],2.6)}
      const o=J.l.filter(f=>!f.in);J.t=o.map(f=>mark(f.x,f.z,'',2.3));J.line=`${J.n} of ${J.l.length} telt`;J.hint=!BK.on&&o.length?HUD.key('bike')+'Take the bike':'';if(!o.length)JB.win()}},
  // nothing to do but be there
  sit:{begin(J){const a=J.g.xz,n=JB.who('shug');J.line='Stay wi\u2019 him';J.w=0;J.st=0;J.ms=[];for(const[k,i]of[['tam',1],['isla',2],['deek',3]]){const q=openAt(a[0]+Math.sin(i*2.1)*3,a[1]+Math.cos(i*2.1)*3,4),f=person(J,q,'hearts','wait');f.look=Math.atan2(a[0]-q[0],a[1]-q[1]);J.ms.push(f)}},
    // the match is heard, not seen: a line at a time, through a shutter
    tick(J,dt){const{a,d}=home(J),L=[[1.5,'[Ninety and one. Somebody\u2019s chair creaks.]'],[6,'[Ninety and three. Shug has your sleeve.]'],[10.5,'[Ninety and five. It\u2019s Betty\u2019s chair.]'],[15,'[Ninety and six. Nobody has breathed. Jean is counting.]'],[20,'[Ninety and seven.]']];J.t=d>5?[mark(...a,'Shug',2.4)]:[];if(d>5){J.line='Dinnae leave him';return}J.line='Stay wi\u2019 him';J.w+=dt;X.hold=J.w>1&&J.w<22?1:0;
      if(L[J.st]&&J.w>L[J.st][0]){HUD.toast(L[J.st][1],1);J.st++;S.hush&&J.st===4&&S.hush(4)}if(J.w>23){X.hold=0;JB.win()}}}};
TYPES.minute={
  begin(J){const m=J.g.m;J.time=m.time||999;J.i=0;ERRAND[m.t].begin(J,m)},
  tick(J,dt){J.hint='';ERRAND[J.g.m.t].tick(J,dt,J.g.m)},
  heart(J,p,q,k){const e=ERRAND[J.g.m.t];return e.heart?e.heart(J,p,q,k):false},
  end(J,ok){X.hold=0;if(!ok)return;const t=tv(),ms=today(),n=++t.n;if(ms!==null)t.k=key(ms);delete J.g.kind;
    const s=n<8?'1\u20131':n<11?'2\u20131':'3\u20131';J.done=n<11?`${80+n} minutes gone, ${s}`:'That\u2019s it watched';
    setTimeout(()=>{delete SV.done[J.g.id];if(n<11)HUD.toast('That\u2019s it paused again till the morn.',1);else{HUD.toast('The telly goes back to ma cousin. The chair stays.',1)}save()},9000);/* he stays where he is for his last word */J.g.gone=X.t+10},
  back:J=>openAt(spot()[0]+1.6,spot()[1]+1.2)};
{const s=JB.SIDE9,l0=s.list,g0=s.go,row=()=>{const ms=today(),m=ms===null?null:next(ms);return m?[{id:m.id,title:m.title,sub:WHO[m.who][0]+', at the green shutter',done:false,far:!up,here:!!up,best:'',pay:12}]:[]};
  s.list=()=>[...row(),...l0()];s.go=id=>{if(!/^min_/.test(id))return g0(id);const q=spot();pinAt(q[0]+TILE.o[0],q[1]+TILE.o[1],'The green shutter');HUD.toast('The green shutter, Gorgie Road. Follow the mark.',1);return''}}

/* ---------- what is new, for somebody with a save from before ---------- */
let calm9=0;
function news(){
  if(X.test&&!page.on)return;if((SV.news||0)>=NEWS.n)return;
  // a new game knows no other: nothing is new to it
  if(!SV.done.shutter&&!(SV.hearts||[]).length){SV.news=NEWS.n;return}
  if(X.job||X.talk||X.shot||X.chased||HUD.talking()||PL.down>0){calm9=0;return}if(++calm9<5)return;
  SV.news=NEWS.n;save();HUD.banner(NEWS.a,NEWS.t,6)}

/* ---------- once a second of play ---------- */
ticks.push(function comeback(dt){if((tick9-=dt)>0)return;tick9=1;const ms=today();if(ms===null||!X.on||X.title)return;if((SV.hearts||[]).length>2||SV.done.scarves||X.test)weekly(ms);if(W.room)return;daily(ms)});
// after the derby, once, when nothing else is going on: what Shug has on pause
let quiet9=0;function onPause(){if(X.test&&!page.on||!SV.done.derby||SV.done.hame||SV.once.pause)return;if(X.job||X.talk||X.shot||X.chased||HUD.talking()||PL.down>0){quiet9=0;return}if(++quiet9<25)return;SV.once.pause=1;save();S.pick();HUD.toast(PAUSE.told,1)}
let tn=2;ticks.push(function whatsNew(dt){if((tn-=dt)>0)return;tn=1;if(X.on&&!X.title&&!W.room){news();onPause()}});
if(new URLSearchParams(location.search).has('test'))window.AFTER={MINUTES,PINS,ERRAND,tv,week,next,page,draw,get up(){return up},number,pin};
