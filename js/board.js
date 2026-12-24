// The board at a stop: the numbers that stop here, and every stop on the one you pick.
import {M,bits} from './hud.js';
import * as S from './sound.js';
let B=null,el=null,esc=null,rows=1;
const NC=6;// numbers to a row
export const up=()=>M.on&&M.kind==='stop';
// d: {name, say, lines:[{n, to, here, stops:[{n, tag}]}], ride(line,i), off()}
export function show(d){const b=bits();el=b.el;esc=b.esc;B={...d,l:0,s:-1};Object.assign(M,{on:true,kind:'stop',page:'',list:[],i:0,key,click});el.menu.style.display='';el.menu.className='pause stops';el.hud.style.display=el.bubs.style.display='none';el.h1.textContent=d.name;b.fit();el.ld.textContent=d.say;draw()}
function draw(){el.nav.innerHTML=B.lines.map((l,i)=>`<button data-l="${i}" class="${i===B.l?'on':''}${l.n.length>3?' lg':''}">${l.n}</button>`).join('')+`<button data-l="x" class="w${B.l===B.lines.length?' on':''}">Walk instead</button>`;page()}
function page(){const q=B.lines[B.l];if(!q){el.page.innerHTML='';return}const n=q.stops.length,w=innerWidth>innerHeight,cols=w?n<13?2:n<34?3:n<57?4:n<76?5:6:2;rows=Math.ceil(n/cols);el.page.className='page trip';el.page.style.setProperty('--rh',Math.max(26,Math.min(38,(w?450:900)/rows)).toFixed(1));
  el.page.innerHTML=`<div class="bl"><b>${q.n}</b><span>${esc(q.to)}</span></div><ol style="grid-template-rows:repeat(${rows},auto);--c:${cols}">${q.stops.map((s,i)=>`<li class="${i===q.here?'me':i<q.here?'by':''}${i===n-1?' z':''}"><button data-s="${i}" class="${i===B.s?'on':''}"${i===q.here?' disabled':''}><span>${esc(s.n)}</span>${i===q.here?'<em>You</em>':s.tag?`<em class="o">${esc(s.tag)}</em>`:''}</button></li>`).join('')}</ol>`}
function pickL(i){const n=B.lines.length+1;B.l=(i+n)%n;B.s=-1;S.tick();draw();el.page.scrollTop=0}
function pickS(i){const q=B.lines[B.l],n=q.stops.length;i=(i+n)%n;if(i===q.here)i=(i+(i>=B.s?1:-1)+n)%n;B.s=i;S.tick();for(const b of el.page.querySelectorAll('[data-s]'))b.classList.toggle('on',+b.dataset.s===i);el.page.querySelector(`[data-s="${i}"]`)?.scrollIntoView({block:'nearest'})}
function go(){const q=B.lines[B.l];if(!q)return B.off();if(B.s<0){const t=q.stops.findIndex((s,i)=>s.tag&&i!==q.here);return pickS(t>=0?t:q.here+1<q.stops.length?q.here+1:q.here-1)}B.ride(q,B.s)}
function key(c){const st=B.s>=0,W=B.lines.length;
  if(c==='Escape'||c==='KeyP'){if(st){B.s=-1;page()}else B.off()}
  else if(c==='Enter'||c==='Space'||c==='NumpadEnter'||c==='KeyG')go();
  else if(c==='ArrowLeft'||c==='KeyA'){if(!st)pickL(B.l-1);else if(B.s-rows>=0)pickS(B.s-rows);else{B.s=-1;page()}}
  else if(c==='ArrowRight'||c==='KeyD'){if(!st)pickL(B.l+1);else if(B.s+rows<B.lines[B.l].stops.length)pickS(B.s+rows)}
  else if(c==='ArrowUp'||c==='KeyW'){if(st)pickS(B.s-1);else if(B.l===W)pickL(W-1);else if(B.l-NC>=0)pickL(B.l-NC);else if(B.l<W)go()}
  else if(c==='ArrowDown'||c==='KeyS'){if(st)pickS(B.s+1);else pickL(Math.min(W,B.l+NC))}
  else return false;return true}
function click(e){const b=e.target.closest('button');if(!b)return true;const d=b.dataset;if(d.l==='x')B.off();else if(d.l!==undefined)pickL(+d.l);else if(d.s!==undefined){B.s=+d.s;B.ride(B.lines[B.l],B.s)}return true}
