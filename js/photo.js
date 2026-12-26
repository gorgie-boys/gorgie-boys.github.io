// A picture to send: the frame you paused on, in colour, with the street and the district under it in the game's own type and the game's name small in the corner.
// One link at the foot of the pause sheet, and on a phone a button for a few seconds after a heart. A phone hands the picture to its share sheet, a computer saves it; where neither will do, it is shown to press and hold.
// Nothing is drawn, counted or kept until the link is pressed, and nothing is kept afterwards.
import {always,foot} from './plug.js';
import * as ST from './state.js';
import * as TL from './tile.js';
import * as HUD from './hud.js';
import * as WD from './world.js';
import * as CR from './crew.js';
import * as P from './paint.js';
import * as S from './sound.js';
const LONG=1600,HOLD=1500,MAROON='#7d1130',FACE='Heros,"Helvetica Neue",Helvetica,Arial,sans-serif',LINK='Picture',TAKEN='Taken',GAME='Gorgie Boys';
// inside another app's own browser a link cannot save anything; only pressing on the picture can
const INAPP=/FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|TikTok|musical_ly|Snapchat|MicroMessenger|; wv\)/.test(navigator.userAgent);
let made=0,link=null,cv=null,sheet=null,tm=0;
const paused=()=>{const M=HUD.M;return!!(M&&M.on&&M.kind==='pause')};
/* ---------- where it was taken ---------- */
// the heart in front of the lens names the street, as it did when it was painted: near, towards the middle of the picture, facing you, and no wall between
function heartStreet(){const cam=ST.X.cam;if(WD.W.room||!cam)return'';const c=cam.position,e=cam.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10];let b=null,top=.86;
  for(const p of P.patches){if(p.team!=='hearts')continue;const x=p.px-c.x,y=p.y-c.y,z=p.pz-c.z,d=Math.hypot(x,z),L=Math.hypot(d,y);if(d<.3||d>14||p.s.nx*x+p.s.nz*z>0)continue;const k=(x*fx+y*fy+z*fz)/L-d*.004;if(k<top)continue;
    const h=WD.rayWall(c,{x:x/L,y:y/L,z:z/L},L+.5);if(h&&h.s!==p.s&&h.t<L-.4)continue;top=k;b=p}
  return b&&CR.streetAt(b.px,b.pz)||''}
// With no heart there, the street the pause sheet has in big letters. The district is named as the town names it: the game's own "south" and "west" are left off,
// and Gorgie Road is one road. Gives the words under the picture, and the street by itself for the file's name
function place(on){const T=TL.T,I=TL.INDEX,i=I&&T&&I[T.k],raw=i&&i.n||T&&T.name||'',d=raw.replace(/ (north|south|east|west)(-(east|west))?$/,'');let st='';
  if(on)st=on;else try{st=heartStreet()}catch(e){}
  if(!st)try{const h=document.querySelector('#menu h1');st=h&&h.textContent||''}catch(e){}
  if(!st)try{st=CR.streetAt(ST.PL.x,ST.PL.z)||''}catch(e){}
  st=String(st).trim();if(T&&T.k==='0_0')st=st.replace(/^(Gorgie Road) (West|East)$/,'$1');if(st===raw||st===d)st='';
  return[st&&d?st+', '+d:st||d,st||d]}
/* ---------- lettering ---------- */
// The game's letters sit tight. Not every browser will do that on a canvas, so each is placed by hand, its place read off the word so far, and the pairs still fit.
const wide=(c,t,k)=>c.measureText(t).width+k*(t.length-1),cap=(c,f)=>c.measureText('H').actualBoundingBoxAscent||f*.72;
function setType(c,t,x,y,k){for(let i=0;i<t.length;i++)c.fillText(t[i],x+c.measureText(t.slice(0,i+1)).width-c.measureText(t[i]).width+k*i,y)}
/* ---------- the frame ---------- */
// The picture on the screen is not kept once it has been shown. So the street is drawn again, in colour, and copied in the same breath: as many times over as the
// game itself draws a still, so that leaves which have swayed on since the pause come out clean. Answers with the finished picture as text, or with nothing.
function frame(G,text){const src=G.r.domElement,gl=G.r.getContext(),U=G.fin.mf.uniforms,hu=U.hurt||{value:0},hv=hu.value;if(gl.isContextLost()||src.width<8||src.height<8)return'';
  const k=Math.min(1,LONG/Math.max(src.width,src.height)),w=Math.round(src.width*k),h=Math.round(src.height*k),q=w/100,bh=Math.round(q*7);if(!cv)cv=document.createElement('canvas');
  try{cv.width=w;cv.height=h+bh;const c=cv.getContext('2d',{alpha:false,willReadFrequently:true});
    const dark=()=>{for(let j=1;j<6;j++){const d=c.getImageData(0,Math.floor(h*j/6),w,1).data;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>9)return false}return true};
    // no red round the edge from the last punch you took either: that is the game talking, not the street
    U.bw.value=0;hu.value=0;for(let i=G.fin.st?8:1;i--;)G.draw();c.imageSmoothingQuality='high';c.drawImage(src,0,0,w,h);
    // a browser that hands over a black sheet that way is asked for the numbers themselves, which come bottom row first
    if(dark()){const sw=gl.drawingBufferWidth,sh=gl.drawingBufferHeight,px=new Uint8Array(sw*sh*4),t=document.createElement('canvas');gl.readPixels(0,0,sw,sh,gl.RGBA,gl.UNSIGNED_BYTE,px);for(let i=3;i<px.length;i+=4)px[i]=255;
      t.width=sw;t.height=sh;t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer),sw,sh),0,0);c.save();c.translate(0,h);c.scale(1,-1);c.drawImage(t,0,0,w,h);c.restore();t.width=t.height=1;if(dark())return''}
    // under it a maroon band, as on the pause sheet: the street and the district in white, and the name of the game small in the corner, maroon on white like the chosen line of the menu
    const m=q*2.2,f2=q*2,k2=-.04*f2,pd=q*.9,th=f2*1.6;c.fillStyle=MAROON;c.fillRect(0,h,w,bh);c.textAlign='left';c.textBaseline='alphabetic';c.font=`700 ${f2}px ${FACE}`;
    const tw=wide(c,GAME,k2),tx=w-m-tw-pd*2,ty=h+(bh-th)/2;c.fillStyle='#fff';c.fillRect(tx,ty,tw+pd*2,th);c.fillStyle=MAROON;setType(c,GAME,tx+pd,ty+(th+cap(c,f2))/2,k2);
    // as large as will go beside it, and never under it
    if(text){let f=q*3.6;c.font=`700 ${f}px ${FACE}`;const room=tx-m-q*2,need=wide(c,text,-.045*f);if(need>room){f*=Math.max(.45,room/need);c.font=`700 ${f}px ${FACE}`}
      c.save();c.beginPath();c.rect(0,h,tx-q,bh);c.clip();c.fillStyle='#fff';setType(c,text,m,h+(bh+cap(c,f))/2,-.045*f);c.restore()}
    const url=cv.toDataURL('image/jpeg',.9);return url.length>2000?url:''}finally{hu.value=hv;cv.width=cv.height=1}}
// back to black and white, if the picture is still standing (the title sheet after Save and quit shows the same still)
function grey(){try{const G=ST.X.G,b=G.fin.mf.uniforms.bw;if(G.still&&!ST.X.on&&b.value!==1){b.value=1;G.draw()}}catch(e){}}
function settle(){tm=0;try{if(link&&link.textContent===TAKEN){link.textContent=LINK;link.style.minWidth=''}}catch(e){}grey()}
/* ---------- handing it over ---------- */
// All of it inside the press itself: a phone will only open its share sheet, and a computer only save a file, for a finger or a click it has just felt.
// A second press while the first is still showing is the same picture again, and is let go by
// shown: the heart you have just done (below), with its street and its mark under it; otherwise the frame you paused on
function take(shown){try{const G=ST.X.G,h=shown&&shown.p?shown:null;try{link.blur()}catch(e){}if(tm||!G||!h&&(!paused()||HUD.M.page))return;let url='',text='',from='';
  try{[text,from]=place(h&&h.st);if(h&&h.m)text+=`. ${h.m} out of 100`;url=h?faceOn(G,h.p,()=>frame(G,text)):frame(G,text)}catch(e){url=''}if(!url){if(!h)grey();return}
  try{S.pick()}catch(e){}
  // the still behind the sheet stays in colour for a moment, to show what was taken
  if(!h)tm=setTimeout(settle,HOLD);if(!h&&document.documentElement.classList.contains('calm'))grey();
  const kind=url.slice(5,url.indexOf(';')),slug=from.toLowerCase().replace(/[\u2019']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''),name='gorgie-boys'+(slug?'-'+slug:'')+(kind==='image/png'?'.png':'.jpg');
  const bin=atob(url.slice(url.indexOf(',')+1)),data=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)data[i]=bin.charCodeAt(i);
  if(HUD.touch()){const n=navigator;let f=null;try{f=new File([data],name,{type:kind})}catch(e){}
    // if the share sheet will not have it, the picture is shown instead. Turning it down yourself does not count, nor does a sheet that is already up
    try{if(f&&n.share&&n.canShare&&n.canShare({files:[f]})){const go=h?still(G):()=>{};n.share({files:[f]}).then(go,e=>{go();try{if(!(e&&/^(AbortError|InvalidStateError)$/.test(e.name))&&(h||paused()))keep(url,f,name,h)}catch(x){}});return}}catch(e){}
    keep(url,f||new Blob([data],{type:kind}),name,h);return}
  const href=URL.createObjectURL(new Blob([data],{type:kind})),a=document.createElement('a');a.href=href;a.download=name;a.style.display='none';document.body.append(a);a.click();a.remove();setTimeout(()=>{try{URL.revokeObjectURL(href)}catch(e){}},4e4);
  link.style.minWidth=link.offsetWidth+'px';link.textContent=TAKEN}catch(e){}}
/* ---------- the last resort: the picture itself, to press and hold ---------- */
function keep(url,blob,name,live){shut();const go=live?still(ST.X.G):null;try{const u=n=>`calc(${n}*var(--u))`,big=(px,n)=>`max(${px}px,${u(n)})`,pad=s=>`max(14px,${u(18)},env(safe-area-inset-${s}))`,mk=(t,css,p)=>{const e=document.createElement(t);e.style.cssText=css;if(p)p.append(e);return e};
  const d=mk('div',`position:fixed;top:0;left:0;right:0;bottom:0;z-index:30;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${big(8,12)};background:#0a0a0a;color:#fff;font:700 ${big(16,24)}/1.2 var(--f);letter-spacing:-.02em;text-align:center;padding:${pad('top')} ${pad('right')} ${pad('bottom')} ${pad('left')}`),
    im=mk('img','display:block;min-height:0;max-width:100%;max-height:70%;object-fit:contain;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto',d),p=mk('p','margin:0',d),row=mk('p',`margin:0;display:flex;gap:${big(28,36)}`,d),
    css=`border:0;background:none;margin:0;padding:${big(12,12)} 0;font:inherit;letter-spacing:inherit;color:inherit;text-decoration:underline;text-underline-offset:.2em;cursor:pointer`;
  let href='';im.alt='';im.src=url;p.textContent='Press and hold the picture to keep it.';
  if(!INAPP)try{href=URL.createObjectURL(blob);const a=mk('a',css,row);a.textContent='Save it';a.href=href;a.download=name;a.target='_blank';a.rel='noopener'}catch(e){}
  const b=mk('button',css,row);b.textContent='That\u2019ll do';b.onclick=shut;
  // the game stops every long press from bringing up the browser's own menu; on this sheet that menu is the point
  d.addEventListener('contextmenu',e=>e.stopPropagation());d.addEventListener('click',e=>e.stopPropagation());
  // and the keys belong to this sheet while it is up, not to the menu under it
  const key=e=>{e.stopPropagation();if(/^(Escape|Enter|NumpadEnter|Space|KeyP)$/.test(e.code)){e.preventDefault();shut()}};sheet={d,im,href,key,go};addEventListener('keydown',key,true);
  document.body.append(d)}catch(e){shut()}}
function shut(){const s=sheet;if(!s)return;sheet=null;try{removeEventListener('keydown',s.key,true);s.go&&s.go();s.d.remove();s.im.removeAttribute('src');if(s.href)setTimeout(()=>{try{URL.revokeObjectURL(s.href)}catch(e){}},4e4)}catch(e){}}
/* ---------- the one you have just done ---------- */
// The street waits while the phone's own sheet is up. It lets go when the sheet does, or at the next touch: not every phone says that it has gone
function still(G){const was=G.hold;G.hold=1;let on=1;const go=()=>{if(!on)return;on=0;G.hold=was;removeEventListener('pointerdown',go,true)};setTimeout(()=>on&&addEventListener('pointerdown',go,true),600);return go}
// the lens square on to the work, or nearly, as far back as takes it all in and no further than you stand yourself and half a pace; hands and can out of the picture
function faceOn(G,p,f){const c=ST.X.cam,b=p.box||{u:p.u,y:p.y,size:1.4},s=p.s,q=c.position.clone(),r=c.quaternion.clone(),nv=G.novs,x=s.ax+s.dx*b.u,z=s.az+s.dz*b.u;
  const want=b.size*.86/Math.tan(c.fov*.008727),near=Math.abs((q.x-x)*s.nx+(q.z-z)*s.nz),d=Math.max(1.2,Math.min(want,near+.6)),a=d*.16;G.novs=1;
  try{c.position.set(x+s.nx*d+s.dx*a,b.y+.05,z+s.nz*d+s.dz*a);c.lookAt(x,b.y,z);c.updateMatrixWorld(true);/* the lens has jumped: two frames for the smear of that to go */G.draw();G.draw();return f()}finally{c.position.copy(q);c.quaternion.copy(r);c.updateMatrixWorld(true);G.novs=nv}}
// claims.js leaves the last one in X.fresh. For a few seconds there is a button for it, under a thumb only: a mouse is caught by the game, and has the pause sheet
let chip=null,seen=null,up9=0;
function fresh(){const X=ST.X,h=X.fresh;if(h&&h!==seen){seen=h;up9=HUD.touch()?X.t+8:0}
  const on=!!(up9&&seen&&X.on&&X.t>seen.t+.5&&X.t<up9&&!(HUD.M&&HUD.M.on)&&!HUD.talking()&&!X.sten&&!X.shot&&!X.leaving&&!(ST.PL.down>0)&&!document.documentElement.classList.contains('picking')&&Math.hypot(ST.PL.x-seen.p.px,ST.PL.z-seen.p.pz)<6);
  if(!on){if(chip&&chip.style.display!=='none')chip.style.display='none';return}
  if(!chip){chip=document.createElement('button');chip.id='snap';chip.textContent='Send a picture';chip.style.cssText='position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:7;border:0;min-height:44px;padding:0 20px;background:#fff;color:'+MAROON+';font:700 17px/1 var(--f);letter-spacing:-.02em;touch-action:manipulation;-webkit-user-select:none;user-select:none';
    for(const t of['pointerdown','touchstart','mousedown'])chip.addEventListener(t,e=>e.stopPropagation());chip.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();up9=0;chip.style.display='none';take(seen)});document.body.append(chip)}
  if(chip.style.display!=='')chip.style.display=''}
// The link goes in on the first frame, once the game knows whether thumbs are in use. Under a thumb it is given more room to be hit, downwards and to the sides only
// (the menu's last line is just above it), and nothing moves for it. After that this only shuts the sheet if the pause under it has gone.
always.push(function photo(){if(!made){made=1;try{link=foot(LINK,'pause',take);if(link&&document.querySelector('.touch #menu')){link.style.padding='calc(12*var(--u)) calc(8*var(--u)) calc(38*var(--u))';link.style.margin='0 calc(-8*var(--u)) calc(-26*var(--u))'}}catch(e){link=null}}else if(sheet&&!sheet.go&&!paused())shut();fresh()});
