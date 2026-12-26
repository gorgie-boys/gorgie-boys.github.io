// Somebody stops at your heart. Nobody new is made and folk.js is left alone: a passer-by who is already walking past a finished heart slows,
// turns to it, stands a few seconds the way that part of town would (a phone held up in Gorgie, folded arms in Leith), may say one short thing
// in a bubble, and walks on. Where nobody is passing, folk.js is offered a place to stand there, out of the same crowd. The sights of the town
// get their own few in the same two ways. They never tell on you: that is the polis team's business, and this does not touch heat.
import {ticks} from './plug.js';
import {X,PL,folk} from './state.js';
import {more} from './folk.js';
import {T as TILE} from './tile.js';
import {W,cell} from './world.js';
import {patches} from './paint.js';
import {bubble} from './hud.js';
import {clear} from './say.js';
import {PHN} from './few.js';
import {clock,bare} from './walk.js';
import {keepOff} from './shut.js';
const R=Math.random;
// what they say: words on the screen only, no voice. The same lines are in newlines.json
const SAY=[['Is that a famous one?','The council\u2019ll have a meeting about that.','I\u2019d have gone bigger.','Well. It\u2019s maroon, anyway.','Somebody\u2019s keen.','It\u2019s no squint, I\u2019ll give them that.','That\u2019s a heart, right enough.'],
  ['That wasnae there this morning.','Aye. That\u2019ll do.','Maroon suits that wall.','No bad. No bad at all.','About time somebody did.','My gran\u2019ll want a look at that.','Tidier than the last one.','Good.'],
  ['That\u2019ll no see Monday.','Bold. I\u2019ll give them that.','Aye, very good.','Somebody\u2019s brave.']];
// 1: round Tynecastle they like it. 2: down Leith and round Easter Road nobody admires a maroon heart. 0: the rest of the town
const temper=()=>{const n=TILE.name||'';return/^(Gorgie|Dalry|Shandon|Slateford|Saughtonhall|Stenhouse|Chesser|Balgreen|Roseburn|Polwarth|Longstone)/.test(n)?1:/Leith|Shore|Easter Road|Pilrig|Lochend|Bonnington|Restalrig|Abbeyhill|Meadowbank|Newhaven|Redbraes|Seafield/.test(n)?2:0};
// a heart remembers when it was finished, who is standing at it (two at most) and who has something to say
const ST=new WeakMap(),LAST=new WeakMap(),near=[null,null,null],nd=[0,0,0],li=[Math.floor(R()*7),Math.floor(R()*8),Math.floor(R()*4)],CAP=PHN?2:4,PER=PHN?1:2;
let now=0,wait=0,key=null,mood=0,old=1,sayAt=0;
// are you looking their way, with nothing built in between?
function sees(w){const c=X.cam;if(!c)return false;const e=c.matrixWorld.elements,dx=w.x-PL.x,dz=w.z-PL.z,d=Math.hypot(dx,dz);return d<70&&-e[8]*dx-e[10]*dz>.62*d&&clear(PL.x,PL.z,w.x,w.z)}
// one who is standing at a heart: let go once they have walked on or been frightened off (and then they do not come back to it).
// Whoever stopped while your back was turned waits for you to look round, 40 s at the most. Gives back 1 while they stand
function keep(w,s){if(w.gone||w.fear>0||!(w.rest>0)){if(!w.gone&&w.fear>0)w.rest=0;if(s.q===w)s.q=null;s.next=now+3+R()*6;return 0}
  if(w.rest<4.5&&now-LAST.get(w)<40&&!sees(w)){w.rest=4.5;w.lk=clock.t+4.9;w.lt=0}
  return 1}
function stop(w,p,s){const T=6+R()*5;
  w.rest=T;w.does=mood===2?(w.kit?'stand':'cross'):mood===1?(R()<.6?'photo':R()<.5?'stand':'pocket'):R()<.35?'photo':R()<.5?'stand':R()<.5?'pocket':'cross';
  w.ty=Math.atan2(p.px-w.x,p.pz-w.z);w.want=0;w.lk=clock.t+T;w.lt=0;if(w.idle<T+10)w.idle=T+10;
  if(s.a)s.b=w;else s.a=w;
  speakUp(w,s)}
/* ---------- the sights: people stand and look at what people do stand and look at ---------- */
// [x, z in city metres, no nearer than, no farther than, what they do, how many (computer)].
// The places are the game's own: mile.js (Hume, Bobby, the Mercat Cross), shut.js (the heart in the setts), the map (the Scott Monument, Dugald Stewart),
// memorial.js (Haymarket). Nobody holds up a phone at the war memorial, and nobody lays a hand on Bobby's nose.
const LOOK=['lookabout','photo','pocket','photo','cross'],QUIET=['stand','pocket'],PIC=['photo','photo','pocket','lookabout'],PUZ=['lookabout','stand','pocket','photo'];
const SITES=[[2560.1,-1223.4,2.6,7,LOOK,3],[2631.1,-930.9,1.8,5.5,PIC,4],[2699.8,-1233.1,4,9,LOOK,3],[2614.4,-1217.6,3.3,6.5,PUZ,3],[2509.1,-1532.6,13,26,LOOK,4],[3059.2,-1771.1,6,14,PIC,4],[1060.5,-860.8,2.6,7,QUIET,3]];
let sites=null,sp=0;
// the ones in reach of this district, each with up to eight places round it to stand that are pavement, clear of everything and not the roadway
function fill(s){for(let k=0;k<64&&s.at.length<s.want;k++){const a=k*2.4,r=s.r0+.4+(s.r1-s.r0-.4)*(k*.618%1),X1=s.x+Math.sin(a)*r,Z1=s.z+Math.cos(a)*r;if(cell(X1,Z1)!==0||!bare(X1,Z1,.35)||s.at.some(p=>Math.hypot(p.x-X1,p.z-Z1)<1.3))continue;s.at.push({x:X1,z:Z1,yaw:Math.atan2(s.x-X1,s.z-Z1),o:{g:s.at.length%3===1&&!PHN?2:1}})}}
function lay(){sites=[];const o=TILE.o,b=W.map.b;for(const q of SITES){const x=q[0]-o[0],z=q[1]-o[1];if(b&&(x<b[0]+30||x>b[1]-30||z<b[2]+30||z>b[3]-30))continue;const s={x,z,r0:q[2],r1:q[3],does:q[4],most:PHN?2:q[5],n:0,at:[],want:q[5]>3?8:6};fill(s);
    sites.push(s)}}
// folk.js asks for places to stand every 1.2 s: these go in with its own (the same crowd: nobody extra is made), unless enough stand there already
more.push(function sights(put){if(!sites||!TILE||key!==TILE.k||W.room)return;for(const s of sites)if(s.n<s.most&&Math.hypot(s.x-PL.x,s.z-PL.z)<96)for(const p of s.at)put('view',p.x,p.z,p.yaw,p.o)});
// and one place in front of each of the nearest hearts, a good look back from the wall, for when nobody happens to be passing
const ONE={g:1,heart:1},DOES=[['photo','stand','pocket','cross'],['photo','stand','photo','pocket'],['cross','cross','stand']];
more.push(function hearts(put){if(key!==TILE.k||W.room||X.chased)return;for(let i=0;i<3;i++){const p=near[i],s=p&&ST.get(p);if(!s||s.a||s.b||now-s.t<20||now<s.next)continue;const g=p.s;
    if(s.at===undefined){s.at=0;for(let k=0;k<5&&!s.at;k++){const o=2.8-(k%3)*.55,a=(k%2?1:-1)*(.4+k*.2);if(cell(p.px+g.nx*o+g.dx*a,p.pz+g.nz*o+g.dz*a)===0&&bare(p.px+g.nx*o+g.dx*a,p.pz+g.nz*o+g.dz*a,.35))s.at={x:p.px+g.nx*o+g.dx*a,z:p.pz+g.nz*o+g.dz*a}}}
    if(s.at)put('view',s.at.x,s.at.z,Math.atan2(p.px-s.at.x,p.pz-s.at.z),ONE)}});
// may this one be asked to stop? Only somebody on their own, on their own feet, on the pavement and going nowhere in particular
const loose=w=>!(w.gone||w.rest>0||w.fear>0||w.gawk>0||w.sat||w.fixed||w.stay||w.net||w.pal||w.goal||w.wait||w.road||!w.way||w.way.l||w.pram!==undefined||w.dog||!(w.sp>.5)||w.sp>1.9||!(w.d>2.5)||cell(w.x,w.z)!==0||keepOff(w.x,w.z));
// whoever folk.js has stood at a heart is counted with the rest, and carries themselves as that part of town does
function join(p,s){if(s.a&&s.b||!s.at)return;for(let j=0;j<folk.length;j++){const w=folk[j];if(!w.post||!w.post.heart||w.mine||!(w.rest>0)||Math.hypot(w.x-s.at.x,w.z-s.at.z)>1.2)continue;w.mine=1;w.stand=null;w.rest=16+R()*16;w.does=DOES[mood][Math.floor(R()*3)];LAST.set(w,now);if(s.a)s.b=w;else s.a=w;speakUp(w,s);return}}
// one in three in Leith has a word to say about it, two in three anywhere else: kept until you are near enough to read it
function speakUp(w,s){const L=SAY[mood];if(!s.q&&R()<(mood===2?.35:.7)){s.q=w;s.qt=now+1.3+R();s.ql=L[li[mood]++%L.length]}}
// one sight each time round: whoever stands there does what is done there, and a passer-by stops if there is room
function visit(){if(!sites||!sites.length)return;const s=sites[sp=(sp+1)%sites.length];if(Math.hypot(s.x-PL.x,s.z-PL.z)>96)return;let n=0,c=null;
  for(let j=0;j<folk.length;j++){const w=folk[j],d=Math.hypot(w.x-s.x,w.z-s.z);if(d>s.r1+1||w.team!=='folk')continue;if(w.rest>0){n++;if(w.post&&w.stand!==s.does&&w.post.k==='view'&&!w.post.heart){w.stand=s.does;w.does=s.does[j%s.does.length]}continue}
    if(!c&&d>s.r0&&d<s.r1&&loose(w)&&now-(LAST.get(w)||-1e9)>90){LAST.set(w,now);if(R()<.55&&clear(w.x,w.z,s.x+(w.x-s.x)/d*s.r0*.95,s.z+(w.z-s.z)/d*s.r0*.95))c=w}}
  s.n=n;if(!c||n>=s.most)return;const T=12+R()*16;c.rest=T;c.does=s.does[Math.floor(R()*s.does.length)];c.ty=Math.atan2(s.x-c.x,s.z-c.z);c.want=0;c.lk=clock.t+T;c.lt=0;if(c.idle<T+10)c.idle=T+10}
ticks.push(function about(dt){now+=dt;if((wait-=dt)>0)return;wait=.4;if(!X.on||W.room||!TILE)return;
  if(key!==TILE.k){key=TILE.k;mood=temper();old=1;lay()}
  // (?ahead: one whose street had not come yet when you crossed into the district)
  if(X.roam&&sites)for(const s of sites)if(s.at.length<2&&!(s.try9>now)&&Math.hypot(s.x-PL.x,s.z-PL.z)<130){s.try9=now+3;fill(s)}
  if(!X.chased)visit();
  let n=0,all=0;near[0]=near[1]=near[2]=null;
  for(let i=0;i<patches.length;i++){const p=patches[i];if(p.team!=='hearts'||!p.s)continue;let s=ST.get(p);if(!s){s={t:old?-1e9:now,a:null,b:null,next:0,q:null,qt:0,ql:''};ST.set(p,s)}
    if(s.a&&!keep(s.a,s))s.a=null;if(s.b&&!keep(s.b,s))s.b=null;all+=(s.a?1:0)+(s.b?1:0);
    if(s.q&&now>=s.qt&&now>=sayAt){const w=s.q;if(Math.hypot(w.x-PL.x,w.z-PL.z)<21&&sees(w)){s.q=null;sayAt=now+8+R()*8;bubble(w,s.ql);if(w.p)w.p.tk=1+s.ql.length*.045}}
    // the three nearest within 70 m
    const d=(p.px-PL.x)*(p.px-PL.x)+(p.pz-PL.z)*(p.pz-PL.z);if(d>4900)continue;
    let j=n<3?n++:nd[0]>nd[1]?(nd[0]>nd[2]?0:2):nd[1]>nd[2]?1:2;if(near[j]&&nd[j]<=d)continue;near[j]=p;nd[j]=d}
  old=0;
  // none while the polis are after you, or while you are on the ground
  if(X.chased||PL.down>0)return;
  for(let i=0;i<3&&all<CAP;i++){const p=near[i];if(!p)continue;const s=ST.get(p),g=p.s;join(p,s);const o=s.a||s.b;if(now-s.t<20||now<s.next||o&&PER<2||s.a&&s.b)continue;
    for(let j=0;j<folk.length;j++){const w=folk[j];if(!loose(w))continue;
      // passing in front of it, on its side of the wall; or over the road from it, where they stop and look across. Not on top of whoever is there already
      const rx=w.x-p.px,rz=w.z-p.pz,out=rx*g.nx+rz*g.nz,al=Math.abs(rx*g.dx+rz*g.dz);if(out<1.1||out>24||al>(out>7.5?5:2.2)||o&&Math.hypot(w.x-o.x,w.z-o.z)<1)continue;
      // each passer-by makes up their mind once
      if(now-(LAST.get(w)||-1e9)<90)continue;LAST.set(w,now);
      if(R()<(out>7.5?.75:o?.3:.1)||out>7.5&&o||!clear(w.x,w.z,p.px+g.nx*.6,p.pz+g.nz*.6))continue;
      stop(w,p,s);all++;break}}});
if(new URLSearchParams(location.search).has('test'))(window.G||(window.G={})).about={ST,near,sees,get mood(){return mood},set mood(v){mood=v},get sites(){return sites},get now(){return now},
  // for the test page: who is standing at which heart
  list(){const o=[];for(const p of patches){const s=ST.get(p);if(s)for(const w of[s.a,s.b])if(w)o.push({x:+w.x.toFixed(1),z:+w.z.toFixed(1),does:w.does,rest:+w.rest.toFixed(1),hx:+p.px.toFixed(1),hz:+p.pz.toFixed(1),age:+(now-s.t).toFixed(0)})}return o}};
