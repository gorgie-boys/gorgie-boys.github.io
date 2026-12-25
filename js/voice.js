// Fetches the voices: one small file for each person, only for whoever is about in this part of town, soonest needed first. And now and then two people near you are heard talking.
import * as S from './sound.js';
import {read} from './pix.js';
import {T as TILE} from './tile.js';
import {SV} from './save.js';
import {PL,X,fans,folk,cl,R} from './state.js';
import {code,cast,utter,free} from './heard.js';
import {pan,clear} from './say.js';
import {bubble} from './hud.js';
const D='snd/voice/',got={},off={},rest=t=>new Promise(r=>setTimeout(r,t));let map=null,busy=false,beat=0,quiet=8;
const get=f=>read(D+f);
// unpacked at the rate they were made at, which takes half the memory
async function open(f){const a=await(await get(f)).arrayBuffer();try{return await new OfflineAudioContext(1,1,map.rate).decodeAudioData(a.slice(0))}catch{return S.decode(a)}}
// browsers disagree by a few hundredths of a second about where an mp3 starts, so every file opens with a pip to measure from
function late(b){const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.3);let p=0,m=.1;for(let i=0;i<n;i++){const v=Math.abs(d[i]);if(v>m){m=v;p=i}}return p?p/b.sampleRate-map.pip:0}
// a person's files that are not here yet: the first, and those that came later and are listed under 'more'
const left=n=>[map.packs[n],...(map.more&&map.more[n]||[])].filter(p=>p&&!got[p.f]);
// whoever starts the story here, then everybody who comes near, then the rest of the story's people in this part of town. A file that would not come is tried again a minute later
const want=()=>{const a=(map.at[TILE.k]||[]).filter(n=>!map.after[n]||SV.done[map.after[n]]),near=[...fans.filter(f=>f.d<95),...folk.filter(f=>f.d<45)].filter(free).sort((p,q)=>p.d-q.d).map(f=>code(f.name||f.p.name));
  return[...new Set([...a.slice(0,1),...near,...a,...(/^(castle|[23]_-[123])$/.test(TILE.k)?['GD']:[]),'CB'])].filter(n=>left(n).length&&!(off[n]>Date.now()))};
async function add(n){for(const p of left(n)){const b=await open(p.f),o=late(b);S.voices(n,b,p.m.map(q=>q&&[q[0]+o,q[1]]));got[p.f]=1}}
async function fill(){if(busy||!S.ready()||!SV.set.voice||navigator.connection&&navigator.connection.saveData)return;busy=true;
  try{if(!map){await rest(1200);map=await(await get('map.json')).json();for(const n of map.at[TILE.k]||[])cast.add(n)}for(let n;n=want()[0];){try{await add(n)}catch(e){console.warn('voices:',n,e.message);off[n]=Date.now()+6e4;await rest(2000)}await rest(200)}}catch(e){console.warn('voices:',e.message);await rest(20000)}busy=false}
// somebody in front of you says something of his own accord, and whoever he is with may answer
const one=(f,...when)=>{for(const k of when){const h=utter(f.name,k,pan(f),.42*cl(1.25-f.d/14,.2,1));if(!h)continue;bubble(f,h.w,Math.max(2,h.d+.8));if(f.p)f.p.tk=h.d;return h}return null};
const ahead=f=>(PL.x-f.x)*Math.sin(PL.yaw)+(PL.z-f.z)*Math.cos(PL.yaw)>f.d*.74&&clear(PL.x,PL.z,f.x,f.z);
function chat(){if(!X.on||X.talk||X.shot||PL.down>0||S.over()>0||Math.hypot(PL.vx,PL.vz)>6||fans.some(f=>f.state==='chase'&&f.d<28)||--quiet>0)return;quiet=1;
  for(const f of folk.filter(f=>f.d>1.1&&f.d<12.5&&!f.gone&&!(f.fear>0)&&!f.hush&&ahead(f)).sort(()=>R()-.5)){const to=f.pal||f.grp&&f.grp.find(q=>q!==f),own=to||f.does==='phone'?'c':'o',h=one(f,...(f.post&&f.post.k==='steward'?['q','t',own]:f.team==='hearts'?['h',own]:[own]));if(!h)continue;
    quiet=10+Math.floor(R()*14);if(to&&!to.gone&&to.d<14&&to.name!==f.name&&!/\?$/.test(h.w)&&R()<.65)setTimeout(()=>{if(X.on&&!X.talk&&!to.gone)one(to,'a')},h.d*1000+250+R()*400);return}}
// safe to call after every pause
export function loadVoices(){fill();if(!beat)beat=setInterval(()=>{if(X.on){fill();chat()}},1000)}
