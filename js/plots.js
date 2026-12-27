// The ground one stands on, block by block (?ahead). The page keeps the metres of the district it was opened in, for good; a block that has come in (js/ahead.js) brings its own
// heights, plan, lawns and water, and answers for its own square. Where none stands the district the page was opened in answers, as it always did, and beyond that nobody
// can go: it is solid there, on the ground the far city draws.
import {CX,CZ} from './strip.js';
export const DX=910,DZ=670,plots=new Map(),home={on:true,b:null,sq:new Set()};
// the squares the page's own ground fills: its twelve, and the ring of eighteen round them. (What it has beyond is a strip a few metres wide)
export const RING=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((a!==-1||i===3)&&(a!==1||i===0)&&(b!==-1||j===2)&&(b!==1||j===0)){const q={a,b,i,j,id:a+'_'+b+':'+i+'_'+j,x0:CX[i]+a*DX,x1:CX[i+1]+a*DX,z0:CZ[j]+b*DZ,z1:CZ[j+1]+b*DZ};RING.push(q);home.sq.add(q.id)}
const gap=(v,a,b)=>Math.max(a-v,0,v-b);export const away=(x,z,q)=>Math.hypot(gap(x,q.x0,q.x1),gap(z,q.z0,q.z1));
// how far off a block may be before it is put away, and how far off one of the page's own is not even made to begin with
export const KEEP=305,SKIP=new Set();
// where the game is about to begin (game.js, arrive and home0), if that can be told before anything is built: then only the streets round it are made
const FIRST={'0_0':[-93,148],castle:[190,-22],'arthurs-seat':[-300,215],'easter-road':[-115,-10],murrayfield:[259,17]};
export function leaveOut(T,test){let a=T.at;if(!a&&!test)for(const s of['sessionStorage','localStorage'])try{const d=JSON.parse(globalThis[s].getItem('gorgie-boys-1')||'null');if(d){a=d.at&&d.at.k===T.k?d.at:null;break}}catch{}
  const p=a?[+a.x,+a.z]:FIRST[T.k];if(!p||!(Math.abs(p[0])<1e4&&Math.abs(p[1])<1e4))return;const x=Math.max(-420,Math.min(480,p[0])),z=Math.max(-330,Math.min(330,p[1]));for(const q of RING)if(away(x,z,q)>KEEP)SKIP.add(q.id)}
const RIN=new Set(RING.map(q=>q.id));
const NO=()=>false,none=()=>undefined;
export const nowhere={id:'-',H:()=>0,cell:()=>2,wet:NO,turf:()=>0,lawn:NO,dir:()=>[1,0],deck:none,over:NO,grassy:NO,yard:NO,lake:()=>null};
const slot=(v,L)=>{let i=0;while(i<L.length-2&&v>=L[i+1])i++;return i};
// the square a spot is in, with its four sides
export function square(x,z){const a=Math.floor((x-CX[0])/DX),b=Math.floor((z-CZ[0])/DZ),i=slot(x-a*DX,CX),j=slot(z-b*DZ,CZ);return{a,b,i,j,id:a+'_'+b+':'+i+'_'+j,x0:CX[i]+a*DX,x1:CX[i+1]+a*DX,z0:CZ[j]+b*DZ,z1:CZ[j+1]+b*DZ}}
let c=null,x0=1,x1=0,z0=1,z1=0;
// who answers for this spot: a block, or null for the page's own district
export function at(x,z){if(x>=x0&&x<x1&&z>=z0&&z<z1)return c;const h=home.b;if(!h)return null;const s=square(x,z);x0=s.x0;x1=s.x1;z0=s.z0;z1=s.z1;c=plots.get(s.id)||null;if(c)return c;
  if(home.on&&x>=h[0]&&x<h[1]&&z>=h[2]&&z<h[3]&&(home.sq.has(s.id)||!RIN.has(s.id))){x0=Math.max(x0,h[0]);x1=Math.min(x1,h[1]);z0=Math.max(z0,h[2]);z1=Math.min(z1,h[3]);return null}
  if(home.on&&!RIN.has(s.id)){x0=1;x1=0}return c=nowhere}
export const moved=()=>{x0=1;x1=0};
// do the streets stand all round this spot, so that you can be set down there? (always, where the whole district is loaded at once)
export const built=(x,z,r=90)=>{if(!home.b)return true;for(const a of[-r,0,r])for(const b of[-r,0,r]){const k=square(x+a,z+b).id;if(!plots.has(k)&&!(home.on&&home.sq.has(k)))return false}return true};
// the same rule as heights() in tile.js, for a sheet that lies at dx,dz
const sheet=(q,dx,dz)=>{const{w,h,s,a:g}=q,X=q.b[0]+dx,Z=q.b[2]+dz;return(x,z)=>{x=(x-X)/s;z=(z-Z)/s;let i=Math.floor(x),j=Math.floor(z);i=i<0?0:i>w-2?w-2:i;j=j<0?0:j>h-2?h-2:j;let u=x-i,v=z-j;u=u<0?0:u>1?1:u;v=v<0?0:v>1?1:v;const o=j*w+i,B=g[o+1],C=g[o+w];if(u+v<=1){const A=g[o];return A+(B-A)*u+(C-A)*v}const D=g[o+w+1];return D+(C-D)*(1-u)+(B-D)*(1-v)}};
// where on a deck a point lies: [height, how far across, piece, how far along it]
export function on(d,x,z){if(x<d.b[0]||x>d.b[1]||z<d.b[2]||z>d.b[3])return null;const s=d.s;for(let i=0;i<s.length-1;i++){const a=s[i],b=s[i+1],p=-(x-a[0])*a[3]+(z-a[1])*a[2],q=(x-b[0])*b[3]-(z-b[1])*b[2];if(p<-1e-6||q<-1e-6||p+q<1e-6)continue;const f=p/(p+q),g=1-f,o=(x-a[0]*g-b[0]*f)*(a[2]*g+b[2]*f)+(z-a[1]*g-b[1]*f)*(a[3]*g+b[3]*f);if(o<=a[4]*g+b[4]*f&&o>=-a[5]*g-b[5]*f)return[a[6]*g+b[6]*f,o,i,f]}return null}
// what a block sends about itself (mason.js, truth) turned into answers, in the page's metres
export function plot(id,k,box,dx,dz,q){const X=box[0]+dx,Z=box[2]+dz,w=q.w,h=q.h,f=Math.floor,at=(x,z)=>{let i=f(x-X),j=f(z-Z);i=i<0?0:i>=w?w-1:i;j=j<0?0:j>=h?h-1:j;return j*w+i};
  const g0=sheet(q.g,dx,dz),{d,t}=q,e=q.deck,L=q.lake;
  // a bridge ends at its edge and not a metre beyond, so its height is not in the sheet but asked for by itself
  const D=q.under&&q.under.D.length?q.under.D.map(v=>({b:v.b.slice(),s:v.s.map(s=>s.slice())})):null,g=D?(x,z)=>{for(const v of D){const a=on(v,x-dx,z-dz);if(a)return a[0]}return g0(x,z)}:g0;
  return{id,k,dx,dz,x0:X,x1:box[1]+dx,z0:Z,z1:box[3]+dz,H:g,cell:(x,z)=>d[at(x,z)]&3,wet:(x,z)=>(d[at(x,z)]&4)>0,lawn:(x,z)=>(d[at(x,z)]&8)>0,over:q.over?(x,z)=>(d[at(x,z)]&16)>0:NO,grassy:(x,z)=>(d[at(x,z)]&32)>0,yard:(x,z)=>(d[at(x,z)]&64)>0,turf:(x,z)=>t[at(x,z)]/255,
    dir:(x,z)=>{const o=(f((z-Z)/2)*q.dw+f((x-X)/2))*2,a=q.dir[o],b=q.dir[o+1];return a===undefined||b===undefined?[1,0]:[a/127,b/127]},
    // (a platform, a flight of steps, a bridge: where all four corners round the spot have a height it lies between them, else the nearest that has one)
    deck:e?(x,z)=>{const u=x-X-.5,v=z-Z-.5,i=Math.max(0,Math.min(w-2,f(u))),j=Math.max(0,Math.min(h-2,f(v))),o=j*w+i,A=e[o],B=e[o+1],C=e[o+w],D=e[o+w+1];if(A===A&&B===B&&C===C&&D===D){const p=u-i,r=v-j;return(A*(1-p)+B*p)*(1-r)+(C*(1-p)+D*p)*r}const n=e[at(x,z)];return n===n?n:undefined}:none,
    lake:L?(x,z)=>{const n=L[f((z-Z)/4)*q.lw+f((x-X)/4)];return n===n&&n!==undefined?n:null}:()=>null}}
