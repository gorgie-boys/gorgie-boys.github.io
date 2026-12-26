/* Gorgie Boys: a pint.
   Walk up to the door of any pub in the city and the use key buys you one. A short film at the bar: it goes down in one, the glass comes down,
   whoever is serving says something dry, and you are back on the pavement with your health and your puff. It costs what a pint costs in that
   part of town. One per pub every five minutes; a third inside ten minutes and the pavement moves for a minute, and nobody will serve you.
   Beside Easter Road they take one look at the scarf. None of that stands between a hurt player and a pint: below full health, with the
   price of it in your pocket, every open door pours you one, every time, and it puts you back to full.
   The bar is one small set (howff.js), dressed afresh for each pub, that is not made until the first pint is poured, and is kept out of sight
   high over your head the rest of the time. Football rivalry only in here: nothing else. */
import * as THREE from '../vendor/three.module.js';
import {PL,X,fans,cl,R} from './state.js';
import {W,H,MAT,cell,near as walls,go as go1} from './world.js';
import {T as TILE} from './tile.js';
import {Person,ready,need,ik,HOLD} from './people.js';
import {giveGlass,atLips,holdGlass,closeOn} from './grasp.js';
import * as BAR from './howff.js';
import {LITE} from './pix.js';
import {SV,save} from './save.js';
import * as S from './sound.js';
import * as HUD from './hud.js';
import {shot} from './camera.js';
import {spawn,streetAt,strangers} from './crew.js';
import {setSeen} from './body.js';
import {BK} from './bike.js';
import {PUBS,pubName} from './pubdata.js';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),sm=k=>{k=cl(k,0,1);return k*k*(3-2*k)},fix=n=>(n||'').replace(/[\ufffd`\u2019]/g,"'").trim();
/* ---------- what they say ---------- */
// after it has gone down in one
// (behind each bar there is somebody else: Gorgie talks to you, the Mile has said it all to six coach parties since breakfast, George Street calls you sir, and Leith would like you to finish that)
const SAY={
  any:['You were thirsty.','Same again? No? See you after.','Mind that step on yer way oot. Everybody goes doon that step.','Is that paint? Dinnae touch anything, eh?','Dinnae tell me the score! I\u2019m taping it!','I\u2019ll take that glass off you.','You no wanting crisps wi\u2019 that?','That\u2019s you. Cheers, son.'],
  gorgie:['C\u2019mon the Hearts, eh? C\u2019mon, though!','Are you the boy that\u2019s doing the hearts? Naw, dinnae tell me. Aye, but is it?','Ma dad drank in here before every home game for forty year. That was his stool. Dinnae sit on it.','You\u2019ll be going to the game? I\u2019m stuck in here. Tell us the score, eh?','That heart up by the bookie\u2019s, is that yours? The wife loves that.'],
  dalry:['You can hear Tynecastle fae the door when they score. It\u2019s awfy quiet the now.','Are you walking up? It\u2019s ten minutes. Fifteen wi\u2019 a pie.'],
  mile:['Hiya, are you after the castle? Oh, you\u2019re local. Sorry, I say it to everybody.','That\u2019s seven pound. I ken. I ken! I dinnae set the prices.','No tartan ones, no haggis ones, and the toilet\u2019s for customers. That\u2019s not for you, that\u2019s just what I say.'],
  old:['Watch yourself on that close going down, it\u2019s murder when it\u2019s wet.','See the ghost tour comes past at eight? If you hear screaming, that\u2019s Gavin.'],
  grass:['They used to hang folk right oot the front there. And now it\u2019s stag dos. I\u2019d rather have the hanging.','Are you wi\u2019 the stag party? Naw? Oh, thank goodness.'],
  george:['Was everything all right with that for you, sir?','That was a barrel-aged one, that. Did you get the vanilla?','We do ask people to use the other door. In a scarf.'],
  rose:['You doing the whole street? How many\u2019s that you\u2019re on? You\u2019re awfy steady.','Naebody\u2019s ever done the full street. Well, Colin did. We dinnae see Colin now.'],
  new:['We don\u2019t get many of those in. Scarves, I mean. It\u2019s rather nice.','Lovely. And will you be eating with us?'],
  walk:['You\u2019re a long way from home in that scarf, likes.','I\u2019m no bothered what you are, me. But him in the corner is, so drink up.'],
  leith:['Is that a Hearts scarf? In here? Fair play, likes.','You lost?','Finish that and nash, eh, the boys\u2019ll be in at five.'],
  er:['Right. One. And tuck that scarf in.','See if anybody asks, you\u2019re ma cousin fae Fife.','You look terrible. Get that doon you and get away home, son.'],
  toll:['Are you for the theatre? You\u2019ve got paint on yer theatre clothes.','It\u2019s quiet till the theatre comes oot. Then it\u2019s bedlam, and they all want a gin.']};
// on the name over their own door
const NAMED=[[/^Tynecastle Arms/,'That\u2019s the nearest pub to the pitch, this. I\u2019ve seen a ball come in that door.'],
  [/Athletic Arms/,'Everybody calls it the Diggers, ken. It was all gravediggers in here, off their shift. There\u2019s two graveyards, and this is the pub in the middle.'],
  [/^Deacon Brodie/,'He was a councillor, Brodie, and then at night he robbed folk. Different times, eh?'],
  [/World's End/,'This was the end of the whole city, just here. The gate was right outside. After that it was somebody else\u2019s problem.'],
  [/Last Drop/,'People think the name\u2019s about whisky. It\u2019s no about whisky.'],
  [/White Hart/,'Robert Burns stayed here. He was only in for the week.'],
  [/^Greyfriars Bobby/,'Everybody rubs the wee dog\u2019s nose. Dinnae rub the wee dog\u2019s nose, eh? They\u2019ve to keep fixing it.'],
  [/^Sandy Bell/,'Stay for the music. He\u2019s just tuning up. He\u2019s been tuning up since two.'],
  [/^Abbotsford/,'Have you seen that ceiling? Folk come in here, look at their phones the whole time, and never see that ceiling.'],
  [/Kenilworth/,'It\u2019s a Walter Scott book, Kenilworth. I\u2019ve never read it. I\u2019ve had it by ma bed for six years.'],
  [/^Cafe Royal/,'Look at the tiles, though! They\u2019re all inventors. That one there\u2019s the boy wi\u2019 the steam.'],
  [/^Guildford Arms/,'See the ceiling? Look up. Everybody goes, oh! Go on. There you go.'],
  [/^Bennets Bar/,'We get the actors in fae the King\u2019s. Lovely folk. They cannae drink.'],
  [/^Oxford Bar/,'Folk come in here for a think. So, ken. Shh.'],
  [/^Sheep Heid/,'There\u2019s a skittle alley through the back. It\u2019s about a hundred and forty year old, so dinnae lob it.'],
  [/^Ryries/,'Have you got a train? What time\u2019s your train? You\u2019ve got time.'],
  [/^Brass Monkey/,'There\u2019s beds through the back. Well, cushions. You can lie doon if you want.'],
  [/Caley Sample Room/,'It\u2019s called after the brewery up the road, the Caley. It\u2019s shut now. Dinnae get me started.'],
  [/Golden Rule/,'There\u2019s one rule in here, and naebody can mind what it is.'],
  [/^Bow Bar/,'There\u2019s hundreds of whiskies up there, and you\u2019ve had a pint. Naw, it\u2019s fine. It\u2019s fine.'],
  [/Jolly Judge/,'You found us! Naebody finds us. How did you find us?'],
  [/Halfway House/,'It\u2019s the wee-est pub in Edinburgh, this. If you breathe in I can get by you.'],
  [/^Stratfords/,'Have you been painting? Our toilet needs painting. I\u2019m only saying.']];
const NO=['No in here, son. Come on.','Is that a Hearts scarf? Naw. Naw, naw, naw. Oot.','We\u2019re full. I ken it\u2019s empty. We\u2019re full.','I\u2019m no being funny, but have you seen what street you\u2019re on?'],
  SKINT=['You\u2019ve nae money? Here, have some water. Sit doon a minute.','It\u2019s on the hoose. It\u2019s water, but it\u2019s on the hoose.','I cannae gie you a pint, but the tap\u2019s free.'],
  LAST=['That\u2019s three you\u2019ve had, and I\u2019ve only been on ten minutes. Get some air, eh?','That\u2019s you done, big man. Go and have a walk and a chip.'],
  OFF=['What did I say? Go for a walk.','Naw, look at you, you\u2019re swaying. Ten minutes and a roll, then come back.'],
  FIGHT=['Who\u2019s that at yer back? Naw. Sort that oot first.','Naw, naw, no fighting in here, I\u2019ve just done the floor!'],
  SOON=['You were just in! Gie it five minutes.','Again? I\u2019ve no even washed that one yet.'];
/* ---------- which pub, where, and what it costs ---------- */
const PLAIN=/^(Public Bar|Ales & Spirits|Free House|Bar|Lounge Bar)$/,
  MILE=/^(Castlehill|Lawnmarket|High Street|Canongate)$/,GRASS=/^(Grassmarket|West Port|Cowgatehead|Candlemaker Row|West Bow|Victoria Street)$/,WALK=/^(Leith Walk|Elm Row|Haddington Place|Croall Place|Albert Place|Crighton Place|Antigua Street|Gayfield Place|Union Place)$/;
// Easter Road is the other lot's ground: its doors are shut to a maroon scarf (a third club's own social club is nobody's quarrel)
const ER=[4223,-2573];
function part(X0,Z0,st,real){if(Math.hypot(X0-ER[0],Z0-ER[1])<430&&!/Edinburgh City/i.test(real))return'er';const old=X0>2150&&X0<3450&&Z0>-1520&&Z0<-760;
  if(old&&MILE.test(st))return'mile';if(GRASS.test(st)&&old)return'grass';if(st==='George Street')return'george';if(st==='Rose Street')return'rose';
  if(WALK.test(st)||X0>3050&&X0<4000&&Z0>-3700&&Z0<-2000)return'walk';if(X0>-1100&&X0<760&&Z0>-420&&Z0<560)return'gorgie';if(X0>=560&&X0<1350&&Z0>-1000&&Z0<120||/^Dalry Road/.test(st))return'dalry';
  if(old)return'old';if(X0>1450&&X0<3050&&Z0>-2300&&Z0<=-1520)return'new';if(X0>3200&&Z0<=-3700)return'leith';if(X0>1700&&X0<2150&&Z0>-700&&Z0<-250)return'toll';return'toon'}
const COST={er:4,gorgie:4,dalry:4,walk:4,leith:5,toon:5,toll:5,old:6,grass:6,rose:6,new:6,mile:7,george:7};
// Two famous ones are built by hand in mile.js, lettering and all, in place of the house the map has: so the map's shopfront, and with it the door, was never made.
// Theirs is given here: [the name lettered over the door, the name in the map, the middle of the hand-built house as mile.js has it, the door, the way out of it], city metres
const HAND=[['The Crooked Deacon',"Deacon Brodie's Tavern",2505,-1216,2529.01,-1217.09,.191,.982],['The Greyfriars Terrier','Greyfriars Bobby',2622.05,-921.85,2621.78,-922.36,.888,-.460]];
let list=null,at=null;
// can you walk away from here? taken in steps a person could take: a lane too narrow to get down, or a yard with no way out of it, is no place for a door
const free=(x,z)=>{if(cell(x,z)===2)return false;const step=(a,b,k)=>go1({x:a+Math.cos(k*.7854)*.5,z:b+Math.sin(k*.7854)*.5},a,b,.36),far=q=>Math.hypot(q.x-x,q.z-z)>14;
  for(let k=0;k<8;k++){let q={x,z};for(let i=0;i<36&&!far(q);i++)q=step(q.x,q.z,k);if(far(q))return true}
  const S=new Set(),Q=[{x,z}];for(let h=0;h<Q.length&&h<900;h++)for(let k=0;k<8;k++){const q=step(Q[h].x,Q[h].z,k),n=Math.round(q.x*3)+','+Math.round(q.z*3);if(S.has(n))continue;if(far(q))return true;S.add(n);Q.push(q)}return false};
// a door on the front of house b nearest to (x,z) that a person can walk up to: a real one if there is one close by, or else the wall. b null: whichever wall is nearest, for the big hotels, which are built by hand. [the wall, the way out]
function front(b,x,z){const c=[],seen=new Set();let m=null;for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)for(const s of walls(x+i*10,z+j*10)){if(seen.has(s))continue;seen.add(s);if(s.L<1.6||(b===null?s.y1-H(s.ax+s.nx,s.az+s.nz)<2.5:s.b!==b||!s.fr))continue;
    const u=cl((x-s.ax)*s.dx+(z-s.az)*s.dz,.8,s.L-.8),X=s.ax+s.dx*u,Z=s.az+s.dz*u,d=Math.hypot(X-x,Z-z);if(d<30)c.push([d,X,Z,s.nx,s.nz])}
  c.sort((p,q)=>p[0]-q[0]);for(const q of c)if(free(q[1]+q[3]*.95,q[2]+q[4]*.95)){m=q.slice(1);break}
  if(m){let e=6,g=null;for(const q of W.doors){const d=Math.hypot(q.x-m[0],q.z-m[1]);if(d<e&&q.nx*m[2]+q.nz*m[3]>.95&&free(q.x+q.nx*.95,q.z+q.nz*.95)){e=d;g=q}}if(g)m=[g.x,g.z,g.nx,g.nz]}return m}
const stand=(p,m)=>{p.wx=m[0];p.wz=m[1];p.nx=m[2];p.nz=m[3];p.x=m[0]+m[2]*.95;p.z=m[1]+m[3]*.95};
// every pub the map has, by the house it is in
const each=fn=>{const l=W.map&&W.map.shops||{};for(const b in l)for(const q of l[b])if(/^(pub|bar)$/.test(q[2]||'')&&q[3])fn(+b,q)};
// a shopfront nobody can get to: the same house may have a side to the street, or else it is asked for at the nearest wall that is on one
function yards(){for(const p of list)if(!free(p.x,p.z))each((b,q)=>{if(fix(q[3])!==p.real||Math.hypot(q[4]-p.x,q[5]-p.z)>40)return;const m=front(b,q[4],q[5])||front(null,q[4],q[5]);if(m)stand(p,m)})}
// and a pub that never got a shopfront, because its wall is too short for one or its house is of another kind, is still a pub
function strays(ox,oz){each((b,q)=>{const real=fix(q[3]),x=q[4],z=q[5];if(x<-450||x>510||z<-360||z>360||list.some(p=>p.real===real&&Math.hypot(p.x-x,p.z-z)<70))return;const m=front(b,x,z)||front(null,x,z);if(!m)return;
  let id=-1,bd=70;PUBS.forEach((r,i)=>{if(fix(r[0])!==real)return;const e=Math.hypot(r[1]-x-ox,r[2]-z-oz);if(e<bd){bd=e;id=i}});if(id<0||list.some(p=>p.id===id))return;
  const name=pubName(real).replace(/'/g,'\u2019'),st=streetAt(m[0]+m[2],m[1]+m[3])||'',area=part(x+ox,z+oz,st.replace(/ (East|West)$/,''),real),p={s:{n:name},name,real,id,st,area,cost:COST[area],down:false};stand(p,m);list.push(p)})}
// the pubs of this district: every pub or bar the map has
export function pubs(){if(list&&at===W.shopf)return list;if(!W.shopf)return[];at=W.shopf;list=[];const[ox,oz]=TILE.o;
  for(const s of W.shopf){if(!/^(pub|bar)$/.test(s.kind||''))continue;const u=s.dm??s.z-.795,w=s.P(u,0,0),real=fix(s.rn);let d=s.P(u,0,.95);
    // where you stand to ask: on the pavement if there is any
    for(const k of[.95,.7,1.25,.5,1.6]){const q=s.P(u,0,k);if(cell(q[0],q[2])===0){d=q;break}}const X0=w[0]+ox,Z0=w[2]+oz;
    let id=-1,bd=70;PUBS.forEach((q,i)=>{if(q[0]!==real)return;const e=Math.hypot(q[1]-X0,q[2]-Z0);if(e<bd){bd=e;id=i}});
    const name=(s.n&&!PLAIN.test(s.n)?s.n:real?pubName(real):s.n||'Public Bar').replace(/'/g,'\u2019'),st=streetAt(d[0],d[2])||'',area=part(X0,Z0,st.replace(/ (East|West)$/,''),real);
    list.push({s,x:d[0],z:d[2],wx:w[0],wz:w[2],nx:d[0]-w[0],nz:d[2]-w[2],name,real,id:id<0?'x'+Math.round(X0/15)+'_'+Math.round(Z0/15):id,st,area,cost:COST[area],down:!!s.closed})}
  // the hand-built ones, wherever the district is the one that builds them (the same test as civic.js plan())
  {const b=W.map&&W.map.b;if(b)for(const[n,real,cx,cz,X0,Z0,ux,uz]of HAND){const lx=cx-ox,lz=cz-oz;if(!(lx>b[0]+3&&lx<b[1]-3&&lz>b[2]+3&&lz<b[3]-3)||list.some(p=>p.real===real))continue;const wx=X0-ox,wz=Z0-oz;let d=[wx+ux*.95,wz+uz*.95];
    for(const k of[.95,.7,1.25,.5,1.6]){const x=wx+ux*k,z=wz+uz*k;if(cell(x,z)===0){d=[x,z];break}}let id=-1,bd=70;PUBS.forEach((q,i)=>{if(q[0]!==real)return;const e=Math.hypot(q[1]-X0,q[2]-Z0);if(e<bd){bd=e;id=i}});
    const st=streetAt(d[0],d[1])||'',area=part(X0,Z0,st.replace(/ (East|West)$/,''),real);list.push({s:{n},x:d[0],z:d[1],wx,wz,nx:d[0]-wx,nz:d[1]-wz,name:n,real,id:id<0?'x'+Math.round(X0/15)+'_'+Math.round(Z0/15):id,st,area,cost:COST[area],down:false})}}
  yards();strays(ox,oz);
  for(const p of list){const l=Math.hypot(p.nx,p.nz)||1;p.nx/=l;p.nz/=l;const f=()=>go(p);p.buy=[`${p.down?'Chap the shutters at':'A pint in'} ${p.name}  \u00a3${p.cost}`,f];p.use=p.area==='er'?[`Chance a pint in ${p.name}`,f]:p.buy;p.soon=[`${p.name}: ye were just in`,f];p.dry=[`Tap water in ${p.name}, for nothing`,f]}
  wake();return list}
const been=()=>SV.pubs||(SV.pubs={});
// what the pause screen says
export const tally=()=>{let n=0;const b=been();for(const k in b)if(b[k]===2)n++;return`Pubs ${n} of ${PUBS.length}.`};
// the big map: a glass for every pub you have been in, an empty one for those you have only walked past
export function marks(add,labs){for(let i=labs.length-1;i>=0;i--)if(/^pub/.test(labs[i].k||'')){labs[i].e.remove();labs.splice(i,1)}css();const b=been(),[ox,oz]=TILE.o,here={};for(const p of pubs())here[p.id]=p;
  for(const k in b){const p=here[k],q=PUBS[k];if(!p&&!q)continue;const x=p?p.x:q[1]-ox,z=p?p.z:q[2]-oz,n=p?p.name:pubName(q[0]||'Public Bar').replace(/'/g,'\u2019');add(b[k]===2?n:'',x,z,1,b[k]===2?'pub':'pub by',b[k]===2?900:140)}}
/* ---------- at the door ---------- */
let cut=null,tip=0,off=0,scan=0,polis=null,grp=null,man=null,dom=null,styled=0,lastOut=-1e9,bikeT=0,cast=null;const regs=[null,null],last={},drunk=[];
const busy=()=>!!(cut||X.shot||X.skip||X.talk||X.intro||X.falling||PL.down>0||W.room||X.boss);
// the clocks behind the bar keep time across the city: crossing into the next district is a new page, so they are left where the next page finds them
const KEY='gorgie_pubs';
function keep(){try{const n=Date.now(),t=X.t,o={d:drunk.map(v=>n-(t-v)*1e3),off:off>t?n+(off-t)*1e3:0,tip:tip>0?n+tip*1e3:0,l:{}},old=JSON.parse(sessionStorage.getItem(KEY)||'null');if(old)for(const k in old.l)if(n-old.l[k]<3e5)o.l[k]=old.l[k];
  for(const p of list||[])if(p.t!==undefined&&t-p.t<300)o.l[p.id]=n-(t-p.t)*1e3;sessionStorage.setItem(KEY,JSON.stringify(o))}catch{}}
function wake(){try{const o=JSON.parse(sessionStorage.getItem(KEY)||'null');if(!o)return;const n=Date.now(),t=X.t||0;if(!drunk.length)for(const d of o.d||[])if(n-d<6e5)drunk.push(t-(n-d)/1e3);if(o.off>n)off=Math.max(off,t+(o.off-n)/1e3);if(o.tip>n)tip=Math.max(tip,(o.tip-n)/1e3);
  for(const p of list)if(p.t===undefined&&o.l&&o.l[p.id]&&n-o.l[p.id]<3e5)p.t=t-(n-o.l[p.id])/1e3}catch{}}
// hurt, and good for the price of it: no rule of the house comes between that and a pint (tap water is not a pint: the skint still wait their five minutes)
const sore=p=>PL.hp<100&&SV.quid>=p.cost;
// G at a pub door: the line at the bottom of the screen and what the key does
export function near(){if(busy()||X.job&&X.job.g.kind==='banner')return null;const t=X.t;for(const p of pubs()){const dx=PL.x-p.x,dz=PL.z-p.z;if(dx*dx+dz*dz<5.3)return sore(p)?p.buy:p.area!=='er'&&p.t!==undefined&&t-p.t<300?p.soon:p.area!=='er'&&!p.down&&SV.quid<p.cost?p.dry:p.use}return null}
const say=(l,k)=>{let i=Math.floor(R()*l.length);if(l.length>1&&l[i]===last[k])i=(i+1)%l.length;last[k]=l[i];return l[i]};
function line(p,first){const n=NAMED.find(q=>q[0].test(p.real));if(n&&(first||R()<.34))return n[1];const a=SAY[p.area];return a&&R()<.62?say(a,p.area):say(SAY.any,'any')}
// lying low: nobody in a uniform saw you go in, so the search goes cold; if they did, they are at the door when you come out
function low(){const seen=fans.some(f=>f.team==='police'&&f.state!=='down'&&f.d<45&&f.los);if(seen)return;PL.heat=Math.min(PL.heat,24);
  (polis||(polis=import('./polis.js').catch(()=>({})))).then(m=>{try{m.hide&&m.hide(40)}catch{}})}
function go(p){if(busy())return;const t=X.t,b=been(),hurt=sore(p);
  if(p.area==='er'&&!hurt){away(p);return}
  // nobody gets served with a fight at their back, unless they are the one bleeding: then those after you wait at the door (film())
  if(!hurt&&fans.some(f=>f.team!=='hearts'&&f.team!=='police'&&f.state==='chase'&&f.d<16)){HUD.toast(say(FIGHT,'fight'));S.tick();return}
  while(drunk.length&&t-drunk[0]>600)drunk.shift();if(off>t&&!hurt){HUD.toast(say(OFF,'off'));S.tick();return}
  if(p.t!==undefined&&t-p.t<300&&!hurt){HUD.toast(say(SOON,'soon'));S.tick();return}
  const skint=SV.quid<p.cost,first=b[p.id]!==2;p.t=t;b[p.id]=2;
  // tap water buys you nothing with the polis: lying low is for paying customers
  if(skint){film(p,say(SKINT,'skint'),1);keep();return}
  low();SV.quid-=p.cost;drunk.push(t);S.coin();const three=drunk.length>=3;if(three)off=t+600;film(p,three?say(LAST,'last'):line(p,first),0,three);keep()}
/* ---------- the words on the picture ---------- */
// (the bar itself, and the glass, are in howff.js)
// the card in the corner and the words under the picture, in the game's own type
function css(){if(styled)return;styled=1;const s=document.createElement('style');s.textContent=`#pubc{position:absolute;inset:0;pointer-events:none;display:none;z-index:3}#pubc.on{display:block}
#pubc i{position:absolute;left:calc(30*var(--u));top:calc(9vh + 24*var(--u));background:var(--m);color:#fff;font:normal 700 calc(31*var(--u))/1 var(--f);letter-spacing:-.035em;padding:calc(8*var(--u)) calc(15*var(--u)) calc(10*var(--u));max-width:70vw}
#pubc i small{display:block;font:400 calc(15*var(--u))/1.25 var(--f);letter-spacing:0;margin-top:calc(6*var(--u));opacity:.9}
#pubc p{position:absolute;left:50%;bottom:calc(9vh + 26*var(--u));transform:translateX(-50%);margin:0;background:var(--k);color:#fff;font:700 calc(28*var(--u))/1.16 var(--f);letter-spacing:-.025em;padding:calc(9*var(--u)) calc(18*var(--u)) calc(11*var(--u));width:max-content;max-width:86vw;text-align:center}#pubc p:empty{display:none}
@media (max-height:520px){#pubc i{left:calc(10*var(--u));top:calc(9vh + 6*var(--u));font-size:calc(17*var(--u));padding:calc(4*var(--u)) calc(8*var(--u)) calc(5*var(--u));max-width:30vw}#pubc i small{font-size:calc(10*var(--u));margin-top:calc(2*var(--u))}#pubc p{font-size:calc(19*var(--u));bottom:calc(9vh + 8*var(--u));padding:calc(6*var(--u)) calc(12*var(--u)) calc(7*var(--u))}}
.lb.pub{padding-bottom:0;transform:translate(-50%,-50%);font-size:calc(13*var(--u));cursor:default}.lb.pub::after{display:none}.lb.pub b{background:none;padding:0;color:#fff;font-weight:700;text-shadow:0 0 calc(3*var(--u)) #000,0 0 calc(2*var(--u)) #000}
.lb.pub b::before{content:"";display:inline-block;width:calc(12*var(--u));height:calc(17*var(--u));vertical-align:calc(-3.5*var(--u));background:linear-gradient(#fff 0 24%,var(--m) 24%);clip-path:polygon(0 0,100% 0,84% 100%,16% 100%);filter:drop-shadow(0 0 calc(1.5*var(--u)) #000)}
.lb.pub:not(.by) b::before{margin-right:calc(5*var(--u))}.lb.pub.by b::before{width:calc(11*var(--u));height:calc(16*var(--u));background:linear-gradient(#fff 0 16%,#fffb 16%)}.lb.pub:hover b{background:none;color:#fff}`;document.head.append(s);
  dom=document.createElement('div');dom.id='pubc';dom.innerHTML='<i></i><p></p>';(document.querySelector('#ui')||document.body).append(dom)}
const card=(a,b)=>{css();dom.firstChild.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;dom.firstChild.append(s)}dom.lastChild.textContent='';dom.classList.add('on')},words=t=>{if(dom)dom.lastChild.textContent=t};
// long enough to read it once at a walk: a third of a second a word, and a breath
const hold=t=>Math.max(2.4,.9+.3*t.split(' ').length);
/* ---------- the film ---------- */
// Three shots. The bar and everybody at it, your pint standing on the towel; then from behind the bar, your face and the glass with the window behind it, until it is empty;
// then over your shoulder, whoever is serving, and the gantry. All places are in the room's own measure: you are at 0,0 facing +z, your left is +x.
const v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),G0=V(),GA=V(),UP=V(0,1,0),RT=V(),FW=V(),qa=new THREE.Quaternion(),
  P0=V(-.25,BAR.BAR_Y+.005,.44),REST=V(.25,1.135,.335),ELB=V(.62,1.0,-.10),OVER=V(-.30,1.25,.14),OVE=V(-.66,1.08,-.12),HL=V(.27,1.128,.25),HR=V(-.25,1.128,.25),TAPH=V(.655,1.53,.37),PL2=V(.85,1.05,-.25),PR2=V(-.85,1.05,-.25),hl=V(),hr=V(),
  GRAB=.42,RAISE=1.02,CUT=1.22,DRINK=1.50,EMPTY=2.95,DOWN=3.0,SET=3.50,T1=3.78,SZ=1.13;
// each shot has its own key light. There is one lamp that lights people and it hangs where the sun is, so it is the room that is turned round under it at every cut: l is where the light is to come from
const SHOT=[{l:[.92,-.40],k:.72},{l:[.30,.95],k:.74},{l:[-.75,-.66],k:.52}];
function face(c,i){const s=W.sun||[.5,.7,.5],q=SHOT[i].l,yaw=c.yaw=Math.atan2(s[0],s[2])-Math.atan2(q[0],q[1]);c.c=Math.cos(yaw);c.s=Math.sin(yaw);grp.rotation.y=yaw;grp.updateMatrixWorld(true);X.G.csm.lights[0].intensity=c.int*SHOT[i].k;
  const put=(p,x,z,a)=>{const y=p.root.position.y;p.root.position.set(...c.L(x,0,z));if(p.lift)p.root.position.y=c.o.y+p.lift;p.root.rotation.set(0,yaw+a,0)};if(c.b)put(c.b,.08,SZ,Math.PI);c.r.forEach(q=>put(q.p,q.x,q.z,q.a));for(const q of c.cast){q.x=q.p.root.position.x;q.z=q.p.root.position.z}}
// whoever is on shift: the same face for the same pub every day, in maroon if it is a Gorgie pub
const folk=()=>cast&&cast.length?cast:(cast=strangers());
function who(p,k){const l=folk();if(!l.length)return null;let h=7;for(const c of p.real||p.name)h=(h*31+c.charCodeAt(0))>>>0;return l[(h+k*5)%l.length]}
function staff(p){const l=folk();let n=who(p,0);if(!n)return null;if(!ready(n)){need(n);let h=l.indexOf(n);n=null;for(let i=1;i<l.length&&!n;i++)if(ready(l[(h+i)%l.length]))n=l[(h+i)%l.length];if(!n)return null}const team=p.area==='gorgie'?'hearts':null;
  if(man&&(man.name!==n||man.team!==team)){man.dispose();man=null}if(!man){man=new Person(n,team,X.scene,!!team);man.play('idle',.8)}man.root.visible=true;man.hy=0;return man}
// The regulars, who were here before you and will be here after: one on the last stool along the bar, one on the seat by the window. A phone has the first alone
const SEAT=[{x:1.74,z:-.10,a:-.62,y:.765,o:3},{x:-2.30,z:-1.50,a:1.22,y:.475,o:7}];
function regular(p,i,other){let n=null;for(const k of[1+i*2,2+i*2,5+i]){const q=who(p,k);if(q&&!ready(q))need(q);else if(q&&(!man||q!==man.name)&&!(other&&other.p.name===q)){n=q;break}}let r=regs[i];if(!n){if(r)r.root.visible=false;return null}
  if(r&&r.name!==n){if(r.gear)r.gear.removeFromParent();r.dispose();r=null}if(!r){r=regs[i]=new Person(n,null,X.scene,false);r.play('sit',.8);giveGlass(r)}r.root.visible=true;r.root.position.set(PL.x,0,PL.z);r.lift=0;r.sip=null;for(const k in r.act)r.w[k]=k==='sit'?1:0;r.update(.4,null,null);
  // up or down until the hips are on the seat
  const s=SEAT[i];r.B.Pelvis.getWorldPosition(v1);r.lift=s.y+.085-(v1.y-r.root.position.y);return{p:r,...s}}
// a mouthful now and then, each in his own time; between them the glass is held in front of him
function sup(q,t,dt){const r=q.p,u=(t+q.o)%8.5,k=sm((u-2.2)/.8)*(1-sm((u-4.4)/.8));r.sip=k>.01?[k,.42+.35*sm((u-3)/1.2)]:null;r.update(dt,null,null);if(k<.98)r.hold(HOLD.cup,1-k)}
/* ---------- made ready while you walk up to the door ---------- */
// The room, its drawings, whoever is serving and the regulars, a piece in each picture of the street from 12 m off, so that nothing is left to do when the film starts.
// Each piece is also drawn once, far under the street: the chip only gets things ready for itself when it first has to draw them. yield 1: that is all for this picture.
// If you are quicker than that, film() does the rest. Nobody who is not near a pub pays for any of it.
let pre=null,crew=null,self=0;const DEEP=-400,quiet=[],tag=p=>p.real||p.name;
function*lay(p){const G=X.G,r=G.r,f=G.fin,low=q=>{q.root.visible=true;q.root.position.set(PL.x,H(PL.x,PL.z)+DEEP,PL.z);quiet.push(()=>{q.root.visible=false})};css();yield 1;
  // the soft background of a close shot has three passes of its own: asked for now, drawn once further down
  let owed=0;const ask=(o,cam,scene,to)=>{if(!r.compileAsync)return;const was=r.getRenderTarget();owed++;r.setRenderTarget(to);r.compileAsync(o,cam,scene).catch(()=>0).then(()=>{owed--});r.setRenderTarget(was)};
  const soft=!f.lite&&f.mfk&&!f.fa?[f.mfk,f.mfa,f.mfb]:[];for(const m of soft){f.q.material=m;ask(f.q,f.c,null,BAR.spot(m===f.mfk));yield 1}
  if(BAR.staging(X.scene)){yield*BAR.staging(X.scene);yield 1}grp=BAR.stage(X.scene);const g=BAR.furnishing(p);if(g){yield*g;yield 1}for(const t of BAR.sheets()){r.initTexture(t);yield 1}
  for(let i=0;i<300&&!BAR.made();i++)yield 1;
  for(let i=0;i<3;i++){grp.position.set(PL.x,H(PL.x,PL.z)+DEEP,PL.z);BAR.only(i);quiet.push(BAR.whole);yield 1}
  for(let i=0;i<120&&owed;i++)yield 1;for(const m of soft)if(!f.fa){f.go(m,BAR.spot(m===f.mfk));yield 1}
  // wait a little for whoever is on shift, or it would be somebody else
  for(let i=0;i<240&&[0,1,3].some(k=>{const n=who(p,k);return n&&!ready(n)});i++)yield 1;
  const born=function*(q){if(!q)return;q.root.visible=false;yield 1;
    // one kind of cloth, skin or hair in each picture
    const M=[];q.root.traverse(o=>{if(o.isMesh)M.push(o)});for(const o of M){const m=o.material;for(const k of new Set([].concat(m))){o.material=k;ask(o,X.cam,X.scene,f.a);o.material=m;yield 1}}
    for(let i=0;i<120&&owed;i++)yield 1;low(q);yield 1};
  const b=staff(p);yield*born(b);const one=regular(p,0);yield*born(one&&one.p);const two=LITE?null:regular(p,1,one);yield*born(two&&two.p);
  // and you, once: on foot the camera sees no more of you than your shadow, so your face, hair and scarf would be drawn for the first time in the film. body.js puts you back at the start of the next picture
  const me=G.me;if(!self&&me&&me.look&&me.lm!=='full'){const M=new Map();me.root.traverse(o=>{if(o.isMesh)for(const k of[].concat(o.material))if(!M.has(k))M.set(k,o)});
    for(const[k,o]of M){const m=o.material;o.material=k;ask(o,X.cam,X.scene,f.a);o.material=m;yield 1}for(let i=0;i<120&&owed;i++)yield 1;
    for(const k of M.keys()){if(me.lm==='full')break;const lm=me.lm,on=[...M.keys()].map(q=>[q,q.visible]);me.look('full');for(const[q]of on)q.visible=q===k;const y=me.root.position.y+=DEEP;
      quiet.push(()=>{for(const[q,v]of on)q.visible=v;if(me.root.position.y===y){me.root.position.y-=DEEP;me.look(lm)}});yield 1}self=1}
  crew={k:tag(p),b,r:[one,two].filter(Boolean)}}
// whatever was put under the street for one picture is out of sight again before the next
const hush=()=>{while(quiet.length)quiet.pop()()};
function ahead(){hush();if(!pre||pre.off||cut||X.shot)return;const t=performance.now();let s;do s=pre.g.next();while(!s.done&&!s.value&&performance.now()-t<3);const ms=performance.now()-t;pre.n++;pre.ms=Math.max(pre.ms,ms);if(s.done)pre.off=pre.done=1}
const lead=()=>X.hill?.12:X.inCastle?.25:/Road|Place|Walk|Princes|Street/.test(streetAt(PL.x,PL.z)||'')?.8:.5;
function film(p,text,water,three){const G=X.G;const t0=performance.now();hush();grp=BAR.stage(X.scene);BAR.furnish(p);grp.ms=+(performance.now()-t0).toFixed(1);const y=H(PL.x,PL.z)+140,sc=G.scene,li=G.csm.lights[0],u=G.fin&&G.fin.mf&&G.fin.mf.uniforms;
  grp.position.set(PL.x,y,PL.z);grp.visible=true;grp.pint.position.copy(P0);grp.pint.quaternion.identity();BAR.fill(grp.pint,1,0,water);const kept=crew&&crew.k===tag(p)?crew:null,b=kept?kept.b:staff(p),one=kept?null:regular(p,0),r=kept?kept.r:[one,LITE?null:regular(p,1,one)].filter(Boolean);if(kept)for(const q of[b,...r.map(v=>v.p)])if(q)q.root.visible=true;crew=null;if(pre)pre.off=1;
  // those who were after you stand at the door till you come out
  const wait=fans.filter(f=>f.state==='chase'&&f.team!=='hearts');for(const f of wait)f.state='hold';
  const c=cut={p,t:0,text,water,three,b,r,o:V(PL.x,y,PL.z),wait,hold:X.hold,mode:PL.mode,env:sc.environmentIntensity,col:li.color.clone(),int:li.intensity,st:0,T2:T1+hold(text),lens:u?u.lens.value:0,exp:u?u.exposure.value:0,K:G.fin?G.fin.K:0,was:G.cast};
  c.L=(x,h,z)=>[c.o.x+x*c.c+z*c.s,y+h,c.o.z-x*c.s+z*c.c];A_drop();PL.mode='none';PL.vx=PL.vz=0;PL.safe=c.T2+1;X.hold=1;
  // whoever moves has to be known to the picture, which is smoothed over time, or his arm is a smear: and that is where the pint went
  c.cast=[...(G.me?[{p:G.me}]:[]),...(b?[{p:b}]:[]),...r.map(q=>({p:q.p}))];c.gl={p:{root:{position:V(0,y,0),rotation:grp.rotation}},x:0,z:0};G.cast=(c.was||[]).concat(c.cast,c.gl);
  // a room lit by its own lamps: the day is turned down, the light goes warm, and the eye is not allowed to open up as it does in a dark close (K: it is told that it is as dark as can be, once and for all, and that is taken off again)
  sc.environmentIntensity=c.env*.32;li.color.setRGB(1,.82,.60);if(u){u.lens.value=.012;u.exposure.value=c.exp*LIFT/1.65;G.fin.K=1e6}S.street(0);HUD.cine(true);card(p.name,water?'Tap water':`A pint  \u00a3${p.cost}`);X.skip=()=>{if(cut&&cut.t>.35)end()};
  face(c,0);shot({from:c.L(-2.34,1.44,-.92),to:c.L(-2.14,1.42,-.77),look:c.L(-.02,1.49,.82),dur:3,fov:49})}
const A_drop=()=>{X.sten=null;S.spray(false);PL.on=PL.was=false;PL.block=0},LIFT=1.0;
function roll(dt){const c=cut,G=X.G,me=G.me,t=c.t+=dt,P=grp.pint;S.place('pub',.9,0,.3,18.3);if(!me)return end();
  if(c.st<1&&t>CUT){c.st=1;face(c,1);if(c.b)c.b.root.visible=false;/* the lens goes down with the glass */shot({from:c.L(.88,1.52,1.34),to:c.L(.80,1.525,1.24),look:()=>c.L(.02,1.50-.105*sm((c.t-DOWN+.05)/.55),.12),dur:3.4,fov:30})}
  const r=me.root;r.position.copy(c.o);r.rotation.set(0,c.yaw,0);r.updateMatrixWorld(true);me.lk=null;
  // the hand goes to the glass, up it comes, back it goes, and down on the bar: the glass leads and the hand is closed on it all the way
  const got=sm((t-GRAB)/.5),up=sm((t-RAISE)/.62)*(1-sm((t-DOWN)/.5)),dr=sm((t-DRINK)/1.35),th=up*(.36+1.02*dr),hb=up*dr;me.rot('Spine',.06*got-.12*hb,0);me.rot('Neck',-.26*hb,0);me.rot('Head',-.16*hb,0);
  me.reach('L',REST,ELB,.12);RT.set(-1,0,0).applyQuaternion(r.quaternion);FW.set(0,0,1).applyQuaternion(r.quaternion);const q=atLips(me,th,v1,v2);G0.copy(P0).setY(P0.y+.072);r.localToWorld(G0);
  // out over the bar first and then in to the mouth, not through the scarf
  v3.lerpVectors(G0,v1,up).addScaledVector(FW,.10*Math.sin(Math.PI*up)).addScaledVector(RT,.03*Math.sin(Math.PI*up));GA.lerpVectors(UP,v2,up).normalize();const ov=sm((t-.06)/.34)*(1-got);if(ov>.01)me.reach('R',OVER,OVE,ov);if(got>.01){holdGlass(me,ik,v3,GA,RT,UP,FW,q,got,th);if(got>.55)closeOn(me)}
  c.gl.x=v3.x;c.gl.z=v3.z;v4.copy(v3).addScaledVector(GA,-.072);P.position.copy(grp.worldToLocal(v4));v5.copy(GA).applyQuaternion(qa.copy(r.quaternion).invert());P.quaternion.setFromUnitVectors(UP,v5);BAR.fill(P,1-sm((t-DRINK-.12)/(EMPTY-DRINK-.12)),Math.acos(cl(GA.y,-1,1)),c.water);BAR.light(G.cam,1-sm(up*8));
  if(c.st<2&&t>SET-.06){c.st=2;S.tap();X.shake=Math.max(X.shake,.05)}
  // behind the bar: a hand comes off the tap, the other wipes the bar down, and then you get the look
  const b=c.b;if(b){const cu=sm((t-T1+.25)/.5),tap=1-sm((t-.75)/.7),wipe=sm((t-1.3)/.5)*(1-sm((t-3.2)/.4));b.hy=.30*cu;b.update(dt,v5.set(...c.L(0,1.64,0)),null);b.rot('Head',-.10-.07*cu+.025*Math.sin(t*2.3),0);
    hl.lerpVectors(HL,TAPH,tap);hr.copy(HR);hr.x-=wipe*.10*Math.sin(t*5.2);hr.z+=wipe*(.05+.045*Math.cos(t*5.2));b.reach('R',hr,PR2,.10+.25*wipe);b.reach('L',hl,PL2,.12+.75*tap);if(c.st===3&&t<c.T2-.5)b.tk=.3}
  for(const q of c.r){q.p.hy=(q.o===3?-.35:.30)*sm((t-2.3)/.7);sup(q,t,dt)}
  if(c.st<3&&t>T1){c.st=3;words(c.text);if(c.b)c.b.root.visible=true;let h=1.5;if(b){b.B.Head.getWorldPosition(v4);h=v4.y-c.o.y+.06}face(c,2);shot({from:c.L(-.54,h+.10,-.56),to:c.L(-.48,h+.08,-.44),look:c.L(-.10,h-.05,SZ),dur:7,fov:28})}
  if(t>c.T2)end()}
// out on the pavement again: somewhere a person can stand, looking along the street with room behind you for the camera
function outside(p){let ex=PL.x,ez=PL.z;for(const k of[1.75,1.4,2.2,1.1,.8]){const x=p.wx+p.nx*k,z=p.wz+p.nz*k;if(cell(x,z)===0){ex=x;ez=z;break}}let dx=p.nx,dz=p.nz;
  for(const s of[1,-1]){const fx=-p.nz*s*.94+p.nx*.34,fz=p.nx*s*.94+p.nz*.34;if(cell(ex-fx*1.4,ez-fz*1.4)!==2&&cell(ex-fx*2.8,ez-fz*2.8)!==2&&cell(ex+fx*2.5,ez+fz*2.5)!==2){dx=fx;dz=fz;break}}
  Object.assign(PL,{x:ex,z:ez,fy:undefined,yaw:Math.atan2(-dx,-dz),pitch:0,vx:0,vz:0,regen:0});setSeen()}
function end(){const c=cut,G=X.G;if(!c)return;cut=null;X.skip=null;shot(null);HUD.cine(false);if(dom)dom.classList.remove('on');grp.visible=false;if(c.b)c.b.root.visible=false;for(const q of c.r)q.p.root.visible=false;G.cast=c.was;G.scene.environmentIntensity=c.env;G.csm.lights[0].color.copy(c.col);G.csm.lights[0].intensity=c.int;
  const u=G.fin&&G.fin.mf&&G.fin.mf.uniforms;if(u){u.lens.value=c.lens;u.exposure.value=c.exp;G.fin.K=c.K}S.street(lead());X.hold=c.hold;PL.mode=c.mode;PL.safe=.6;for(const f of c.wait)if(f.state==='hold')f.state='chase';outside(c.p);
  if(c.water){PL.hp=Math.min(100,PL.hp+30);PL.st=Math.min(100,PL.st+30)}else{PL.hp=100;PL.st=100;/* counted when the glass is empty: scenes.js has a moment of its own for the first one, and it would talk over the film */SV.pints=(SV.pints||0)+1}if(c.three){tip=60;HUD.toast('Three in ten minutes. The pavement\u2019s moving.',1)}keep();save()}
/* ---------- no in here, son ---------- */
function away(p){const t=X.t;if(p.t!==undefined&&t-p.t<60||t-lastOut<240||fans.some(f=>f.team==='hibs'&&f.state==='chase')){HUD.toast(say(NO,'no'));S.tick();return}p.t=t;if(been()[p.id]!==2)been()[p.id]=1;
  // two of them fill the doorway, and one does the talking
  const y=H(PL.x,PL.z),sx=-p.nz,sz=p.nx,l=spawn('hibs',2,{at:[p.wx+p.nx*.6,p.wz+p.nz*.6],r:.4});if(!l.length){HUD.toast(say(NO,'no'));return}
  l.forEach((f,i)=>{f.x=p.wx+p.nx*(.55+i*.25)+sx*(i?-.5:.12);f.z=p.wz+p.nz*(.55+i*.25)+sz*(i?-.5:.12);f.state='hold';f.lost=0;f.yaw=Math.atan2(PL.x-f.x,PL.z-f.z)});const text=say(NO,'no');
  // you are stood a step back from it, facing them
  let bx=p.wx+p.nx*2.3,bz=p.wz+p.nz*2.3;if(cell(bx,bz)===2){bx=PL.x;bz=PL.z}Object.assign(PL,{x:bx,z:bz,vx:0,vz:0,yaw:Math.atan2(p.nx,p.nz),pitch:0});setSeen();
  const L=(n,d,h)=>[p.wx+p.nx*n+sx*d,y+h,p.wz+p.nz*n+sz*d];cut={p,t:0,no:1,hold:X.hold,st:0,l,T2:hold(text)+.3};X.hold=1;A_drop();HUD.cine(true);card(p.name,'Easter Road');words(text);S.tick();X.skip=()=>{if(cut&&cut.t>.35)out()};
  shot({from:L(3.9,.95,1.72),to:L(3.3,.75,1.68),look:L(.5,-.05,1.58),dur:99,fov:36})}
function out(){const c=cut;if(!c)return;cut=null;X.skip=null;shot(null);HUD.cine(false);if(dom)dom.classList.remove('on');X.hold=c.hold;lastOut=X.t;
  // and then they come out after you: it is about the football, and only that
  for(const f of c.l){f.state='chase';f.lost=0;f.cd=1.2+R()}if(c.l.length)S.alert(1,0)}
/* ---------- every frame ---------- */
// said once in a save, in the first quiet moment after you have been hurt: where health comes from. Held on screen long enough to read
const TELL='That\u2019ll no fix itself. Get a pint in a pub, or a pie or a fish supper from your Kit.';let tell=0,ouch=0;
export function tick(dt){const G=X.G;if(!G)return;if(!G.pubMarks){G.pubs=tally;G.pubMarks=marks;G.pubList=()=>pubs().map(p=>({name:p.name,real:p.real,board:p.s.n,x:+p.x.toFixed(1),z:+p.z.toFixed(1),wx:+p.wx.toFixed(1),wz:+p.wz.toFixed(1),id:p.id,area:p.area,cost:p.cost,down:p.down,st:p.st,cell:cell(p.x,p.z)}));G.pint=(i,o={})=>{const p=pubs()[i];if(!p)return null;if(o.skint)SV.quid=0;else if(o.quid!==undefined)SV.quid=o.quid;if(o.at){PL.x=p.x;PL.z=p.z}go(p);return p.name};G.pintAt=(p,text='',water=0)=>film({cost:4,area:'gorgie',wx:PL.x,wz:PL.z,nx:0,nz:1,...p},text||line(p,1),water,0);G.pubState=()=>({cut:cut&&{t:+cut.t.toFixed(2),no:!!cut.no,T2:+cut.T2.toFixed(2)},tip:+tip.toFixed(1),off:+(off-X.t).toFixed(0),drunk:drunk.length,tris:grp?grp.tris:0,made:grp&&grp.ms,ahead:pre&&{done:!!pre.done,n:pre.n,ms:+pre.ms.toFixed(1)},look:grp&&grp.look&&grp.look.kind,staff:man&&man.name,reg:regs.filter(r=>r&&r.root.visible).map(r=>r.name),words:dom?dom.lastChild.textContent:''})}
  if(cut){if(cut.no){const f=cut.l[0];if(f&&f.p&&cut.t<cut.T2-.4)f.p.tk=.3;if((cut.t+=dt)>cut.T2)out()}else roll(dt);return}
  ahead();
  if((scan-=dt)<0){scan=.6;const b=been();let nd=900,np=null;for(const p of pubs()){const dx=PL.x-p.x,dz=PL.z-p.z,d=dx*dx+dz*dz;if(d<nd){nd=d;np=p}if(!b[p.id]&&d<1600)b[p.id]=1}
    // whoever is on shift in the nearest pub is fetched before you reach the door; and nobody is served on a bike
    if(np){for(let i=0;i<(LITE?2:4);i++){const a=who(np,i);if(a)need(a)}if(G.fin&&G.r)BAR.ready(G.r,X.scene,X.cam,G.fin.a);if(BK.on&&nd<7&&X.t>bikeT){bikeT=X.t+25;HUD.toast('You cannae take the bike in. Hop off and try the door.')}}
    // from 12 m: the room itself (another pub only when it is clearly the nearer one)
    if(np&&nd<144&&!BK.on&&X.on&&!busy()&&(np.area!=='er'||sore(np))){const o=pre&&pre.p,far=o?Math.hypot(PL.x-o.x,PL.z-o.z):99;if(o===np)pre.off=pre.done;else if(!o||far>12||far>Math.sqrt(nd)+1.5)pre={p:np,g:lay(np),n:0,ms:0,off:0,done:0}}else if(pre&&!pre.done&&nd>=196)pre.off=1;
    if(PL.hp<80)ouch=1;if(tell>X.t)HUD.toast(TELL,1);else if(ouch&&PL.hp>0&&X.on&&!busy()){const o=SV.once||(SV.once={});if(!o.sair&&!fans.some(f=>f.state==='chase'&&f.team!=='hearts'&&f.d<16)){o.sair=1;tell=X.t+5;HUD.toast(TELL,1);save()}}}
  // three in ten minutes: you walk and aim a wee bit squint for a minute. Never in a boss fight, never in the last half minute of a job against the clock
  if(tip>0){tip-=dt;if(tip<=0)HUD.toast('Head\u2019s clear.');else if(X.on&&!X.boss&&!(X.job&&X.job.time<30)&&PL.down<=0){const k=Math.min(1,tip/6,(60-tip)/3)*(SV.set.shake?1:.35),t=X.t;
    PL.ky=(PL.ky||0)+dt*.13*k*(Math.sin(t*.83)+.5*Math.sin(t*1.9+1));PL.kp=(PL.kp||0)+dt*.07*k*Math.sin(t*1.13+.6);PL.yaw+=dt*.030*k*Math.sin(t*.47);PL.pitch=cl(PL.pitch+dt*.012*k*Math.sin(t*.71+2),-1.4,1.4)}}}
