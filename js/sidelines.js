// Side jobs: the words of the core kinds, and the people who give side jobs.
// Here: "Three places", a call from Auld Tam. Three clues, one after another; you find each place by reading the streets, with no marker on it.
import * as SD from './side.js';
import {SV} from './save.js';
import {T as TILE} from './tile.js';
import * as S from './sound.js';
import * as HUD from './hud.js';

/* ---------- the places a clue can mean: every one of its spots counts ---------- */
const SHOPS={fast_food:'Salt and sauce',bakery:'Pies in the window',cafe:'A cup of tea',hairdresser:'Short back and sides',butcher:'Mince. Links. Round sausage',
  bookmaker:'Where the wages go',pub:'A pint',newsagent:'Papers and a pint of milk',convenience:'Milk, rolls, a lottery ticket',post_office:'A queue and a book of stamps',supermarket:'Trolleys'};
const short=n=>n.replace(/ Street$/,' St').replace(/ Road$/,' Rd').replace(/ Terrace$/,' Ter').replace(/ Place$/,' Pl').replace(/ Avenue$/,' Ave');
function places(d){
  const o=[],by=(l,key,text,y,r)=>{const m=new Map();for(const p of l)if(p.street){const k=(p.kind||key)+'|'+p.street;(m.get(k)||m.set(k,[]).get(k)).push(p)}
    // (four of the same on one street is no clue at all)
    for(const[k,s]of m){const w=text(k.split('|')[0]);if(w&&s.length<4)o.push({type:key,street:s[0].street,text:w,spots:s.map(p=>[p.x,p.z]),look:{y,r,dir:s[0].nx===undefined?undefined:[s[0].nx,s[0].nz]}})}};
  by(d.shops,'shop',k=>SHOPS[k],2.2,7);by(d.boxes,'box',()=>'Red, round, full of bills',1,3.4);by(d.stops,'stop',()=>'Where folk wait and moan',1.7,6);by(d.benches,'seat',()=>'A seat, if naebody\u2019s on it',.7,4);
  // where two named streets meet
  const st=d.streets.slice(0,24);let n=0;
  for(let i=0;i<st.length&&n<14;i++)for(let j=i+1;j<st.length&&n<14;j++){let b=11,q=null;for(const p of st[i].p)for(const r of st[j].p){const k=Math.hypot(p[0]-r[0],p[1]-r[1]);if(k<b){b=k;q=[(p[0]+r[0])/2,(p[1]+r[1])/2]}}
    if(!q)continue;const s=[[7,7],[-7,7],[7,-7],[-7,-7]].map(([a,c])=>SD.safe(q[0]+a,q[1]+c,3)).filter(Boolean);if(!s.length)continue;n++;
    o.push({type:'corner',street:st[i].n,text:`Where ${short(st[i].n)} meets ${short(st[j].n)}`,whole:1,spots:s,wide:6,look:{y:2,r:9}})}
  // the ground, from outside it
  if(d.ground){const c=d.ground.c,s=[];for(let i=0;i<c.length;i+=2){const dx=c[i]-d.ground.x,dz=c[i+1]-d.ground.z,l=Math.hypot(dx,dz)||1,q=SD.safe(c[i]+dx/l*4,c[i+1]+dz/l*4,4);if(q)s.push(q)}
    if(s.length)o.push({type:'ground',street:'the ground',text:TILE.k==='0_0'?'You\u2019ve sung in it. Stand outside it':'No our ground. Stand outside it',whole:1,spots:s,wide:6,look:{y:4,r:14}})}
  return o}

SD.kind('clues',{
  form:'call',who:'tam',title:'Three places',pay:10,way:0,
  plan(d,rnd,spot){
    const all=places(d),got=[];let at=SD.safe(spot.x,spot.z,14);if(!at)return null;
    for(let k=0;k<3;k++){const l=all.map(p=>[rnd(),p]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);let f=null;
      for(const hard of[1,0]){for(const p of l){if(got.some(g=>g.p===p||hard&&(g.p.type===p.type||g.p.street===p.street)))continue;
          if(p.spots.some(s=>Math.hypot(s[0]-at[0],s[1]-at[1])<45))continue;let b=null,w=350;for(const s of p.spots){if(Math.hypot(s[0]-at[0],s[1]-at[1])>300)continue;const m=SD.reach(at,s,350);if(m<w){w=m;b=s}}
          if(b&&w>=60){f={p,s:b,w};break}}if(f)break}
      if(!f)return null;got.push(f);at=f.s}
    return{n:3,list:got.map(g=>({type:g.p.type,street:g.p.street,text:g.p.whole?g.p.text:`${g.p.text}. ${short(g.p.street)}`,spots:g.p.spots,wide:g.p.wide||4,look:g.p.look,s:g.s,w:g.w}))}},
  // one look at the first of them, and then you are on your own
  look:p=>eye(p.list[0],'[He shows you it. For one second.]'),
  close:p=>eye(p.list[2]),
  begin(J,p){J.i=0;J.free=1;J.time=30;ask(J,p)},
  tick(J,dt){
    const p=J.plan,c=p.list[J.i];if(!c||J.found)return;J.age+=dt;let d=1e9;for(const s of c.spots){const k=SD.dist(s[0],s[1]);if(k<d)d=k}
    J.part=d<60?Math.max(.06,1-d/60):0;
    if(d<15&&!J.warm){J.warm=1;S.tick();HUD.toast('Warm.',1)}else if(d>26)J.warm=0;
    if(d<c.wide){found(J,p,c);return}
    // nobody is left stuck: after a while, a marker that is only nearly right
    if(J.age>c.lost&&!J.t.length){J.free=0;const a=J.i*2.1+c.s[0];SD.mark(J,c.s[0]+Math.cos(a)*14,c.s[1]+Math.sin(a)*14,'About here');S.pick()}},
  words:{
    offer0:['It\u2019s me. I\u2019ve three places for ye.','I\u2019ll no say where. I\u2019ll say near enough.','Read the street names, son. That\u2019s whit they\u2019re for.'],
    offer1:['Right, clever clogs. Three clues, three places.','Nae map, and nae asking a polis.','I did it in an hour. Wi\u2019 a bad knee. In \u201986.'],
    found0:['That\u2019s the one. Dinnae look so pleased.','Aye. Ye can read. Next yin.'],
    found1:['Two. Yer granny would be proud. Mine wasnae.','There ye go. That used tae be a cinema. Everything did.'],
    win0:'Took ye long enough. I\u2019ve had a pie, a pint and a wee sleep.',win1:'Whit did I leave there? Nothing. But ye ken the streets noo.',
    slow0:'Got there in the end. Like the number three bus.'}});
// (a clue's place, as the camera sees it)
const eye=(c,note)=>{const s=c.s;return SD.at(s[0],s[1],{...c.look,h:.7,fov:42,note})};
function ask(J,p){const c=p.list[J.i];J.found=0;J.warm=0;J.age=0;J.t.length=0;c.lost=45+c.w/3.2;J.time+=100+c.w/2.2;J.line=`${J.i+1} of 3. ${c.text}`;J.late='Tam\u2019s away hame.';
  if(J.i===0)J.hint='Read the street names. Tam is not one for maps.'}
function found(J,p,c){
  S.good();J.t.length=0;J.part=0;J.hint='';if(J.i===2){const n=(SV.side.n.clues||0)%2;SD.done(J,{pay:J.free?12:10,line:SD.L('clues',J.free?'win'+n:'slow0',null,0),who:'tam'});return}
  // his word on it, over the place itself
  J.found=1;J.hold=1;const l=SD.L('clues','found'+J.i,null,SV.side.n.clues||0),t=eye(c),next=()=>{if(SD.J()!==J)return;J.hold=0;J.i++;ask(J,p);HUD.toast(J.line,1)};
  SD.say('tam','sd_clues_found',[l],{far:1,beats:k=>[k.L(0,'me',{cut:[.35,'at',t]})],end:next})}
