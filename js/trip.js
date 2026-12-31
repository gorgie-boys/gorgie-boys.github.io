// A long way by cab, bus, tram, train or from the map: the old card with "Next stop" on it, just as it was, and behind it the streets at the other end are built (js/ahead.js) without a page to load.
// It lifts when they stand and the first pictures of them have been drawn. If they do not come, trips.js goes the way it always went, behind the same card
import {PL,X} from './state.js';
import {W} from './world.js';
import {BK} from './bike.js';
import {T as TILE} from './tile.js';
import {square,plots,home} from './plots.js';
import {district,settled} from './roam.js';
import * as HUD from './hud.js';
import * as S from './sound.js';
export const NEAR=62;const LONG=45;
let cur=null;
// the blocks round the place you are going to: a list of what is still to come (js/ahead.js builds those first, and nothing else meanwhile)
export const focus=()=>cur&&cur.st<3?cur:null;
const stands=id=>plots.has(id)||home.on&&home.sq.has(id),there=t=>stands(square(t.x,t.z).id);
// t: x,z (the page's metres), n: its name, word: how you got here, line: the stops. G: the game, C: what trips.js may ask of it, old: the way with the page
export function trip(t,G,C,old){if(cur)return true;if(X.job||W.room)return false;
  const c=cur={...t,st:0,at:performance.now(),was:performance.now(),old,G,C,ids:new Set()};for(let a=-NEAR;a<=NEAR;a+=15.5)for(let b=-NEAR;b<=NEAR;b+=15.5)if(a*a+b*b<=NEAR*NEAR){const id=square(c.x+a,c.z+b).id;if(!stands(id))c.ids.add(id)}c.all=c.ids.size||1;
  c.say=X.say?X.say():'';X.on=false;X.leaving=1;X.shot=null;HUD.show(false);LD.next(c.n||TILE.name,c.say,c.line);LD.again();S.whoosh();S.rideSound(0,1,0,0);S.duck(0);
  /* nobody sees the street now: nothing is drawn, and the building has the machine to itself */G.still=1;
  setTimeout(()=>{if(cur!==c)return;C.moved();BK.on=false;PL.vx=PL.vz=0;c.st=1},90);c.tm=setInterval(()=>watch(c),150);return true}
// (the printed map wakes the picture as it goes)
const G9=c=>{c.G.still=1};
function watch(c){if(cur!==c)return;const t=performance.now();/* put away: no time gone */if(document.hidden){c.at+=t-c.was;c.was=t;return}c.was=t;const s=(t-c.at)/1000;
  if(c.st===1){G9(c);let n=0;for(const id of c.ids)if(stands(id))n++;if(n!==c.n9){c.n9=n;c.t9=s}LD.p(Math.min(.96,(n+.9*(1-Math.exp(-(s-c.t9)/5)))/c.all));
    if(c.done)return c.fail||!there(c)?lost(c):land(c);if(s>LONG)return lost(c)}
  else if(c.st===3&&(settled()&&t-c.t3>700&&c.fr>5||t-c.t3>6000))end(c);if(c.st===3)c.fr++}
// the far end stands: you are put there, and it is drawn under the card till it has settled
function land(c){c.st=3;c.fr=0;c.t3=performance.now();const{G,C}=c;PL.x=c.x;PL.z=c.z;PL.cd=undefined;const k=district();if(k)G.into(k);G.TR.put(c.x,c.z);C.moved();X.leaving=0;LD.p(1);if(G.fin)G.fin.mf.uniforms.bw.value=0;G.still=0}
function lost(c){clearInterval(c.tm);cur=null;X.leaving=0;X.on=true;c.old(c.say)}
function end(c){clearInterval(c.tm);cur=null;c.C.go();/* a blink more of the card, till the sign, the little map and the buttons are those of this street */{const m=document.querySelector('#menu');if(!HUD.M.on){m.style.display='';setTimeout(()=>{if(!HUD.M.on&&!cur&&!X.leaving)m.style.display='none'},260)}}HUD.banner(c.n||TILE.name,c.word||'',3);X.trips=(X.trips||0)+1}
// js/ahead.js says when nothing is left to build there, or that it could not be
export const ready=bad=>{if(cur&&cur.st===1){cur.done=1;if(bad)cur.fail=1}};
