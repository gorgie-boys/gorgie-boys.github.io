// Their tags on the walls of a city that goes on (?ahead). Each block of streets (strip.js) has one or two of its own, always at the same places, whichever
// district the page was opened in and however often you come by. They are only on the wall while you are about, as there is room for no more than a couple
// of dozen sheets of paint on a phone. Without ?ahead game.js puts sixteen up in the one district there is, and nothing here runs but bare().
import {AHEAD,CX,CZ} from './strip.js';
import {plots,home,square} from './plots.js';
import {W,H,near,rng} from './world.js';
import {T,INDEX,off} from './tile.js';
import {PL,X} from './state.js';
import {SV} from './save.js';
import {refuse} from './claims.js';
import {ticks} from './plug.js';
import * as P from './paint.js';

const OUT=180,     // metres: this near, it is on the wall
  APART=14,        // no two closer than this
  WORDS={hibs:['HIBEES','LEITH','HFC','EASTER RD'],celtic:['HOOPS','BHOYS']},
  GREEN=/^(easter-road|[34]_-[3-6]|5_-[2-6])$/,HOOP=/^(arthurs-seat|4_-1|5_-1)$/;            // whose streets they are, as crew.js has it
// on bare wall or a closed shutter, never across a window or into a doorway
export const bare=(s,u,y,w)=>{if(s.bays&&s.bays.some(b=>b[0]<u+w&&b[1]>u-w))return false;if(!s.ar||s.ar.length<2)return s.y1>y+.6;let sh=0;for(const a of s.ar){if(!(a[0]<u+w&&a[1]>u-w&&a[2]<y+.5&&a[3]>y-.5))continue;if(a[5]==='shutter'&&a[0]<=u-w+.05&&a[1]>=u+w-.05){sh=1;continue}if(/glass|paint|door|shutter|plank/.test(a[5]))return false}return true};

/* ---------- where ---------- */
const SPOTS=[],SOWN=new Set();
// The walls of a square, each with a number of its own from where it stands, lowest first. A wall more or less, as when a street is cut at a block's edge, moves no other tag
const mix=(a,b)=>{let h=Math.imul(a^0x2f1b77,73856093)^Math.imul(b,19349663);h=Math.imul(h^h>>>15,0x2c1b3c6d);h=Math.imul(h^h>>>12,0x297a2d39);return(h^h>>>15)>>>0};
function walls(q){const l=new Set();for(let i=Math.floor(q.x0/10);i<=Math.floor(q.x1/10);i++)for(let j=Math.floor(q.z0/10);j<=Math.floor(q.z1/10);j++)for(const s of W.segs.get(i+','+j)||[])l.add(s);
  const o=[];for(const s of l){if(!(s.fr&&s.L>5||s.b===-1&&s.hy&&!s.keep&&s.L>3&&s.y1-s.y0>2))continue;const x=s.ax+s.dx*s.L/2,z=s.az+s.dz*s.L/2;if(x<q.x0||x>=q.x1||z<q.z0||z>=q.z1||refuse(s))continue;o.push([mix(Math.round(x+T.o[0]),Math.round(z+T.o[1])),s])}
  return o.sort((a,b)=>a[0]-b[0])}
function sow(q,k){SOWN.add(q.id);const g=off('0_0'),n=mix(Math.round(q.x0+T.o[0]),Math.round(q.z0+T.o[1]))%5<2?2:1;let i=0;
  for(const[h,s]of walls(q)){if(i>=n)return;const r=rng(h),u=1.2+r()*(s.L-2.4),a=r(),b=r(),team=GREEN.test(k)?'hibs':HOOP.test(k)?'celtic':a<.7?'hibs':'celtic',word=WORDS[team][Math.floor(b*WORDS[team].length)];
    const x=s.ax+s.dx*u,z=s.az+s.dz*u,y=H(x+s.nx*.6,z+s.nz*.6)+1.55;
    // (the shutter at the pub is the first job's)
    if(!bare(s,u,y,word.length<4?.85:1.25)||Math.hypot(x-g[0]+90.9,z-g[1]-131.4)<9||SPOTS.some(o=>Math.hypot(o.x-x,o.z-z)<APART))continue;SPOTS.push({x,z,y,nx:s.nx,nz:s.nz,team,word});i++}}

/* ---------- up on the wall ---------- */
const by=(o,x,z,y,r=1.6)=>Math.hypot(o.x-x,o.z-z)<r&&Math.abs(o.y-y)<r;
// there already, or something of yours is over it: up now, or in the save for when its wall is painted again
const over=o=>P.patches.some(p=>(p.tag||p.kind||p.team==='hearts')&&by(o,p.px,p.pz,p.y))||[SV.hearts,SV.best&&SV.best.wall,SV.graf].some(l=>Array.isArray(l)&&l.some(h=>{const k=h.k||'0_0';if(!INDEX[k]||h.top||h.boss)return false;const f=off(k);return by(o,h.x+f[0],h.z+f[1],h.y)}));
function up(o){for(const s of near(o.x,o.z)){const u=(o.x-s.ax)*s.dx+(o.z-s.az)*s.dz;if(s.nx*o.nx+s.nz*o.nz<.95||u<.3||u>s.L-.3||Math.abs((o.x-s.ax)*s.nx+(o.z-s.az)*s.nz)>.3)continue;return P.tagging({s,u,y:o.y},o.team,o.word)}return null}
// all that are near, at once: behind the loading sheet, where nobody waits on a picture
export function start(){for(let i=0;i<4;i++)for(let j=0;j<3;j++)sow(square((CX[i]+CX[i+1])/2,(CZ[j]+CZ[j+1])/2),T.k);for(const o of SPOTS)if(Math.hypot(o.x-PL.x,o.z-PL.z)<OUT&&!over(o)){const g=up(o);if(g)while(!g.next().done);}P.newStroke()}
let wait=0,now=null,lx=0,lz=0,free=0;
if(AHEAD)ticks.push(function tags(dt){if(now){const r=now.g.next();if(r.done||!P.patches.includes(r.value))now=null;return}if((wait-=dt)>0)return;wait=.4;if(W.room||PL.on||PL.was||X.sten)return;
  for(const[id,p]of plots)if(!SOWN.has(id)){sow({id,x0:p.x0,x1:p.x1,z0:p.z0,z1:p.z1},p.k);return}
  // set down somewhere else, by a cab or after a doing: what stands there may go up in plain sight
  if(Math.hypot(PL.x-lx,PL.z-lz)>60)free=X.t+4;lx=PL.x;lz=PL.z;let b=null,d=OUT;for(const o of SPOTS){const e=Math.hypot(o.x-PL.x,o.z-PL.z);if(e>=d||e<16||(o.t||0)>X.t)continue;
    // nobody sees one come: not on a wall that faces you, near by, in the middle of the picture
    if(e<70&&X.t>free&&(o.x-PL.x)*-Math.sin(PL.yaw)+(o.z-PL.z)*-Math.cos(PL.yaw)>e*.4)continue;if(over(o))continue;b=o;d=e}
  if(!b)return;const g=up(b);if(g)now={g};else b.t=X.t+3});
if(X.test||new URLSearchParams(location.search).has('test'))window.TAGS={SPOTS,SOWN,sow,over,up};
