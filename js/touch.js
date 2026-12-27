// Playing on a phone or tablet: the left thumb walks, the right thumb looks, buttons for the rest.
import {X,fans} from './state.js';
import {FEEL} from './feel.js';
import {talking,next,no,toast} from './hud.js';
import {turnBy,zoom} from './input.js';
import {struggle} from './act.js';
const root=document.documentElement;
export const isTouch=()=>!!(window.LD&&LD.phone)||matchMedia('(pointer:coarse)').matches||new URLSearchParams(location.search).has('touch');
// a tap you can feel, where the phone has it
// (an iPhone has no such thing for a page, but its own switch gives a tick when it is thrown: one nobody sees is thrown. n: that many ticks, one after the other)
let on9=false,sw9=null;const flip=()=>{if(!sw9){sw9=document.createElement('label');sw9.style.display='none';const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');sw9.append(i);sw9.addEventListener('click',e=>e.stopPropagation());document.head.append(sw9)}sw9.click()};
export const buzz=(ms,n=1)=>{if(!on9)return;try{if(navigator.vibrate)navigator.vibrate(n>1?Array(n*2-1).fill(ms):ms);else if(/iPhone/.test(navigator.userAgent)){flip();for(let i=1;i<n;i++)setTimeout(flip,i*70)}}catch{}};
const CAN='<path d="M7.5 9h9v12a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 21zM9 5h6l1.5 3h-9zM10.5 1.5h3V4h-3z"/>';
const I={spray:CAN+'<path d="M2 1h2.2v2.2H2zM5.6 2.6h2v2h-2zM2 5.6h2.2v2.2H2z"/>',
  heart:'<path d="M12 21.6C5 16.2 1.8 12.6 1.8 8.3 1.8 5 4.3 2.7 7.2 2.7c2 0 3.7 1 4.8 2.8 1.1-1.8 2.8-2.8 4.8-2.8 2.9 0 5.4 2.3 5.4 5.6 0 4.3-3.2 7.9-10.2 13.3z"/>',
  fist:'<path d="M4 10.4C4 8.8 6.9 8.8 6.9 10.4V8.2c0-1.8 3.3-1.8 3.3 0V7.6c0-1.8 3.3-1.8 3.3 0v.5c0-1.7 3.2-1.7 3.2 0v4.6l.9-1.5c1.1-1.7 3.4-.5 2.7 1.4l-1.8 4.9c-1 2.8-2.8 4-5.4 4H9.8C6 21.5 4 19.2 4 16z"/>',
  block:'<path d="M12 1.8l8.5 3.2v6.2c0 5.3-3.6 9-8.5 11.2C7.1 20.2 3.5 16.5 3.5 11.2V5z"/>',
  shake:'<g transform="rotate(16 12 12) translate(2.4 2.4) scale(.8)">'+CAN+'</g><path d="M3.6 8c-1.5 2.5-1.5 5.5 0 8M20.4 8c1.5 2.5 1.5 5.5 0 8" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  bell:'<path d="M12 2.2a1.6 1.6 0 0 1 1.6 1.6v.6c2.9.7 4.7 3 4.7 6.2v4.6l1.9 2.6H3.8l1.9-2.6v-4.6c0-3.2 1.8-5.5 4.7-6.2v-.6A1.6 1.6 0 0 1 12 2.2zM9.6 19h4.8a2.4 2.4 0 0 1-4.8 0z"/>',
  step:'<path d="M13.5 2.2a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zM8 8.200h6.500l2.200 3.600 3.800.9v2.300l-5-.9-1.200-1.700-1 3.300 3 2.700v5h-2.600v-3.800L10 16.800l-1.700 5.800H5.500l3-11-2 .8-1 3H3l1.500-5z"/>',
  shove:'<path d="M2 9.3h10.5V4.5L22 12l-9.5 7.5v-4.8H2z"/>',
  bike:'<g fill="none" stroke="currentColor" stroke-width="2"><circle cx="5.5" cy="16" r="4"/><circle cx="18.5" cy="16" r="4"/><path d="M5.5 16l4-8h5.5l3.5 8M9.5 8l3 8h-7M12.5 16l2.5-8M7.8 8H11M14.5 5H18"/></g>',
  map:'<path d="M12 1.5c4.2 0 7.5 3.2 7.5 7.3 0 5.2-7.5 13.7-7.5 13.7S4.5 14 4.5 8.8C4.5 4.7 7.8 1.5 12 1.5zm0 4.3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
  note:'<path d="M8.5 5.2 20 2.500v13.200a3.300 3.300 0 1 1-2.400-3.200V7.200l-6.700 1.600v9.400a3.300 3.300 0 1 1-2.400-3.200z"/>',
  view:'<circle cx="12" cy="6" r="4.4"/><path d="M3.5 22.5c0-6.5 3-10.5 8.5-10.5s8.5 4 8.5 10.5z"/>',menu:'<path d="M5.5 4h4.5v16H5.5zM14 4h4.5v16H14z"/>'};
export function initTouch(c){const{PL,keys,mouse,SV,playing,pause,BK}=c;if(!isTouch())return null;root.classList.add('touch');
  const el=document.createElement('div');el.id='tc';el.style.display='none';el.innerHTML='<i></i>';const ring=el.firstChild;document.body.append(el);
  let alt=false;const key=(k,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:k})),B={};
  // how fast the thumb goes decides how far you turn: slow is for aiming, a flick is for looking behind you. By the clock and not by the step, so that a phone that tells of the thumb half as often turns you as far
  let lt9=0,lv9=0;const look=(dx,dy,t)=>{const L=FEEL.look,d=Math.hypot(dx,dy);if(!d)return;const g=t-lt9;if(!(g<120)){lv9=0;lt9=t-16}const s=Math.max(4,t-lt9);lt9=t;lv9+=(d/s*1000-lv9)*(1-Math.exp(-s/38));const q=Math.min(1,Math.max(0,(lv9-L.from)/(L.to-L.from))),k=(L.slow+(L.fast-L.slow)*q)*SV.set.sens*zoom()*((mouse.l||X.sten)&&PL.mode==='can'?.62:1);turnBy(-dx*k,-dy*k*L.up)};
  // right and bottom are in points on a phone 390 high; ui.css stretches them to the screen
  const btn=(id,icon,t,r,b,s,dn,up)=>{const e=document.createElement('b');e.dataset.k=id;e.innerHTML=(icon?`<svg viewBox="0 0 24 24">${I[icon]}</svg>`:'')+`<span>${t}</span>`;for(const[k,v]of[['--r',r],['--b',b],['--s',s]])if(v!==undefined)e.style.setProperty(k,v);let lx,ly,far=0,id9=null;
    const off=v=>{if(v.pointerId!==id9)return;v.preventDefault();e.free()};/* let go of, whoever says so: a phone does not always tell a button that the finger has left it, and a button still waiting for that would be dead for good */e.free=()=>{if(id9===null)return;id9=null;e.classList.remove('on');up&&up()};
    e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();e.free();id9=v.pointerId;lx=v.clientX;ly=v.clientY;far=0;e.classList.add('on');on9=true;buzz(8);dn();try{e.setPointerCapture(v.pointerId)}catch{}});
    // the thumb on a button can still look round
    e.addEventListener('pointermove',v=>{if(v.pointerId!==id9)return;const dx=v.clientX-lx,dy=v.clientY-ly;/* a thumb rolls as it presses: that is no look round */if(!far){if(Math.hypot(dx,dy)<(PL.mode==='can'?FEEL.look.slopCan:FEEL.look.slop)&&!X.sten)return;far=1;lx=v.clientX;ly=v.clientY;return}look(dx,dy,v.timeStamp);lx=v.clientX;ly=v.clientY});e.addEventListener('pointerup',off);e.addEventListener('pointercancel',off);el.append(e);return B[id]=e};
  btn('fire','spray','Spray',20,22,94,()=>{if(PL.nab>0){struggle(alt?'KeyA':'KeyD');alt=!alt;return}/* the tap that ended a talk, and the one after it, is no punch */if(X.t-said9<.3)return;mouse.l=1;PL.buf=.22},()=>mouse.l=0);btn('heart','heart','Heart',124,16,66,()=>key('KeyF',1),()=>key('KeyF',0));btn('block','block','Block',124,16,66,()=>mouse.r=1,()=>mouse.r=0);
  btn('shove','shove','Shove',122,92,66,()=>key('KeyE',1),()=>key('KeyE',0));btn('shake','shake','Shake',122,92,66,()=>key('KeyR',1),()=>key('KeyR',0));btn('step','step','Step',34,128,66,()=>key('Space',1),()=>key('Space',0));btn('swap','fist','Fists',34,128,66,()=>key('KeyQ',1),()=>key('KeyQ',0));btn('bike','bike','Bike',40,206,54,()=>key('KeyB',1),()=>key('KeyB',0));
  btn('use','','Talk',204,18,58,()=>key('KeyG',1),()=>key('KeyG',0));btn('drop','','Leave it',204,18,58,()=>key('KeyX',1),()=>key('KeyX',0));
  for(const[k,x,f]of[['map',-54,()=>key('KeyM',1)],['view',0,()=>key('KeyV',1)],['menu',54,pause]]){const e=btn(k,k,'',0,0,46,f,()=>k!=='menu'&&key(k==='map'?'KeyM':'KeyV',0));e.className='t';e.style.setProperty('--x',x)}
  // the tunes, once you have the Aye Pod: a tap for on and off, held for the next one
  {let hd=0;const e=btn('pod','note','',0,0,46,()=>{hd=setTimeout(()=>{hd=0;if(SV.pod&&SV.pod.app)return;buzz(20);c.pod.step(1)},450)},()=>{if(hd){clearTimeout(hd);hd=0;c.pod.tap(()=>pause('pod'))}});e.className='t';e.style.setProperty('--x',108)}
  let mv=null,lk=null,said9=-9;const stop=()=>{keys.ShiftLeft=false;X.stick=null;ring.className='';ring.style.cssText='';mv=null};
  el.addEventListener('pointerdown',e=>{e.preventDefault();on9=true;if(e.target!==el&&e.target!==ring)return;if(X.intro){if(X.intro.on)X.intro.t=0;return}if(X.skip){X.skip();return}const T=talking();if(T){const a=document.elementsFromPoint(e.clientX,e.clientY).find(q=>q.dataset&&q.dataset.a);if(a)a.dataset.a==='no'?no():next();else if(!(T.yes&&T.i===T.lines.length-1))next();return}
    if(e.clientX<innerWidth*.42&&!mv){mv={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp};ring.className='on';ring.style.left=mv.x+'px';ring.style.top=mv.y+'px'}else if(!lk)lk={id:e.pointerId,x:e.clientX,y:e.clientY};try{el.setPointerCapture(e.pointerId)}catch{}});
  el.addEventListener('pointermove',e=>{if(mv&&e.pointerId===mv.id){const F=FEEL.stick;let x=e.clientX-mv.x,y=e.clientY-mv.y;const R=ring.offsetWidth*.46||54;let l=Math.hypot(x,y);
      // the ring trails after a thumb that has gone too far, so turning back is quick
      if(l>R*F.trail){const k=1-R*F.trail/l;mv.x+=x*k;mv.y+=y*k;x*=1-k;y*=1-k;l=R*F.trail;ring.style.left=mv.x+'px';ring.style.top=mv.y+'px'}
      const q=l>R?R/l:1,a=Math.pow(Math.min(1,Math.max(0,(l/R-F.dead)/(F.full-F.dead))),F.bend),nx=x/(l||1),ny=y/(l||1);mv.dx=x;mv.dy=y;ring.style.setProperty('--x',x*q+'px');ring.style.setProperty('--y',y*q+'px');
      // turned round and running: the thumb stays where it is, and what was behind you is in front (tick, below)
      if(mv.back>1&&(l<R*.5||ny<.2))mv.back=0;const m=mv.back>1?-1:1,up=ny*m;
      mv.run=l>R*(mv.run?F.runOut:F.runIn)&&up<(BK.on?(mv.run?-.62:-.78):mv.run?-.12:-.3);/* (on the bike: out of the saddle only when you mean straight on) */ring.classList.toggle('run',mv.run);mv.pull=l>R*F.runIn&&ny>.82&&!BK.on;
      // how far you push is how fast you go; nearly straight up is straight up, and there is no jump where that ends
      const w=Math.abs(nx),sx=w<F.straight?0:w<F.veer?Math.sign(nx)*(w-F.straight)/(F.veer-F.straight)*F.veer:nx;X.stick=a?{x:sx*a*m,y:ny*a*m,t:1}:null;keys.ShiftLeft=mv.run;if(PL.nab>0&&Math.abs(x)>R*.5)struggle(x<0?'KeyA':'KeyD')}
    else if(lk&&e.pointerId===lk.id){lk.m=(lk.m||0)+Math.abs(e.clientX-lk.x)+Math.abs(e.clientY-lk.y);look(e.clientX-lk.x,e.clientY-lk.y,e.timeStamp);lk.x=e.clientX;lk.y=e.clientY}});
  const up=e=>{if(mv&&e.pointerId===mv.id){// a flick is a quick step out of the way
      if(e.timeStamp-mv.t<210&&Math.hypot(mv.dx||0,mv.dy||0)>30&&PL.mode==='fists'){key('Space',1);key('Space',0)}stop()}if(lk&&e.pointerId===lk.id)lk=null;LD.full&&LD.full(1)};
  /* a thumb that has looked round and is still down: you are looking where you want to look (act.js, turning) */X.eyes=()=>!!lk&&lk.m>8;
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  // no finger on the glass: nothing is held, whatever was or was not said about it
  let n9=0;for(const t of['touchstart','touchend','touchcancel'])addEventListener(t,e=>{n9=e.touches.length;if(!n9)setTimeout(()=>{if(n9)return;for(const k in B)B[k].free();if(mv)stop();lk=null},40)},{passive:true,capture:true});
  // a page that has got itself zoomed in (two quick taps will do it) is put back the moment you play; where the phone will not have that, two fingers may
  const vp=document.querySelector('meta[name=viewport]'),VP=vp?vp.content:'',vv=window.visualViewport,big=()=>!!vv&&vv.scale>1.02;let zt=0,zn=0;
  const unzoom=()=>{if(!vp||!big()||!playing()){root.classList.remove('zoomed');zn=0;return}clearTimeout(zt);vp.content='width=device-width,viewport-fit=cover';requestAnimationFrame(()=>{vp.content=VP+',minimum-scale=1'});zt=setTimeout(()=>{vp.content=VP;if(!big()||!playing()){root.classList.remove('zoomed');zn=0;return}if(!root.classList.contains('zoomed')){root.classList.add('zoomed');toast('The page has zoomed in. Pinch it back with two fingers.')}if(++zn<3)unzoom()},450)};if(vv)vv.addEventListener('resize',()=>{clearTimeout(zt);zt=setTimeout(unzoom,120)});
  // the screen stays lit while you play, and the street waits while the phone is upright
  let held=null;const awake=()=>{const w=navigator.wakeLock;if(!w)return;if(document.hidden||!playing()){if(held){held.release().catch(()=>0);held=null}}else if(!held)w.request('screen').then(l=>{held=l;l.addEventListener('release',()=>{if(held===l)held=null});if(!playing())awake()}).catch(()=>0)};document.addEventListener('visibilitychange',awake);
  const turn=()=>{const p=playing()&&innerHeight>innerWidth*1.05;if(p!==root.classList.contains('upright')){root.classList.toggle('upright',p);if(window.G)G.hold=p?1:0;if(p){stop();lk=null}}};const note=document.createElement('div');note.id='turn';note.innerHTML='<p style="position:absolute;left:6vw;right:6vw;top:9vh;margin:0;font:700 5vw/1.2 var(--f)">Nothing happening? Open Control Centre and switch off the rotation lock.</p><b>Turn your phone round.</b>';document.body.append(note);addEventListener('resize',turn);
  const show=(k,v)=>{if(B[k].v!==v){B[k].v=v;B[k].style.display=v?'':'none';if(!v)B[k].free();/* the button says it: the hint, which lies under it, goes */if(k==='use')root.classList.toggle('usebtn',v)}},word=(k,t)=>{const s=B[k].lastChild;if(s.textContent!==t)s.textContent=t},pic=(k,i)=>{if(B[k].i!==i){B[k].i=i;B[k].firstChild.innerHTML=I[i]}};let was=null,hp=100;
  const cutNow=()=>!!talking()||!!X.shot||!!X.intro||PL.down>0||PL.flat>0;X.buzz=buzz;
  return dt=>{const p=playing();if(p!==was){was=p;el.style.display=p?'block':'none';awake();if(!p){stop();lk=null;for(const k in B)B[k].free()}turn();unzoom()}if(!p)return;
    const T=!!talking();if(T)said9=X.t;/* pulled right down past the ring: round you go, and the thumb that pulled you back now runs you on */if(mv&&mv.pull&&!(mv.back>1)&&!cutNow()){mv.back=(mv.back||0)+dt;if(mv.back>FEEL.stick.back){mv.back=9;X.about=PL.yaw+Math.PI;if(X.stick){X.stick.x*=-1;X.stick.y*=-1}mv.run=true;keys.ShiftLeft=true;ring.classList.add('run')}}else if(mv&&!mv.pull&&!(mv.back>1))mv.back=0;
    const hot=!!X.job||X.t-(PL.near||-9)<2.5||fans.some(q=>q.state==='chase'&&q.tg===PL&&q.d<9),f=PL.mode==='fists',b=BK.on,cut=T||!!X.shot||!!X.intro||PL.down>0,free=!cut&&!b&&PL.mode!=='none',can=free&&!f;el.classList.toggle('cut',cut);
    const bk=!cut&&b,thr=bk&&X.job&&X.job.g.t==='scarves',nab=PL.nab>0;show('fire',free||bk);const lay9=!!(X.job&&X.job.g.t==='finale'&&X.job.st===1);show('heart',can||lay9);B.heart.style.visibility=lay9?'visible':'';/* with nobody about there is nothing to block, shove or step out of the way of */show('block',free&&f&&hot);show('shove',free&&f&&hot);show('step',free&&f&&hot||bk);show('shake',can&&PL.can<55);show('swap',free&&!X.empty);{const y=f&&!b?206:128;if(B.swap.y9!==y){B.swap.y9=y;B.swap.style.setProperty('--b',y);B.swap.style.setProperty('--s',f?54:66);B.swap.style.setProperty('--r',f?40:34)}}show('bike',!cut&&(b||!f));show('pod',!cut&&c.pod.owned());B.pod.classList.toggle('on9',c.pod.on());
    const u=cut?null:c.use(),again=!cut&&!!X.again;const hg=!cut&&X.holdG&&X.t-X.holdG[0]<.2?X.holdG[1]:'';show('use',!!u||again||!!hg);if(hg)word('use',hg);else if(u)word('use',u[0]);else if(again)word('use','Try again');show('drop',again);if(again)B.drop.style.setProperty('--r',204+B.use.offsetWidth/Math.min(1.4,innerHeight/390)+8);
    word('fire',nab?'Struggle':bk?thr?'Throw':'Bell':f?'Punch':'Spray');pic('fire',nab||f&&!bk?'fist':bk?thr?'shove':'bell':'spray');word('step',b?'Hop':'Step');word('swap',f?'Can':'Fists');pic('swap',f?'spray':'fist');word('bike',b?'Get off':'Bike');B.heart.classList.toggle('dim',!lay9&&!(PL.wall&&PL.wall.t<3.2));
    if(PL.hp<hp-1)buzz(45,2);hp=PL.hp}}
