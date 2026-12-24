// Keyboard, mouse and gamepad. Every key goes through the names in hud.js, so a changed key is changed everywhere.
import {PL,X,keys,mouse,cl} from './state.js';
import {canon,menuKey,M,talking,next,no,nag,toast} from './hud.js';
import {SV} from './save.js';
import {CAPS} from './paint.js';
import {struggle} from './act.js';
import {M as MAP} from './map.js';
import * as S from './sound.js';
let C,cv,want=0,pad=false,was=[],told=false;
export const usingPad=()=>pad;
const live=()=>X.on&&!M.on&&!MAP.on;
// catch the mouse. Some browsers and embedded windows refuse; then you drag to look
export function grab(){if(X.test||C.touch||document.pointerLockElement)return;want=performance.now();ask()}
function ask(){if(document.pointerLockElement||!X.on)return;try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch{}setTimeout(()=>{if(document.pointerLockElement||!X.on||M.on||MAP.on)return;if(performance.now()-want<1500){ask();return}X.drag=true;if(!told){told=true;toast('Click the game to catch the mouse, or hold the right button and drag to look.')}},document.pointerLockElement?0:performance.now()-want<200?300:100)}
export const free=()=>{want=0;if(document.pointerLockElement)document.exitPointerLock()};
export function clearKeys(){for(const k in keys)keys[k]=false;mouse.l=mouse.r=0;X.stick=null}
function press(k){if(X.intro){if(X.intro.on)X.intro.t=0;return}if(k==='KeyA'||k==='KeyD')struggle(k);if(X.skip){X.skip();return}
  if(talking()){if(k==='KeyG'||k==='Enter'||k==='Space')next();else if(k==='KeyX')no();else if(k==='KeyM'&&!X.talk)setTimeout(C.map,0);else if(k==='KeyP'||k==='Escape')C.pause();return}
  if(k==='KeyP'||k==='Escape'){C.pause();return}if(k==='KeyM'){setTimeout(C.map,0);return}if(PL.down>0)return;
  const f={KeyV:C.view,KeyB:C.bike,KeyG:C.use,KeyQ:C.swap,KeyE:C.shove,KeyR:C.shake,Space:C.dodge}[k];if(f)f();if(k==='ShiftLeft'&&SV.set.run==='tap')X.runT=X.runT?0:1}
export function initInput(c){C=c;cv=c.canvas;
  addEventListener('keydown',e=>{pad=false;if(M.on){if(menuKey(e.code)||/^(Tab|Space|Arrow)/.test(e.code))e.preventDefault();return}if(/^(Tab|Space|Arrow|Slash|Quote)/.test(e.code)&&X.on)e.preventDefault();if(e.repeat||MAP.on)return;if((e.ctrlKey||e.metaKey)&&e.code!=='ControlLeft')return;const k=canon(e.code);if(!k)return;keys[k]=true;if(X.on)press(k)});
  addEventListener('keyup',e=>{const k=canon(e.code);if(k)keys[k]=false;keys[e.code]=false});
  addEventListener('mousedown',e=>{pad=false;if(!live())return;S.start();if(X.intro){if(X.intro.on)X.intro.t=0;return}if(X.skip){X.skip();return}if(talking()){if(e.button===0)next();if(!document.pointerLockElement)grab();return}if(!document.pointerLockElement&&!X.test&&!C.touch){const d=X.drag;grab();if(!d&&e.button===0)return}if(e.button===0){mouse.l=1;PL.buf=.22}if(e.button===2){mouse.r=1;if(SV.set.block==='tap')X.blockT=X.blockT?0:1}});
  addEventListener('mouseup',e=>{if(e.button===0)mouse.l=0;if(e.button===2)mouse.r=0});addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('wheel',e=>{if(live())cap(e.deltaY>0?1:-1)},{passive:true});
  addEventListener('mousemove',e=>{if(!live()||!(document.pointerLockElement||X.drag&&e.buttons&2))return;if(Math.abs(e.movementX)>400||Math.abs(e.movementY)>400)return;/* browsers sometimes report one wild jump */const k=((mouse.l||X.sten)&&PL.mode==='can'?.0019:.0036)*SV.set.sens*zoom();turnBy(-e.movementX*k,-e.movementY*k)});
  document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){X.drag=false;want=0}else if(X.on&&!X.test&&!M.on&&!MAP.on&&!X.leaving&&!want)C.pause()});
  addEventListener('blur',()=>{clearKeys();if(X.on&&!X.test&&!M.on&&!MAP.on&&!X.leaving&&document.hidden)C.pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&X.on&&!X.test&&!M.on&&!MAP.on)C.pause();S.hidden&&S.hidden(document.hidden)});
  addEventListener('gamepadconnected',()=>{pad=true})}
// a longer lens makes the same turn look bigger: this keeps the picture moving at one speed under your hand
export const zoom=()=>cl(Math.tan((X.cam?.fov||64)*.008727)/.8391,.4,1.3);
export function turnBy(y,p){if(X.shot||X.talk&&!PL.tp)return;PL.yaw+=y;PL.pitch=cl(PL.pitch+(SV.set.inv?-p:p),-1.35,1.35)}
export function cap(d){if(PL.mode!=='can')return;const c=cl(PL.cap+d,0,2);if(c!==PL.cap){PL.cap=c;S.pick();toast(CAPS[c].n)}}
const B=['Space','KeyE','KeyG','KeyB','KeyR','KeyF',null,null,'KeyM','KeyP',null,null,'KeyV','KeyQ',-1,1],bend=v=>{const a=Math.abs(v);return a<.14?0:Math.sign(v)*Math.pow((a-.14)/.86,1.5)};let mt=0,hb=0;
export function pollPad(dt){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(q=>q&&q.connected&&q.mapping==='standard');if(!g){if(X.stick&&!X.stick.t)X.stick=null;return}
  const b=g.buttons.map(q=>q.pressed||q.value>.35),ax=g.axes;if(b.some(Boolean)||ax.some(v=>Math.abs(v)>.35))pad=true;if(!pad)return;const hit=i=>b[i]&&!was[i];
  if(M.on){mt-=dt;const y=b[12]||ax[1]<-.5?-1:b[13]||ax[1]>.5?1:0,x=b[14]||ax[0]<-.5?-1:b[15]||ax[0]>.5?1:0;if((x||y)&&mt<=0){mt=.2;menuKey(y<0?'ArrowUp':y>0?'ArrowDown':x<0?'ArrowLeft':'ArrowRight')}if(!x&&!y)mt=0;if(hit(0))menuKey('Enter');if(hit(1)||hit(9))menuKey('Escape');X.stick=null;was=b;return}
  if(MAP.on){MAP.pad&&MAP.pad(ax,b,was);was=b;return}
  X.stick={x:bend(ax[0]),y:bend(ax[1])};const slow=(b[7]||X.sten)&&PL.mode==='can'?.5:1;turnBy(-bend(ax[2])*2.9*dt*SV.set.sens*slow,-bend(ax[3])*2.1*dt*SV.set.sens*slow);
  if(X.on){B.forEach((k,i)=>{if(k===null||k===undefined)return;if(typeof k==='number'){if(hit(i))cap(k);return}if(b[i]!==!!was[i]){keys[k]=b[i];if(b[i])press(k)}});if(b[7]!==!!was[7]){mouse.l=b[7]?1:0;if(b[7])PL.buf=.22}if(b[6]!==!!was[6]){mouse.r=b[6]?1:0;if(b[6]&&SV.set.block==='tap')X.blockT=X.blockT?0:1}
    if(b[10]&&!was[10])keys.ShiftLeft=!keys.ShiftLeft;if(X.stick.y>-.2)keys.ShiftLeft=false;hb=b[1]?hb+dt:0;keys.KeyX=hb>.45;if(PL.nab>0&&Math.abs(ax[0])>.6)struggle(ax[0]<0?'KeyA':'KeyD');if(PL.hurt>.95&&g.vibrationActuator&&!(X.rum>X.t)){X.rum=X.t+.3;g.vibrationActuator.playEffect('dual-rumble',{duration:120,strongMagnitude:.7,weakMagnitude:.4}).catch(()=>{})}}
  was=b}
