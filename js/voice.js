// The voices: small recordings, fetched once play has begun and only for the part of town you are in. Safe to call after every pause: it picks up what is still missing.
import * as S from './sound.js';
import {T as TILE} from './tile.js';
import {SV} from './save.js';
const D='snd/voice/',got={},rest=t=>new Promise(r=>setTimeout(r,t));let map=null,busy=false;
const get=async f=>{const r=await fetch(D+f);if(!r.ok)throw new Error(f+' '+r.status);return r};
// unpacked at the rate they were made at, which takes half the memory
async function open(f){const a=await(await get(f)).arrayBuffer();try{return await new OfflineAudioContext(1,1,map.rate).decodeAudioData(a.slice(0))}catch{return S.decode(a)}}
// browsers disagree by a few hundredths of a second about where an mp3 starts, so every file opens with a pip to measure from
function late(b){const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.3);let p=0,m=.1;for(let i=0;i<n;i++){const v=Math.abs(d[i]);if(v>m){m=v;p=i}}return p?p/b.sampleRate-map.pip:0}
// this part of town's story first, then the people in the street, then the rest of what is said here; some files only once the story has got that far
const want=()=>{const a=(map.at[TILE.k]||[]).filter(n=>!map.after[n]||SV.done[map.after[n]]);return[...a.slice(0,1),'street',...a.slice(1)].filter(n=>!got[n])};
async function add(n){const p=map.packs[n],b=await open(p.f),o=late(b),put=q=>[q[0]+o,...q.slice(1)],m={};for(const k in p.m)m[k]=p.m[k][0].length?p.m[k].map(put):put(p.m[k]);S.voices(b,m);got[n]=1}
export async function loadVoices(){if(busy||!S.ready()||!SV.set.voice||navigator.connection&&navigator.connection.saveData)return;busy=true;
  try{if(!map){await rest(1200);map=await(await get('map.json')).json()}for(const n of want()){await add(n);await rest(300)}}catch(e){console.warn('voices:',e.message)}busy=false}
