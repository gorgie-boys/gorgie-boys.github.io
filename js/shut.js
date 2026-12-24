// While the festival is on, the Royal Mile is shut to traffic from George IV Bridge to the Tron. Metres along it are the same in both districts that show it.
import {T as TILE} from './tile.js';
const M=[330,-50,340,-53,357,-57,372,-62,378,-64,401,-72,404,-74,424,-80,436,-84,449,-87,464,-90,480,-93,487,-94,494,-96,513,-100,521,-102,537,-105,542,-107,551,-109,568,-113,584,-116,593,-118,608,-122,635,-128,650,-132].map((v,i)=>v+(i%2?-1158:2215));
let L=null,k='';
export const mile=()=>{if(!TILE||TILE.k!=='castle'&&TILE.k!=='3_-2')return null;if(L&&k===TILE.k)return L;k=TILE.k;const p=[],s=[0];for(let i=0;i<M.length;i+=2){p.push([M[i]-TILE.o[0],M[i+1]-TILE.o[1]]);if(i)s.push(s.at(-1)+Math.hypot(p.at(-1)[0]-p.at(-2)[0],p.at(-1)[1]-p.at(-2)[1]))}
  return L={p,s,len:s.at(-1),at(u,o=0){let i=0;while(i<p.length-2&&s[i+1]<u)i++;const a=p[i],b=p[i+1],l=s[i+1]-s[i],f=(u-s[i])/l,tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;return{x:a[0]+(b[0]-a[0])*f-tz*o,z:a[1]+(b[1]-a[1])*f+tx*o,tx,tz}}}};
// Nobody stands about on the steps of St Giles' west door or on the Heart of Midlothian in the setts before it
export const keepOff=(x,z)=>{if(!TILE||TILE.k!=='castle'&&TILE.k!=='3_-2')return false;const a=x+TILE.o[0]-2215,b=z+TILE.o[1]+1158;return a>406.6&&a<414.4&&b>-61.4&&b<-51.6||Math.hypot(a-399.4,b+59.6)<3.3};
// is this spot on the closed roadway?
export const shut=(x,z,r=7.5)=>{const m=mile();if(!m)return false;for(let i=0;i<m.p.length-1;i++){const a=m.p[i],b=m.p[i+1],l=m.s[i+1]-m.s[i],dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,u=Math.max(0,Math.min(l,(x-a[0])*dx+(z-a[1])*dz)),s=m.s[i]+u;if(s>7&&s<m.len-7&&Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u)<r)return true}return false};
