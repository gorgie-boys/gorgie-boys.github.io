// What everybody on the street needs: is there a clear line between two spots, which ear a sound belongs in, and saying a line out loud.
import {PL,cl,R} from './state.js';
import {cell} from './world.js';
import {TALK} from './lines.js';
import {bubble} from './hud.js';
import * as S from './sound.js';
export function clear(ax,az,bx,bz){const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.8);for(let i=1;i<n;i++)if(cell(ax+(bx-ax)*i/n,az+(bz-az)*i/n)===2)return false;return true}
export const pan=f=>{const a=Math.atan2(f.x-PL.x,f.z-PL.z)-PL.yaw-Math.PI;return cl(-Math.sin(a),-1,1)*.8};
export function speak(f,kind,i=-1){const L=TALK[kind];if(!L)return;if(i<0)i=Math.floor(R()*L.length);bubble(f,L[i]);if(f.p)f.p.tk=1+L[i].length*.045;const g=.16*cl(1.3-f.d/30,.1,1);const id='t_'+kind+'_'+i,who=f.name||f.p&&f.p.name;if(!(who&&S.say(id+'|'+who,pan(f),g*3))&&!S.say(id,pan(f),g*3))S.shout(pan(f),g,f.p?f.p.g.scale.x*100:1,f.d)}
