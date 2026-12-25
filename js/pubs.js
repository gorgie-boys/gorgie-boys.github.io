/* Gorgie Boys: a pint.
   Walk up to the door of any pub in the city and the use key buys you one. A short film at the bar: it goes down in one, the glass comes down,
   whoever is serving says something dry, and you are back on the pavement with your health and your puff. It costs what a pint costs in that
   part of town. One per pub every five minutes; a third inside ten minutes and the pavement moves for a minute, and nobody will serve you.
   Beside Easter Road they take one look at the scarf. None of that stands between a hurt player and a pint: below full health, with the
   price of it in your pocket, every open door pours you one, every time, and it puts you back to full.
   The bar is one small set (two draw calls, under 1,500 triangles, no pictures), painted afresh for each pub, that is not made until the first pint is poured, and is kept out of sight
   high over your head the rest of the time. Football rivalry only in here: nothing else. */
import * as THREE from 'three';
import {PL,X,fans,cl,R} from './state.js';
import {W,H,MAT,cell,near as walls,go as go1} from './world.js';
import {T as TILE} from './tile.js';
import {Person,ready,need} from './people.js';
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
const SAY={
  any:['That didnae touch the sides.','Thirsty, were ye?','It\u2019s no a race, son. Well. It wis.','Ye\u2019ll be wantin\u2019 the glass back, aye.','Savour it, why don\u2019t ye.','Same again? No? Away ye go then.','Ah\u2019ve seen slower drains.',
    'Mind the step on yer way oot. Naebody ever does.','Ye\u2019ve paint on yer hands. Ah\u2019m no askin\u2019.','Dinnae tell me the score. Ah\u2019m recordin\u2019 it.','Wis that yer breakfast?','Nae rush. We shut in nine hours.',
    'Want a straw for the next yin?','First the day? Dinnae answer that.','That glass wis clean when ah gied ye it.','Aye, well. Better in than oot.','Ah pulled that slow, tae let it settle. Mair fool me.'],
  gorgie:['Maroon. Good lad. That yin wis poured wi\u2019 love.','The scarf\u2019s welcome. You, we\u2019ll see.','Up the Jambos. Noo get oot there and paint somethin\u2019.','Any Jambo pays full price in here. But it\u2019s poured kindly.',
    'Ma faither drank in here afore every game. Lost maist o\u2019 them. Came back anyway.','Tell them at the ground we\u2019re still open.','Derby day and ye\u2019ve time for wan? Aye. Correct.'],
  dalry:['Dalry Road. Hauf way tae the game and hauf way hame.','Ye can hear Tynecastle fae the door. Ye can hear it fae the cellar, some days.','Scarf\u2019s fine in here. It\u2019s the singin\u2019 we cannae staun.'],
  mile:['Seven pound. The castle\u2019s included in the view.','Ye\u2019re the first the day that\u2019s no asked where the castle is.','No, we dinnae dae a tartan yin.','That\u2019s the local price. Ye should see the ither yin.',
    'Folk have drunk on this street five hunner year. Naebody that fast.'],
  old:['Mind the close on yer way oot. It\u2019s steeper than it wis when ye came in.','Auld Toon prices, son. The stairs are free.','Burke and Hare drank roon\u2019 here. Tipped better an\u2019 aw.'],
  grass:['They used tae hang folk oot there. Service wis slower then.','The Grassmarket. Horse fair, gallows, stag nights. It\u2019s aye been rough.','Mind the cobbles. They\u2019ve had mair folk than the polis.'],
  george:['Seven pound. The glass is hand-polished, apparently.','We\u2019d normally ask ye tae sip it. In here.','Ye can keep the scarf on. This once.','That wis a craft pint. Ye were meant tae discuss it.'],
  rose:['Rose Street. There\u2019s a wheen mair doors tae try, if ye\u2019re daein\u2019 the lot.','Folk used tae dae the hale street, a hauf in every pub. Folk were harder.','Wan doon. Ye\u2019ll no manage the street at that rate. Or ye will. That\u2019s the worry.'],
  new:['New Toon. We haud the door for ye and charge ye for it.','That\u2019s six pound o\u2019 Georgian elegance ye just tanned.'],
  walk:['Ye\u2019re a long way doon the Walk in that scarf. Brave. Or lost.','Drink up and keep the heid doon. It\u2019s maistly green roon\u2019 here.','Maroon, on Leith Walk. Ah\u2019ll say this, son, ye\u2019re no shy.'],
  leith:['Leith wis its ain toon till nineteen-twenty. We\u2019re still no speakin\u2019 tae Edinburgh.','Ye ken ye\u2019re in Leith, in that scarf? Aye. Thought ye might no.'],
  er:['In that scarf? Aye, well. Ye look like ye need it. Wan, then oot.','Ah\u2019ll pour it. Ah\u2019ll no smile. Drink up and tak the scarf wi\u2019 ye.','Maroon, in here. Ye\u2019re hurt or ye\u2019re daft. Sit doon afore ye fa\u2019 doon.'],
  toll:['Tollcross. Five roads oot and ye still came in here.','The King\u2019s is roon\u2019 the corner if ye want a performance. That wis yin.']};
// on the name over their own door
const NAMED=[[/^Tynecastle Arms/,'Right colours, son. Nearest pint tae the pitch. We measured.'],[/Athletic Arms/,'The Diggers, tae you. Cried for the gravediggers ower the road. They drank fast an\u2019 aw.'],
  [/^Deacon Brodie/,'Cooncillor by day, burglar by night, wis Brodie. You, ah\u2019m no sure aboot either.'],[/World's End/,'This wis the edge o\u2019 the toon wance. Past the wall wis somebody else\u2019s problem.'],
  [/Last Drop/,'The Last Drop. Aye, like that. And like the ither thing, oot the windae.'],[/White Hart/,'Burns drank in here. He took his time ower it.'],
  [/^Greyfriars Bobby/,'The wee dug waited fourteen year. You couldnae wait fourteen seconds.'],[/^Sandy Bell/,'There\u2019s usually a fiddle goin\u2019. Ye finished that afore he\u2019d tuned up.'],
  [/^Abbotsford/,'Yon island bar\u2019s been here since nineteen-oh-two. So has him in the corner.'],[/Kenilworth/,'Cried efter a Walter Scott novel. Naebody in here\u2019s read it either.'],
  [/^Cafe Royal/,'Mind the tiles. They\u2019re worth mair than the street.'],[/^Guildford Arms/,'Look up, son. That ceilin\u2019 cost mair than yer hoose.'],
  [/^Bennets Bar/,'The actors fae the King\u2019s drink slower. They\u2019re paid tae.'],[/^Oxford Bar/,'Quiet in here. Folk come in tae think. Or tae look like it.'],
  [/^Sheep Heid/,'Auldest howff in the country. Skittles through the back, if ye\u2019ve the patience. Ye havenae.'],
  [/^Ryries/,'Ye\u2019ve a train tae catch? Naw? Then whit wis that?'],[/^Brass Monkey/,'Cauld enough oot there for ye, is it?'],[/Caley Sample Room/,'It\u2019s a sample room. That wis a gey big sample.'],
  [/Golden Rule/,'The golden rule in here: naebody mentions the derby till it\u2019s by.'],[/^Bow Bar/,'Three hunner whiskies on that gantry and ye had a pint.'],[/Jolly Judge/,'Ye found us, then. Maist folk walk by the close.'],
  [/Halfway House/,'Smallest pub in the toon. Ye\u2019ve been in it and oot it in wan breath.'],[/^Stratfords/,'Scarf, paint, thirst. Ye\u2019re the full set, son.']];
const NO=['No in here, son.','No in that scarf, pal. Gorgie\u2019s that way. A long way.','We\u2019re full. For you we\u2019re aye full.','Maroon? Naw. The door\u2019s ahint ye.'],
  SKINT=['Skint? Here. Cooncil juice. On the hoose.','Nae money, nae pint. Tap water\u2019s free. So\u2019s the advice: get a job.','Water. And ah\u2019m no pittin\u2019 ice in it.','Empty pockets on derby day. Here, drink that and think aboot it.'],
  LAST=['That\u2019s three in ten minutes. Ye\u2019re done, son. Away and get some air.','Three, and ah\u2019ve no finished wipin\u2019 the bar. That\u2019s yer lot.'],
  OFF=['Ah telt ye. Away and walk it aff.','No. Look at the state o\u2019 ye. Ten minutes and a roll, then we\u2019ll talk.'],FIGHT=['No wi\u2019 that lot at yer back. Sort it oot on the pavement.','Ah\u2019m no servin\u2019 a square go. Finish it ootside, then we\u2019ll see.'],SOON=['Ye were just in. Gie it five minutes. Gie me five minutes.','Again? Ah\u2019ve no washed yer glass yet.'];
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
const HAND=[['The Crooked Deacon',"Deacon Brodie's Tavern",2505,-1216,2529.01,-1217.09,.191,.982],['Greyfriars Boaby\u2019s Bar','Greyfriars Bobby',2622.05,-921.85,2621.78,-922.36,.888,-.460]];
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
  for(const p of list){const l=Math.hypot(p.nx,p.nz)||1;p.nx/=l;p.nz/=l;const f=()=>go(p);p.buy=[`${p.down?'Chap the shutters at':'A pint in'} ${p.name}  \u00a3${p.cost}`,f];p.use=p.area==='er'?[`Chance a pint in ${p.name}`,f]:p.buy;p.soon=[`${p.name}: ye were just in`,f]}
  wake();return list}
const been=()=>SV.pubs||(SV.pubs={});
// what the pause screen says
export const tally=()=>{let n=0;const b=been();for(const k in b)if(b[k]===2)n++;return`Pubs ${n} of ${PUBS.length}.`};
// the big map: a glass for every pub you have been in, an empty one for those you have only walked past
export function marks(add,labs){for(let i=labs.length-1;i>=0;i--)if(/^pub/.test(labs[i].k||'')){labs[i].e.remove();labs.splice(i,1)}css();const b=been(),[ox,oz]=TILE.o,here={};for(const p of pubs())here[p.id]=p;
  for(const k in b){const p=here[k],q=PUBS[k];if(!p&&!q)continue;const x=p?p.x:q[1]-ox,z=p?p.z:q[2]-oz,n=p?p.name:pubName(q[0]||'Public Bar').replace(/'/g,'\u2019');add(b[k]===2?n:'',x,z,1,b[k]===2?'pub':'pub by',b[k]===2?900:140)}}
/* ---------- at the door ---------- */
let cut=null,tip=0,off=0,scan=0,polis=null,grp=null,pint=null,man=null,reg=null,dom=null,styled=0,lastOut=-1e9,bikeT=0,cast=null,roomFor='';const last={},drunk=[];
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
export function near(){if(busy())return null;const t=X.t;for(const p of pubs()){const dx=PL.x-p.x,dz=PL.z-p.z;if(dx*dx+dz*dz<5.3)return sore(p)?p.buy:p.area!=='er'&&p.t!==undefined&&t-p.t<300?p.soon:p.use}return null}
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
/* ---------- the bar: one mesh, and a glass ---------- */
// colours are light, not paint: the game's own painted-wood material does the rest
const WOOD=[.060,.024,.015],WOOD2=[.115,.050,.027],BRASS=[.27,.17,.045],BRASS2=[.50,.34,.09],GLASSC=[.46,.52,.50],CREAM=[.62,.55,.40];
function geo(fill){const P=[],N=[],C=[],I=[];
  const quad=(a,b,c,d,n,lo,hi=lo)=>{const i=P.length/3;P.push(...a,...b,...c,...d);for(let k=0;k<4;k++)N.push(...n);C.push(...lo,...lo,...hi,...hi);I.push(i,i+1,i+2,i,i+2,i+3)};
  // a box: f says which faces (x X y Y z Z = left right bottom top back front)
  const box=(x0,x1,y0,y1,z0,z1,c,f='xXYzZ',c2=c)=>{if(f.includes('X'))quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],c,c2);if(f.includes('x'))quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],c,c2);
    if(f.includes('Z'))quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],c,c2);if(f.includes('z'))quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],c,c2);
    if(f.includes('Y'))quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],c2);if(f.includes('y'))quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],c)};
  // a round thing standing up, n sides, smooth; cap closes the top; inn turns it inside out
  const tube=(x,z,y0,y1,r0,r1,n,c,c2=c,cap=null,inn=0)=>{const i=P.length/3,s=inn?-1:1;for(let k=0;k<=n;k++){const a=k/n*6.2832,cx=Math.cos(a),cz=Math.sin(a);P.push(x+cx*r0,y0,z+cz*r0,x+cx*r1,y1,z+cz*r1);N.push(cx*s,0,cz*s,cx*s,0,cz*s);C.push(...c,...c2)}
    for(let k=0;k<n;k++){const a=i+k*2;if(inn)I.push(a,a+2,a+1,a+1,a+2,a+3);else I.push(a+2,a,a+1,a+2,a+1,a+3)}if(cap){const j=P.length/3;P.push(x,y1,z);N.push(0,1,0);C.push(...cap);for(let k=0;k<n;k++){const a=k/n*6.2832,cx=Math.cos(a),cz=Math.sin(a);P.push(x+cx*r1,y1,z+cz*r1);N.push(0,1,0);C.push(...cap)}for(let k=0;k<n;k++)I.push(j,j+1+(k+1)%n,j+1+k)}};
  fill({quad,box,tube});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();g.computeBoundingBox();return g}
// no two pubs are the same room: the paint, the cloth on the bar, what hangs by the window, and old beams where the town is old
const LOOKS=[{w:[.026,.046,.034],r:[.085,.012,.022]},{w:[.080,.019,.021],r:[.022,.046,.032]},{w:[.022,.031,.056],r:[.085,.012,.022]},{w:[.135,.100,.052],r:[.075,.012,.020]},{w:[.062,.036,.021],r:[.020,.036,.050]}];
function lookOf(p){let h=7;for(const c of p.real||p.name)h=(h*31+c.charCodeAt(0))>>>0;const old=/^(old|mile|grass)$/.test(p.area),own=/Tynecastle|Athletic Arms/.test(p.real),home=own||p.area==='gorgie'||p.area==='dalry',L=home?{w:[[.070,.012,.021],[.120,.092,.050],[.024,.042,.032]][own?0:h%3],r:[.085,.010,.020]}:old?{w:[.105,.098,.086],r:LOOKS[h%5].r}:LOOKS[h%5];
  return{w:L.w,r:L.r,beams:old,art:home?own||(h>>>2)%3!==1?0:3:1+(h>>>3)%3,h}}
// you stand at the middle of it, looking along +z at the gantry; your left is +x
function room({quad,box,tube},K){const A=2.7,B=-2.3,F=2.45,T=2.75,wall=K.w,up=wall.map(v=>v*.55),dado=[.050,.022,.014],dark=[.022,.012,.009];
  quad([-A,0,F],[A,0,F],[A,0,B],[-A,0,B],[0,1,0],[.050,.030,.019]);quad([-A,T,B],[A,T,B],[A,T,F],[-A,T,F],[0,-1,0],[.060,.044,.030]);
  // four walls: dark panelling to the dado, sixty years of smoke above it
  for(const[a,b,n]of[[[-A,B],[A,B],[0,0,1]],[[A,F],[-A,F],[0,0,-1]],[[-A,F],[-A,B],[1,0,0]],[[A,B],[A,F],[-1,0,0]]]){quad([a[0],0,a[1]],[b[0],0,b[1]],[b[0],1.05,b[1]],[a[0],1.05,a[1]],n,dark,dado);quad([a[0],1.05,a[1]],[b[0],1.05,b[1]],[b[0],T,b[1]],[a[0],T,a[1]],n,wall,up)}
  if(K.beams)for(const x of[-1.7,0,1.7])box(x-.09,x+.09,T-.19,T,B,F,dark,'xXy',[.045,.026,.017]);
  // the far wall: frosted window on the street with the day behind it, and the door you came in by
  const wx=A-.012;box(wx-.05,wx,1.02,2.20,-1.42,-.12,dark,'x',[.06,.03,.02]);for(const[z0,z1]of[[-1.36,-.80],[-.74,-.18]]){quad([wx-.052,1.08,z0],[wx-.052,1.08,z1],[wx-.052,1.60,z1],[wx-.052,1.60,z0],[-1,0,0],K.r.map(v=>v*.45),K.r.map(v=>v*1.1));quad([wx-.052,1.66,z0],[wx-.052,1.66,z1],[wx-.052,2.14,z1],[wx-.052,2.14,z0],[-1,0,0],[.50,.45,.31],[.74,.68,.50])}box(wx-.07,wx-.05,1.60,1.63,-1.40,-.14,BRASS,'xYy',BRASS2);
  box(wx-.04,wx,0,2.08,-2.22,-1.52,[.075,.030,.018],'x',[.11,.048,.026]);quad([wx-.042,1.15,-2.12],[wx-.042,1.15,-1.62],[wx-.042,1.92,-1.62],[wx-.042,1.92,-2.12],[-1,0,0],[.30,.27,.19],[.52,.47,.33]);box(wx-.07,wx-.04,.98,1.06,-1.60,-1.57,BRASS,'xzZ',BRASS2);
  // what hangs between the window and the gantry
  const fx=wx-.03,f0=.16,f1=.98;box(fx-.012,fx,1.34,2.06,f0,f1,[.30,.20,.05],'x',[.42,.29,.07]);
  if(K.art===0){for(let i=0;i<6;i++){const y=1.40+i*.10;quad([fx-.014,y,f0+.05],[fx-.014,y,f1-.05],[fx-.014,y+.10,f1-.05],[fx-.014,y+.10,f0+.05],[-1,0,0],i%2?[.80,.78,.72]:[.20,.016,.040],i%2?[.86,.84,.78]:[.26,.022,.052])}}
  else if(K.art===1){quad([fx-.014,1.40,f0+.05],[fx-.014,1.40,f1-.05],[fx-.014,2.00,f1-.05],[fx-.014,2.00,f0+.05],[-1,0,0],[.030,.038,.040],[.11,.12,.115]);for(const[y,a,b]of[[1.82,.14,.14],[1.66,.22,.22],[1.52,.17,.17]])quad([fx-.016,y,f0+a],[fx-.016,y,f1-b],[fx-.016,y+.05,f1-b],[fx-.016,y+.05,f0+a],[-1,0,0],[.40,.28,.07],[.52,.37,.10])}
  else if(K.art===2){quad([fx-.014,1.40,f0+.05],[fx-.014,1.40,f1-.05],[fx-.014,1.62,f1-.05],[fx-.014,1.62,f0+.05],[-1,0,0],[.030,.050,.030],[.070,.085,.040]);quad([fx-.014,1.62,f0+.05],[fx-.014,1.62,f1-.05],[fx-.014,1.74,f1-.05],[fx-.014,1.74,f0+.05],[-1,0,0],[.075,.070,.085],[.12,.105,.115]);quad([fx-.014,1.74,f0+.05],[fx-.014,1.74,f1-.05],[fx-.014,2.00,f1-.05],[fx-.014,2.00,f0+.05],[-1,0,0],[.40,.36,.30],[.26,.30,.36])}
  else{quad([fx-.014,1.40,f0+.05],[fx-.014,1.40,f1-.05],[fx-.014,2.00,f1-.05],[fx-.014,2.00,f0+.05],[-1,0,0],[.045,.022,.014]);const cy=1.70,cz=(f0+f1)/2;for(let k=0;k<12;k++){const a0=k/12*6.2832,a1=(k+1)/12*6.2832,c=k%2?[.62,.56,.42]:[.035,.035,.035],q=(a,r)=>[fx-.018,cy+Math.sin(a)*r,cz+Math.cos(a)*r];quad(q(a0,.04),q(a0,.25),q(a1,.25),q(a1,.04),[-1,0,0],c)}}
  // the counter, its top, and the brass rail for your foot
  box(-2.5,2.5,0,1.04,.30,.92,WOOD,'zxX',WOOD2);box(-2.55,2.55,1.04,1.10,.22,.96,[.045,.018,.012],'zZxXY',[.105,.044,.024]);for(let x=-2.2;x<2.3;x+=1.1)box(x-.5,x+.5,.2,.92,.29,.30,[.040,.015,.010],'z',[.09,.038,.021]);
  box(-2.4,2.4,.17,.205,.13,.165,BRASS,'zZY',BRASS2);for(let x=-2.2;x<2.3;x+=1.1)box(x-.015,x+.015,0,.19,.135,.30,BRASS,'xXz');
  // a bar towel under your glass, the drip tray, three taps with their badges, a mat or two
  box(-.62,.12,1.10,1.104,.28,.60,K.r,'Y');box(.34,.98,1.10,1.115,.60,.86,[.03,.03,.032],'zxXY',[.10,.10,.105]);for(const[x,z]of[[-1.42,.44],[1.52,.50],[-2.02,.62]])box(x-.047,x+.047,1.10,1.103,z-.047,z+.047,CREAM,'Y');
  [.46,.66,.86].forEach((x,i)=>{const c=[[.22,.02,.045],[.03,.03,.03],[.52,.46,.33]][i],c2=[[.32,.03,.06],[.07,.07,.07],[.74,.68,.52]][i];tube(x,.76,1.115,1.40,.017,.017,6,BRASS,BRASS2);box(x-.014,x+.014,1.385,1.415,.70,.78,BRASS,'xXYyzZ',BRASS2);tube(x,.705,1.33,1.39,.011,.011,5,BRASS);
    tube(x,.76,1.415,1.62,.014,.026,6,c,c2,[.5,.4,.2]);box(x-.034,x+.034,1.22,1.31,.735,.74,c2,'z',c)});
  // the gantry: a back counter with the till and the clean glasses, shelves between uprights, a mirror behind, the bottles, and a strip of light under the cornice
  box(-2.1,2.1,0,.98,1.95,F,WOOD,'zY',WOOD2);const mz=F-.02;quad([2.0,1.0,mz],[-2.0,1.0,mz],[-2.0,2.28,mz],[2.0,2.28,mz],[0,0,-1],[.030,.040,.044],[.105,.110,.105]);
  for(const x of[-1.3,0,1.3])quad([x+.15,2.03,mz-.004],[x-.15,2.03,mz-.004],[x-.03,2.24,mz-.004],[x+.03,2.24,mz-.004],[0,0,-1],[.55,.42,.22],[.16,.10,.05]);
  for(const x of[-2.05,-.68,.68,2.05])box(x-.04,x+.04,.98,2.36,2.10,F,WOOD,'zxX',WOOD2);box(-2.15,2.15,2.30,2.42,2.02,F,WOOD,'zyxX',WOOD2);for(const y of[1.38,1.78])box(-2.0,2.0,y,y+.03,2.14,F,WOOD2,'zYy');
  quad([-2.0,2.295,2.06],[2.0,2.295,2.06],[2.0,2.295,2.13],[-2.0,2.295,2.13],[0,-1,0],[1,.82,.52]);
  const BOT=[[[.016,.050,.022],[.040,.10,.045]],[[.12,.045,.011],[.23,.105,.024]],[[.19,.095,.022],[.30,.17,.045]],[[.016,.016,.018],[.05,.05,.055]],[[.16,.08,.018],[.27,.15,.04]],[[.14,.15,.145],[.26,.28,.27]]];
  let j=K.h%7;const bottle=(x,z,y)=>{const h=.20+((j*7)%5)*.018,r=.034+(j%3)*.004,c=BOT[(j*5+Math.floor(j/3))%6];j++;tube(x,z,y,y+h*.62,r,r,6,c[0],c[1]);tube(x,z,y+h*.62,y+h,r,.011,6,c[1],c[0]);
    quad([x+r*.6,y+h*.16,z-r-.002],[x-r*.6,y+h*.16,z-r-.002],[x-r*.6,y+h*.46,z-r-.002],[x+r*.6,y+h*.46,z-r-.002],[0,0,-1],j%4?CREAM:[.50,.10,.08],j%4?[.74,.68,.54]:[.60,.14,.10])};
  for(const y of[1.41,1.81])for(const b of[-1.84,-.48,.88])for(let k=0;k<4;k++)bottle(b+k*.32,2.27-(k%2)*.05,y);
  // back counter: the till with its wee screen, upturned glasses in a row, two bottles of something for the shandies
  box(-1.62,-1.30,.98,1.22,2.02,2.30,[.022,.022,.024],'zxXY',[.05,.05,.055]);quad([-1.34,1.24,2.03],[-1.58,1.24,2.03],[-1.58,1.40,2.10],[-1.34,1.40,2.10],[0,.4,-.9],[.20,.34,.44],[.34,.52,.62]);
  for(let k=0;k<6;k++)tube(.30+k*.105,2.10+(k%2)*.10,.98,1.125,.043,.031,6,GLASSC,[.62,.68,.66],[.40,.45,.44]);bottle(-.55,2.2,.98);bottle(-.86,2.14,.98);
  // three shades over the bar with the bulb showing under each
  for(const x of[-1.3,0,1.3]){tube(x,.62,2.02,2.24,.17,.035,8,[.80,.62,.34],[.16,.025,.04]);quad([x-.07,2.03,.55],[x+.07,2.03,.55],[x+.07,2.03,.69],[x-.07,2.03,.69],[0,-1,0],[1,.90,.62]);box(x-.006,x+.006,2.24,T,.614,.626,dark,'xXzZ')}
  // two stools, and somebody's glass left on the bar
  for(const x of[-1.25,1.45]){tube(x,-.10,.70,.745,.165,.175,8,[.075,.012,.020],[.11,.018,.03],[.13,.022,.036]);tube(x,-.10,.03,.70,.022,.022,4,[.10,.10,.10],[.22,.22,.22]);tube(x,-.10,0,.03,.19,.16,6,[.08,.08,.08],[.2,.2,.2],[.16,.16,.16])}
  tube(1.62,.52,1.10,1.252,.031,.044,6,GLASSC,[.66,.72,.70]);tube(1.62,.52,1.101,1.17,.029,.034,6,[.42,.21,.03],[.62,.36,.06],[.88,.84,.74])}
// a pint glass: the beer and its head come first so that they can be let down; then the glass above the beer, outside and in; the foot and the rim
const GH=.152,GN=8,rAt=y=>.031+.013*y/GH;let pv=null;
function glass({tube}){const n=GN;tube(0,0,.012,.13,rAt(.012),rAt(.13),n,[.50,.25,.03],[.74,.44,.07]);tube(0,0,.13,.146,rAt(.13),rAt(.146),n,[.86,.82,.72],[.93,.90,.82],[.95,.92,.85]);
  tube(0,0,.146,GH,rAt(.146)+.0025,rAt(GH)+.0025,n,[.56,.62,.60],[.70,.76,.74]);tube(0,0,.146,GH,rAt(.146),rAt(GH),n,[.30,.34,.33],[.44,.49,.48],null,1);
  tube(0,0,0,.012,rAt(0)+.003,rAt(.012)+.003,n,GLASSC,GLASSC,[.5,.55,.55]);tube(0,0,GH-.004,GH,rAt(GH)+.0035,rAt(GH)+.0035,n,[.8,.86,.86])}
// how full it is, 1 to 0, and how far it is tipped: what is left lies level and runs to the lip. Water has no head on it
function fill(k,water,tilt=0){const g=pint.geometry,p=g.attributes.position,c=g.attributes.color,n=GN,o=(n+1)*2,w0=o+o+1+n,w1=w0+o,lev=.012+(.13-.012)*k,tn=Math.tan(Math.min(tilt,1.45)),R0=rAt(GH),c0=Math.min(lev,GH-.006-tn*R0),hd=water?.001:.004+.012*Math.min(1,k*6);
  for(let i=0;i<=n;i++){const a=i/n*6.2832,cx=Math.cos(a),cz=Math.sin(a),y=k<.012?.012:cl(c0-tn*R0*cz,.012,GH-.006),y2=Math.min(GH-.004,y+hd),r=rAt(y),r2=rAt(y2);
    p.setXYZ(i*2+1,cx*r,y,cz*r);p.setXYZ(o+i*2,cx*r,y,cz*r);p.setXYZ(o+i*2+1,cx*r2,y2,cz*r2);if(i<n)p.setXYZ(o+o+1+i,cx*r2,y2,cz*r2);p.setXYZ(w0+i*2,cx*(r2+.0025),y2,cz*(r2+.0025));p.setXYZ(w1+i*2,cx*r2,y2,cz*r2)}
  p.setXYZ(o+o,0,k<.012?.013:cl(c0+hd,.013,GH-.004),0);p.needsUpdate=true;
  if(pv!==!!water){pv=!!water;const w=water?[[.46,.54,.58],[.62,.70,.74],[.70,.78,.80]]:[[.50,.25,.03],[.74,.44,.07],[.93,.90,.82]];for(let i=0;i<=n;i++){c.setXYZ(i*2,...w[0]);c.setXYZ(i*2+1,...w[1]);c.setXYZ(o+i*2,...(water?w[1]:[.86,.82,.72]));c.setXYZ(o+i*2+1,...w[2]);if(i<n)c.setXYZ(o+o+1+i,...w[2])}c.setXYZ(o+o,...w[2]);c.needsUpdate=true}}
function make(){grp=new THREE.Group();const m=new THREE.Mesh(new THREE.BufferGeometry(),MAT.paint);m.receiveShadow=true;m.castShadow=false;grp.add(m);grp.shell=m;pint=new THREE.Mesh(geo(glass),MAT.paint);pint.receiveShadow=false;pint.castShadow=true;pint.geometry.boundingSphere.radius=.3;pint.frustumCulled=false;grp.add(pint);
  grp.visible=false;grp.userData.keep=1;X.scene.add(grp)}
// the same four walls are painted again for each pub: one small mesh, made when you go in
function dress(p){const k=p.real||p.name;if(roomFor===k)return;roomFor=k;const m=grp.shell;m.geometry.dispose();m.geometry=geo(h=>room(h,lookOf(p)));grp.tris=(m.geometry.index.count+pint.geometry.index.count)/3}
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
const v1=V(),v2=V(),v3=V(),v4=V(),ax=V(),P0=V(-.25,1.106,.42),POLE=V(-.62,1.02,.12),HL=V(.27,1.128,.25),HR=V(-.25,1.128,.25),TAPH=V(-.38,1.57,.37),PL2=V(.85,1.05,-.25),PR2=V(-.85,1.05,-.25),hl=V(),hr=V(),T1=2.85,SZ=1.13;
// whoever is on shift: the same face for the same pub every day, in maroon if it is a Gorgie pub
const folk=()=>cast&&cast.length?cast:(cast=strangers());
function who(p,k){const l=folk();if(!l.length)return null;let h=7;for(const c of p.real||p.name)h=(h*31+c.charCodeAt(0))>>>0;return l[(h+k*5)%l.length]}
function staff(p){const l=folk();let n=who(p,0);if(!n)return null;if(!ready(n)){need(n);let h=l.indexOf(n);n=null;for(let i=1;i<l.length&&!n;i++)if(ready(l[(h+i)%l.length]))n=l[(h+i)%l.length];if(!n)return null}const team=p.area==='gorgie'?'hearts':null;
  if(man&&(man.name!==n||man.team!==team)){man.dispose();man=null}if(!man){man=new Person(n,team,X.scene,!!team);man.play('idle',.8)}man.root.visible=true;man.hy=0;return man}
// one regular at the far end, who was here before you and will be here after
function regular(p){const n=who(p,1);if(!n||!ready(n)||man&&n===man.name){if(n)need(n);if(reg)reg.root.visible=false;return null}if(reg&&reg.name!==n){reg.dispose();reg=null}if(!reg){reg=new Person(n,null,X.scene,false);reg.play('idle',.6)}reg.root.visible=true;return reg}
const lead=()=>X.hill?.12:X.inCastle?.25:/Road|Place|Walk|Princes|Street/.test(streetAt(PL.x,PL.z)||'')?.8:.5;
function film(p,text,water,three){const G=X.G;if(!grp)make();dress(p);const y=H(PL.x,PL.z)+140,s=W.sun||[.5,.7,.5],yaw=Math.atan2(s[2],-s[0])+.5,c=Math.cos(yaw),sn=Math.sin(yaw),L=(x,h,z)=>[PL.x+x*c+z*sn,y+h,PL.z-x*sn+z*c],sc=G.scene,li=G.csm.lights[0],u=G.fin&&G.fin.mf&&G.fin.mf.uniforms;
  grp.position.set(PL.x,y,PL.z);grp.rotation.y=yaw;grp.visible=true;grp.updateMatrixWorld(true);pv=null;fill(1,water,0);const b=staff(p),r=regular(p);if(b){b.root.position.set(...L(.08,0,SZ));b.root.rotation.set(0,yaw+Math.PI,0)}if(r){r.root.position.set(...L(2.22,0,-.98));r.root.rotation.set(0,yaw-1.2,0)}
  // those who were after you stand at the door till you come out
  const wait=fans.filter(f=>f.state==='chase'&&f.team!=='hearts');for(const f of wait)f.state='hold';
  cut={p,t:0,text,water,three,b,r,L,yaw,o:V(PL.x,y,PL.z),wait,hold:X.hold,mode:PL.mode,env:sc.environmentIntensity,col:li.color.clone(),int:li.intensity,st:0,T2:T1+hold(text),lens:u?u.lens.value:0,exp:u?u.exposure.value:0};A_drop();PL.mode='none';PL.vx=PL.vz=0;PL.safe=cut.T2+1;X.hold=1;
  // a room lit by its own lamps: the day is turned down, the light goes warm, and the eye is not allowed to open up as it does in a dark close
  sc.environmentIntensity=cut.env*.24;li.color.setRGB(1,.70,.42);li.intensity=cut.int*.50;if(u){u.lens.value=0;u.exposure.value=cut.exp*LIFT}S.street(0);HUD.cine(true);card(p.name,water?'Tap water':`A pint  \u00a3${p.cost}`);X.skip=()=>{if(cut&&cut.t>.35)end()};
  shot({from:L(-2.28,1.47,.20),to:L(-2.02,1.44,.34),look:L(.06,1.37,.64),dur:99,fov:42})}
const A_drop=()=>{X.sten=null;S.spray(false);PL.on=PL.was=false;PL.block=0},LIFT=1.12;
function roll(dt){const c=cut,G=X.G,me=G.me,t=c.t+=dt;S.place('pub',.5,0,.3,18.3);if(!me)return end();const r=me.root;r.position.copy(c.o);r.rotation.set(0,c.yaw,0);r.updateMatrixWorld(true);
  // up to the mouth, back it goes, and down on the bar
  const up=sm(t/.55)*(1-sm((t-2.15)/.45)),dr=sm((t-.6)/1.5),tilt=up*(.38+1.10*dr),hb=up*dr;me.rot('Spine',-.10*hb,0);me.rot('Neck',-.34*hb,0);me.rot('Head',-.22*hb,0);
  me.B.Head.getWorldPosition(v1);r.worldToLocal(v1);v1.y+=.045;v1.z+=.115;ax.set(0,Math.cos(tilt),-Math.sin(tilt));v2.copy(v1).addScaledVector(ax,-GH);v2.lerpVectors(P0,v2,up);pint.position.copy(v2);pint.rotation.x=-tilt;
  fill(1-sm((t-.72)/1.38),c.water,tilt);v3.copy(v2).addScaledVector(ax,.066);v3.x-=.088;v3.z-=.012;me.reach('R',v3,POLE,.42);
  if(c.st<1&&t>2.58){c.st=1;S.tap();X.shake=Math.max(X.shake,.07)}
  // behind the bar: a hand comes off the tap, the other wipes where your glass was, and then you get the look
  const b=c.b;if(b){const cu=sm((t-T1+.25)/.5),tap=1-sm((t-.5)/.7),wipe=sm((t-.9)/.5)*(1-sm((t-2.35)/.4));b.hy=.30*cu;b.update(dt,G.cam.position,null);b.rot('Head',-.10-.07*cu+.025*Math.sin(t*2.3),0);
    hr.lerpVectors(HR,TAPH,tap);hl.copy(HL);hl.x+=wipe*.10*Math.sin(t*5.2);hl.z+=wipe*(.05+.045*Math.cos(t*5.2));b.reach('L',hl,PL2,.10+.25*wipe);b.reach('R',hr,PR2,.12+.6*tap);if(c.st===2&&t<c.T2-.5)b.tk=.3}
  const q=c.r;if(q){q.hy=.45*sm((t-2.3)/.7);q.update(dt,G.cam.position,null)}
  if(c.st<2&&t>T1){c.st=2;words(c.text);let h=1.5;if(b){b.B.Head.getWorldPosition(v4);h=v4.y-c.o.y+.06}shot({from:c.L(-.50,h+.10,-.52),to:c.L(-.44,h+.08,-.40),look:c.L(-.10,h-.02,SZ),dur:99,fov:33})}
  if(t>c.T2)end()}
// out on the pavement again: somewhere a person can stand, looking along the street with room behind you for the camera
function outside(p){let ex=PL.x,ez=PL.z;for(const k of[1.75,1.4,2.2,1.1,.8]){const x=p.wx+p.nx*k,z=p.wz+p.nz*k;if(cell(x,z)===0){ex=x;ez=z;break}}let dx=p.nx,dz=p.nz;
  for(const s of[1,-1]){const fx=-p.nz*s*.94+p.nx*.34,fz=p.nx*s*.94+p.nz*.34;if(cell(ex-fx*1.4,ez-fz*1.4)!==2&&cell(ex-fx*2.8,ez-fz*2.8)!==2&&cell(ex+fx*2.5,ez+fz*2.5)!==2){dx=fx;dz=fz;break}}
  Object.assign(PL,{x:ex,z:ez,fy:undefined,yaw:Math.atan2(-dx,-dz),pitch:0,vx:0,vz:0,regen:0});setSeen()}
function end(){const c=cut,G=X.G;if(!c)return;cut=null;X.skip=null;shot(null);HUD.cine(false);if(dom)dom.classList.remove('on');grp.visible=false;if(c.b)c.b.root.visible=false;if(c.r)c.r.root.visible=false;G.scene.environmentIntensity=c.env;G.csm.lights[0].color.copy(c.col);G.csm.lights[0].intensity=c.int;
  const u=G.fin&&G.fin.mf&&G.fin.mf.uniforms;if(u){u.lens.value=c.lens;u.exposure.value=c.exp}S.street(lead());X.hold=c.hold;PL.mode=c.mode;PL.safe=.6;for(const f of c.wait)if(f.state==='hold')f.state='chase';outside(c.p);
  if(c.water){PL.hp=Math.min(100,PL.hp+15);PL.st=Math.min(100,PL.st+30)}else{PL.hp=100;PL.st=100;/* counted when the glass is empty: scenes.js has a moment of its own for the first one, and it would talk over the film */SV.pints=(SV.pints||0)+1}if(c.three){tip=60;HUD.toast('Three in ten minutes. The pavement\u2019s moving.',1)}keep();save()}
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
const TELL='Sair yin, that. Any pub door: a pint pits ye back tae full health.';let tell=0,ouch=0;
export function tick(dt){const G=X.G;if(!G)return;if(!G.pubMarks){G.pubs=tally;G.pubMarks=marks;G.pubList=()=>pubs().map(p=>({name:p.name,real:p.real,board:p.s.n,x:+p.x.toFixed(1),z:+p.z.toFixed(1),wx:+p.wx.toFixed(1),wz:+p.wz.toFixed(1),id:p.id,area:p.area,cost:p.cost,down:p.down,st:p.st,cell:cell(p.x,p.z)}));G.pint=(i,o={})=>{const p=pubs()[i];if(!p)return null;if(o.skint)SV.quid=0;else if(o.quid!==undefined)SV.quid=o.quid;if(o.at){PL.x=p.x;PL.z=p.z}go(p);return p.name};G.pubState=()=>({cut:cut&&{t:+cut.t.toFixed(2),no:!!cut.no,T2:+cut.T2.toFixed(2)},tip:+tip.toFixed(1),off:+(off-X.t).toFixed(0),drunk:drunk.length,tris:grp?grp.tris:0,staff:man&&man.name,reg:reg&&reg.root.visible&&reg.name,words:dom?dom.lastChild.textContent:''})}
  if(cut){if(cut.no){const f=cut.l[0];if(f&&f.p&&cut.t<cut.T2-.4)f.p.tk=.3;if((cut.t+=dt)>cut.T2)out()}else roll(dt);return}
  if((scan-=dt)<0){scan=.6;const b=been();let nd=900,np=null;for(const p of pubs()){const dx=PL.x-p.x,dz=PL.z-p.z,d=dx*dx+dz*dz;if(d<nd){nd=d;np=p}if(!b[p.id]&&d<1600)b[p.id]=1}
    // whoever is on shift in the nearest pub is fetched before you reach the door; and nobody is served on a bike
    if(np){const a=who(np,0),c=who(np,1);if(a)need(a);if(c)need(c);if(BK.on&&nd<7&&X.t>bikeT){bikeT=X.t+25;HUD.toast('Nae bikes at the bar. Hop aff and try the door.')}}
    if(PL.hp<80)ouch=1;if(tell>X.t)HUD.toast(TELL,1);else if(ouch&&!SV.pints&&PL.hp>0&&X.on&&!busy()){const o=SV.once||(SV.once={});if(!o.pint&&!fans.some(f=>f.state==='chase'&&f.team!=='hearts'&&f.d<16)){o.pint=1;tell=X.t+4;HUD.toast(TELL,1);save()}}}
  // three in ten minutes: you walk and aim a wee bit squint for a minute. Never in a boss fight, never in the last half minute of a job against the clock
  if(tip>0){tip-=dt;if(tip<=0)HUD.toast('Head\u2019s clear.');else if(X.on&&!X.boss&&!(X.job&&X.job.time<30)&&PL.down<=0){const k=Math.min(1,tip/6,(60-tip)/3)*(SV.set.shake?1:.35),t=X.t;
    PL.ky=(PL.ky||0)+dt*.13*k*(Math.sin(t*.83)+.5*Math.sin(t*1.9+1));PL.kp=(PL.kp||0)+dt*.07*k*Math.sin(t*1.13+.6);PL.yaw+=dt*.030*k*Math.sin(t*.47);PL.pitch=cl(PL.pitch+dt*.012*k*Math.sin(t*.71+2),-1.4,1.4)}}}
