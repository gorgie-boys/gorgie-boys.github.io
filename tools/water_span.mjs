// tools/water_span.mjs: where a street or a path crosses a river, the map has no water: the river ends at one side of it and begins again at the other.
// Follows every river along its line, and for each such gap gives the two rows of corners that face each other across it, in the same order
// (corners of the net of triangles, as js/water.js reads them). One district at a time; run by water.py, after water_pack.mjs.
import {make,heights} from './tile.js';import {levels,outline} from './water.js';
const WIDE=30,k=arguments[0],D='tmp',J=make(k,k,JSON.parse(read(D+'/J.json')),JSON.parse(read(D+'/st.json'))),Q=JSON.parse(read(D+'/w.json'));
globalThis.atob??=s=>{const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',o=[];let b=0,n=0;
  for(const c of s){if(c==='=')break;b=b<<6|A.indexOf(c);n+=6;if(n>=8){n-=8;o.push(String.fromCharCode(b>>n&255));b&=(1<<n)-1}}return o.join('')};
const g=J.G.water,y=levels(g,Q);if(!y)quit();
const [ox,oz]=J.o,H=heights(J),b=J.b,{X,Z,Y,id,rim}=outline(g,y),v=g.v,I=g.i;
const first=new Map();id.forEach((o,p)=>{if(o>=0&&!first.has(o))first.set(o,p)});
// which triangle of water lies here
const C=8,bin=new Map(),put=(M,x0,x1,z0,z1,t)=>{for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++)for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++){
  const q=j*9999+i;(M.get(q)||M.set(q,[]).get(q)).push(t)}};
for(let t=0;t<I.length;t+=3){const p=[I[t],I[t+1],I[t+2]],x=p.map(q=>v[q*2]),z=p.map(q=>v[q*2+1]);put(bin,Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z),t)}
const wet=(x,z)=>{for(const t of bin.get(Math.floor(z/C)*9999+Math.floor(x/C))||[]){const a=I[t]*2,c=I[t+1]*2,e=I[t+2]*2,
  d=(v[c]-v[a])*(v[e+1]-v[a+1])-(v[e]-v[a])*(v[c+1]-v[a+1]);if(Math.abs(d)<1e-5)continue;
  const p=((x-v[a])*(v[e+1]-v[a+1])-(v[e]-v[a])*(z-v[a+1]))/d,q=((v[c]-v[a])*(z-v[a+1])-(x-v[a])*(v[c+1]-v[a+1]))/d;if(p>=-1e-4&&q>=-1e-4&&p+q<=1.0002)return true}return false};
// the edges of the water, with the way into it
const E=rim.map(([p,q])=>{const dx=X[q]-X[p],dz=Z[q]-Z[p],l=Math.hypot(dx,dz)||1;return{p,q,l,nx:-dz/l,nz:dx/l}});
// the next piece of the edge from corner o, going the way w: whichever way round the map has it, and over a flaw where the edge is broken for a few metres
const next=(o,wx,wz,S)=>{let r=null;for(const e of E){if(S.has(e))continue;for(const[s,t]of[[e.p,e.q],[e.q,e.p]]){const dx=X[s]-X[o],dz=Z[s]-Z[o],a=dx*wx+dz*wz;if(a>7||a<-.1||Math.abs(dx*wz-dz*wx)>.4+Math.max(0,a)*.06||Math.abs(Y[s]-Y[o])>1.5)continue;
  const c=((X[t]-X[s])*wx+(Z[t]-Z[s])*wz)/e.l;if(e.l>.12&&c<.5)continue;const v=a+(s===o?-.2:0)+(1-c)*.3;if(!r||v<r[0])r=[v,e,s,t]}}return r};
const near=(x,z,ux,uz)=>{let r=[2.5,null];for(const e of E){if(e.nx*ux+e.nz*uz>-.3)continue;const t=Math.max(0,Math.min(1,((x-X[e.p])*(X[e.q]-X[e.p])+(z-Z[e.p])*(Z[e.q]-Z[e.p]))/(e.l*e.l||1))),
  d=Math.hypot(x-X[e.p]-(X[e.q]-X[e.p])*t,z-Z[e.p]-(Z[e.q]-Z[e.p])*t);if(d<r[0])r=[d,e]}return r[1]};
// how far straight ahead (out of the water) the next water begins
const ahead=(x,z,ux,uz,m)=>{for(let s=.4;s<m;s+=.4)if(wet(x+ux*s,z+uz*s))return s;return 1e9};
const row=(e,u,gap)=>{const m=gap*1.5+3,r=[e.p,e.q],S=new Set([e]);for(const end of[1,0]){let o=end?e.q:e.p,wx=end?e.nz:-e.nz,wz=end?-e.nx:e.nx;const sx=wx,sz=wz;
  for(;;){const f=next(o,wx,wz,S);if(!f)break;const[,g,s,t]=f,l=g.l||1;let dx=(X[t]-X[s])/l,dz=(Z[t]-Z[s])/l;
    if(g.l>.12){if(dx*sx+dz*sz<.5)break;let nx=-dz,nz=dx;if(nx*u[0]+nz*u[1]<0){nx=-nx;nz=-nz}const x=(X[s]+X[t])/2+nx*.2,z=(Z[s]+Z[t])/2+nz*.2;
      if(Math.min(ahead(x,z,u[0],u[1],m),ahead(x,z,nx,nz,m),ahead(x,z,(u[0]+nx)/2,(u[1]+nz)/2,m))>1e8)break}
    S.add(g);for(const p of[s,t])if(end?p!==r.at(-1):p!==r[0])end?r.push(p):r.unshift(p);o=t;if(g.l>.3){wx=dx;wz=dz}}}return r};
const road=(x,z)=>{let q=[1e9,''];for(const r of J.roads)if(r.n)for(let i=0;i<r.l.length;i+=2){const d=Math.hypot(r.l[i]-x,r.l[i+1]-z);if(d<q[0])q=[d,r.n]}return q[1]+' '+q[0].toFixed(0)+' m'};
const inG=(G,x,z)=>{if(G)for(let t=0;t<G.i.length;t+=3){const a=G.i[t]*2,c=G.i[t+1]*2,e=G.i[t+2]*2,w=G.v,d=(w[c]-w[a])*(w[e+1]-w[a+1])-(w[e]-w[a])*(w[c+1]-w[a+1]);if(Math.abs(d)<1e-5)continue;
  const p=((x-w[a])*(w[e+1]-w[a+1])-(w[e]-w[a])*(z-w[a+1]))/d,q=((w[c]-w[a])*(z-w[a+1])-(x-w[a])*(w[c+1]-w[a+1]))/d;if(p>=0&&q>=0&&p+q<=1)return true}return false};
const out=[],log=[];
for(const[c,name,l]of JSON.parse(read('ww.json'))){if(c===1)continue;let last=null,miss=0;
  for(let i=0;i<l.length-2;i+=2){const L=Math.hypot(l[i+2]-l[i],l[i+3]-l[i+1]);for(let t=0;t<L;t+=.4){const x=l[i]+(l[i+2]-l[i])*t/L-ox,z=l[i+1]+(l[i+3]-l[i+1])*t/L-oz;
    if(x<b[0]+1||x>b[1]-1||z<b[2]+1||z>b[3]-1){last=null;miss=0;continue}
    if(!wet(x,z)){miss+=.4;continue}
    if(last&&miss>0&&miss<WIDE){const gap=Math.hypot(x-last[0],z-last[1]),u=[(x-last[0])/gap,(z-last[1])/gap],mx=(x+last[0])/2,mz=(z+last[1])/2,a=near(last[0],last[1],...u),d=near(x,z,-u[0],-u[1]);
      const w={k,c,name,gap:+gap.toFixed(1),at:[Math.round(mx+ox),Math.round(mz+oz)],loc:[Math.round(mx),Math.round(mz)],road:road(mx,mz),on:['road','setts','pave','yard','grass'].filter(n=>inG(J.G[n],mx,mz)).join('+')};
      if(a&&d){const A=row(a,u,gap),B=row(d,[-u[0],-u[1]],gap).reverse(),len=R=>R.reduce((s,p,i)=>i?s+Math.hypot(X[p]-X[R[i-1]],Z[p]-Z[R[i-1]]):0,0),ya=Y[a.p],yb=Y[d.p];
        // where the bank runs on beside the street, the row ends where the bridge does
        const D=(p,q)=>Math.hypot(X[p]-X[q],Z[p]-Z[q]);
        for(let s=0;s<2;s++){A.reverse();B.reverse();while(D(A[0],B[0])>gap*1.2+1.5){const m=A.length>2?D(A[1],B[0]):1e9,n=B.length>2?D(A[0],B[1]):1e9;if(Math.min(m,n)>=D(A[0],B[0]))break;(m<n?A:B).shift()}}
        w.la=+len(A).toFixed(1);w.lb=+len(B).toFixed(1);w.na=A.length;w.nb=B.length;w.y=[+ya.toFixed(2),+yb.toFixed(2)];w.h=+(Math.min(...A.concat(B).map(p=>H(X[p],Z[p])))-Math.max(ya,yb)+.22).toFixed(2);w.top=+H(mx,mz).toFixed(2);
        w.ends=[Math.hypot(X[A[0]]-X[B[0]],Z[A[0]]-Z[B[0]]),Math.hypot(X[A.at(-1)]-X[B.at(-1)],Z[A.at(-1)]-Z[B.at(-1)])].map(v=>+v.toFixed(1));
        // every crossing of a river; a burn only where a street or a path crosses it, not where it runs on underground
        if(c&&!(gap<=14&&/road|setts|pave/.test(w.on)&&Math.min(w.la,w.lb)>=.8&&Math.max(...w.ends)<gap*1.6+2)){w.no='burn';log.push(w);last=[x,z];miss=0;continue}
        w.i=out.length;w.dk=(J.st&&J.st.dk||[]).some(f=>{for(let i=0;i<f.length;i+=9)if(Math.hypot(f[i]-mx,f[i+1]-mz)<25)return 1})?1:0;
        out.push([A.map(p=>first.get(p)),B.map(p=>first.get(p))])}
      else w.no=(a?'':'A')+(d?'':'B');
      log.push(w)}
    last=[x,z];miss=0}}}
print('@@'+JSON.stringify([k,out]));for(const w of log)print('##'+JSON.stringify(w));
