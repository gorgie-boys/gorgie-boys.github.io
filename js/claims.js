// Whose street is it? One good heart claims it; they will try to take it back.
import {PL,X,fans,cl,R,pick} from './state.js';
import {W,H,near,houseOf} from './world.js';
import {T as TILE} from './tile.js';
import * as P from './paint.js';
import * as S from './sound.js';
import {SV,save,inPlace,total,FIFTY} from './save.js';
import {PLACES,ONCE} from './lines.js';
import {banner,toast,nag} from './hud.js';
import {Fan,Flow,streetAt,clear,on,pan} from './crew.js';
export const listen={heart(){return false},done(){},first(){}};
export const count=()=>Object.keys(X.claims).length;
// walls nobody with any sense would paint
export function refuse(s){if(s.keep)return ONCE[s.keep]?ONCE[s.keep][1]:null;const b=houseOf(s);if(!b)return null;if(b.t==='cathedral'||/church|chapel|kirk/i.test((b.t||'')+' '+(b.n||'')))return ONCE.kirk[1];return null}
export function finish(p,quick){if(!p)return 1;const q=p.heart();
  if(listen.heart(p,q,quick)){P.newStroke();return q}if(p.team==='hearts')return 1;
  if(q<(quick?.45:.6)){if(quick||q<.02)return q;if(p.small)nag('Too wee. Go bigger.',1,10);else nag(q>=.45?'Nearly. Bring the point down.':'That\u2019s no a heart, pal.',1,6);return q}
  const cover=p.team&&p.team!=='hearts',st=streetAt(p.px,p.pz),box=p.box;p.team='hearts';const k=P.keep(box);P.newStroke();if(!X.job)PL.heat=Math.min(100,PL.heat+16);S.good();const first=!SV.hearts.length;
  let pay=cover?8:5;if(st&&!X.claims[st]){X.claims[st]=p;const n=count(),w=X.win;put(p,st,k);banner(`${st} is Hearts`,n<=w?`${n} of ${w} street${w===1?'':'s'}`:'Another one',2.8,1);if(n===w&&!X.over)whole()}else pay=Math.ceil(pay/2);
  SV.quid+=pay;S.coin();toast(`+\u00a3${pay}  ${cover?'Painted over them.':q>.85?'Belter of a heart.':q>.7?'Nice heart.':'Heart up.'}`);if(P.solid(p.s)<.75&&!quick)nag('You can see the wall through it. Another coat.',0,12);save();if(first)listen.first(p);listen.done(p,q,st);return q}
function put(p,st,k){const b=p.box;SV.hearts.push({st,k:TILE.k,x:+(p.s.ax+p.s.dx*b.u).toFixed(2),z:+(p.s.az+p.s.dz*b.u).toFixed(2),y:+b.y.toFixed(2),nx:+p.s.nx.toFixed(3),nz:+p.s.nz.toFixed(3),sz:+b.size.toFixed(2),d:k||undefined})}
function whole(){X.over=true;const f=PLACES[TILE.k];if(!f)return;SV.quid+=50;save();setTimeout(()=>{S.good(1);banner(`${f[0]} is maroon`,`${total()} of ${FIFTY} streets across the city. +\u00a350`,5);listen.whole&&listen.whole()},2900)}
// how many streets this part of town is worth
export function wanted(roads,core){const f=PLACES[TILE.k];if(f)return f[1];const nm=new Set();for(const r of roads)if(r.n&&!/service|motorway/.test(r.c)){const i=(r.l.length>>2)*2;if(r.l[i]>core[0]&&r.l[i]<core[1]&&r.l[i+1]>core[2]&&r.l[i+1]<core[3])nm.add(r.n)}return Math.max(1,Math.min(6,Math.round(nm.size*.5)))}
// put back the hearts from last time, as you painted them
export function restore(){for(const h of SV.hearts){if((h.k||'0_0')!==TILE.k||h.boss)continue;let b=null;for(const s of near(h.x,h.z)){const a=(h.x-s.ax)*s.dx+(h.z-s.az)*s.dz,o=(h.x-s.ax)*s.nx+(h.z-s.az)*s.nz;if(s.nx*h.nx+s.nz*h.nz<.9||a<-.2||a>s.L+.2||Math.abs(o)>.5)continue;if(!b||Math.abs(o)<b.o)b={s,u:a,o:Math.abs(o)}}if(!b)continue;const q={s:b.s,u:b.u,y:h.y};let p;try{p=h.d?P.redraw(q,h.d):P.wholeHeart(q,h.sz||1.5)}catch{p=null}p=p||P.patchAt(q);if(!p)continue;p.heart();p.team='hearts';if(h.st)X.claims[h.st]=p}P.newStroke();P.settleAll();if(count()>=X.win)X.over=true}
/* ---------- they come back for it ---------- */
let at=150,lastA=-999;
export const quiet=s=>{at=Math.max(at,s)};
on.scrubbed=(p,f)=>{const k=Object.keys(X.claims).find(k=>X.claims[k]===p);if(X.G.alert&&X.G.alert.p===p)X.G.alert=null;if(!k)return;const o=P.patches.find(q=>q!==p&&q.team==='hearts'&&streetAt(q.px,q.pz)===k);if(o)X.claims[k]=o;else{delete X.claims[k];const i=SV.hearts.findIndex(h=>h.st===k&&(h.k||'0_0')===TILE.k);if(i>=0)SV.hearts.splice(i,1);X.over=false;save();S.bad();banner(k+' is lost','They painted over your heart. Get it back.',3)}};
export function tickClaims(dt){const A=X.G.alert;if(!A)for(const q of fans)if(q.stay===1&&/^raid/.test(q.crew))q.stay=0;
  if(A){A.t-=dt;const f=A.f;if(!fans.includes(f)||f.state!=='spray'){X.G.alert=null;const l=fans.filter(q=>q.crew===A.crew&&q.state!=='down'&&q.state!=='flee');if(A.p.team==='hearts'&&PL.down<=0){SV.quid+=5;S.coin();save();toast(`+\u00a35  Saved ${A.k}.`)}void l}else if(f.d<6)f.alert();return}
  if(X.job||X.quiet||X.talk||!X.on||PL.down>0||PL.heat>40)return;if((at-=dt)>0||X.t<300&&!X.test||count()<3||X.t-lastA<150)return;at=25;
  const l=Object.entries(X.claims).filter(([,p])=>{const d=Math.hypot(p.px-PL.x,p.pz-PL.z);return d>30&&d<230});if(!l.length||fans.length>5)return;const[k,p]=pick(l);raid(k,p)}
export function raid(k,p){const c=X.nodes.filter(q=>{const d=Math.hypot(q.x-p.px,q.z-p.pz);return d>18&&d<55&&Math.hypot(q.x-PL.x,q.z-PL.z)>30&&!clear(q.x,q.z,PL.x,PL.z)});if(!c.length)return false;const s=pick(c),t=R()<.65?'hibs':'celtic',fl=new Flow(),id='raid'+Math.round(X.t);fl.to(p.px+p.s.nx*1.2,p.pz+p.s.nz*1.2,60);let f0=null;for(let i=0;i<2;i++){const f=new Fan(t,s.x+i*.8,s.z,id);f.stay=1;if(!i){f0=f;f.state='spray';f.job=p;f.fl=fl}else{f.state='spray2';f.pal=f0}}lastA=X.t;X.G.alert={p,k,t:40,f:f0,crew:id};S.alert(1,pan({x:p.px,z:p.pz}));toast(`${t==='hibs'?'Hibs':'Celtic'} fans are after your heart on ${k}.`,1);return true}
