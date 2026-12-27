// The streets as the game goes by them, when blocks come and go (?ahead): W.map stays one list of what stands round about. A block that comes in brings its own shops, lamps, trees, stops,
// signals and doors, and takes out whatever the page had there; roads and paths are whole ones, each kept as long as any block it touches is here.
import {W} from './world.js';
import {square,plots,home} from './plots.js';
import {X,PL} from './state.js';
import {T,INDEX,best} from './tile.js';
import {later} from './people.js';
import * as K from './walk.js';
import {restreets,reflow} from './crew.js';
import {GROUND,groundIs} from './stadium.js';
import {regraph} from './traffic.js';
import {reline,heartIs} from './tram.js';
import {castleStands,rockIn,rockAt} from './castle.js';
const by=new Map();export const roam={rev:0,seen:0,now:'',log:[]};
const half=l=>{const i=(l.length>>2)*2;return l.length<6?[(l[0]+l[l.length-2])/2,(l[1]+l[l.length-1])/2]:[l[i],l[i+1]]};
const name=(r,k)=>k+(r.n||'')+'|'+(r.c||r.k||'')+'|'+r.l.length+'|'+[r.l[0]+T.o[0],r.l[1]+T.o[1],r.l[r.l.length-2]+T.o[0],r.l[r.l.length-1]+T.o[1]].map(v=>Math.round(v)).join();
const LONG=['roads','ways','rails'];
// the football ground that is meant is the nearest one
const PITCH=new Map(),spot9=p=>Math.round(p.m[0]/9)+','+Math.round(p.m[1]/9),pitch=()=>{const h=GROUND.p;let b=h,d=h?Math.hypot(h.m[0]-PL.x,h.m[1]-PL.z)-60:1e9;for(const p of PITCH.values()){const e=Math.hypot(p.m[0]-PL.x,p.m[1]-PL.z);if(e<d&&p!==h){d=e;b=p}}if(b&&b!==h)groundIs(b)};
// (a block knows only the gates and the stands on its own ground: a ground's are those of all its blocks together)
const ways=(a,b)=>{if(!a||!b)return a||b;const L=b.L.filter(g=>!a.L.some(q=>Math.hypot((q.a[0]+q.b[0]-g.a[0]-g.b[0])/2,(q.a[1]+q.b[1]-g.a[1]-g.b[1])/2)<1.5)),B=[0,1,2,3].map(i=>Math[i%2?'max':'min'](a.box[i],b.box[i]));return L.length||B.some((v,i)=>Math.abs(v-a.box[i])>.1)?{...a,L:a.L.concat(L),box:B}:a};
export function begin(){if(GROUND.p)PITCH.set(spot9(GROUND.p),GROUND.p);for(const k of LONG)for(const r of W.map[k]||[]){const n=name(r,k);if(!by.has(n))by.set(n,{k,r,at:new Set(['home'])})}roam.now=T.k}
const put=(o,k,f,add)=>{o[k]=(o[k]||[]).filter(f).concat(add)};
const outside=mine=>{const m=W.map,no=f=>q=>!mine(...f(q)),xy=q=>[q[0],q[1]],p=q=>[q.x,q.z];return[[m,'trees',no(xy)],[m,'lamps',no(xy)],[m,'stops',no(xy)],[m,'bars',no(q=>half(q.l))],[W,'sig',no(xy)],[W,'stopAt',no(p)],[W,'halts',no(p)],[W,'lampL',no(p)],[W,'doors',no(p)],[W,'tied',no(p)],[W,'shopf',no(q=>{const c=q.P((q.a+q.z)/2,0,0);return[c[0],c[2]]})]]};
const long=()=>{const o={roads:[],ways:[],rails:[]};for(const e of by.values())o[e.k].push(e.r);for(const k of LONG)W.map[k]=o[k]};
const away=(l,dx,dz)=>{for(let i=0;i<l.length;i+=2){l[i]+=dx;l[i+1]+=dz}return l};
export function*stand(n){const t=n.truth.town,{dx,dz}=n,mine=(x,z)=>x>=n.x0&&x<n.x1&&z>=n.z0&&z<n.z1,B=n.S.plot.n;
  for(const k of LONG)for(const r of t[k]){away(r.l,dx,dz);const q=name(r,k),e=by.get(q);e?e.at.add(n.id):by.set(q,{k,r,at:new Set([n.id])})}long();yield 1;
  for(const k of['trees','lamps','stops','sig'])for(const q of t[k]){q[0]+=dx;q[1]+=dz}for(const b of t.bars)away(b.l,dx,dz);for(const k of['stopAt','halts','lampL','doors','tied'])for(const q of t[k]){q.x+=dx;q.z+=dz}
  for(const q of t.shopf){const bx=q.bx+dx,bz=q.bz+dz,{dx:u,dz:v,nx,nz}=q;q.P=(s,y,o=0)=>[bx+u*s+nx*o,y,bz+v*s+nz*o]}for(const x of t.x){x[1]+=dx;x[2]+=dz;x[3]+=dx;x[4]+=dz}
  for(const[o,k,f]of outside(mine)){put(o,k,f,t[k]);yield 1}W.map.B=W.map.B.filter(b=>!b.off).concat(n.S.plot.hs);W.map.shops={...W.map.shops};for(const k in t.shops)W.map.shops[B+ +k]=t.shops[k];W.seats=null;yield 1;
  // (what is walked on is measured by the block's own stretches of road, as you come near)
  if(t.castle)castleStands(t.castle);if(t.hill)W.hill||={};if(t.ground){const p=t.ground;p.m=[p.m[0]+dx,p.m[1]+dz];const q=spot9(p),w=PITCH.get(q);/* (a block knows the main stand only if it reaches it) */if(w){if(p.main)w.main=p.main;w.gates=ways(w.gates,p.gates)}else PITCH.set(q,p);pitch()}if(n.k==='castle'&&mine(399.4+dx,-59.6+dz))heartIs([399.4+dx,-59.6+dz]);K.take(n.id,{roads:t.roads,ways:t.ways,x:t.x});yield 1;restreets(W.map);roam.rev++}
export function*drop(n){const id=n?n.id:'home',mine=n?(x,z)=>x>=n.x0&&x<n.x1&&z>=n.z0&&z<n.z1:(x,z)=>!plots.has(square(x,z).id);for(const[k,e]of by)if(e.at.delete(id)&&!e.at.size)by.delete(k);long();yield 1;
  for(const[o,k,f]of outside(mine)){put(o,k,f,[]);yield 1}W.map.B=W.map.B.filter(b=>!b.off&&!(n&&b.pl===id));W.seats=null;if(n&&n.S){const B=n.S.plot.n;for(const k in W.map.shops)if(+k>=B&&+k<B+1e5)delete W.map.shops[k]}yield 1;
  if(n)K.forget(id);else{K.forget('');for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let i=0;i<4;i++)for(let j=0;j<3;j++){const k=a+'_'+b+':'+i+'_'+j;if(!plots.has(k))K.forget(k)}}if(rockIn(...(n?[n.x0,n.x1,n.z0,n.z1]:[-425,485,-335,335]))&&!(n===null&&plots.has(square(...rockAt()).id)))castleStands(null);yield 1;restreets(W.map);roam.rev++}
// the way round houses is worked out on a sheet of its own round you: a new one when you have gone a good way, in the middle of a job or a chase only when you have nearly run off it
// The same with the lanes the traffic goes by
let fx=0,fz=0,fr=0,at=0,on=0;export function follow(){const t=performance.now();const d=Math.hypot(PL.x-fx,PL.z-fz);if(on||W.room||roam.rev===0||!(X.job||X.chased?d>260:d>120||fr!==roam.rev&&t-at>9000))return;fx=PL.x;fz=PL.z;fr=roam.rev;at=t;on=1;
  later((function*(){pitch();reflow();yield 1;restreets(W.map);yield 1;reline(W.map);yield 1;roam.lanes=yield*regraph();yield 1;roam.took=Math.round(performance.now()-t)})()).catch(e=>{roam.fail=String(e&&e.stack||e);console.error(e)}).then(()=>on=0)}
export const settled=()=>!on&&Math.hypot(PL.x-fx,PL.z-fz)<120;
// which district you are in now: the one that has you furthest from its edge, but only once you are a few metres inside it
// (districts overlap round the four with a file of their own. You stay in the one you are in as long as its ground lasts, as ever, or whoever had a job for you there would be gone at the far end
// of his own street; only one of those four is entered sooner)
export function district(){const x=PL.x+T.o[0],z=PL.z+T.o[1],k=best(x,z);if(!k||k===T.k)return null;const q=n=>{const o=INDEX[n].o;return Math.min(x-o[0]+425,o[0]+485-x,z-o[1]+335,o[1]+335-z)};if(q(T.k)>0&&!(INDEX[k].s&&!INDEX[T.k].s))return null;return q(k)>(INDEX[k].s?10:6)?k:null}
