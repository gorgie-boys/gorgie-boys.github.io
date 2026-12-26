// Turf: every district outside the twelve story ones can be won, and stays won. A rival tag you covered is a heart again when you come back, and the day the
// district's streets are all yours it says so once and pays £20. The rule for anybody else: SV.best.won[district key] is truthy once such a district is Hearts.
// Nothing here runs in a story district (the keys of PLACES in lines.js): those are claims.js's own and are left exactly as they were.
import {ticks,dead} from './plug.js';
import {PL,X} from './state.js';
import {T as TILE,INDEX,off as from9} from './tile.js';
import {H} from './world.js';
import * as P from './paint.js';
import * as CL from './claims.js';
import {on as CREW} from './crew.js';
import {SV,save} from './save.js';
import {PLACES} from './lines.js';
import {banner} from './hud.js';
import * as S from './sound.js';

const LOOK=6,      // seconds of play after arriving in which the district's tags may still turn up
  NEAR=1.5,        // a remembered place and a tag this close, each way, are the same tag (they are seeded 14 m apart)
  MOST=24,         // tags remembered for one district; sixteen are seeded
  MS=3,            // putting hearts back while you play: this much of a frame at most
  THEIRS=/^(easter-road|[34]_-[3-6]|5_-[2-6]|arthurs-seat|[45]_-1)$/;   // where the neighbours are Hibs or Celtic: the districts crew.js gives to them
let cur=null,clk=0,look=0,due=-1,off=0,hooked=0,done0=null,scrub0=null,seen=new WeakSet();const todo=[];

const story=k=>!!PLACES[k];
const best=()=>SV.best||(SV.best={});
const places=k=>{const b=SV.best;return b&&b.tg&&b.tg[k]||null};
const isWon=k=>{const b=SV.best;return!!(b&&b.won&&b.won[k])};
const hidden=()=>{const L=globalThis.LD;return!!(L&&!L.up)};                     // the loading poster is still up
const jobs=t=>{const J=X.job;return!!(J&&Array.isArray(J.tags)&&J.tags.some(o=>o&&o.p===t))};   // a tag a job put up is the job's
function fail(e){off=1;todo.length=0;dead.push('turf: '+(e&&e.message||e));console.warn('turf left out',e)}

/* ---------- remember ---------- */
// the tag's place in whole metres of its own district (?ahead: from9), two numbers a tag: SV.best.tg[district]=[x,z,x,z,…]
function note(k,t){seen.add(t);const b=best(),g=b.tg||(b.tg={}),l=g[k]||(g[k]=[]),f=from9(k),x=Math.round(t.px-f[0]),z=Math.round(t.pz-f[1]);
  for(let i=0;i<l.length;i+=2)if(Math.abs(l[i]-x)<=1&&Math.abs(l[i+1]-z)<=1)return 0;
  l.push(x,z);if(l.length>MOST*2)l.splice(0,l.length-MOST*2);return 1}
// a heart has just been taken by finish() in claims.js. p is the sheet its last dab went on: the tag's own, or one beside it when the heart ran off the edge
function covered(p){const T=TILE;if(off||!T||!p||story(T.k))return;const k=T.k;let n=0;
  if(p.tag){if(!jobs(p))n+=note(k,p)}
  else{const b=p.box||p,r=Math.max(.6,(b.size||1.5)*.45);for(const t of P.patches)if(t!==p&&t.tag&&t.s===p.s&&t.team!=='hearts'&&Math.abs(t.u-b.u)<r&&Math.abs(t.y-b.y)<r&&!jobs(t))n+=note(k,t)}
  if(n)save();
  if(X.over&&!isWon(k)&&due<0)due=2.9}                                            // after the street's own banner, as whole() in claims.js does it
// they have painted over one of yours: it is a tag again next time
function lost(p){const T=TILE;if(off||!T||!p||story(T.k))return;const l=places(T.k);if(!l)return;const f=from9(T.k),x=p.px-f[0],z=p.pz-f[1];let n=0;
  for(let i=l.length-2;i>=0;i-=2)if(Math.abs(l[i]-x)<=NEAR+.5&&Math.abs(l[i+1]-z)<=NEAR+.5){l.splice(i,2);n++}
  if(n){if(!l.length)delete SV.best.tg[T.k];save()}}
// the two listeners, each once, each calling whoever was there before and handing back its answer. A slip in here must never stop the painting
function done1(p,q,st){let r;if(typeof done0==='function')r=done0.apply(this,arguments);try{covered(p)}catch(e){fail(e)}return r}
function scrub1(p,f){let r;if(typeof scrub0==='function')r=scrub0.apply(this,arguments);try{lost(p)}catch(e){fail(e)}return r}
function hook(){hooked=1;const L=CL.listen;if(L&&L.done!==done1){done0=L.done;L.done=done1}if(CREW&&CREW.scrubbed!==scrub1){scrub0=CREW.scrubbed;CREW.scrubbed=scrub1}}
// (?test only) nothing is read back from a save with ?test, so a test may hand over what the save would have held
function handed(){if(!X.test)return;try{const s=sessionStorage.getItem('gb-turf-test');if(!s)return;sessionStorage.removeItem('gb-turf-test');const o=JSON.parse(s),b=best();if(o.tg)b.tg=o.tg;if(o.won)b.won=o.won}catch{}}

/* ---------- put back ---------- */
// a heart of yours that claims.js keeps and repaints itself is already on this tag
const mine=p=>{const f=from9(cur);return Array.isArray(SV.hearts)&&SV.hearts.some(h=>(h.k||'0_0')===cur&&Math.abs(h.x+f[0]-p.px)<1.4&&Math.abs(h.z+f[1]-p.pz)<1.4&&Math.abs(h.y-p.y)<1.3)};
const far=(a,b)=>Math.hypot(b.p.px-PL.x,b.p.pz-PL.z)-Math.hypot(a.p.px-PL.x,a.p.pz-PL.z);      // nearest last: they are taken from the end
function scan(){const l=places(cur);if(!l||!l.length)return;const n0=todo.length,f=from9(cur);
  for(const p of P.patches){if(!p.tag||seen.has(p))continue;let hit=0;for(let i=0;i<l.length;i+=2)if(Math.abs(l[i]+f[0]-p.px)<=NEAR&&Math.abs(l[i+1]+f[1]-p.pz)<=NEAR){hit=1;break}if(!hit)continue;
    seen.add(p);if(p.team==='hearts'||mine(p)||jobs(p))continue;
    const o=spot(p);todo.push({p,h:o.h,z:o.z,t:0,q:null,l:[p],n:0,f:0})}
  if(todo.length>n0&&todo.length>1)todo.sort(far)}
// where, and how big: what act.js gives a quick heart when you aim at the middle of a tag, on the flattest bit of wall there, so it is the heart you painted
function spot(p){const h={s:p.s,u:p.u,y:p.y},z=Math.min(2.2,Math.max(1.5,p.tag*1.1));
  if(typeof P.fit==='function'){const g=H(p.px,p.pz);for(const k of[z,1.3,1.05]){const f=P.fit(h,k,g);if(f)return{h:f,z:k}}}
  return{h,z}}
// the same dabs wholeHeart() makes, so they can be spread over frames; ms=0 does the lot
function dab(j,ms){const d=P.heartStep(j.z)*2,t0=ms?performance.now():0;let n=0;
  while(j.t<1){const q=P.heartStroke(j.h,j.t,j.z,'hearts',1.24);if(q!==j.q){j.q=q;if(!j.l.includes(q))j.l.push(q)}j.t+=d;if(ms&&!(++n&3)&&performance.now()-t0>ms)return 0}
  // then the runs, and a sheet a frame dried and put to sleep: drying one takes a while too
  if(ms)while(j.n<j.l.length){const o=j.l[j.n];while(o.flow&&o.dr&&o.dr.length&&j.f<500){o.flow(.05);j.f++;if(performance.now()-t0>ms)return 0}if(o.settle)o.settle();j.n++;j.f=0;return 0}
  const p=j.p,q=j.q;p.heart();p.team='hearts';if(q&&q!==p){q.heart();q.team='hearts'}p.box={u:j.h.u,y:j.h.y,size:j.z};P.newStroke();if(!ms)for(const o of j.l)if(o.settle)o.settle();return 1}
function paint(ms){while(todo.length){const j=todo[todo.length-1];if(!j.t&&(j.p.team==='hearts'||!P.patches.includes(j.p))){todo.pop();continue}if(!dab(j,ms)){P.newStroke();return}todo.pop();if(ms)return}}

/* ---------- win ---------- */
function crown(){const k=cur;if(story(k)||isWon(k)||!X.over)return;const b=best();(b.won||(b.won={}))[k]=1;SV.quid=(SV.quid||0)+20;save();
  const n=INDEX&&INDEX[k]&&INDEX[k].n||TILE&&TILE.name||'This bit';
  banner(`${n} is maroon`,(THEIRS.test(k)?'They\u2019ll no like that.':'That\u2019ll do.')+' +\u00a320',5);S.cheer(.6);S.coin()}

function arrive(){todo.length=0;seen=new WeakSet();due=-1;look=story(cur)?0:LOOK}
ticks.push(function turf(dt){if(off)return;
  if(todo.length&&TILE&&TILE.k===cur&&!(PL.on||PL.was||X.sten||PL.lastP))paint(MS);                   // never while you are spraying: the stroke on the wall is yours. Nor on a wall of the district you have just left
  if((clk-=dt)>0)return;clk=.25;const T=TILE;if(!T||!T.k)return;
  if(!hooked){handed();hook()}
  if(T.k!==cur){cur=T.k;arrive()}                                                 // a new district, with a page load or without one
  if(story(cur))return;
  if(look<=0&&window.AHEAD)scan();                                                // (streets come as you ride: a tag in one of them may turn up at any time)
  if(look>0){look-=.25;scan();if(todo.length&&hidden())paint(0)}                  // behind the loading poster the lot goes on at once, where nobody waits on a frame
  else if(due<0&&X.over&&!isWon(cur)&&CL.count()>=X.win)due=.5;                   // won before tonight, or the page was shut before the banner
  if(due>=0&&(due-=.25)<0){due=-1;crown()}});
