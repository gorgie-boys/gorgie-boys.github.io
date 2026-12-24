// Real recordings, each where it belongs: pipes on the Royal Mile and by the Waverley Steps, talk spilling out of the pubs, birds in the parks,
// trains by the railway, a can blowing down a close. Nothing is fetched until you come near it.
import * as S from './sound.js';
import {W,H} from './world.js';
import {T as TILE} from './tile.js';
import {PL,X,R} from './state.js';
import {pan} from './crew.js';
// where the pipers stand, in city metres, just out of sight up a close and down the steps
const PIPES=[[2558,-1226],[2744,-1518]];
let pubs,rail,at='',train=25,tin=30;
function survey(){at=TILE.k;pubs=W.shopf.filter(s=>s.sr===7&&!s.closed).map(s=>{const p=s.P((s.a+s.z)/2,0,.4);return{x:p[0],z:p[2]}});rail=[];for(const r of W.map.rails||[]){if(r.k==='tram')continue;for(let i=0;i<r.l.length;i+=2)rail.push({x:r.l[i],z:r.l[i+1]})}}
const near=(l,m)=>{let b=null,d=m;for(const p of l){const q=Math.hypot(p.x-PL.x,p.z-PL.z);if(q<d){d=q;b=p}}return b&&[b,d]};
export function tickPlaces(dt,close){if(!S.ready()||navigator.connection&&navigator.connection.saveData)return;if(at!==TILE.k)survey();
  const inn=!!W.room;S.place('kirk',inn?.55:0,0,.2,18.2);
  // green round about you: more of it, more birds
  let g=0;if(!inn)for(let i=0;i<8;i++){const a=i*.785,d=i%2?16:7;if(W.turf(PL.x+Math.cos(a)*d,PL.z+Math.sin(a)*d))g++}S.place('meadows',inn?0:Math.max(X.hill?.30:0,g>2?.05*g:0),0,.2,30.2);
  const p=!inn&&near(pubs,22);S.place('pub',p?.34*(1-p[1]/22)**1.6:0,p?pan(p[0])*.8:0,.2,22.2);
  const o=TILE.o,q=!inn&&!X.boss&&near(PIPES.map(p=>({x:p[0]-o[0],z:p[1]-o[1]})),130);S.place('piper',q?.55*(1-q[1]/130)**2:0,q?pan(q[0])*.8:0,.2,41.55);
  if(inn)return;
  if((train-=dt)<0){const r=near(rail,150);if(!r)train=8;else train=S.once('train',.42*(1-r[1]/170),pan(r[0])*.7)?70+R()*90:2}
  if((tin-=dt)<0)tin=close&&S.once('tin',.20,R()*1.4-.7,.95+R()*.1,.3)?60+R()*80:5}
