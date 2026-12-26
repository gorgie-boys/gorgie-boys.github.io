// A long way by cab, bus, tram or train, without a page to load: you sit in it and look out while the streets at the other end are built (js/ahead.js), and get out when they stand.
// What you ride in is a real one of those in the traffic round you: it keeps its lane, stops at the lights and is just not drawn, for you are inside it.
// If there is none (a hill, a park), or it takes too long, trips.js goes the way it always went
import {PL,X,R} from './state.js';
import {H,W} from './world.js';
import {BK} from './bike.js';
import {T as TILE} from './tile.js';
import {RIDES} from './lines.js';
import {streetAt} from './crew.js';
import {send} from './traffic.js';
import {square,plots,home} from './plots.js';
import {district,settled} from './roam.js';
import * as HUD from './hud.js';
import * as S from './sound.js';
const NEAR=62,LONG=75;
const CSS=`#trip{position:fixed;inset:0;z-index:40;pointer-events:none;opacity:0;transition:opacity .28s;font-family:Heros,Arial,sans-serif;overflow:hidden}#trip.on{opacity:1}
#trip .blk{position:absolute;inset:0;background:#0a0a0a;opacity:1;transition:opacity .45s}#trip.out .blk{opacity:0}#trip svg{position:absolute;inset:0;width:100%;height:100%}
#trip .rock{position:absolute;inset:-2%;animation:trk 1.7s ease-in-out infinite alternate}@keyframes trk{from{transform:translate(0,-.25%) rotate(-.12deg)}to{transform:translate(.1%,.3%) rotate(.14deg)}}
#trip .pl{position:absolute;left:27%;top:calc(max(env(safe-area-inset-top,0px),8px) + 2vh);transform:translateX(-50%);background:#0b0b0b;color:#fff;border:max(1.5px,.35vh) solid #fff;box-shadow:0 0 0 max(2px,.5vh) #0b0b0b,0 .6vh 1.8vh rgba(0,0,0,.45);padding:.9vh 2.6vh 1vh;font-weight:700;font-size:5.2vh;line-height:1;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .4s}
#trip .pl.by{transform:translate(-60vw,0) scale(1.25);opacity:0}#trip .pl.in{transform:translate(-50%,-14vh);opacity:0;transition:none}
#trip .to{position:absolute;left:0;right:0;bottom:calc(max(env(safe-area-inset-bottom,0px),6px) + 2.4vh);text-align:center;color:#fff1cf;font-size:3.7vh;line-height:1.3;text-shadow:0 1px 3px #000}#trip .tun{position:absolute;inset:0;display:none;background:repeating-linear-gradient(90deg,transparent 0 46vw,rgba(255,214,140,.0) 46vw,rgba(255,214,140,.85) 48vw,rgba(255,214,140,0) 50vw,transparent 50vw 92vw) 0 26%/92vw 5% repeat-x,linear-gradient(#050608 60%,#14161a);animation:tun .62s linear infinite}#trip.train .tun{display:block}@keyframes tun{to{background-position:-92vw 26%,0 0}}@media (prefers-reduced-motion:reduce){#trip .tun{animation-duration:6s}}
#trip.cab .to{right:24%}#trip .to b{display:block;color:#fff;font-size:4.6vh}
@media (prefers-reduced-motion:reduce){#trip .rock{animation:none}}`;
// what is round the window: drawn for a picture 874 by 402 and stretched to whatever there is
const FRAME={
  cab:`<g fill="#121214"><path d="M0 0H874V34Q437 12 0 34Z"/><path d="M0 0H44L20 402H0Z"/><path d="M874 0H830L854 402H874Z"/><path d="M0 318Q437 292 874 318V402H0Z" fill="#1a1a1d"/><path d="M0 318Q437 292 874 318V325Q437 299 0 325Z" fill="#2b2b30"/></g>
<path d="M566 402C566 330 590 300 628 296C622 286 618 270 620 254C606 254 596 250 598 245C606 238 622 236 632 228C650 214 690 216 704 236C708 243 704 250 696 252C698 270 694 286 688 296C728 300 750 334 750 402Z" fill="#0c0c0e"/><path d="M598 245C606 238 622 236 632 228C650 214 690 216 704 236C706 240 706 244 703 247C670 241 634 243 598 245Z" fill="#2a2622"/>
<rect x="372" y="26" width="130" height="30" rx="9" fill="#17171a"/><rect x="378" y="31" width="118" height="20" rx="6" fill="#5b6a72"/><path d="M437 56V78" stroke="#17171a" stroke-width="2"/><path d="M437 76l-9 15h5l-7 12h22l-7-12h5Z" fill="#7a0f26"/>
<rect x="96" y="334" width="112" height="44" rx="5" fill="#070707" stroke="#3a3a40" stroke-width="2"/><text class="fare" x="152" y="366" fill="#ff5a1f" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="800" font-size="30" text-anchor="middle">£2.10</text>`,
  bus:`<g fill="#5d1026"><path d="M0 0H874V26H0Z"/><path d="M0 0H36V402H0Z"/><path d="M838 0H874V402H838Z"/></g><path d="M0 22H874V30H0Z" fill="#e9e3d3"/><path d="M36 26H46V340H36ZM828 26H838V340H828Z" fill="#141416"/>
<rect x="432" y="28" width="10" height="306" fill="#141416"/><path d="M0 330H874V402H0Z" fill="#2a2a2f"/><path d="M0 326H874V338H0Z" fill="#141416"/><path d="M60 306H814" stroke="#f2c21a" stroke-width="9" stroke-linecap="round"/><path d="M120 306V332M437 306V332M754 306V332" stroke="#f2c21a" stroke-width="7"/><path d="M60 303H814" stroke="#ffe88a" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
  tram:`<g fill="#17181b"><path d="M0 0H874V30H0Z"/><path d="M0 0H70L40 402H0Z"/><path d="M874 0H804L834 402H874Z"/><path d="M0 312Q437 296 874 312V402H0Z"/></g><path d="M0 312Q437 296 874 312V320Q437 304 0 320Z" fill="#7a1230"/><path d="M0 26H874V32H0Z" fill="#d8d3c6"/><g fill="none" stroke="#e8b21c" stroke-width="7"><path d="M118 30V402M756 30V402"/></g><path d="M250 26V56a13 13 0 0 0 26 0V26M340 26V56a13 13 0 0 0 26 0V26" fill="none" stroke="#e8b21c" stroke-width="4"/>`,
  train:`<path d="M0 0H874V402H0Z M120 58Q120 44 134 44H740Q754 44 754 58V286Q754 300 740 300H134Q120 300 120 286Z" fill="#2c3340" fill-rule="evenodd"/><path d="M120 58Q120 44 134 44H740Q754 44 754 58V286Q754 300 740 300H134Q120 300 120 286Z" fill="none" stroke="#11141a" stroke-width="7"/><path d="M0 330H874V402H0Z" fill="#20252f"/><path d="M190 318H684L712 336H162Z" fill="#8d8577"/><path d="M162 336H712V342H162Z" fill="#5d574c"/><g fill="#5d1026"><path d="M0 150Q56 150 60 200V402H0Z"/><path d="M874 150Q818 150 814 200V402H874Z"/></g><path d="M520 318l3-30h20l3 30Z" fill="#e9e3d3"/><path d="M522 298h22l1 10h-24Z" fill="#7a1230"/>`,
  van:`<g fill="#101114"><path d="M0 0H874V402H0Z M150 60V318H724V60Z" fill-rule="evenodd"/></g><g stroke="#24262b" stroke-width="7">${Array.from({length:13},(_,i)=>`<path d="M${150+i*47.8} 60V318"/>`).join('')}<path d="M150 146H724M150 232H724"/></g><rect x="146" y="56" width="582" height="266" fill="none" stroke="#33363d" stroke-width="8"/>`};
let el=null,cur=null;
const dom=()=>{if(el)return;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);el=document.createElement('div');el.id='trip';el.innerHTML='<div class="blk"></div><div class="tun"></div><div class="rock"><svg viewBox="0 0 874 402" preserveAspectRatio="none"></svg></div><div class="pl"></div><div class="to"></div>';document.body.append(el)};
// the blocks round the place you are going to: a list of what is still to come (js/ahead.js builds those first, and nothing else meanwhile)
export const focus=()=>cur&&cur.st<3?cur:null;
const there=t=>{const id=square(t.x,t.z).id;return plots.has(id)||home.on&&home.sq.has(id)};
// a tram runs on its own rails: the front car of the one that is near, if it is under way
const tram=()=>{for(const t of W.tram||[]){const b=t.box;if(b&&b.x<9e4&&b.z<9e4&&Math.hypot(b.x-PL.x,b.z-PL.z)<260)return{tram:1,get on(){return b.x<9e4&&b.z<9e4&&(W.tram||[]).some(q=>q.box===b)},box:b,q:[1],g:{},v:1}}return null};
const pick=(l,bus)=>{let b=null,d0=1e9;for(const v of l){if(!v.on||!v.q.length||v.g.turn)continue;const d=Math.hypot(v.box.x-PL.x,v.box.z-PL.z)+(bus?v.b:v.cab)*-120+(v.v<1?60:0);if(d<d0){d0=d;b=v}}return b};
// t: x,z (the page's metres), n: its name, word: how you got here, line: the stops; kind: cab, bus or van. G: the game, C: what trips.js may ask of it, old: the way with the loading page
export function trip(t,G,C,old){if(cur)return true;if(X.job||W.room)return false;const rail=t.kind==='train',v=rail?null:t.kind==='tram'&&tram()||pick(G.traffic||[],t.kind==='bus')||send(PL);if(!v&&!rail)return false;dom();
  const c=cur={...t,v,st:0,at:performance.now(),old,G,C,P:[0,0,0],L:[0,0,0],said:0,name:'',pt:0,fare:2.1,q:null,hi:t.kind==='bus'?3.35:t.kind==='tram'?2.1:1.42};
  el.querySelector('svg').innerHTML=FRAME[t.kind]||FRAME.cab;c.fe=el.querySelector('.fare');el.querySelector('.pl').className='pl in';el.querySelector('.to').textContent='';el.className='on '+t.kind;document.documentElement.classList.add('dark');
  X.on=false;S.whoosh();HUD.show(false);setTimeout(()=>{if(cur!==c)return;C.moved();BK.on=false;c.st=1;if(rail)return;sit(c);X.shot={t:0,dur:1e9,from:c.P,to:c.P,look:()=>{ride(c);return c.L},k:()=>0,sway:t.kind==='bus'?1.1:.8,fov:t.kind==='bus'?68:62};setTimeout(()=>{if(cur===c)el.classList.add('out')},260)},330);
  c.tm=setInterval(()=>watch(c),200);return true}
// you are where it is: the streets and the traffic round you are those it drives through
function sit(c){X.inside=c.v;const b=c.v.box;PL.x=b.x;PL.z=b.z;PL.yaw=Math.atan2(-b.ux,-b.uz);PL.pitch=0;PL.vx=PL.vz=0;PL.fy=undefined}
function ride(c){let v=c.v;if(!v.on){v=pick(c.G.traffic||[],c.kind==='bus')||send(PL);if(!v)return;c.v=v}sit(c);const b=v.box,y=(b.fy??H(b.x,b.z))+c.hi,f=v.tram?b.l+.4:c.kind==='bus'?Math.max(1.5,b.l-.6):.55,w=c.kind==='cab'?-.25:0,h=c.hx===undefined?[b.ux,b.uz]:[c.hx+(b.ux-c.hx)*.12,c.hz+(b.uz-c.hz)*.12];c.hx=h[0];c.hz=h[1];c.y=c.y===undefined||Math.abs(c.y-y)>3?y:c.y+(y-c.y)*.12;
  c.P[0]=b.x+b.ux*f+b.uz*w;c.P[1]=c.y;c.P[2]=b.z+b.uz*f-b.ux*w;const l=Math.hypot(...h)||1;c.L[0]=c.P[0]+h[0]/l*20;c.L[1]=c.y-(c.kind==='bus'?2.4:.7);c.L[2]=c.P[2]+h[1]/l*20}
function plate(c){const n=c.kind==='train'?c.line&&c.line.length>2?c.line[Math.min(c.line.length-1,1+((performance.now()-c.at)/6000|0))]:c.n:streetAt(PL.x,PL.z)||TILE.name;if(n===c.name||performance.now()-c.pt<1800)return;c.name=n;c.pt=performance.now();const e=el.querySelector('.pl');e.classList.add('by');setTimeout(()=>{e.className='pl in';e.textContent=n;void e.offsetWidth;e.className='pl'},e.textContent?380:0)}
const caption=(c,s)=>{const e=el.querySelector('.to');e.innerHTML='<b></b><span></span>';e.children[0].textContent=c.kind==='van'?'':`To ${c.n.replace(/^The /,'the ')}`;e.children[1].textContent=s||''};
// what is said on the way (RIDES in lines.js): one driver or one lot of passengers to a ride, with the stops of the line called in between. On about one ride in four it is only the stops, or nothing
const DECK={},turn=k=>{const l=RIDES[k]||[];if(!DECK[k]||!DECK[k].length)DECK[k]=l.map((_,i)=>[R(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);return l[DECK[k].pop()]||[]};
function said(c){const st=c.kind==='bus'||c.kind==='tram'||c.kind==='train'?(c.line||[]).slice(2,-1).map(n=>`Next stop, ${n}.`):[],o=c.kind!=='van'&&R()<.25?[]:turn(c.kind),l=[];
  // two of theirs to every stop, and nothing twice
  let i=0,j=0;while(i<o.length||j<st.length){if(j<st.length)l.push(st[j++]);l.push(...o.slice(i,i+=2))}return l}
function talk(c,s){if(s<c.said)return;c.said=s+5.2;if(!c.l){c.l=said(c);c.i=0;/* he gets away from the kerb first */caption(c,'');c.said=s+(c.l.length?1.6:99);return}caption(c,c.l[c.i++]||'')}
function watch(c){if(cur!==c)return;const s=(performance.now()-c.at)/1000;if(document.hidden){c.at+=200;return}
  if(c.st===1){plate(c);talk(c,s);if(c.fe){c.fare=Math.min(4,c.fare+.02);c.fe.textContent='\u00a3'+c.fare.toFixed(2)}
    if(c.done&&s>5)return c.fail||!there(c)?end(c,1):land(c);if(s>LONG)return end(c,1)}
  else if(c.st===3&&(settled()&&performance.now()-c.t3>500||performance.now()-c.t3>6000))end(c)}
// the far end stands: out you get
function land(c){c.st=2;el.classList.remove('out');setTimeout(()=>{if(cur!==c)return;const{G,C}=c;X.shot=null;c.v=X.inside=null;PL.x=c.x;PL.z=c.z;PL.cd=undefined;const k=district();if(k)G.into(k);G.TR.put(c.x,c.z);C.moved();c.st=3;c.t3=performance.now()},480)}
function end(c,lost){clearInterval(c.tm);cur=null;X.inside=null;if(lost){el.className='';X.shot=null;document.documentElement.classList.remove('dark');X.on=true;c.old();return}
  document.documentElement.classList.remove('dark');el.className='';S.whoosh();c.C.go();HUD.banner(c.n||TILE.name,c.word||'',2.8);X.trips=(X.trips||0)+1}
// js/ahead.js says when nothing is left to build there, or that it could not be
export const ready=bad=>{if(cur&&cur.st===1){cur.done=1;if(bad)cur.fail=1}};
export {NEAR};
