// Whose ground is it? The districts under their real names, who holds each and how many streets it is worth. The maps colour themselves from this.
import {ticks} from './plug.js';
import {T as TILE,INDEX,best} from './tile.js';
import {X} from './state.js';
import {SV} from './save.js';
import {PLACES} from './lines.js';
import {banner} from './hud.js';
import * as S from './sound.js';
// Hibs ground is Leith and the Easter Road side, until you take it off them
const HIBS=new Set(['easter-road','4_-5','4_-4','5_-4','5_-5','4_-6','5_-6','4_-7','3_-6','3_-5','4_-3','5_-3','6_-4','6_-5']);
// streets each district is worth, by the rule in claims.js: read out of the map sheet by atlas.js
export const NEED={};
// a district's real name: "Cramond west" and "Cramond north" are both Cramond
const base=k=>(PLACES[k]?PLACES[k][0]:INDEX[k].n).replace(/ (north|south|east|west)(-(east|west))?$/,'');
let L=null,BY={},sig='',here='',ct=0;
// rev goes up whenever anything has changed hands; wonAt is the moment the place you stand in turned maroon
export let rev=0,wonAt=-1e9;
function make(){L=[];BY={};const by={};for(const k in INDEX){const n=base(k);let h=by[n];if(!h){h=by[n]={name:n,ks:[],x:0,z:0,n:0,m:0,st:0,hibs:false};L.push(h)}h.ks.push(k);BY[k]=h}
  for(const h of L){for(const k of h.ks){h.x+=INDEX[k].o[0]+30;h.z+=INDEX[k].o[1]}h.x/=h.ks.length;h.z/=h.ks.length;h.hibs=h.ks.some(k=>HIBS.has(k))}}
const got={};
const need=k=>k===TILE.k&&X.win?X.win:PLACES[k]?PLACES[k][1]:NEED[k]||4,held=k=>!!(SV.best&&SV.best.won&&SV.best.won[k]);
// st: 0 nobody's, 1 some of it is ours, 2 maroon, 3 Hibs, 4 Celtic are sitting on it
export function refresh(){if(!TILE||!INDEX)return L||[];if(!L)make();for(const k in got)got[k]=0;const seen=new Set();for(const h of SV.hearts){if(!h.st||h.boss)continue;const k=h.k||'0_0',q=k+'|'+h.st;if(seen.has(q))continue;seen.add(q);got[k]=(got[k]||0)+1}
  got[TILE.k]=Object.keys(X.claims).length;
  for(const h of L){let n=0,m=0;for(const k of h.ks){const w=need(k);m+=w;n+=held(k)?w:Math.min(w,got[k]||0)}h.n=n;h.m=m;h.st=n>=m?2:h.hibs?3:h.ks[0]==='arthurs-seat'&&!SV.done.celtic?4:n?1:0}rev++;return L}
export const hoods=()=>L||refresh();
export const of=k=>{if(!L)refresh();return BY[k]||null};
// the neighbourhood at a point of the city
export const at=(x,z)=>{const k=best(x,z);return k?of(k):null};
// what to take next: finish where you stand, then the story's own order, then whatever is nearest
export function next(){if(!TILE||!hoods().length)return null;const h=of(TILE.k);if(h&&h.st!==2)return h;for(const k in PLACES){const q=BY[k];if(q&&q.st!==2)return q}let b=null,d=1e9;for(const q of L){if(q.st===2)continue;const e=Math.hypot(q.x-TILE.o[0],q.z-TILE.o[1]);if(e<d){d=e;b=q}}return b}
export const says=h=>h.st===2?`${h.name} is maroon`:h.st===3?`${h.name}: Hibs ground. ${h.m-h.n} street${h.m-h.n===1?'':'s'} to take`:h.st===4?`${h.name}: Celtic are up there`:`${h.name}: ${h.n} of ${h.m} street${h.m===1?'':'s'}`;
export function line(){if(!TILE)return'';const h=of(TILE.k),q=next(),n=hoods().filter(o=>o.st===2).length;let t=h?says(h)+'.':'';if(q&&q!==h)t+=` Next: ${q.name}.`;else if(n>1)t+=` ${n} places are maroon.`;return t}
const mark=()=>SV.hearts.length+'|'+Object.keys(X.claims).length+'|'+(SV.best&&SV.best.won?Object.keys(SV.best.won).length:0)+'|'+(SV.done.celtic?1:0)+(SV.done.hibs?1:0)+TILE.k;
// twice a second: has anything changed hands? The last street of a place is an event
ticks.push(function ground(dt){if((ct-=dt)>0||!TILE)return;ct=.5;const s=mark();if(s===sig)return;const first=!sig||here!==TILE.k,h0=first?null:of(TILE.k),was=h0?h0.st:2;sig=s;here=TILE.k;refresh();const h=of(TILE.k);
  if(first||!h||h.st!==2||was===2)return;wonAt=performance.now();const k=TILE.k;if(h.ks.length>1||!PLACES[k])setTimeout(()=>{if(h.ks.length<2&&held(k)||h.st!==2)return;if(S.good)S.good(1);banner(`${h.name} is maroon`,`Every corner of it. ${h.m} street${h.m===1?'':'s'}.`,4)},3300)});
if(new URLSearchParams(location.search).has('test'))window.GROUND={hoods,of,at,next,line,refresh,NEED,HIBS,get rev(){return rev}};
