// the whole city's water at once, in squares of two metres
const keys=JSON.parse(read('./keys.json')),WW=JSON.parse(read('./ww.json')),OFF=4000,WD=16384,C=2;
const idx=new Map(),key=[],g=[],spread=[];
for(const k of keys){const J=JSON.parse(read('./cells/'+k+'.json'));if(!J.c)continue;let p=0;for(let i=0;i<J.c.length;i+=2){p+=J.c[i];const h=J.c[i+1]/100;const e=idx.get(p);if(e===undefined){idx.set(p,key.length);key.push(p);g.push(h);spread.push(0)}else{const d=Math.abs(h-g[e]);if(d>spread[e])spread[e]=d;if(h<g[e])g[e]=h}}}
const N=key.length;{const s=Float32Array.from(spread).sort();print('cells',N,'overlap differences: p95',s[N*.95|0].toFixed(2),'p99',s[N*.99|0].toFixed(2),'max',s[N-1].toFixed(2))}
const at=k=>{const e=idx.get(k);return e===undefined?-1:e},D4=[1,-1,WD,-WD],D8=[1,-1,WD,-WD,WD+1,WD-1,1-WD,-WD-1];
const nb=new Int32Array(N*8);for(let i=0;i<N;i++)for(let d=0;d<8;d++)nb[i*8+d]=at(key[i]+D8[d]);
const xz=i=>[(key[i]%WD-OFF+.5)*C,(Math.floor(key[i]/WD)-OFF+.5)*C];
// lines on the map: 1 canal, 2 river or burn
const kind=new Uint8Array(N),who=new Array(N);
const paint=(l,r,f)=>{for(let q=0;q<l.length-2;q+=2){const ax=l[q],az=l[q+1],dx=l[q+2]-ax,dz=l[q+3]-az,L=Math.hypot(dx,dz)||1;for(let j=Math.floor((Math.min(az,az+dz)-r)/C);j<=(Math.max(az,az+dz)+r)/C;j++)for(let i=Math.floor((Math.min(ax,ax+dx)-r)/C);i<=(Math.max(ax,ax+dx)+r)/C;i++){const x=(i+.5)*C-ax,z=(j+.5)*C-az,t=Math.max(0,Math.min(1,(x*dx+z*dz)/L/L)),d=Math.hypot(x-dx*t,z-dz*t);if(d>r)continue;const e=at((j+OFF)*WD+i+OFF);if(e>=0)f(e,d)}}};
const wd=new Float32Array(N).fill(1e9);
const big=new Uint8Array(N),mid=new Uint8Array(N);for(const[c,n,l]of WW)if(c===0)paint(l,10,(e,d)=>{big[e]=1;if(d<2.5)mid[e]=1});const canalLine=(c,n)=>c===1&&n==='Union Canal';for(const[c,n,l]of WW)if(!canalLine(c,n))paint(l,7,(e,d)=>{kind[e]|=2;if(d<wd[e]){wd[e]=d;who[e]=n}});
const nearC=new Uint8Array(N);for(const[c,n,l]of WW)if(canalLine(c,n)){paint(l,9.5,e=>{nearC[e]=1});paint(l,6.5,e=>{kind[e]|=1})}
const flows=new Uint8Array(N);for(const[c,n,l]of WW)if(c===0)paint(l,24,e=>{if(g[e]>5)flows[e]=1});
// all that hangs on the canal and is no river is canal too
const canal=new Uint8Array(N);{const st=[];for(let i=0;i<N;i++)if(kind[i]&1){canal[i]=1;st.push(i)}while(st.length){const i=st.pop();for(let d=0;d<4;d++){const e=nb[i*8+d];if(e>=0&&!canal[e]&&!(kind[e]&2)){canal[e]=1;st.push(e)}}}}
{let a=0;for(let i=0;i<N;i++)a+=canal[i];print('canal cells',a)}
// wide water: whatever a disc of 24 m across fits into
const dt=new Int32Array(N).fill(0);{let fr=[];for(let i=0;i<N;i++){let e=0;for(let d=0;d<8;d++)if(nb[i*8+d]<0||canal[nb[i*8+d]]!==canal[i])e=1;if(e){dt[i]=1;fr.push(i)}}while(fr.length){const n=[];for(const i of fr)for(let d=0;d<8;d++){const e=nb[i*8+d];if(e>=0&&!dt[e]){dt[e]=dt[i]+1;n.push(e)}}fr=n}}
const core=new Int32Array(N).fill(-1);let nc=0;{const w=new Int32Array(N);let fr=[];for(let i=0;i<N;i++)if(dt[i]>=(big[i]||flows[i]||wd[i]>1e8?7:3)&&!canal[i]&&!flows[i]){w[i]=dt[i];fr.push(i)}fr.sort((a,b)=>w[b]-w[a]);while(fr.length){const n=[];for(const i of fr)if(w[i]>1)for(let d=0;d<4;d++){const e=nb[i*8+d];if(e>=0&&!canal[e]&&!flows[e]&&w[e]<w[i]-1){w[e]=w[i]-1;n.push(e)}}fr=n}
  // the rest of a pond a burn runs through
  {let f=[];for(let i=0;i<N;i++)if(w[i])f.push(i);while(f.length){const n=[];for(const i of f)for(let d=0;d<4;d++){const e=nb[i*8+d];if(e>=0&&!w[e]&&!canal[e]&&!flows[e]&&!big[e]&&(wd[e]>1e8||wd[e]>4.5)){w[e]=1;n.push(e)}}f=n}}
  for(let i=0;i<N;i++)if(w[i]&&core[i]<0){const s=[i];core[i]=nc;while(s.length){const k=s.pop();for(let d=0;d<4;d++){const e=nb[k*8+d];if(e>=0&&w[e]&&core[e]<0){core[e]=nc;s.push(e)}}}nc++}}
const cmem=Array.from({length:nc},()=>[]);for(let i=0;i<N;i++)if(core[i]>=0)cmem[core[i]].push(i);
const q=(a,p)=>{const s=Float32Array.from(a).sort();return s[Math.min(s.length-1,s.length*p|0)]};
const clow=cmem.map(m=>q(m.map(i=>g[i]),.02));
print('wide waters',nc);for(let c=0;c<nc;c++)if(cmem[c].length>500){const h=cmem[c].map(i=>g[i]),[x,z]=xz(cmem[c][0]);print('  ',cmem[c].length*4,'m2 at',x,z,'H 0/2/10/50/90/100:',[0,.02,.1,.5,.9,.9999].map(p=>q(h,p).toFixed(2)).join(' '),who[cmem[c][0]]||'')}
// pieces of running water, and the gaps between them where a street or a path crosses
const L=new Float32Array(N).fill(NaN);const piece=new Int32Array(N).fill(-1);let np=0;const pm=[];
for(let i=0;i<N;i++)if(!canal[i]&&piece[i]<0){const s=[i],m=[];piece[i]=np;while(s.length){const k=s.pop();m.push(k);for(let d=0;d<4;d++){const e=nb[k*8+d];if(e>=0&&!canal[e]&&piece[e]<0){piece[e]=np;s.push(e)}}}pm.push(m);np++}
print('pieces',np);
const links=[];{const own=new Map(),best=new Map();let fr=[];for(let i=0;i<N;i++)if(!canal[i])for(let d=0;d<4;d++){const e=nb[i*8+d];if(e<0||canal[e]){fr.push([key[i],i]);break}}
  const seen=new Map();for(const[k,i]of fr)seen.set(k,[i,0]);for(let r=1;r<=10;r++){const n=[];for(const[k,i]of fr)for(const d of D4){const e=k+d,a=at(e);if(a>=0&&!canal[a])continue;const s=seen.get(e);if(!s){seen.set(e,[i,r]);n.push([e,i])}else if(piece[s[0]]!==piece[i]){const p=piece[s[0]],q2=piece[i],kk=p<q2?p*1e6+q2:q2*1e6+p,l=s[1]+r;let b=best.get(kk);if(!b)best.set(kk,b=[]);b.push([l,s[0],i])}}fr=n}
  for(const v of best.values()){let lo=1e9;for(const e of v)lo=Math.min(lo,e[0]);const u=new Set();for(const[l,a,b]of v)if(l<=lo+2&&!u.has(a*N+b)){u.add(a*N+b);links.push([l*2,a,b])}}}
// a pond, a tank or a basin with no river on the map keeps to its own banks: no tie to the water across the road. Leith's docks are one water
const line=new Uint8Array(np),wideOpen=new Uint8Array(np);for(let i=0;i<N;i++)if(!canal[i]){if(wd[i]<3||mid[i])line[piece[i]]=1;if(mid[i])wideOpen[piece[i]]=1}
{const dock=i=>{const[x,z]=xz(i);return x>3100&&x<4400&&z<-3850},keep=links.filter(([l,a,b])=>line[piece[a]]&&line[piece[b]]||dock(a)&&dock(b));print('links cut',links.length-keep.length);links.length=0;for(const e of keep)links.push(e)}
print('links',links.length);
const lk=new Map();for(const[l,a,b]of links){(lk.get(a)||lk.set(a,[]).get(a)).push([b,l]);(lk.get(b)||lk.set(b,[]).get(b)).push([a,l])}
const S=new Float32Array(N),done=new Uint8Array(N),gone=new Uint8Array(nc);
let heap=new Int32Array(N*5+16),hs=new Float32Array(N*5+16),hn=0;
const push=(k,s)=>{let i=hn++;while(i){const u=(i-1)>>1;if(hs[u]<=s)break;heap[i]=heap[u];hs[i]=hs[u];i=u}heap[i]=k;hs[i]=s};
const pop=()=>{const r=heap[0],k=heap[--hn],s=hs[hn];let i=0;for(;;){let c=i*2+1;if(c>=hn)break;if(c+1<hn&&hs[c+1]<hs[c])c++;if(hs[c]>=s)break;heap[i]=heap[c];hs[i]=hs[c];i=c}heap[i]=k;hs[i]=s;return r};
function march(mem,src){for(const i of mem){S[i]=1e9;done[i]=0;if(core[i]>=0)gone[core[i]]=0}hn=0;for(const k of src){S[k]=0;push(k,0)}let last=src[0];
  while(hn){const k=pop();if(done[k])continue;done[k]=1;last=k;if(core[k]>=0&&!gone[core[k]]){gone[core[k]]=1;for(const e of cmem[core[k]])if(!done[e]&&S[e]>S[k]){S[e]=S[k];push(e,S[k])}}
    if(lk.has(k))for(const[e,l]of lk.get(k))if(!done[e]&&S[k]+l<S[e]){S[e]=S[k]+l;push(e,S[e])}
    for(let d=0;d<4;d++){const e=nb[k*8+d];if(e<0||canal[e]||done[e])continue;const v=o=>{const y=nb[e*8+o];return y<0||canal[y]?1e9:S[y]},a=Math.min(v(0),v(1)),b=Math.min(v(2),v(3)),lo=Math.min(a,b),dd=Math.abs(a-b),s=dd>=C?lo+C:(a+b+Math.sqrt(2*C*C-dd*dd))/2;if(s<S[e]-1e-4){S[e]=s;push(e,s)}}}
  return last}
const BAND=6,nr=new Int32Array(N);
function reaches(mem){const inn=new Map(),f=new Map();const F=x=>{let r=x;while(f.get(r)!==r)r=f.get(r);while(f.get(x)!==r){const y=f.get(x);f.set(x,r);x=y}return r},bd=k=>Math.floor(S[k]/BAND);
  for(const k of mem)f.set(k,k);for(const k of mem){for(let d=0;d<8;d++){const e=nb[k*8+d];if(e>=0&&!canal[e]&&bd(e)===bd(k))f.set(F(k),F(e))}if(core[k]>=0)f.set(F(k),F(cmem[core[k]][0]));if(lk.has(k))for(const[e]of lk.get(k))if(bd(e)===bd(k))f.set(F(k),F(e))}
  const B=[],lo=[],nd=[],id=new Map(),n0=[],wide=[],rep=[],ln=[],rv=[];for(const k of mem){const r=F(k);let q=id.get(r);if(q===undefined){q=B.length;id.set(r,q);B.push(bd(k));lo.push(1e9);nd.push([new Map(),new Map()]);n0.push(0);wide.push(-1);rep.push(k);ln.push(0);rv.push(0)}if(big[k])rv[q]=1;if(who[k]!==undefined)ln[q]=1;nr[k]=q;n0[q]++;if(core[k]>=0)wide[q]=core[k];if(g[k]<lo[q])lo[q]=g[k]}
  for(let q=0;q<B.length;q++)if(wide[q]>=0)lo[q]=Math.min(clow[wide[q]],lo[q]+1);
  const join=(k,e)=>{const a=nr[k],b=nr[e];if(B[b]>B[a]){nd[a][1].set(b,1);nd[b][0].set(a,1)}};
  for(const k of mem){for(let d=0;d<8;d++){const e=nb[k*8+d];if(e>=0&&!canal[e])join(k,e)}if(lk.has(k))for(const[e]of lk.get(k))join(k,e)}
  return{B,lo,nd,n0,wide,rep,ln,rv}}
const nm=mem=>{const c=new Map();for(const i of mem)if(who[i]!==undefined)c.set(who[i],(c.get(who[i])||0)+1);const b=[...c].sort((a,b)=>b[1]-a[1])[0];return b?(b[0]||'unnamed burn'):'(no line)'};
// systems: pieces joined by links
{const f=[...Array(np).keys()],F=x=>{while(f[x]!==x)x=f[x]=f[f[x]];return x};for(const[l,a,b]of links)f[F(piece[a])]=F(piece[b]);const sys=new Map();for(let p=0;p<np;p++){const r=F(p);(sys.get(r)||sys.set(r,[]).get(r)).push(...[pm[p]])}
 const list=[...sys.values()].map(a=>a.flat()).sort((a,b)=>b.length-a.length);print('systems',list.length);globalThis.list=list;let sh=0;
 for(const mem of list){
  let lo=1e9,hi=-1e9;for(const i of mem){lo=Math.min(lo,g[i]);hi=Math.max(hi,g[i])}
  if(hi-lo<.12||mem.length<6){for(const i of mem)L[i]=lo;continue}
  const a=march(mem,[mem[0]]);march(mem,[a]);let R=reaches(mem);
  const mean=(q,up)=>{let s=0,k=0;for(let t=0;t<5;t++){s+=R.lo[q];k++;if(R.wide[q]>=0)break;const e=[...R.nd[q][up].keys()][0];if(e===undefined)break;q=e}return s/k};
  let best=null;for(let q=0;q<R.B.length;q++){const top=!R.nd[q][1].size,bot=!R.nd[q][0].size;if(!top&&!bot&&R.wide[q]<0)continue;const y=mean(q,top?0:1);if(!best||y<best[0])best=[y,q]}
  const src=mem.filter(k=>nr[k]===best[1]);march(mem,src);R=reaches(mem);
  const{B,lo:low,nd,wide,ln,rv}=R,Q=B.length,ord=[...B.keys()].sort((p,q)=>B[q]-B[p]),Y=Float32Array.from(low);
  const tops=[];for(let q=0;q<Q;q++)if(!nd[q][1].size)tops.push(q);
  // a spring under a bank: the last thirty metres go no steeper than the hundred below them
  const cap=()=>{for(const t of tops){const c=[t];for(let i=0;i<22;i++){const e=[...nd[c.at(-1)][0].keys()].sort((x,y)=>Y[x]-Y[y])[0];if(e===undefined)break;c.push(e)}if(c.length<4)continue;const a=Math.min(5,c.length>>1),z=c.length-1,gr=Math.max(.004,Math.min(.15,(Y[c[a]]-Y[c[z]])/((z-a)||1)/BAND));for(let i=a-1;i>=0;i--)Y[c[i]]=Math.min(Y[c[i]],Y[c[a]]+gr*BAND*(a-i))}};
  const fall=()=>{for(let i=0;i<Q;){const bd=B[ord[i]];let j=i;while(j<Q&&B[ord[j]]===bd){const q=ord[j];for(const u of nd[q][1].keys())if(Y[u]<Y[q])Y[q]=Y[u];j++}for(let r=0;r<2;r++)for(let k=i;k<j;k++)for(const u of nd[ord[k]][1].keys())if(nd[u][0].size>1){let y=1e9;for(const p of nd[u][0].keys())y=Math.min(y,Y[p]);for(const p of nd[u][0].keys())Y[p]=y}i=j}};
  const gentle=()=>{for(let i=Q-1;i>=0;i--){const q=ord[i],mg=rv[q]?.02:.3;if(!nd[q][0].size)continue;let d=1e9;for(const u of nd[q][0].keys())d=Math.min(d,Y[u]);d+=mg*BAND;if(d<Y[q])Y[q]=d}};const flat=()=>{for(let i=Q-1;i>=0;i--){const q=ord[i];if(ln[q]||!nd[q][0].size)continue;let d=1e9;for(const u of nd[q][0].keys())d=Math.min(d,Y[u]);if(d<Y[q])Y[q]=d}};fall();cap();fall();flat();gentle();fall();const raw=Y.slice();
  for(let it=0;it<60;it++){const O=Y.slice();for(let q=0;q<Q;q++){if(wide[q]>=0||!nd[q][0].size||!nd[q][1].size)continue;let s=0,n=0,d=1e9;for(const u of nd[q][1].keys()){s+=O[u];n++}for(const u of nd[q][0].keys())d=Math.min(d,O[u]);Y[q]=Math.min(low[q],(s/n+d)/2)}fall();flat();gentle()}
  for(const k of mem){const q=nr[k];let p=1e9;for(const e of nd[q][0].keys())p=Math.min(p,Y[e]);const t=S[k]/BAND-B[q];L[k]=wide[q]>=0||p>9e8?Y[q]:p+(Y[q]-p)*t}
  // the account
  if(mem.length>60&&sh<70){sh++;let dig=[],step=[];for(let q=0;q<Q;q++){dig.push([low[q]-Y[q],q]);for(const u of nd[q][1].keys())step.push([Y[u]-Y[q],q])}dig.sort((a,b)=>b[0]-a[0]);step.sort((a,b)=>b[0]-a[0]);const pl=([v,q])=>v.toFixed(2)+'@'+xz(R.rep[q]).join(',');let len=0;for(const k of mem)len=Math.max(len,S[k]);
   print(nm(mem),mem.length*4,'m2 long',len.toFixed(0),'ground',lo.toFixed(1),hi.toFixed(1),'level',Math.min(...Y).toFixed(2),Math.max(...Y).toFixed(2),'| below the lowest ground across:',dig.slice(0,3).map(pl).join(' '),'p90',dig[Q*.1|0][0].toFixed(2),'| step over 6 m:',step.slice(0,3).map(pl).join(' '))}
 }}
// drawn level across: what is left of a slant evens out over a dozen metres
{const run=[];for(let i=0;i<N;i++)if(!canal[i]&&core[i]<0&&who[i]!==undefined)run.push(i);let A=L,B=L.slice();for(let it=0;it<150;it++){for(const i of run){let s=A[i]*2,n=2;for(let d=0;d<4;d++){const e=nb[i*8+d];if(e>=0&&!canal[e]){s+=A[e];n++}}B[i]=s/n}const t=A;A=B;B=t}for(const i of run)L[i]=A[i]}
// water with no river in it: level, and as high as its lowest bank allows. A short piece of a burn between two culverts lies no deeper than a metre under its lowest bank
{let n=0,o=0,w=0;for(let p=0;p<np;p++){const m=pm[p],h=m.map(k=>g[k]).sort((a,b)=>a-b);let dock=0;{const[x,z]=xz(m[0]);dock=x>3100&&x<4400&&z<-3850}
   if(wideOpen[p]||dock)continue;
   if(!line[p]){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const k of m){const[x,z]=xz(k);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
     // the settling tanks at Seafield are built up in concrete: full nearly to the brim, whatever the ground does beside them
     const tank=x0>5250&&x1<6000&&z0>-3800&&z1<-3400;
     const y=tank?h[m.length*.4|0]-.06:Math.min(h[m.length*.05|0],h[0]+.3)-.06;n++;o+=m.length;for(const k of m)L[k]=y;continue}
   let d=1e9;for(const k of m)d=Math.min(d,g[k]-L[k]);if(d>1){w++;for(const k of m)L[k]+=d-1}}
 print('waters without a river',n,'squares',o,'| pieces of burn raised',w);
 const deep=[];for(let p=0;p<np;p++){const m=pm[p];if(m.length>500)continue;let s=0;for(const k of m)s+=g[k]-L[k];s/=m.length;if(s>1.5)deep.push([s.toFixed(1),m.length*4,xz(m[0]).join(','),line[p]?nm(m):'-'])}deep.sort((a,b)=>b[0]-a[0]);print('DEEP small',deep.length,JSON.stringify(deep.slice(0,40)))}
// the canal
{for(let i=0;i<N;i++)if(canal[i])L[i]=73.1;
 // where it goes over a valley (js/water.js, OVER) the river and the burn below it are not canal: they lie as high as the same water beside them
 const low=[];for(let i=0;i<N;i++)if(canal[i]&&g[i]<69&&(kind[i]&2||!nearC[i]))low.push(i);const todo=new Set(low);let n=low.length;
 for(let r=0;r<40&&todo.size;r++){const set=[];for(const i of todo){let s=0,c=0;for(let d=0;d<8;d++){const e=nb[i*8+d];if(e>=0&&!canal[e]){s+=L[e];c++}}if(c)set.push([i,s/c])}if(!set.length)break;for(const[i,y]of set){L[i]=y;todo.delete(i)}for(const[i]of set)canal[i]=0}
 for(const i of todo){L[i]=g[i];canal[i]=0}print('river under the canal: squares',n,'with no water beside them',todo.size)}
{const seen=new Uint8Array(N);for(let i=0;i<N;i++)if(canal[i]&&!seen[i]){const s=[i],m=[];seen[i]=1;while(s.length){const k=s.pop();m.push(k);for(let d=0;d<4;d++){const e=nb[k*8+d];if(e>=0&&canal[e]&&!seen[e]){seen[e]=1;s.push(e)}}}const h=m.map(k=>g[k]),[x,z]=xz(m[0]);print('canal piece',m.length*4,'at',x,z,'H 0/2/10/50/90/100',[0,.02,.1,.5,.9,.9999].map(p=>q(h,p).toFixed(2)).join(' '))}}

{let bad=0;for(let i=0;i<N;i++)if(!(L[i]>-5))bad++;print('without a level',bad);let up=0,um=0;for(let i=0;i<N;i++)if(!canal[i]&&L[i]>g[i]+.02){up++;um=Math.max(um,L[i]-g[i])}print('above its ground (not canal)',up,um.toFixed(2))}
for(const k of keys){const J=JSON.parse(read('./cells/'+k+'.json'));if(!J.c)continue;let p=0;const o=[],c=[];for(let i=0;i<J.c.length;i+=2){p+=J.c[i];const e=idx.get(p);o.push(Math.round(L[e]*100));if(canal[e])c.push(i/2)}print('@@'+JSON.stringify({k,l:o,c}))}
