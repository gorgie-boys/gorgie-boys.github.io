// The mix: the street steps back while somebody speaks, a heart thumps when you are nearly done, and the ground is heard from a street away behind the title.
// It works through what sound.js already hands out (ready, desk, start, crowdAt) and changes nothing in it. Nothing in the picture.
import {ticks,always} from './plug.js';
import * as S from './sound.js';
import {talking,M} from './hud.js';
import {PL,X} from './state.js';
import {SV} from './save.js';
const DIP=.66,   // what is left of the street and the traffic under a voice: a third comes off
  BED=.6,        // and behind the title, where it is only a bed
  IN=.04,        // going down: all but a fortieth of the way in 0.15 s, the time it takes to notice a voice included
  OUT=.2,        // coming back: nineteen twentieths of the way in 0.6 s
  HOLD=.35,      // a breath between two sentences does not bring the traffic back up; with OUT the street is back inside a second
  EAR=.08,       // of full scale, at the Voices slider's top: a line spoken within some 27 m is over it; a grunt, or a voice from farther off, is not
  LUB=.30,DUB=.21, // how hard the two thumps are; the terrace drum is .52
  LEAD=.09,      // a thump is handed over this long before it sounds, and never sooner
  FAR=.16;       // the ground from a street away: what match.js makes of seventy-five metres
// what the tests read; nothing in the game does
export const meter={low:0,f:1,ear:0,heard:0,beats:0,at:0,bpm:0,bed:0,open:0};
let A=null,G=null,ear=null,eb=null,hb=null,lub=null,dub=null,till=0,again=0,was=1,nt=0,ph=0,t0=0,per=1,open=0,ran=0,woke=0,bt=0;
const num=(v,d)=>typeof v==='number'&&v>=0?v:d,set=k=>num(SV.set&&SV.set[k],1);
// one thump, worked out once: a low note that falls as a struck skin does, starting and ending on nothing. The notes above it die first: they are what a
// laptop or a phone can play of it, and the ear puts the low one back under them. k: 0 the first of the pair, 1 the second, shorter and a shade higher
export function shape(sr,k){const len=k?.24:.30,n=Math.floor(sr*len),d=new Float32Array(n),f0=k?70:64,f1=k?54:48,tau=k?.040:.052,att=.012,end=.05;let p=0,m=1e-9;
  for(let i=0;i<n;i++){const t=i/sr;p+=6.2831853*(f1+(f0-f1)*Math.exp(-t/.06))/sr;
    const a=(t<att?.5-.5*Math.cos(Math.PI*t/att):Math.exp(-(t-att)/tau))*(t>len-end?.5-.5*Math.cos(Math.PI*(len-t)/end):1);
    d[i]=a*(Math.sin(p)+.6*Math.exp(-t/.04)*Math.sin(2*p)+.36*Math.exp(-t/.028)*Math.sin(3*p)+.18*Math.exp(-t/.02)*Math.sin(4*p));m=Math.max(m,Math.abs(d[i]))}
  for(let i=0;i<n;i++)d[i]*=(k?DUB:LUB)/m;d[0]=0;return d}
// 60 a minute at 40 health, 100 at none; the second thump follows the first a little sooner as it quickens
export const rate=hp=>100-Math.max(0,Math.min(40,hp)),gap=b=>.32-(b-60)*.0015;
// a thump at time t. A quick heart thumps a little tighter
export function thump(c,to,buf,t,b){const s=c.createBufferSource();s.buffer=buf;s.playbackRate.value=1+(b-60)*.0025;s.connect(to);s.start(t);return s}
// the desk is asked for once. Before the first key or tap there is none, and the answer is no. Two things are added to it: something that listens
// to the voice group and makes no sound itself, and one fader for the heart, into the music group, so the Music slider rules it
function desk(){if(A)return true;if(!S.ready())return false;const d=S.desk();if(!d||!d.A||!d.G||!d.G.world||!d.G.voice||!d.G.music)return false;A=d.A;G=d.G;
  try{const e=A.createAnalyser();if(e.getFloatTimeDomainData){e.fftSize=2048;eb=new Float32Array(2048);G.voice.connect(e);const z=A.createGain();z.gain.value=0;e.connect(z);z.connect(A.destination);ear=e;meter.ear=1}}catch(e){ear=null}
  try{const sr=A.sampleRate,mk=k=>{const d=shape(sr,k),b=A.createBuffer(1,d.length,sr);b.getChannelData(0).set(d);return b};lub=mk(0);dub=mk(1);hb=A.createGain();hb.gain.value=0;hb.connect(G.music)}catch(e){hb=null}
  return true}
// is there a voice in the air right now: the last twenty-fifth of a second of the voice group, every fourth point of it
function heard(){if(!ear)return false;const k=EAR*set('voice');if(!(k>0))return false;ear.getFloatTimeDomainData(eb);let n=0;for(let i=0;i<2048;i+=4){const v=eb[i];if((v>k||v<-k)&&++n>2)return true}return false}
// behind the title: the street as sound.js starts it and the ground a street away. A phone has been tapped at the door by the time the title is up, so
// there the sound may be started for it; on a computer nobody has pressed anything yet, the browser would stay silent, and nothing is asked of it.
// Whoever asked for a quiet start at the door is left in peace until he plays
function bed(dt){if(!(M.on&&M.kind==='title')||(bt-=dt)>0)return;bt=.5;
  if(!S.ready()){if(!woke){woke=1;let q=null;try{q=localStorage.getItem('gb-quiet')}catch(e){}if(window.LD&&window.LD.phone&&!(q&&q!=='0'&&q!=='false'))try{S.start()}catch(e){}}return}
  S.crowdAt(FAR);meter.bed++}
const hush=()=>{open=meter.open=0;nt=0;ph=0;if(hb)hb.gain.setTargetAtTime(0,A.currentTime,.03)};
// every frame, whatever is on the screen: while somebody speaks the street and the traffic are held a third down, and they come back when he has done.
// sound.js puts the street back to its slider whenever a setting is changed, so while it is held down it is asked for again five times a second
function scoreMix(dt){bed(dt);if(!desk()||A.state!=='running')return;const t=A.currentTime;
  // the heart is only wanted while the game itself is running: a menu, the map or a meeting card stops it
  if(open&&!ran)hush();ran=0;
  if(talking()||heard()){till=t+HOLD;meter.heard++}
  const f=M.on&&M.kind==='title'?BED:t<till?DIP:1,w=G.world.gain;
  if(f!==was){w.setTargetAtTime(set('street')*f,t,f<was?IN:OUT);was=meter.f=f;meter.low=f<1?1:0;again=t+.2}
  else if(f<1&&t>=again){again=t+.2;w.setTargetAtTime(set('street')*f,t,IN)}}
// every frame of play: under 40 health the next thump is handed over just before it is due. The moment you are safe, or flat on your back, or the
// Music slider is at nothing, no more are asked for and the fader is closed, quickly but not at a stroke, so nothing clicks
function scorePulse(){ran=1;const hp=PL.hp;
  if(!(hp<40&&hp>0&&!(PL.down>0)&&X.on&&set('music')>0)||!desk()||!hb||A.state!=='running'){if(open)hush();return}
  const t=A.currentTime;if(!open){open=meter.open=1;nt=0}
  if(!nt||nt<t-.3){nt=t+.05;ph=0}if(nt>t+LEAD)return;
  const at=nt>t+.01?nt:t+.01;
  if(!ph){const b=meter.bpm=rate(hp);per=60/b;t0=at;hb.gain.setTargetAtTime(1,t,.1);thump(A,hb,lub,at,b);nt=at+gap(b);ph=1;meter.at=at;meter.beats++}
  else{thump(A,hb,dub,at,meter.bpm);nt=t0+per;ph=0}}
always.push(scoreMix);ticks.push(scorePulse);
