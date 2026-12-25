// The whole screen on a computer: one link at the foot of the title and pause sheets. The choice is kept on this machine (gb-whole); from then on the click
// or key that starts play, and the click that catches the mouse, take the whole screen back if it was dropped. Phones have their own way (LD.full in index.html).
import {always,foot} from './plug.js';
import {X} from './state.js';
import * as HUD from './hud.js';
import * as MAP from './map.js';
import * as IN from './input.js';
import * as GAME from './game.js';
const de=document.documentElement,KEY='gb-whole';let btn=null,up=0,want=false,was=false,way=0;
// Safari older than 16.4 knows these only by their first names
const full=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const can=()=>!!(de.requestFullscreen||de.webkitRequestFullscreen)&&document.fullscreenEnabled!==false&&document.webkitFullscreenEnabled!==false;
const quiet=p=>{if(p&&p.catch)p.catch(()=>{})};
// the street itself, with nothing over it: the same test input.js makes before it catches the mouse
const live=()=>X.on&&!HUD.M.on&&!(MAP.M&&MAP.M.on);
// both only work inside a click or a key press, and a browser may still say no: then nothing happens
function enter(){try{const f=de.requestFullscreen||de.webkitRequestFullscreen;if(f)quiet(f.call(de,{navigationUI:'hide'}))}catch(e){}}
function leave(){try{const f=document.exitFullscreen||document.webkitExitFullscreen;if(f)quiet(f.call(document))}catch(e){}}
// the mouse first, the whole screen a moment after: a browser lets one click pay for both only in that order. way = until when it may be on its way in
const later=()=>setTimeout(()=>{if(full())return;way=performance.now()+2500;enter()},0);
// a browser may let go of the mouse while it changes size, which the game would take for Esc and pause: ask for it again before input.js hears of it
function slipped(){if(performance.now()<way&&!document.pointerLockElement&&live()&&IN.grab)IN.grab()}
const keep=v=>{want=!!v;try{if(v)localStorage.setItem(KEY,'1');else localStorage.removeItem(KEY)}catch(e){}};
const label=()=>{if(!btn)return;const t=full()?'Wee screen':'Whole screen';if(btn.textContent!==t)btn.textContent=t};
// the link does what it says: in from a window, out from the whole screen, and that is what is remembered
function flip(){if(full()){keep(0);leave()}else{keep(1);enter()}}
function changed(){label();const f=full();if(f===was)return;was=f;way=f&&way?performance.now()+700:0;const k=navigator.keyboard;
  if(f){// Chrome and Edge can leave Esc to the game, so it pauses without dropping out (hold it to leave). Safari and Firefox have nothing like it
    try{if(k&&k.lock)quiet(k.lock(['Escape']))}catch(e){}
    // a browser may refuse the mouse while it is still on its way in: ask again now that it has arrived
    if(live()&&!document.pointerLockElement&&IN.grab)IN.grab()}
  else{try{if(k&&k.unlock)k.unlock()}catch(e){}
    // out of the whole screen in the middle of play (Esc, where it cannot be kept): the game waits, as it does when the mouse is let go
    if(live()&&GAME.pause)GAME.pause()}}
// New game or Carry on, by mouse: noted before hud.js sees the same click and takes the sheet away
function click(e){if(!want||full())return;const t=e.target,b=t&&t.closest&&t.closest('#menu nav button');if(b&&/^(carry|fresh)$/.test(b.dataset.go||''))later()}
// the same by key: Enter or Space on either of them, or P to carry on (not Esc: that is the way out)
function key(e){const M=HUD.M;if(!want||full()||e.repeat||!M.on||M.kind==='stop')return;const c=e.code,a=document.activeElement;
  if(c==='KeyP'?M.kind==='pause'&&!M.page:/^(Enter|Space|NumpadEnter)$/.test(c)&&/^(carry|fresh)$/.test(M.list[M.i]||'')&&!(a&&a.closest&&a.closest('.page')))later()}
// and the click on the street that catches the mouse again: after a district change, or after the browser's own keys took the whole screen away
function down(){if(want&&!full()&&live()&&!document.pointerLockElement)later()}
function setup(){up=1;if(window.LD&&window.LD.phone||HUD.touch()||!can())return;try{want=localStorage.getItem(KEY)==='1'}catch(e){}was=full();
  btn=foot('Whole screen','title pause',flip);label();
  for(const t of['fullscreenchange','webkitfullscreenchange','fullscreenerror','webkitfullscreenerror'])document.addEventListener(t,changed);
  document.addEventListener('click',click,true);document.addEventListener('keydown',key,true);document.addEventListener('mousedown',down,true);addEventListener('pointerlockchange',slipped,true)}
// nothing to do every frame: the first one only waits for the game to be ready, so that it knows a phone from a computer
always.push(function screen(){if(!up)try{setup()}catch(e){console.warn('screen',e)}});
