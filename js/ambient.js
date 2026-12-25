// Real recordings, each where it belongs: pipes on the Royal Mile and by the Waverley Steps, talk spilling out of the pubs, open air in the parks
// and on the hill, once in a long while a train by the railway. Nothing is fetched until you come near it.
import * as S from './sound.js';
import {W,footY,cell} from './world.js';
import {T as TILE} from './tile.js';
import {PL,X,R,fans} from './state.js';
import {pan} from './crew.js';
import {stepsPerM} from './body.js';
import {M} from './hud.js';
import {ticks,always} from './plug.js';
// where the pipers stand, in city metres, just out of sight up a close and down the steps
const PIPES=[[2559.7,-1219.5],[2744,-1518]];
let pubs,rail,at='',train=100+R()*80,gu=R()*99;
function survey(){at=TILE.k;pubs=W.shopf.filter(s=>s.sr===7&&!s.closed).map(s=>{const p=s.P((s.a+s.z)/2,0,.4);return{x:p[0],z:p[2]}});rail=[];for(const r of W.map.rails||[]){if(r.k==='tram')continue;for(let i=0;i<r.l.length;i+=2)rail.push({x:r.l[i],z:r.l[i+1]})}}
const near=(l,m)=>{let b=null,d=m;for(const p of l){const q=Math.hypot(p.x-PL.x,p.z-PL.z);if(q<d){d=q;b=p}}return b&&[b,d]};
const green=p=>!!W.turf&&W.turf(p.x,p.z)>.5;
// close: between the walls of a close
export function tickPlaces(dt,close=false){if(!S.ready())return;const inn=!!W.room;S.narrow(close&&!inn);S.lawn(!inn&&green(PL));
  // the wind on the hill: from a stir at the foot to a real blow at 250 metres, in gusts that never come round the same. The Castle has a little of it
  gu+=dt;S.breeze(inn?0:(X.hill?.05+.13*Math.min(1,Math.max(0,(footY(PL.x,PL.z)-45)/205)):X.inCastle?.045:0)*(1+.3*Math.sin(gu*.41)+.25*Math.sin(gu*1.13+2)));
  if(navigator.connection&&navigator.connection.saveData)return;if(at!==TILE.k)survey();
  S.place('kirk',inn?.55:0,0,.2,18.2);
  // grass nearly all round you, not just a strip with a tree on it: the quiet of a park, folk and the town a long way off
  let g=0;if(!inn)for(let i=0;i<8;i++){const a=i*.785,d=i%2?16:7;if(W.turf(PL.x+Math.cos(a)*d,PL.z+Math.sin(a)*d))g++}S.place('meadows',inn?0:X.hill?.24:g>5?.05*(g-3):0,0,.3,18.5);
  const p=!inn&&near(pubs,30);S.place('pub',p?.42*(1-p[1]/30)**1.6:0,p?pan(p[0])*.8:0,.3,18.3);
  const o=TILE.o,q=!inn&&!X.boss&&near(PIPES.map(p=>({x:p[0]-o[0],z:p[1]-o[1]})),170);S.place('piper',q?.55*(1-q[1]/170)**2:0,q?pan(q[0])*.8:0,.2,41.55);
  if(inn)return;
  if((train-=dt)<0){const r=near(rail,110);if(!r)train=15;else train=S.once('train',.28*(1-r[1]/130),pan(r[0])*.7)?240+R()*240:2}}
// whoever is after you is heard running: the three nearest, every step where he is and on what he runs on
const under=f=>X.hill?'grass':X.inCastle?'sett':cell(f.x,f.z)===1?/^(castle|[2-3]_-[0-3])$/.test(TILE.k)?'sett':'road':green(f)?'grass':'slab';
ticks.push(function feet(dt){if(W.room||PL.down>0)return;
  for(const f of fans.filter(f=>f.state==='chase'&&f.tg===PL&&f.d<14&&f.v>1.5).sort((a,b)=>a.d-b.d).slice(0,3)){
    f.sf=(f.sf||0)+f.v*dt*stepsPerM(f.v);if(f.sf<1)continue;f.sf%=1;S.foot(pan(f),1-f.d/20,under(f))}});
// a scene opens on a beat of the drum. And back at the title after a game the sound comes up again, without the pub or the piper you left standing
let staged=false,titled=false;
always.push(function curtain(){const s=!!X.stage,t=M.on&&M.kind==='title';if(s&&!staged)S.sting(.8);staged=s;
  if(t&&!titled&&X.played){S.duck(1);S.breeze(0);for(const n of['kirk','meadows','pub','piper'])S.place(n,0)}titled=t});
