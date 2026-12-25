// one district: every 2 m square of the city that its water touches, with the lowest ground on it; then its corners
import {make,heights} from './tile.js';
const [k]=arguments,D='./tmp/';const J=make(k,k,JSON.parse(read(D+'J.json')),JSON.parse(read(D+'st.json')));
const H=heights(J),g=J.G.water,[ox,oz]=J.o,b=J.b;if(!g||!g.i.length){print(JSON.stringify({k,n:0}));quit()}
const v=g.v,C=2,cells=new Map(),key=(i,j)=>(j+4000)*16384+(i+4000);
const cl=(a,l,h)=>a<l?l:a>h?h:a;
for(let t=0;t<g.i.length;t+=3){let q=[0,1,2].map(n=>[v[g.i[t+n]*2]+ox,v[g.i[t+n]*2+1]+oz]);if((q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])<0)q=[q[0],q[2],q[1]];
  const ed=[0,1,2].map(n=>{const A=q[n],B=q[(n+1)%3],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;return[-(B[1]-A[1])/l,(B[0]-A[0])/l,A[0],A[1]]});
  const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  for(let j=Math.floor(z0/C);j*C<=z1;j++)for(let i=Math.floor(x0/C);i*C<=x1;i++){const x=(i+.5)*C,z=(j+.5)*C;if(!ed.every(l=>(x-l[2])*l[0]+(z-l[3])*l[1]>-1.42))continue;const e=key(i,j);if(cells.has(e))continue;cells.set(e,H(cl(x-ox,b[0],b[1]),cl(z-oz,b[2],b[3])))}}
const E=[...cells.keys()].sort((a,b)=>a-b);let p=0;const ce=[];for(const e of E){ce.push(e-p,Math.round(cells.get(e)*100));p=e}
const vs=[],vh=[];for(let i=0;i<v.length;i+=2){vs.push(Math.round((v[i]+ox)*50),Math.round((v[i+1]+oz)*50));vh.push(Math.round(H(v[i],v[i+1])*100))}
print(JSON.stringify({k,n:v.length/2,o:J.o,b,c:ce,v:vs,h:vh}));
