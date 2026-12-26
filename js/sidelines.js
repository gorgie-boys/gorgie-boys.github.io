// Side jobs: the words of the core kinds, and the people who give side jobs.
// Here: "Three places", a call from Auld Tam. Three clues, one after another; you find each place by reading the streets, with no marker on it.
import * as SD from './side.js';
import {SV} from './save.js';
import {T as TILE} from './tile.js';
import * as S from './sound.js';
import * as HUD from './hud.js';
import {X} from './state.js';
import {ticks} from './plug.js';

/* ---------- the places a clue can mean: every one of its spots counts ---------- */
const SHOPS={fast_food:'Salt and sauce',bakery:'Pies in the window',cafe:'A cup of tea',hairdresser:'Short back and sides',butcher:'Mince. Links. Round sausage',
  bookmaker:'Where the wages go',pub:'A pint',newsagent:'Papers and a pint of milk',convenience:'Milk, rolls, a lottery ticket',post_office:'A queue and a book of stamps',supermarket:'Trolleys'};
const short=n=>n.replace(/ Street$/,' St').replace(/ Road$/,' Rd').replace(/ Terrace$/,' Ter').replace(/ Place$/,' Pl').replace(/ Avenue$/,' Ave');
// (looked for a bit at a time, a yield between the bits, so that no one picture waits for all of it)
function*places(d){
  const o=[],by=(l,key,text,y,r)=>{const m=new Map();for(const p of l)if(p.street){const k=(p.kind||key)+'|'+p.street;(m.get(k)||m.set(k,[]).get(k)).push(p)}
    // (four of the same on one street is no clue at all)
    for(const[k,s]of m){const w=text(k.split('|')[0]);if(w&&s.length<4)o.push({type:key,street:s[0].street,text:w,spots:s.map(p=>[p.x,p.z]),look:{y,r,dir:s[0].nx===undefined?undefined:[s[0].nx,s[0].nz]}})}};
  by(d.shops,'shop',k=>SHOPS[k],2.2,7);yield;by(d.boxes,'box',()=>'Red, round, full of bills',1,3.4);by(d.stops,'stop',()=>'Where folk wait and moan',1.7,6);by(d.benches,'seat',()=>'A seat, if naebody\u2019s on it',.7,4);
  // where two named streets meet
  const st=d.streets.slice(0,24);let n=0;
  for(let i=0;i<st.length&&n<14;i++){yield;for(let j=i+1;j<st.length&&n<14;j++){let b=11,q=null;for(const p of st[i].p)for(const r of st[j].p){const k=Math.hypot(p[0]-r[0],p[1]-r[1]);if(k<b){b=k;q=[(p[0]+r[0])/2,(p[1]+r[1])/2]}}
    if(!q)continue;const s=[[7,7],[-7,7],[7,-7],[-7,-7]].map(([a,c])=>SD.safe(q[0]+a,q[1]+c,3)).filter(Boolean);if(!s.length)continue;n++;
    o.push({type:'corner',street:st[i].n,text:`Where ${short(st[i].n)} meets ${short(st[j].n)}`,whole:1,spots:s,wide:6,look:{y:2,r:9}})}}
  yield;
  // the ground, from outside it
  if(d.ground){const c=d.ground.c,s=[];for(let i=0;i<c.length;i+=2){const dx=c[i]-d.ground.x,dz=c[i+1]-d.ground.z,l=Math.hypot(dx,dz)||1,q=SD.safe(c[i]+dx/l*4,c[i+1]+dz/l*4,4);if(q)s.push(q)}
    if(s.length)o.push({type:'ground',street:'the ground',text:TILE.k==='0_0'?'You\u2019ve sung in it. Stand outside it':'No our ground. Stand outside it',whole:1,spots:s,wide:6,look:{y:4,r:14}})}
  return o}

// the district's places, found while you walk about: a bit every few frames, and all that is left at once if the phone goes before that
let PL9=null;
function warm(whole){
  if(!PL9||PL9.k!==SD.area())PL9={k:SD.area(),g:places(SD.D()),l:null};
  while(!PL9.l){const r=PL9.g.next();if(r.done)PL9.l=r.value;if(!whole)break}return PL9.l}
let wt=0;
if(SD.LIVE)ticks.push(function clues(dt){
  // (nothing to look for while the kind is switched off)
  if(!SD.LL('clues','slow0').length||PL9&&PL9.k===SD.area()&&PL9.l||!X.on||X.job||X.talk||X.shot||!(X.test||SV.done.shutter)){wt=0;return}
  if((wt+=dt)>6){wt-=.1;warm()}});
// the next place from where you will be standing: another sort of thing on another street if there is one, 60 to 350 m on foot
function pick(all,got,at,rnd){
  const l=all.map(p=>[rnd(),p]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  for(const hard of[1,0])for(const p of l){
    if(got.some(g=>g.p===p||hard&&(g.p.type===p.type||g.p.street===p.street)))continue;
    if(p.spots.some(s=>Math.hypot(s[0]-at[0],s[1]-at[1])<45))continue;let b=null,w=350;
    for(const s of p.spots){if(Math.hypot(s[0]-at[0],s[1]-at[1])>300)continue;const m=SD.reach(at,s,350);if(m<w){w=m;b=s}}
    if(b&&w>=60)return{p,type:p.type,street:p.street,text:p.whole?p.text:`${p.text}. ${short(p.street)}`,spots:p.spots,wide:p.wide||5,look:p.look,s:b,w}}
  return null}

SD.kind('clues',{
  form:'call',who:'tam',title:'Three places',pay:10,way:0,
  // the first of the three; the other two are looked for one at a time while you are on your way (see tick)
  plan(d,rnd,spot){
    const all=warm(1),at=SD.safe(spot.x,spot.z,14);if(!at)return null;const a=pick(all,[],at,rnd);if(!a)return null;
    if(all.filter(p=>p!==a.p&&p.spots.some(s=>{const k=Math.hypot(s[0]-a.s[0],s[1]-a.s[1]);return k>45&&k<250})).length<4)return null;
    return{n:3,list:[a],more:p=>{const f=pick(all,p.list,p.list[p.list.length-1].s,rnd);f?p.list.push(f):p.n=p.list.length}}},
  // one look at the first of them, and then you are on your own
  look:p=>eye(p.list[0],'[He shows you it. For one second.]'),
  close:p=>eye(p.list[p.list.length-1]),
  begin(J,p){J.i=0;J.free=1;J.time=30;J.nx=1;ask(J,p)},
  tick(J,dt){
    const p=J.plan;if(p.list.length<p.n&&(J.nx-=dt)<0){J.nx=1;p.more(p);return}
    const c=p.list[J.i];if(!c||J.found)return;J.age+=dt;let d=1e9;for(const s of c.spots){const k=SD.dist(s[0],s[1]);if(k<d)d=k}
    J.part=d<60?Math.max(.06,1-d/60):0;
    if(d<15&&!J.warm){J.warm=1;S.tick();HUD.toast('Warm.',1)}else if(d>26)J.warm=0;
    if(d<c.wide){found(J,p,c);return}
    // nobody is left stuck: after a while, a marker that is only nearly right
    if(J.age>c.lost&&!J.t.length){J.free=0;const a=J.i*2.1+c.s[0];SD.mark(J,c.s[0]+Math.cos(a)*14,c.s[1]+Math.sin(a)*14,'About here');S.pick();J.hint='He\u2019s put a mark on it. Near enough.'}
    // and after a while longer, the place itself
    else if(J.age>c.lost+30&&!J.sure&&J.t.length){J.sure=1;J.t.length=0;SD.mark(J,c.s[0],c.s[1],'Here');S.pick();J.hint='Go and stand on it.'}},
  words:{
    offer0:['It\u2019s me. I\u2019ve three places for ye.','I\u2019ll no say where. I\u2019ll say near enough.','Read the street names, son. That\u2019s whit they\u2019re for.'],
    offer1:['Right, clever clogs, three clues and three places. And nae asking the polis.','There\u2019s nae marks on yer map. Dinnae phone me tae say there\u2019s nae marks on yer map.','I did it in an hour in 1986, and I\u2019d a bad knee.'],
    found0:['That\u2019s the one. Aye, well done. Sit doon a minute if ye want.','Aye, that\u2019s it. I used tae meet ma wife there.'],
    found1:['That\u2019s two. Yer granny would be proud.','There ye go. See that? That used tae be a cinema. I think they aw used tae be cinemas.'],
    win0:'Took ye long enough. I\u2019ve had ma tea.',win1:'There\u2019s nothing there, son. But ye\u2019ve been roon the streets, and ye ken them noo.',
    slow0:'Ye got there in the end, that\u2019s the main thing.'}});
// (a clue's place, as the camera sees it)
const eye=(c,note)=>{const s=c.s;return SD.at(s[0],s[1],{...c.look,h:.7,fov:42,note})};
function ask(J,p){const c=p.list[J.i];J.found=0;J.warm=0;J.sure=0;J.age=0;J.t.length=0;c.lost=45+c.w/3.2;J.time+=100+c.w/2.2;J.line=`${J.i+1} of ${p.n}. ${c.text}`;J.late='Tam\u2019s away hame.';
  J.hint=J.i?'Read the street names. Warm means you\u2019re close.':'Find it and stand at it. Read the street names. No marker.'}
function found(J,p,c){
  S.good();J.t.length=0;J.part=0;J.hint='';if(J.i>=p.n-1){const n=(SV.side.n.clues||0)%2;SD.done(J,{pay:J.free?12:10,line:SD.L('clues',J.free?'win'+n:'slow0',null,0),who:'tam'});return}
  // his word on it, over the place itself
  J.found=1;J.hold=1;const l=SD.L('clues','found'+Math.min(J.i,1),null,SV.side.n.clues||0),t=eye(c),next=()=>{if(SD.J()!==J)return;J.hold=0;J.i++;ask(J,p);HUD.toast(J.line,1)};
  SD.say('tam','sd_clues_found',[l],{far:1,beats:k=>[k.L(0,'me',{cut:[.35,'at',t]})],end:next})}
