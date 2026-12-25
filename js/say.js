// What everybody on the street needs: is there a clear line between two spots, which ear a sound belongs in, and saying a line out loud.
import {PL,X,folk,cl,pick} from './state.js';
import {cell} from './world.js';
import {TALK} from './lines.js';
import {bubble} from './hud.js';
import * as S from './sound.js';
import {utter,opener,unread,own} from './heard.js';
export function clear(ax,az,bx,bz){const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.8);for(let i=1;i<n;i++)if(cell(ax+(bx-ax)*i/n,az+(bz-az)*i/n)===2)return false;return true}
export const pan=f=>{const a=Math.atan2(f.x-PL.x,f.z-PL.z)-PL.yaw-Math.PI;return cl(-Math.sin(a),-1,1)*.8};
const FIGHT=/^(hibs|celtic|hearts|flee|eck|big)$/,WHEN={folk:'f',bike:'k',shove:'s',down:'d',spit:'p',hibs:'r',celtic:'r',hearts:'m',flee:'x',police:'t',steward:'t',catch:'g',wave:'w',eck:'e',big:'b'};
// Somebody on the street speaks up. If he was ever recorded saying something that fits, that is what is heard, and the words over his head are the same. If not, or if all of it has been said lately, the written line is there to read, and stands alone
export function speak(f,kind,i=-1){const L=TALK[kind];if(!L)return;const fight=FIGHT.test(kind),pub=kind==='hearts'&&f.m;
  if(!fight||pub){if(X.talk&&i<0)return;const w=S.over();if(w>0&&i<0){if(w<2.2&&!f.hush){f.hush=1;setTimeout(()=>{f.hush=0;if(!f.gone)speak(f,kind)},w*1000+300)}return}}
  // round a pub door it can be any of them
  if(pub){i=-1;const l=folk.filter(q=>q.team==='hearts'&&Math.hypot(q.x-f.x,q.z-f.z)<3.2);if(l.length)f=pick(l)}
  const a=pan(f),g=cl(1.3-f.d/30,.1,1)*(fight&&!pub?.8:.5),h=i<0&&utter(f.name||f.p&&f.p.name,pub?'h':WHEN[kind],a,g,own(f));let t=h&&h.w,d=h?h.d:0;
  if(!h){const k=i<0?unread(L,pub?[0,3,4]:null):i;if(k>=0)[t,d]=opener('t_'+kind+'_'+k,L[k],a,g)}
  if(t){bubble(f,t,d&&Math.max(2,d+.8));if(f.p)f.p.tk=d||1+t.length*.045}
  // the job has had its words; now something of his own
  if(i>=0&&/^(hibs|celtic|steward)$/.test(kind))setTimeout(()=>{if(!f.gone&&f.state==='chase')speak(f,kind)},2800)}
// the guide on the tour bus, a cabbie: a written line, once in ten minutes
export function told(f,id,txt,hold){if(unread([txt])<0)return;const[t,d]=opener(id,txt,pan(f),.75*cl(1.3-f.d/30,.15,1));bubble(f,t,Math.max(hold,1.6+t.length*.05,d+1.2))}
