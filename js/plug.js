// The add-ons' way into the game: a list of things to do every frame, a list of things that may offer a prompt, and a link at the foot of the menu.
// An add-on that throws is taken off its list and named in `dead`; the game goes on without it.
import {M} from './hud.js';
// ticks: every frame of play (not while a menu, the big map or a meeting is up). always: every frame, whatever is on the screen. nears: asked for a prompt, as [words, what to do, 1 if it may be done from the bike]
export const ticks=[],nears=[],always=[],dead=[];
const out=(l,i,e)=>{dead.push((l[i].name||'add-on')+': '+(e&&e.message||e));l.splice(i,1);console.warn('add-on left out',e)};
export function run(dt){for(let i=0;i<ticks.length;i++)try{ticks[i](dt)}catch(e){out(ticks,i--,e)}}
export function idle(dt){for(let i=0;i<always.length;i++)try{always[i](dt)}catch(e){out(always,i--,e)}show()}
export function ask(){for(let i=0;i<nears.length;i++)try{const r=nears[i]();if(r)return r}catch(e){out(nears,i--,e)}return null}
// one small underlined link at the foot of the menu sheet; on = 'title', 'pause' or 'title pause'. Mouse and touch only.
let row=null;
export function foot(label,on,fn){
  const big=!!document.querySelector('.touch #menu'),u=n=>`calc(${n}*var(--u))`;
  if(!row){row=document.createElement('p');row.style.cssText=`position:absolute;right:${u(40)};bottom:${u(26)};margin:0;display:flex;gap:${u(16)};z-index:2`;document.querySelector('#menu .band').append(row)}
  const b=document.createElement('button');b.textContent=label;b.dataset.on=on;
  b.style.cssText=`border:0;background:none;padding:${big?u(12)+' 0':'0'};font:700 ${u(big?20:14)} var(--f);color:inherit;text-decoration:underline;text-underline-offset:.2em;cursor:pointer`;
  b.onclick=e=>{e.stopPropagation();try{fn(e)}catch(x){console.warn(x)}};row.append(b);return b}
function show(){if(!row)return;const k=M.on&&!M.page?M.kind:'';for(const b of row.children){const d=k&&b.dataset.on.split(' ').includes(k)?'':'none';if(b.style.display!==d)b.style.display=d}}
if(typeof location!=='undefined'&&new URLSearchParams(location.search).has('test'))window.PLUG={ticks,nears,always,dead};
