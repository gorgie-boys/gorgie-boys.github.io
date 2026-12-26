// ?ahead: a line in the corner for whoever tries it out. What the page can tell by itself and no more: how long the longest picture took (the last ten seconds, and since the start),
// how many were late, how many blocks stand, what they weigh as they were sent to the chip, and for how long you had to stop and wait for a street.
// How much memory the page takes is known to Chrome and to nobody else; on an iPhone it is not shown, because Safari does not say.
import {X} from './state.js';
import {SV,save} from './save.js';
export const M={n:0,late:0,bad:0,top:0,held:0,t:0,list:[]};
let el=null,last=0,tk=0;
// switched on in the settings there is nothing in the picture; how it went is kept with the game and can be read under the switch
const tally=()=>{let at=0;const o=SV.trip?{...SV.trip}:{ms:0,n:0,top:0,late:0,wait:0};return t=>{if(X.test||t-at<9000)return;const go=at;at=t;/* ten minutes without being closed wipe the slate */const shut=M.t>6e5?0:LD.bign|0;
  try{localStorage.setItem('gb-big',JSON.stringify({n:shut,t:Date.now(),up:1}))}catch{}if(!go||!M.t)return;const ms=o.ms+M.t,n=o.n+M.n;
  SV.trip={ms:Math.round(ms),n,min:Math.round(ms/6e4),fps:Math.round(n*1000/ms),top:Math.round(Math.max(o.top,M.top)),late:o.late+M.bad,wait:+(o.wait+(X.waited||0)).toFixed(1),shut:LD.bign|0};save()}};
export function start(log){const see=/[?&]ahead\b/.test(location.search),count=tally();el=document.createElement('div');el.id='meter';el.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 3px);transform:translateX(-50%);z-index:60;pointer-events:none;font:600 10px/1.25 ui-monospace,Menlo,monospace;color:#f3ead9;background:rgba(10,10,10,.55);padding:2px 7px;border-radius:3px;text-align:center;white-space:pre';if(see)document.body.append(el);
  const turn=t=>{requestAnimationFrame(turn);const d=t-last;last=t;if(!X.on||document.hidden||d>1500){if(d>1500)M.list.length=0;return}M.n++;M.t+=d;M.list.push([t,d]);while(M.list.length&&t-M.list[0][0]>1e4)M.list.shift();if(d>50)M.late++;if(d>100)M.bad++;if(d>M.top)M.top=d;
    if(t-tk<500)return;tk=t;if(SV.set.ahead)count(t);if(!see)return;let w=0,s=0;for(const q of M.list){w=Math.max(w,q[1]);s+=q[1]}let mb=0,k=0;for(const n of log.here.values())if(n.S){k++;mb+=n.S.mb}const pm=performance.memory;
    el.textContent=`${Math.round(1000*M.list.length/Math.max(1,s))} a second   longest ${Math.round(w)} ms   ever ${Math.round(M.top)} ms\n${M.late} of ${M.n} over 50 ms, ${M.bad} over 100   blocks ${k} (${Math.round(mb)} MB)${log.here.size>k?' +1':''}   waited ${(X.waited||0).toFixed(1)} s${pm?`   page ${Math.round(pm.usedJSHeapSize/1e6)} MB`:''}${LD.view?'\n'+LD.view():''}${log.fail?'\n! '+log.fail.slice(0,90):''}`};
  requestAnimationFrame(t=>{last=t;turn(t)})}
