// What people really say. Every voice is somebody's own, cut from a public recording (credits.html); lines.js has the words and the moments they fit.
// Whoever has a body keeps its voice for good, and nobody comes out with anything that has been said in the last ten minutes, not even in the next part of town.
import * as S from './sound.js';
import {CLIPS,OPENS,WHO} from './lines.js';
import {T as TILE} from './tile.js';
import {SV} from './save.js';
const TEN=6e5,PLACE={m:/^(castle|[23]_-[123])$/,l:/^(easter-road|4_-[45])$/,g:/^([01]_0|1_-1)$/},plain=t=>t.toLowerCase().replace(/[^a-z ]/g,'').trim(),SAID={},BY={},OPEN={};
{let w='';for(const l of CLIPS.split('\n')){const[n,k,...t]=l.split(' ');if(!k){SAID[w=n]=[];continue}const[when,at]=k.split('@'),c={who:w,n:+n,id:w+'.'+n,when,at:at?PLACE[at]:null,w:t.join(' ')};c.key=plain(c.w)||c.id;SAID[w].push(c);BY[c.id]=c}
  for(const l of OPENS.split('\n')){const[a,r]=l.split(' |'),[k,...i]=a.split(' ');OPEN[k]={i,rest:r===undefined?r:r.trim()};for(const n of i)BY[n].op=1}}
// F15 for Female_Adult_15, BM04 for Business_Male_04
export const code=n=>(n||'').replace(/_Adult|[a-z_]/g,'');
// The people of the story keep their voices to themselves. Somebody in the street who only happens to have the same body is read, not heard
const THEIRS=new Set(Object.values(WHO).map(w=>code(w[1])));
// is he one of them himself (a mate at your side, the one you have to beat), or may he speak anyway because his looks are nobody's in the story
export const own=f=>!!(f.boss||f.crew==='mates'),free=f=>own(f)||!THEIRS.has(code(f.name||f.p&&f.p.name));
let mem=[];try{mem=JSON.parse(sessionStorage.getItem('gb-said'))||[]}catch{}
// not said lately by anybody; an opening of a story line only looks further back than two minutes at its own speaker
const fresh=(key,who)=>{const t=Date.now();return!mem.some(q=>q[1]===key&&t-q[0]<(who&&q[2]!==who?12e4:TEN))};
const keep=(key,who)=>{const t=Date.now();mem=mem.filter(q=>t-q[0]<TEN);mem.push([t,key,who]);try{sessionStorage.setItem('gb-said',JSON.stringify(mem))}catch{}};
// what was said last, for the tests: which moment or line, whose voice, which clip, what is written and what is heard
export const LOG=[];const note=(kind,who,c,shown)=>{LOG.push({t:Date.now(),kind,who,clip:c?c.id:'',shown,heard:c?c.w:''});if(LOG.length>600)LOG.shift()};
// whoever has a part in the story here keeps what opens his lines for that
export const cast=new Set;
// something of his own that fits the moment, out loud: the words and the seconds, or nothing. his: he is the one from the story himself, not a stranger with his looks
export function utter(name,when,pan=0,g=1,his=0){const who=code(name),l=SV.set.voice&&(his||!THEIRS.has(who))?(SAID[who]||[]).filter(c=>c.when.includes(when)&&!(c.op&&cast.has(who))&&(!c.at||c.at.test(TILE.k))&&S.voiced(who,c.n)&&fresh(c.key)):[];if(!l.length)return null;const c=l[Math.floor(Math.random()*l.length)],d=S.say(who,c.n,pan,g);if(!d)return null;keep(c.key,who);note(when,who,c,c.w);return{w:c.w,d}}
// a written line. If its speaker was ever recorded saying something that leads up to it, that comes first: [what to show, seconds of voice]. Down the phone or over the bus's loudspeaker it sounds like that
export function opener(id,txt,pan=0,g=1){const o=OPEN[id];if(/^t_/.test(id))keep(plain(txt),'');else S.shush();if(o&&SV.set.voice)for(const i of o.i){const c=BY[i];if(!c||!S.voiced(c.who,c.n)||!fresh(c.key,c.who))continue;const d=S.say(c.who,c.n,pan,g,/^(o_|t_tour|sd_(clues|photo|sweep|tagger|tail)_)/.test(id));if(!d)continue;const t=[c.w,o.rest===undefined?txt:o.rest].filter(Boolean).join(' ');keep(c.key,c.who);note(id,c.who,c,t);return[t,d]}note(id,'',null,txt);return[txt,0]}
// which of these written lines nobody has read lately, or -1
export function unread(l,of){const k=(of||l.map((_,i)=>i)).filter(i=>fresh(plain(l[i])));return k.length?k[Math.floor(Math.random()*k.length)]:-1}
