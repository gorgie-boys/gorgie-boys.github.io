// Derby day outside Gorgie: the nearer the ground, the more of the folk on the pavement are Hearts support walking to the match. Once a second it sets how
// many of the new walking parties are supporters, from how far Tynecastle is. None in Leith or round Easter Road. In Gorgie itself match.js keeps the say.
import {ticks} from './plug.js';
import {PL,X} from './state.js';
import {T as TILE} from './tile.js';
import {day,faces} from './folk.js';

const TYN=[67,-51],ER=[4254,-2573],NONE=[0,0];      // the middle of each pitch in city metres
// [metres from Tynecastle, share of new walking parties]. A party of supporters is two to five (3.1 on average) and anybody else's is 1.3, and about three in
// ten of the people on a street are standing, not walking, so the share is well under what you see: .5 shows as half the street in maroon (what match.js gives
// Gorgie, held out to 400 m so there is no step where Dalry Road crosses its edge), .27 as one in three (the middle of Dalry Road), .097 as one in seven
// (Haymarket), .025 as one in twenty-five (the West End), .0075 as next to none (the Mound), and a stray pair anywhere else in town.
const RAMP=[[400,.5],[800,.27],[1150,.097],[1850,.025],[2600,.0075],[4000,.0035]];
let clk=0,was=null,kept=null,lk=null,leith=0;
// Leith Walk and everything north and east of it: 4_-5, 5_-5, 4_-6, 5_-6 and so on
const inLeith=k=>{const i=k.indexOf('_');if(i<1)return 0;const a=+k.slice(0,i),b=+k.slice(i+1);return a>=4&&b<=-5?1:0};
// the share for somebody standing at x,z (city metres) in district k
export function share(k,x,z){if(k!==lk){lk=k;leith=inLeith(k)}if(leith)return 0;
  const e=Math.hypot(x-ER[0],z-ER[1]);if(e<=1500)return 0;
  const d=Math.hypot(x-TYN[0],z-TYN[1]),n=RAMP.length;let s=RAMP[n-1][1];
  for(let i=0;i<n;i++)if(d<=RAMP[i][0]){s=i?RAMP[i-1][1]+(RAMP[i][1]-RAMP[i-1][1])*(d-RAMP[i-1][0])/(RAMP[i][0]-RAMP[i-1][0]):RAMP[0][1];break}
  return e<2000?s*(e-1500)/500:s}                                                 // thinning out over the last 500 m towards Easter Road, not a line on the pavement
// out of Gorgie without a page load: what match.js set there is put by for the way back, and none of it is left lying in the next district.
// (if whoever changed the district had match.js pack up after itself, there is nothing to put by: match.js starts afresh in Gorgie)
function leave(){if(day.gate||day.knot)kept={share:day.share,from:day.from,sing:day.sing,goal:day.goal,gate:day.gate,knot:day.knot,busy:X.busy};
  day.sing=0;day.goal=null;day.gate=null;day.knot=null;if(X.busy)X.busy=0;if(!X.job)X.floor=0}
function back(){const o=kept;kept=null;day.share=o.share;day.from=o.from;if(!day.gate)day.gate=o.gate;if(!day.knot)day.knot=o.knot;if(!day.goal)day.goal=o.goal;day.sing=day.knot?o.sing:0;if(!X.busy&&o.busy)X.busy=o.busy}
ticks.push(function derby(dt){if((clk-=dt)>0)return;clk=1;const T=TILE;if(!T||!T.k)return;const k=T.k;
  if(k==='0_0'){if(kept)back();was=k;return}                                      // Gorgie is match.js's
  if(was==='0_0')leave();was=k;
  const o=T.o||NONE;day.from=faces();day.share=share(k,PL.x+o[0],PL.z+o[1])});
