export let T=null;
import {lay} from './streetdata.js';import {decks} from './deck.js';import {byHand} from './byhand.js';
export function make(k,name,J,st){T={k,o:J.o,name,J};
  const pair=(v,s)=>{const o=new Float32Array(v.length);let a=0,b=0;for(let i=0;i<v.length;i+=2){a+=v[i];b+=v[i+1];o[i]=a/s;o[i+1]=b/s}return o};
  for(const g in J.G){const q=J.G[g];if(!q)continue;q.v=pair(q.v,50);let a=0;q.i=Int32Array.from(q.i,d=>a+=d)}J.G.grass||={v:[],i:[]};J.G.yard||={v:[],i:[]};
  J.kerb=J.kerb.map(k=>pair(k,50));{const m=J.mk||={};for(const k of['e','c','p'])m[k]=(m[k]||[]).map(a=>[a[0],Array.from(pair(a.slice(1),200))]);for(const k of['s','g','x','w','z','q','d','i'])m[k]||=[];J.fur||=[]}for(const b of J.B)b.tv=b.i?b.i.c:b.r.flatMap(r=>r.c);
  const W=J.hw,Hh=J.hh,h=new Float32Array(W*Hh);for(let j=0;j<Hh;j++){let a=0;for(let i=0;i<W;i++)h[j*W+i]=(a+=J.hg[j*W+i])/50}J.hg=h;lay(J,st);decks(J);try{byHand(J,heights(J))}catch(e){print('byHand '+e)}return J}
export function heights(J){const{hw:w,hh:n,hs:s,hg:g,b}=J;return(x,z)=>{x=(x-b[0])/s;z=(z-b[2])/s;let i=Math.floor(x),j=Math.floor(z);i=i<0?0:i>w-2?w-2:i;j=j<0?0:j>n-2?n-2:j;let u=x-i,v=z-j;u=u<0?0:u>1?1:u;v=v<0?0:v>1?1:v;const o=j*w+i,B=g[o+1],C=g[o+w];if(u+v<=1){const A=g[o];return A+(B-A)*u+(C-A)*v}const D=g[o+w+1];return D+(C-D)*(1-u)+(B-D)*(1-v)}}
