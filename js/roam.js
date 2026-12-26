// The streets as the game goes by them, when blocks come and go (?ahead): W.map stays one list of what stands round about. A block that comes in brings its own shops, lamps, trees, stops,
// signals and doors, and takes out whatever the page had there; roads and paths are whole ones, each kept as long as any block it touches is here.
import {W} from './world.js';
import {square,plots,home} from './plots.js';
import {X,PL} from './state.js';
import {T,INDEX,CORE,off} from './tile.js';
import {later} from './people.js';
import * as K from './walk.js';
import {restreets,reflow} from './crew.js';
import {regraph} from './traffic.js';
const by=new Map();export const roam={rev:0,seen:0,now:'',log:[]};
const half=l=>{const i=(l.length>>2)*2;return l.length<6?[(l[0]+l[l.length-2])/2,(l[1]+l[l.length-1])/2]:[l[i],l[i+1]]};
const name=(r,k)=>k+(r.n||'')+'|'+(r.c||r.k||'')+'|'+r.l.length+'|'+[r.l[0]+T.o[0],r.l[1]+T.o[1],r.l[r.l.length-2]+T.o[0],r.l[r.l.length-1]+T.o[1]].map(v=>Math.round(v)).join();
const LONG=['roads','ways','rails'];
export function begin(){for(const k of LONG)for(const r of W.map[k]||[]){const n=name(r,k);if(!by.has(n))by.set(n,{k,r,at:new Set(['home'])})}roam.now=T.k}
const put=(o,k,f,add)=>{o[k]=(o[k]||[]).filter(f).concat(add)};
const outside=mine=>{const m=W.map,no=f=>q=>!mine(...f(q)),xy=q=>[q[0],q[1]],p=q=>[q.x,q.z];return[[m,'trees',no(xy)],[m,'lamps',no(xy)],[m,'stops',no(xy)],[m,'bars',no(q=>half(q.l))],[W,'sig',no(xy)],[W,'stopAt',no(p)],[W,'lampL',no(p)],[W,'doors',no(p)],[W,'shopf',no(q=>{const c=q.P((q.a+q.z)/2,0,0);return[c[0],c[2]]})]]};
const long=()=>{const o={roads:[],ways:[],rails:[]};for(const e of by.values())o[e.k].push(e.r);for(const k of LONG)W.map[k]=o[k]};
const away=(l,dx,dz)=>{for(let i=0;i<l.length;i+=2){l[i]+=dx;l[i+1]+=dz}return l};
export function*stand(n){const t=n.truth.town,{dx,dz}=n,mine=(x,z)=>x>=n.x0&&x<n.x1&&z>=n.z0&&z<n.z1,B=n.S.plot.n;
  for(const k of LONG)for(const r of t[k]){away(r.l,dx,dz);const q=name(r,k),e=by.get(q);e?e.at.add(n.id):by.set(q,{k,r,at:new Set([n.id])})}long();yield 1;
  for(const k of['trees','lamps','stops','sig'])for(const q of t[k]){q[0]+=dx;q[1]+=dz}for(const b of t.bars)away(b.l,dx,dz);for(const k of['stopAt','lampL','doors'])for(const q of t[k]){q.x+=dx;q.z+=dz}
  for(const q of t.shopf){const bx=q.bx+dx,bz=q.bz+dz,{dx:u,dz:v,nx,nz}=q;q.P=(s,y,o=0)=>[bx+u*s+nx*o,y,bz+v*s+nz*o]}for(const x of t.x){x[1]+=dx;x[2]+=dz;x[3]+=dx;x[4]+=dz}
  for(const[o,k,f]of outside(mine)){put(o,k,f,t[k]);yield 1}W.map.B=W.map.B.filter(b=>!b.off).concat(n.S.plot.hs);W.map.shops={...W.map.shops};for(const k in t.shops)W.map.shops[B+ +k]=t.shops[k];W.seats=null;yield 1;
  // (what is walked on is measured by the block's own stretches of road, as you come near)
  K.take(n.id,{roads:t.roads,ways:t.ways,x:t.x});yield 1;restreets(W.map);roam.rev++}
export function*drop(n){const id=n?n.id:'home',mine=n?(x,z)=>x>=n.x0&&x<n.x1&&z>=n.z0&&z<n.z1:(x,z)=>!plots.has(square(x,z).id);for(const[k,e]of by)if(e.at.delete(id)&&!e.at.size)by.delete(k);long();yield 1;
  for(const[o,k,f]of outside(mine)){put(o,k,f,[]);yield 1}W.map.B=W.map.B.filter(b=>!b.off&&!(n&&b.pl===id));W.seats=null;if(n){const B=n.S.plot.n;for(const k in W.map.shops)if(+k>=B&&+k<B+1e5)delete W.map.shops[k]}yield 1;
  if(n)K.forget(id);else{K.forget('');for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let i=0;i<4;i++)for(let j=0;j<3;j++){const k=a+'_'+b+':'+i+'_'+j;if(!plots.has(k))K.forget(k)}}yield 1;restreets(W.map);roam.rev++}
// the way round houses is worked out on a sheet of its own round you: a new one when you have gone a good way, never in the middle of a job or a fight
// The same with the lanes the traffic goes by
let fx=0,fz=0,fr=0,at=0,on=0;export function follow(){const t=performance.now();if(on||X.job||X.chased||W.room||roam.rev===0||!(Math.hypot(PL.x-fx,PL.z-fz)>120||fr!==roam.rev&&t-at>9000))return;fx=PL.x;fz=PL.z;fr=roam.rev;at=t;on=1;
  later((function*(){reflow();yield 1;restreets(W.map);yield 1;roam.lanes=yield*regraph();yield 1;roam.took=Math.round(performance.now()-t)})()).catch(e=>{roam.fail=String(e&&e.stack||e);console.error(e)}).then(()=>on=0)}
// which district you are in now: by the square you stand on, and only when you are a few metres inside it
export function district(){const q=square(PL.x,PL.z),p=plots.get(q.id);let k=p?p.k:home.on&&!q.a&&!q.b?roam.home:null;if(!k&&home.on)k=NAMED(q.a,q.b);if(!k||k===T.k)return null;const o=off(k),d=Math.min(PL.x-o[0]-(-425),o[0]+485-PL.x,PL.z-o[1]-(-335),o[1]+335-PL.z);return d>6?k:null}
let M=null;export const NAMED=(a,b)=>{if(!M){M=new Map();for(const k in INDEX)if(!INDEX[k].s)M.set(INDEX[k].o.join(),k)}return M.get([T.o[0]+a*910,T.o[1]+b*670].join())};
