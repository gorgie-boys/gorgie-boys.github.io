// Everything drawn over the picture: strips, map, messages, talk, fights, and the words on the title and pause pages. The look is in ui.css.
import * as THREE from 'three';
import {W,H,footY} from './world.js';
import {bend} from './render.js';
import * as P from './paint.js';
import * as S from './sound.js';
import {opener} from './heard.js';
import {T as TILE} from './tile.js';
const $=q=>document.querySelector(q),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mk=(t,c,p,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;p&&p.append(e);return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let C,G,PL,BK,SV,u=1,el={},t0=0;
/* ---------- keys ---------- */
// what each key does out of the box; the rest of the game only ever hears these names, whatever you have moved them to
export const KEYS=[['fwd','KeyW','Walk'],['left','KeyA','Left'],['back','KeyS','Back'],['right','KeyD','Right'],['run','ShiftLeft','Run'],['heart','KeyF','Quick heart (hold)'],['use','KeyG','Talk, take, use'],['swap','KeyQ','Can or fists'],['shake','KeyR','Shake the can'],['shove','KeyE','Shove'],['step','Space','Sidestep'],['bike','KeyB','Bike on and off'],['view','KeyV','Change the view'],['map','KeyM','Map'],['leave','KeyX','Say no, give up a job (hold)'],['pause','KeyP','Pause']];
const DEF=Object.fromEntries(KEYS.map(k=>[k[0],k[1]]));
export const canon=code=>{const b=SV.set.bind||{};for(const a in b)if(b[a]===code)return DEF[a];for(const a in b)if(DEF[a]===code&&b[a]!==code)return'';return code==='ArrowUp'?'KeyW':code==='ArrowDown'?'KeyS':code==='ArrowLeft'?'KeyA':code==='ArrowRight'?'KeyD':code};
const NAME={ShiftLeft:'Shift',ShiftRight:'Right Shift',Space:'Space',ArrowUp:'\u2191',ArrowDown:'\u2193',ArrowLeft:'\u2190',ArrowRight:'\u2192',ControlLeft:'Ctrl',AltLeft:'Alt',Enter:'Enter',Backquote:'`',CapsLock:'Caps'};
const lab=code=>NAME[code]||code.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
const PAD={use:'X',bike:'Y',step:'A',shove:'B',heart:'RB',shake:'LB',swap:'\u2193',map:'Back',view:'\u2191',run:'L3',leave:'Hold B'};
export const key=a=>C.touch?'':C.pad()?`<kbd>${PAD[a]||a}</kbd>`:`<kbd>${lab((SV.set.bind||{})[a]||DEF[a])}</kbd>`;
export const touch=()=>!!C.touch;
// the name of a key inside a sentence
export const keyName=a=>C.pad()?PAD[a]||a:lab((SV.set.bind||{})[a]||DEF[a]);
export const mouse=b=>C.touch?'':C.pad()?`<kbd>${b?'LT':'RT'}</kbd>`:`<kbd>${b?'Right mouse':'Left mouse'}</kbd>`;
const RIV={green:'#3ecf73',blue:'#4b9dff',orange:'#ffb000'};export const rival=()=>RIV[SV.set.rival]||RIV.green;
/* ---------- sizes: everything is measured in --u, one part in 900 of the window's height ---------- */
export function size(){const t=(SV&&SV.set.text)||1;u=cl(innerHeight/900,.62,1.7)*(innerWidth<innerHeight?1.15:1)*t;if(innerWidth/innerHeight>1.6&&innerHeight<520)u=Math.max(u,.74*t);document.documentElement.style.setProperty('--u',u+'px')}
/* ---------- set up ---------- */
export function init(c){C=c;G=c.G;PL=c.PL;BK=c.BK;SV=c.SV;size();addEventListener('resize',()=>{size();if(M.on)fit()});
  $('#ui').innerHTML=`<div id="rim"></div><div id="lb1"></div><div id="lb2"></div><div id="hud" style="display:none"><div id="cross"></div><canvas id="mid"></canvas><div id="mks"></div><div id="foe"><i></i></div><div id="hts"></div><div id="tl"><div id="place"></div><div id="job"></div></div><div id="boss"></div><div id="cash" class="st o"></div><div id="mpw"><canvas id="mp"></canvas><b id="mn">N</b></div><div id="bars"></div><div id="hint"></div><div id="sp"></div></div><div id="ban"><div></div><p></p></div><div id="tos"></div><div id="bubs"></div><div id="talk"><b></b><p><span></span></p><div class="go"></div></div><div id="meet"><div></div><p></p></div><div id="veil"><h2></h2><p></p></div>`;
  for(const i of['hud','cross','mid','mks','foe','hts','place','cash','job','boss','mpw','mp','mn','bars','hint','sp','ban','tos','bubs','talk','meet','menu','veil','rim'])el[i]=$('#'+i);el.page=$('#menu .page');el.nav=$('#menu nav');el.h1=$('#menu h1');el.ld=$('#menu .ld');look();base();
  el.menu.addEventListener('click',click);el.menu.addEventListener('mousemove',e=>{const b=e.target.closest('nav button');if(b&&b.dataset.i!==undefined&&+b.dataset.i!==M.i)pick(+b.dataset.i,1)});el.menu.addEventListener('input',e=>{const k=e.target.dataset.s;if(k){SV.set[k]=+e.target.value;C.applySet();const o=e.target.nextElementSibling;if(o)o.textContent=say(k)}});el.menu.addEventListener('change',()=>C.save())}
export function look(){const s=SV.set,r=document.documentElement;r.style.setProperty('--riv',rival());r.classList.toggle('calm',!!s.calm);size()}
export const show=v=>{el.hud.style.display=v?'':'none'};
/* ---------- messages ---------- */
let bt=0,bh=0,wait=[];
// hi: small and out of the way, so what you have just painted stays in sight
export function banner(a,b,t=2.6,hi=0){const e=el.ban;e.firstChild.textContent=a;e.lastChild.textContent=b||'';e.className='';void e.offsetWidth;e.className=hi?'on hi':'on';bt=t;bh=hi}
// a line that waits its turn: nothing pops up over a banner or over somebody talking
export function toast(t,w){if(T||bt>.4&&!bh&&!w){if(!wait.some(q=>q[0]===t)&&wait.length<3)wait.push([t,w]);return}for(const d of el.tos.children)if(d.t===t){d.life=2.6;return}const d=mk('div',w?'w':'',el.tos);d.textContent=d.t=t;d.life=2.6;while(el.tos.children.length>2)el.tos.firstChild.remove()}
// the same line at most once every few seconds
const said={};export function nag(t,w=1,every=4){if(said[t]>t0)return;said[t]=t0+every;toast(t,w)}
const bubs=[];export function bubble(f,t,hold=0){for(let i=bubs.length-1;i>=0;i--)if(bubs[i].f===f){bubs[i].e.remove();bubs.splice(i,1)}const e=mk('div','bub',el.bubs);e.textContent=t;bubs.push({f,e,t:hold||Math.max(2,1.1+t.length*.055)});while(bubs.length>4){bubs[0].e.remove();bubs.shift()}}
export function clearBubbles(){for(const b of bubs)b.e.remove();bubs.length=0}
/* ---------- talking ---------- */
let T=null;export const talking=()=>T;
// who says it, the lines, and what G and X do at the end
export function talk(o){clearBubbles();T={...o,i:0,t:0,n:0};for(const d of[...el.tos.children])d.remove();el.talk.style.display='block';el.hud.classList.add('tk');/* face to face there is only the face */$('#ui').classList.toggle('near',!!o.near);line()}
function line(){const l=T.lines[T.i],who=l.who??T.who,[txt,d]=opener(l.id||T.id+'_'+T.i,l.t??l);T.txt=txt;T.n=0;T.t=0;T.len=Math.max(1.6+txt.length*.05,d+1);if(l.d)T.len=l.d;el.talk.children[0].style.display=who?'':'none';el.talk.children[1].style.display=txt?'':'none';while(el.talk.children[1].childNodes.length>1)el.talk.children[1].lastChild.remove();el.talk.children[0].textContent=who;el.talk.children[1].firstChild.textContent=txt;const last=T.i===T.lines.length-1;el.talk.children[2].innerHTML=last&&T.yes?`<span class="st" data-a="yes">${key('use')}${T.yesText||'I\u2019m in'}</span><span class="st" data-a="no">${key('leave')}${T.noText||'No the now'}</span>`:`<span class="st" data-a="yes"${txt?'':' style="display:none"'}>${key('use')}${last?'Right you are':'Go on'}</span>${T.skip&&!last?`<span class="st" data-a="no">${key('leave')}Skip</span>`:''}`;T.cut&&T.cut(T.i)}
export function next(){if(!T||T.t<.12)return;S.pick();if(T.i<T.lines.length-1){T.i++;line();return}shut(T.yes||T.end)}
export function no(){if(!T)return;if(T.skip&&!T.yes){shut(T.end);return}if(T.i<T.lines.length-1){T.i=T.lines.length-1;line();return}shut(T.yes?T.no:T.end)}
function shut(f){T=null;el.talk.style.display='none';el.hud.classList.remove('tk');$('#ui').classList.remove('near');if(f)f()}
// a scene that is cut short takes its words with it
export const hush=()=>{T&&shut()};
// a remark from the picture, put under the words that are being said
export const sub=t=>{if(!T)return;const p=el.talk.children[1];while(p.childNodes.length>1)p.lastChild.remove();p.appendChild(document.createElement('br'));p.appendChild(document.createElement('span')).textContent=t;p.style.display=''};
/* ---------- white words on black, one line after another; any key goes past them ---------- */
export function words(l,step,end){const v=mk('div','pro',document.body);let i=-1,over=0,t=0;const fin=e=>{if(over)return;over=1;clearTimeout(t);if(e){e.preventDefault();e.stopPropagation()}for(const k of['keydown','pointerdown'])removeEventListener(k,fin,true);end();setTimeout(()=>v.remove(),120)},nx=()=>{if(++i>=l.length)return fin();v.innerHTML='';const p=mk('p','',v);p.textContent=l[i];t=setTimeout(nx,step(i)*1000)};nx();setTimeout(()=>{if(!over)for(const k of['keydown','pointerdown'])addEventListener(k,fin,true)},350)}
/* ---------- a card on black ---------- */
export function card(a,b,hold,mid,end){const v=el.veil;v.children[0].textContent=a;v.children[1].textContent=b||'';v.className='on';el.ban.className='';bt=0;setTimeout(()=>mid&&mid(),90);setTimeout(()=>{v.className='';end&&end()},90+hold*1000)}
/* ---------- the first time you meet somebody: the picture stops, and there is their name ---------- */
let mt=0;export function meet(n,name,say,t=1.7){el.meet.firstChild.innerHTML=`<i>${n}</i>${esc(name)}`;el.meet.lastChild.textContent=say;el.meet.className='on';el.hud.classList.add('fz');mt=t}
export function unmeet(){mt=0;el.meet.className='';el.hud.classList.remove('fz')}
export const cine=v=>$('#ui').classList.toggle('cine',!!v);
/* ---------- hints: each goes for good once you have done the thing three times ---------- */
let hc={};export function did(id){if(hc[id]>t0)return;hc[id]=t0+1.5;const h=SV.hint||(SV.hint={});h[id]=(h[id]||0)+1}
export const known=(id,n=3)=>((SV.hint||{})[id]||0)>=n;
const hint=h=>{if(el.hint.h!==h){el.hint.h=h;el.hint.innerHTML=h;el.hint.className=h&&!h.startsWith('<kbd')&&!h.startsWith('<span')?'t':''}};
/* ---------- hits and warnings ---------- */
export function hurtFrom(x,z){if(SV.set.calm)return;const a=Math.atan2(x-PL.x,z-PL.z)-PL.yaw-Math.PI,d=mk('div','hurt',el.hts);d.style.transform=`rotate(${-a}rad)`;setTimeout(()=>d.remove(),560)}
let ringV=0,ringC='',ringT='';export function ring(v,c='#fff',t=''){ringV=v;ringC=c;ringT=t}
let flash=0;export const flashRing=()=>{flash=.2};
const proj=(x,y,z,o)=>bend(o.set(x,y,z).project(G.cam),G.fin.mf.uniforms.lens.value,G.cam.aspect),pv=new THREE.Vector3();
function middle(dt){const w=[];for(const f of C.fans)if(f.wu>0&&f.d<4)w.push(f);const on=w.length||ringV>0;if((el.mid.style.display==='block')!==!!on)el.mid.style.display=on?'block':'none';if(!on)return;const N=Math.round(200*u),c=el.mid;if(c.width!==N)c.width=c.height=N;const x=c.getContext('2d'),m=N/2;x.clearRect(0,0,N,N);x.lineCap='butt';
  for(const f of w){const a=-(Math.atan2(f.x-PL.x,f.z-PL.z)-PL.yaw-Math.PI)-Math.PI/2,am=f.wu<.22;x.strokeStyle='#0a0a0ab0';x.lineWidth=11*u;x.beginPath();x.arc(m,m,46*u,a-.5,a+.5);x.stroke();x.strokeStyle=am?'#e0203c':'#fff';x.lineWidth=(am?7:4.5)*u;x.beginPath();x.arc(m,m,46*u,a-.5,a+.5);x.stroke()}
  if(ringV>0){x.lineWidth=11*u;x.strokeStyle='#0a0a0ab0';x.beginPath();x.arc(m,m,34*u,0,7);x.stroke();x.lineWidth=6*u;x.strokeStyle=ringC==='#ffd267'?'#fff':ringC;x.beginPath();x.arc(m,m,34*u,-Math.PI/2,-Math.PI/2+cl(ringV,0,1)*Math.PI*2);x.stroke();if(ringT){x.font=`700 ${17*u}px Heros,Arial,sans-serif`;x.textAlign='center';const w2=x.measureText(ringT).width/2+8*u;x.fillStyle='#0a0a0a';x.fillRect(m-w2,m+50*u,w2*2,28*u);x.fillStyle='#fff';x.fillText(ringT,m,m+69*u)}}}
/* ---------- the little map ---------- */
let bs,bx=1e9,bz=1e9;const BM=260,BP=2.4;
function base(){bs=document.createElement('canvas');bs.width=bs.height=BM*BP}
function rebase(){bx=PL.x;bz=PL.z;const x=bs.getContext('2d'),r=BM/2,q=(a,b)=>[(a-bx+r)*BP,(b-bz+r)*BP];x.fillStyle='#262626';x.fillRect(0,0,bs.width,bs.height);x.lineCap=x.lineJoin='round';const rs=W.map.roads.filter(o=>{for(let i=0;i<o.l.length;i+=2)if(Math.abs(o.l[i]-bx)<r+60&&Math.abs(o.l[i+1]-bz)<r+60)return true});
  for(const pass of[0,1])for(const o of rs){const big=/primary|secondary|tertiary/.test(o.c);if(!/service|foot|path|steps|cycle/.test(o.c)||pass===0){x.strokeStyle=pass?(big?'#ffffff':'#c4c4c4'):'#3a3a3a';x.lineWidth=((o.w||5)+(pass?0:5))*BP;x.beginPath();for(let i=0;i<o.l.length;i+=2)x.lineTo(...q(o.l[i],o.l[i+1]));x.stroke()}}
  x.fillStyle='#0a0a0a';for(const b of W.map.B){if(!b.r||!b.r[0])continue;const c=b.r[0].c;if(Math.abs(c[0]-bx)>r+90||Math.abs(c[1]-bz)>r+90)continue;x.beginPath();for(const g of b.r){for(let i=0;i<g.c.length;i+=2)i?x.lineTo(...q(g.c[i],g.c[i+1])):x.moveTo(...q(g.c[i],g.c[i+1]));x.closePath()}x.fill('evenodd')}
  if(W.map.G&&0)x.fill()}
const heart=(x,a,b,s)=>{x.beginPath();x.moveTo(a,b+s);x.bezierCurveTo(a-s*1.5,b-s*.1,a-s*.8,b-s*1.2,a,b-s*.35);x.bezierCurveTo(a+s*.8,b-s*1.2,a+s*1.5,b-s*.1,a,b+s);x.fill()};
function map(){const mv=W.room?'none':'';if(el.mp.style.display!==mv)el.mp.style.display=mv;if(mv)return;const N=Math.round(180*u*Math.min(2,devicePixelRatio||1)),c=el.mp;if(c.width!==N)c.width=c.height=N;if(Math.hypot(PL.x-bx,PL.z-bz)>30)rebase();const x=c.getContext('2d'),k=N/180,m=90,s=1.05;x.save();x.scale(k,k);x.fillStyle='#262626';x.fillRect(0,0,180,180);x.translate(m,m);x.rotate(PL.yaw);x.scale(s,s);x.drawImage(bs,bx-PL.x-BM/2,bz-PL.z-BM/2,BM,BM);
  const up=(X,Z,f)=>{x.save();x.translate(X-PL.x,Z-PL.z);x.rotate(-PL.yaw);f();x.restore()},cm=C.claims();
  x.lineCap='round';for(const r of W.map.roads){if(!r.n||!cm[r.n])continue;x.beginPath();for(let i=0;i<r.l.length;i+=2)x.lineTo(r.l[i]-PL.x,r.l[i+1]-PL.z);x.strokeStyle='#d0103c';x.lineWidth=6;x.stroke()}
  for(const p of P.patches){if(!p.team||Math.hypot(p.px-PL.x,p.pz-PL.z)>90)continue;up(p.px,p.pz,()=>{if(p.team==='hearts'){x.fillStyle='#0a0a0a';heart(x,0,.4,5.4);x.fillStyle='#e0103f';heart(x,0,0,4)}else{x.fillStyle=rival();x.beginPath();x.moveTo(0,-3.6);x.lineTo(3.6,3);x.lineTo(-3.6,3);x.fill()}})}
  if(G.alert){const p=G.alert.p;up(p.px,p.pz,()=>{x.strokeStyle=rival();x.lineWidth=2.4;x.beginPath();x.arc(0,0,7+4*Math.sin(t0*6),0,7);x.stroke()})}
  for(const t of C.targets()){let X=t.x-PL.x,Z=t.z-PL.z;const ca=Math.cos(PL.yaw),sa=Math.sin(PL.yaw);let sx=X*ca-Z*sa,sz=X*sa+Z*ca;const l=Math.max(Math.abs(sx),Math.abs(sz));if(l>77){if(!t.main)continue;sx*=77/l;sz*=77/l;X=sx*ca+sz*sa;Z=-sx*sa+sz*ca}x.save();x.translate(X,Z);x.rotate(-PL.yaw);x.fillStyle=t.done?'#0a0a0a':'#fff';x.fillRect(-6.4,-6.4,12.8,12.8);x.fillStyle=t.done?'#fff':'#7d1130';x.fillRect(-4.4,-4.4,8.8,8.8);x.restore()}
  for(const f of C.fans){if(f.d>95||(f.team!=='police'&&f.d>50)||f.state==='down')continue;x.beginPath();x.arc(f.x-PL.x,f.z-PL.z,4.4,0,7);x.fillStyle='#0a0a0a';x.fill();x.beginPath();x.arc(f.x-PL.x,f.z-PL.z,3.2,0,7);x.fillStyle=f.team==='police'?'#4b9dff':rival();x.fill()}
  x.restore();x.save();x.scale(k,k);x.fillStyle='#fff';x.strokeStyle='#0a0a0a';x.lineWidth=5;x.lineJoin='miter';x.beginPath();x.moveTo(m,m-10);x.lineTo(m+7,m+8);x.lineTo(m-7,m+8);x.closePath();x.stroke();x.fill();x.restore();
  const a=PL.yaw-Math.PI/2,ax=Math.cos(a),ay=Math.sin(a),R=80*u/Math.max(Math.abs(ax),Math.abs(ay));el.mn.style.transform=`translate(${ax*R}px,${ay*R}px)`}
/* ---------- every frame ---------- */
const BAR={hp:['Health','#fff'],st:['Puff','#fff'],can:['Paint','#d0103c'],heat:['Police','#4b9dff']};let bv={},ht=0,cash=-1,cashV=0;
export function tick(dt){t0+=dt;
  if(bt>0){bt-=dt;if(bt<=0)el.ban.className=''}if((bt<=0||bh)&&!T&&wait.length){const w=wait.shift();toast(...w)}if(mt>0&&(mt-=dt)<=0)unmeet();
  for(const d of[...el.tos.children])if((d.life-=dt)<0)d.remove();
  if(T){T.t+=dt;if(T.t>T.len&&!(T.yes&&T.i===T.lines.length-1)){if(T.i<T.lines.length-1){T.i++;line()}else shut(T.end)}}
  const cw=innerWidth,ch=innerHeight;let vis=0;
  for(const b of[...bubs]){b.t-=dt;const live=b.f.stay||C.fans.includes(b.f)||C.folk.includes(b.f);if(b.t<=0||!live){b.e.remove();bubs.splice(bubs.indexOf(b),1);continue}const v=proj(b.f.x,footY(b.f.x,b.f.z)+2.12*(b.f.tall||1),b.f.z,pv),d=b.f.d??Math.hypot(b.f.x-PL.x,b.f.z-PL.z);if((b.l=(b.l||0)-dt)<=0){b.l=.18;b.s=C.sight(b.f)}const ok=v.z<1&&d<22&&Math.abs(v.x)<1.1&&b.s&&vis++<2;b.e.style.display=ok?'':'none';if(ok)b.e.style.transform=`translate(${cl((v.x*.5+.5)*cw,90*u,cw-90*u)}px,${Math.max(110*u,(.5-v.y*.5)*ch)}px) translate(-50%,-100%)`}
  if(!C.playing())return;
  /* markers */
  {const L=C.targets();if(G.marks)L.push(...G.marks);if(G.alert){const p=G.alert.p;L.push({x:p.px,z:p.pz,y:2.4,main:1,alert:1,label:`${G.alert.k.replace(/ (West|East)$/,'')}, ${Math.max(0,Math.ceil(G.alert.t))} s`})}const box=el.mks;while(box.children.length<L.length)mk('div','mk',box,'<b></b><i></i>');while(box.children.length>L.length)box.lastChild.remove();const put=[];
    L.forEach((t,i)=>{const e=box.children[i],d=Math.hypot(t.x-PL.x,t.z-PL.z),v=proj(t.x,(t.gy??H(cl(t.x,-600,700),cl(t.z,-560,580)))+(t.y||2.3),t.z,pv);let x=(v.x*.5+.5)*cw,y=(.5-v.y*.5)*ch;const m=64*u,mr=C.touch?168*u:m,bot=ch-190*u,top=96*u;if(v.z>1){x=cw-x;y=ch}const out=v.z>1||x<m||x>cw-mr||y<top-30*u||y>bot;const sw=t.main||d<150&&!out&&(d<45||!t.done);e.style.display=sw&&!(d<(t.r||2.6)&&!t.alert)?'':'none';if(!sw)return;
      let cls='mk'+(t.alert?' alert':'')+(t.done?' dn':'')+(d>60&&!t.main?' sm':'');if(out){const cx=(cw+m-mr)/2,cy=(top+bot)/2;let dx=x-cx,dy=y-cy;if(v.z>1){dy=Math.abs(dy)*.35;if(Math.abs(dx)<40)dx=dx<0?-40:40;dx*=50}const k=Math.min(Math.abs((cw-m-mr)/2/(dx||1)),Math.abs((dy>0?bot-cy:cy-top)/(dy||1)));x=cx+dx*k;y=cy+dy*k;e.style.setProperty('--a',Math.atan2(dx,-dy)+'rad');cls+=' edge'}
      if(e.className!==cls)e.className=cls;const s=t.alert||t.bare?t.label:`${t.label} ${d>950?(d/1000).toFixed(1)+' km':Math.round(d)+' m'}`;if(e.firstChild.textContent!==s){e.firstChild.textContent=s;e.w=0}const w=(e.w||(e.w=e.offsetWidth))/2;x=cl(x,w+14*u,cw-w-14*u-mr+m);/* on a phone the little map sits up there */if(C.touch&&y<238*u&&x+w>cw-372*u&&x-w<cw-150*u)y=238*u;/* two in the same place: one above the other */for(const q of put)if(Math.abs(q[0]-x)<q[2]+w+4*u&&Math.abs(q[1]-y)<46*u)y=q[1]-48*u<top?q[1]+48*u:q[1]-48*u;put.push([x,y,w]);e.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`})}
  /* the man in front of you */
  {const f=C.facing();if(f&&!f.boss){const v=proj(f.x,footY(f.x,f.z)+1.98*(f.tall||1),f.z,pv);el.foe.style.display=v.z<1?'block':'none';el.foe.style.transform=`translate(${(v.x*.5+.5)*cw}px,${(.5-v.y*.5)*ch}px) translate(-50%,-100%)`;el.foe.firstChild.style.transform=`scaleX(${cl(f.hp/f.max,0,1)})`}else if(el.foe.style.display!=='none')el.foe.style.display='none'}
  middle(dt);flash=Math.max(0,flash-dt);
  {const cr=el.cross.style,a=C.aim();const w=a?cl(a*ch,8*u,120*u):5*u;cr.width=cr.height=w+'px';cr.margin=-w/2+'px';cr.background=a?'none':'#fff';cr.boxShadow=a?'none':'0 0 3px #000';cr.border=a?`${flash?3:1.6}px solid ${flash?'#e0203c':'#fffc'}`:'0';cr.opacity=C.noCross()?0:.85}
  el.rim.style.opacity=PL.hp<30?(30-PL.hp)/30*.7+.3:0;
  if((ht-=dt)>0)return;ht=.07;
  const st=C.street(),n=C.count(),win=W.room?0:C.win(),ph=`<div class="st">${esc(st||TILE.name)}</div>${win?`<div class="st w">${Array.from({length:win},(_,i)=>`<s class="${i<n?'on':''}"></s>`).join('')}${n} of ${win} street${win===1?'':'s'}</div>`:''}`;if(el.place.h!==ph){el.place.h=ph;el.place.innerHTML=ph}
  if(cash<0)cash=cashV=SV.quid;if(cash!==SV.quid){if(SV.quid>cash){el.cash.classList.remove('up');void el.cash.offsetWidth;el.cash.classList.add('up')}cash=SV.quid}cashV+=(cash-cashV)*.35;if(Math.abs(cash-cashV)<.6)cashV=cash;const cs='\u00a3'+Math.round(cashV);if(el.cash.textContent!==cs)el.cash.textContent=cs;
  {const j=C.job(),bs2=j&&j.boss,e=bs2?el.boss:el.job,o=bs2?el.job:el.boss;if(o.h){o.h='';o.innerHTML=''}let h='',low='';if(j){low=j.low?'low':'';const clk=j.time<900?`${Math.floor(Math.ceil(Math.max(0,j.time))/60)}:${String(Math.ceil(Math.max(0,j.time))%60).padStart(2,'0')}`:'';h=bs2?`<div class="st">${esc(j.nm)}</div><div class="b"><i></i></div>${j.line?`<div class="st">${esc(j.line)}</div>`:''}`:`<div class="r"><div class="st w">${esc(j.title)}</div>${clk?`<div class="st o">${clk}</div>`:''}</div>${j.part!==undefined?'<div class="b"><i></i></div>':''}${j.line?`<div class="st">${esc(j.line)}</div>`:''}`}if(e.h!==h){e.h=h;e.innerHTML=h}if(e.className!==low)e.className=low;const b=j&&e.querySelector('.b i');if(b)b.style.transform=`scaleX(${cl(j.boss||j.part||0,0,1)})`}
  {let h='';const v={hp:PL.hp,st:PL.st,can:PL.can,heat:PL.heat>4?PL.heat:0};for(const k in BAR){const low=k==='heat'?v[k]>0:v[k]<99.5;if(low)bv[k]=t0+3;if(!(bv[k]>t0))continue;h+=`<div data-k="${k}"${k==='hp'&&v.hp<30?' class="low"':''}>${k==='heat'&&PL.heatT||BAR[k][0]}<i><i${BAR[k][1]==='#fff'?'':` style="background:${BAR[k][1]}"`}></i></i></div>`}if(el.bars.h!==h){el.bars.h=h;el.bars.innerHTML=h}for(const d of el.bars.children)d.lastChild.firstChild.style.transform=`scaleX(${cl(v[d.dataset.k]/100,0,1)})`}
  el.sp.style.display=BK.on?'block':'none';if(BK.on){const h=`<b>${Math.round(Math.abs(BK.v)*2.237)}</b>mph`;if(el.sp.h!==h){el.sp.h=h;el.sp.innerHTML=h}}
  hint(T||PL.down>0||bt>.5?'':C.hint());map()}
/* ---------- title and pause ---------- */
export const M={on:false,kind:'',i:0,page:'',list:[]};let bind=null,sure=0;
const IT={carry:'Carry on',fresh:'New game',map:'Map',jobs:'Jobs',kit:'Kit',set:'Settings',send:'Send to a pal',quit:'Save and quit',leave:'Leave the job'};
export function menu(kind,page=''){M.on=true;M.kind=kind;M.list=kind==='title'?[...(C.saved()?['carry']:[]),'fresh','set','send']:['carry','map','jobs','kit','set','send',...(C.busy&&C.busy()?['leave']:[]),'quit'];M.i=0;M.page=page;if(page&&M.list.includes(page))M.i=M.list.indexOf(page);sure=0;bind=null;el.menu.style.display='';draw();el.hud.style.display='none';el.bubs.style.display='none';el.ban.className='';bt=0}
export function shutMenu(){M.on=false;el.menu.style.display='none';el.page.innerHTML='';el.bubs.style.display='';bind=null}
function draw(){const t=M.kind==='title';el.menu.className=t?'title':'pause';el.h1.textContent=t?'Gorgie Boys':C.street()||TILE.name;fit();const[a,b]=C.city();el.ld.textContent=t&&!C.saved()?'Derby day. One can of maroon.':`${a} of ${b} hearts. ${C.done()} jobs. \u00a3${SV.quid}. ${SV.polis.lift?`Lifted ${SV.polis.lift}`:'Never lifted'}. Slipped the polis ${SV.polis.esc}${SV.polis.run>1?`, ${SV.polis.run} running`:''}. Longest chase ${SV.polis.long} s. ${C.G.lore?C.G.lore():''}${G.pubs?G.pubs():''}`;
  el.nav.innerHTML=M.list.map((k,i)=>`<button data-i="${i}" data-go="${k}" class="${i===M.i?'on':''}">${k==='fresh'&&sure?'Sure? Wipes your save':IT[k]}</button>`).join('');page()}
// a long street name still has to fit
function fit(){const h=el.h1;h.style.fontSize='';const w=h.scrollWidth,a=innerWidth*(innerWidth<innerHeight?.92:.625);if(w>a)h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*a/w+'px'}
function pick(i,q){M.i=(i+M.list.length)%M.list.length;S.tick();if(sure&&M.list[M.i]!=='fresh'){sure=0;draw()}el.nav.querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k===M.i));if(!q&&M.page)open(/^(jobs|kit|set)$/.test(M.list[M.i])?M.list[M.i]:'')}
function open(p){M.page=p;page()}
const seg=(k,o)=>`<div class="seg">${o.map(([v,t])=>`<button data-set="${k}" data-v="${v}" class="${String(SV.set[k])===String(v)?'on':''}">${t}</button>`).join('')}</div>`,sl=(k,a,b,s)=>`<div class="sl"><input type="range" data-s="${k}" min="${a}" max="${b}" step="${s}" value="${SV.set[k]}" aria-label="${k}"><output>${say(k)}</output></div>`,say=k=>k==='fov'?Math.round(Math.atan(Math.tan(SV.set.fov*.008727)*Math.max(1,innerWidth/innerHeight))*114.6)+'\u00b0':k==='sens'?(+SV.set[k]).toFixed(2):Math.round(SV.set[k]*100)+'%',opt=(t,h)=>`<div class="rw"><b>${t}</b>${h}</div>`,yn=k=>seg(k,[[1,'On'],[0,'Off']]);
const PG={
  kit:()=>`<div class="cols">${C.kit().map(k=>`<button class="rw buy" data-buy="${k.id}" ${k.can?'':'disabled'}><span><b>${k.n}</b><small>${k.d}</small></span><span class="pip">${k.max?Array.from({length:k.max},(_,i)=>`<s class="${i<k.l?'on':''}"></s>`).join(''):''}</span><em>${k.tag}</em></button>`).join('')}</div>`,
  jobs(){let n=0;return`<div class="cols">${C.jobs().map(a=>{let sh=0;const l=a.l.map(j=>{n++;if(j.shut){sh++;return''}return`<div class="jr${j.done?' dn':''}"><i>${n}</i><b>${esc(j.title)}</b><span>${esc(j.sub)}</span><em>${j.done?'Done':j.pay?'\u00a3'+j.pay:'No pay'}</em></div>`}).join('');return`<h4>${esc(a.t)}</h4>`+l+(sh?`<div class="jr off"><i></i><b>${sh}${sh<a.l.length?' more':''} to come</b></div>`:'')}).join('')}</div>`},
  set:()=>`<div class="cols">${opt(C.touch?'Look speed':'Mouse speed',sl('sens',.3,2.5,.05))+opt('Look up and down',seg('inv',[[0,'Normal'],[1,'Flipped']]))+opt('Field of view',sl('fov',50,84,1))+opt('Picture',seg('q',[['auto','Automatic'],['sharp','Sharpest'],['fast','Fastest']]))+opt('Detail, from the next start',seg('pics',[['auto','Automatic'],['full','Full'],['small','Light']]))+opt('Motion blur',yn('blur'))+opt('Camera shake',yn('shake'))+(C.touch?'':opt('Run',seg('run',[['hold','Hold'],['tap','Tap']]))+opt('Block',seg('block',[['hold','Hold'],['tap','Tap']])))+opt('Text size',seg('text',[[1,'100%'],[1.25,'125%'],[1.5,'150%']]))+opt('Rival colour',seg('rival',[['green','Green'],['blue','Blue'],['orange','Yellow']]))+opt('Fewer moving effects',yn('calm'))+opt('All sound',sl('vol',0,1,.05))+opt('Street sound',sl('street',0,1.5,.05))+opt('Hits and paint',sl('hits',0,1.5,.05))+opt('Voices',sl('voice',0,1.5,.05))+opt('Drum and claps',sl('music',0,1.5,.05))+(C.touch?'':opt('Keys','<div class="seg"><button data-page="keys">Change them</button></div>'))}</div>`,
  keys:()=>`<div class="cols">${KEYS.map(k=>opt(k[2],`<div class="seg"><button class="${bind===k[0]?'wait':''}" data-bind="${k[0]}">${bind===k[0]?'Press a key':lab((SV.set.bind||{})[k[0]]||k[1])}</button></div>`)).join('')}${opt('All of them','<div class="seg"><button data-bind="reset">Put them back</button><button data-page="set">Done</button></div>')}</div>`,
  credits:()=>`<div class="cols txt"><p>A fan game about Hearts and a can of paint. The streets are the real ones: map data \u00a9 OpenStreetMap contributors, heights and roofs from the Scottish public sector laser survey.</p><p>People by Microsoft Rocketbox. Stone, bark and road photographs from Poly Haven and ambientCG. Lettering made from TeX Gyre Heros.</p><p><a href="credits.html" target="_blank" rel="noopener">The full list, with licences</a></p></div>`};
function page(){const p=el.page,y=p.scrollTop;p.className='page'+(M.page==='jobs'?' board':'');p.innerHTML=PG[M.page]?PG[M.page]():'';p.scrollTop=y}
export const refresh=()=>{if(M.on&&M.kind!=='stop')draw()},bits=()=>({el,esc,fit});
async function run(k){if(k==='carry')return C.carry();if(k==='fresh'){if(C.saved()&&!sure){sure=1;draw();S.tap();return}return C.fresh()}if(k==='map'){const no=C.map();if(no){S.tap();el.ld.textContent=no}return}if(k==='quit')return C.quit();if(k==='leave'){C.carry();return C.drop()}if(k==='send'){const url=location.origin+location.pathname.replace(/index\.html$/,'');try{if(C.touch&&navigator.share)await navigator.share({title:'Gorgie Boys',text:'Derby day in Edinburgh. One can of maroon.',url});else{await navigator.clipboard.writeText(url);const b=el.nav.querySelector('[data-go=send]');if(b){b.textContent='Link copied';setTimeout(()=>{if(b.isConnected)b.textContent=IT.send},2200)}}}catch{}return}S.pick();open(M.page===k?'':k)}
function click(e){if(M.kind==='stop'&&!e.target.closest('footer')){S.start();return M.click(e)}const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.go){S.start();if(d.i!==undefined){M.i=+d.i;el.nav.querySelectorAll('button').forEach((q,k)=>q.classList.toggle('on',k===M.i))}run(d.go)}else if(d.page){S.pick();open(d.page)}else if(d.buy){if(C.buy(d.buy)){S.coin();draw()}else S.tap()}else if(d.set){SV.set[d.set]=isNaN(+d.v)?d.v:+d.v;S.tick();C.applySet();C.save();page()}else if(d.bind){if(d.bind==='reset'){SV.set.bind={};C.save();bind=null}else bind=d.bind;page()}}
// returns true when the menu has dealt with the key
export function menuKey(code){if(!M.on)return false;if(M.kind==='stop')return M.key(code);if(bind){if(code!=='Escape'&&!/^(ControlLeft|ControlRight|MetaLeft|Tab|F\d+)$/.test(code)){const m=SV.set.bind||(SV.set.bind={}),old=m[bind]||DEF[bind];for(const[a]of KEYS)if(a!==bind&&(m[a]||DEF[a])===code)m[a]=old;m[bind]=code;for(const a in m)if(m[a]===DEF[a])delete m[a];C.save()}bind=null;page();return true}
  const col=innerWidth>=innerHeight&&M.kind==='pause'?4:9;
  if(code==='ArrowUp'||code==='KeyW')pick(M.i-1);else if(code==='ArrowDown'||code==='KeyS')pick(M.i+1);else if((code==='ArrowRight'||code==='KeyD')&&M.i+col<M.list.length)pick(M.i+col);else if((code==='ArrowLeft'||code==='KeyA')&&M.i>=col)pick(M.i-col);else if(code==='Enter'||code==='Space'||code==='NumpadEnter'){const a=document.activeElement;if(a&&a.closest&&a.closest('.page'))return false;run(M.list[M.i])}else if(code==='Escape'||code==='KeyP'){if(M.page){M.page='';page()}else if(M.kind==='pause')C.carry()}else return false;return true}
