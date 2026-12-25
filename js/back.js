// Coming back: where you left off and what is waiting, in one short line for the title page; and one plain word if this window will not keep your game.
import {PL,X} from './state.js';
import {T as TILE,INDEX} from './tile.js';
import {SV,FIFTY,total,lost} from './save.js';
import {nextJob} from './jobs.js';
import {WHO} from './lines.js';
import {streetAt} from './crew.js';
import * as HUD from './hud.js';
export const WARN='This window can\u2019t save your game. Close it and your streets are gone.';
export const warn=()=>lost()?WARN:'';
// the parts of town, as people say them
const PART={'0_0':'in Gorgie','1_-1':'at Haymarket',murrayfield:'at Murrayfield','2_-1':'on Lothian Road','2_-2':'in the West End','3_-3':'in the New Town',castle:'in the Old Town','4_-5':'on Leith Walk','easter-road':'at Easter Road','arthurs-seat':'on Arthur\u2019s Seat'};
const THE=/^(Grassmarket|Cowgate|Canongate|Lawnmarket|Pleasance)$/;
export const spoken=n=>/Stadium$|Park$|^Murrayfield$|^St Giles/.test(n)?`at ${n}`:THE.test(n)?`in the ${n}`:/ (Square|Close|Court|Place|Gardens|Wynd|Mews|Crescent)$/.test(n)?`in ${n}`:`on ${n==='High Street'?'the High Street':n.replace(/^The /,'the ')}`;
const DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
// how many days ago, by the calendar; a save from before the clock was kept counts as today
export function ago(t,now=Date.now()){if(!t)return 0;const day=v=>{const d=new Date(v);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};return Math.max(0,day(now)-day(t))}
export function line(){const a=SV.at,j=X.job&&X.job.g,x=nextJob(),n=FIFTY-total();let job,was=[];
  if(j)job=`${j.title.replace(/[.!?]$/,'')}: half done.`;else if(x){const p=x.k===(a?a.k:TILE.k)?'':PART[x.k];job=`${WHO[x.who][0]} ${x.t==='boss'?'is waiting for you':'has a job for you'}${p?' '+p:''}.`}else job=n>0?`Every job done. ${n} street${n===1?'':'s'} to go.`:'Every job done. Every street yours.';
  if(a){const s=a.st||(a.k===TILE.k?streetAt(a.x,a.z):''),w=s?spoken(s):PART[a.k]||'in '+(INDEX[a.k]||TILE).n,d=ago(a.t);was=d>6?['Long time no see.']:[...(d===1?[`Yesterday you were ${w}.`]:d>1?[`You were ${w} on ${DAY[new Date(a.t).getDay()]}.`]:[]),`You were ${w}.`]}
  // one line, whatever the names: the longest way of saying it that fits beside the menu
  return[...was.map(w=>w+' '+job),job].find(l=>l.length<84)||job}
// said once in a visit, a few seconds in, when nothing else is being said
let told=0;const SEEN='gorgie-boys-told';
export function watch(){if(told||!lost()||!X.on||X.t<6||X.job||X.shot||X.intro||PL.down>0||HUD.talking())return;told=1;try{if(sessionStorage.getItem(SEEN))return;sessionStorage.setItem(SEEN,'1')}catch{}HUD.banner('Not saving',WARN,6)}
