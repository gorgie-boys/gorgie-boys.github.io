// The tram's own way past Murrayfield: a level bank of concrete beside the railway, ballasted, that climbs over Roseburn Street and the Water of Leith on blue girders.
// The levels come from the laser survey (every ten metres along the middle between the two tracks); the map's own ground is far too coarse for it.
import {W,H,mb,addSeg} from './world.js';
import {T as TILE} from './tile.js';
import {LITE} from './pix.js';
import {kit,Q,face} from './masonry.js';
import {wc0} from './stone.js';
// city metres x 10, z x 10, height x 100, each as the step from the one before
const RUN=[-69,-4878,4765,-100,0,10,-100,0,9,-100,0,9,-100,0,9,-100,0,7,-100,0,4,-100,0,2,-102,6,0,-96,25,-1,-99,31,-1,-92,41,-3,-90,50,-1,-82,56,-1,-82,59,1,-79,62,1,-81,57,1,-82,57,0,-85,51,0,-85,51,0,-87,53,0,-80,59,3,-81,59,3,-79,60,3,-78,65,1,-76,64,1,-77,64,0,-77,65,1,-76,64,4,-79,58,5,-81,61,16,-74,72,30,-69,72,50,-65,77,62,-63,78,60,-64,77,50,-64,76,26,-66,72,9,-72,70,0,-71,67,-8,-79,62,-24,-80,56,-40,-82,54,-47,-87,51,-43,-86,44,-41,-92,40,-34,-92,40,-26,-92,37,-14,-93,37,-5,-93,37,0,-93,37,0,-92,38,0,-93,37,0,-93,37,1,-93,37,0,-93,38,1,-92,37,1,-93,37,1,-93,37,1,-93,38,1,-93,37,1,-92,37,1,-93,37,2,-93,38,1,-93,37,1,-93,37,1,-93,36,-1,-93,38,0,-92,37,0,-93,37,1,-93,37,1,-93,38,2,-93,37,1,-92,37,0,-93,37,0,-93,38,0,-93,37,0,-93,37,0,-93,37,1,-92,37,1,-93,38,4,-93,37,5,-93,37,4,-93,37,0,-93,36,0,-93,36,0,-93,36,0,-93,37,0,-93,37,-1,-93,37,0,-93,37,0,-93,38,0,-93,37,1,-93,37,0,-92,37,1,-93,37,0,-93,37,0,-93,37,0,-93,38,1,-93,37,1,-92,37,1,-94,36,1,-93,36,1,-93,35,3,-94,36,1,-93,36,2,-93,36,2,-94,36,1,-93,36,1,-93,35,2,-94,36,3,-93,36,13,-93,36,25,-94,36,39,-93,36,45,-94,35,45,-93,36,34,-93,36,23,-94,36,7];
const WL=4.9,WR=5.3,SPAN=[[596,628],[1071,1099]],S0=240,BED=.16,A0=466,A1=505,PL=523;// between A0 and A1 lies the stop, level with the ground; its platforms reach to PL
let P=[],B=[1e9,-1e9,1e9,-1e9],built=false;
const hyp=Math.hypot,mul=(c,k)=>c.map(v=>v*k);
let any=false;
// ?ahead: the page rode here from somewhere else, and the tram wants to know how high its line lies on the bank that came with the blocks
export const again=()=>{if(P.length&&!any)return;any=true;built=false};
function plan(){P=[];built=true;if(TILE.k!=='murrayfield'&&!any)return;let x=0,z=0,y=0;for(let i=0;i<RUN.length;i+=3){x+=RUN[i];z+=RUN[i+1];y+=RUN[i+2];P.push({x:x/10-TILE.o[0],z:z/10-TILE.o[1],y:y/100,s:S0+i/3*10})}
  P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=hyp(b.x-a.x,b.z-a.z);p.ux=(b.x-a.x)/l;p.uz=(b.z-a.z)/l;B[0]=Math.min(B[0],p.x-9);B[1]=Math.max(B[1],p.x+9);B[2]=Math.min(B[2],p.z-9);B[3]=Math.max(B[3],p.z+9)});
  // never under the ground it lies on, and no steps
  for(let i=0;i<P.length;i++){let m=-1e9;for(let t=-.5;t<=.5;t+=.25){const q=P[t<0?Math.max(0,i-1):Math.min(P.length-1,i+1)],f=Math.abs(t),X=P[i].x+(q.x-P[i].x)*f,Z=P[i].z+(q.z-P[i].z)*f;for(let o=-WL;o<=WR;o+=1.7)m=Math.max(m,H(X-P[i].uz*o,Z+P[i].ux*o))}P[i].g=m+.03}
  const y0=P.map(p=>Math.max(p.y,p.g));P.forEach((p,i)=>{p.y=Math.max(p.g,(y0[Math.max(0,i-1)]+2*y0[i]+y0[Math.min(P.length-1,i+1)])/4)})}
// where a point lies on it: [height, how far across (to the right of the way south-west), how far along]
function on(x,z,m=0){if(!built)plan();if(!P.length||x<B[0]||x>B[1]||z<B[2]||z>B[3])return null;let r=null;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(Math.abs(x-a.x)+Math.abs(z-a.z)>26)continue;const p=(x-a.x)*a.ux+(z-a.z)*a.uz,q=(b.x-x)*b.ux+(b.z-z)*b.uz;if(p<-1e-6||q<-1e-6||p+q<1e-6)continue;const f=p/(p+q),s=a.s+(b.s-a.s)*f;if(s>A0&&s<A1)continue;const X=a.x+(b.x-a.x)*f,Z=a.z+(b.z-a.z)*f,ux=a.ux*(1-f)+b.ux*f,uz=a.uz*(1-f)+b.uz*f,o=-(x-X)*uz+(z-Z)*ux;if(o<-WL-m||o>WR+m)continue;if(!r||Math.abs(o)<Math.abs(r[1]))r=[a.y+(b.y-a.y)*f,o,s]}return r}
// the rails lie flush at the stop and rise out of the ballast on the way out of it
const rise=s=>{const t=Math.max(0,Math.min(1,s>=A1?(s-A1)/30:(A0-s)/26));return t*t*(3-2*t)};
// the height of the track bed at a point, null beside it
export const tramY=(x,z)=>{const r=on(x,z);return r?r[0]:null};
export const lineY=(x,z)=>tramY(x,z)??H(x,z);
// where the wheels run
export const carY=(x,z)=>{const r=on(x,z);return r?r[0]+.11+(BED+.13)*rise(r[2]):H(x,z)};
// the parts of a line that still lie on the ground or in the road
export function offDeck(p){if(!built)plan();if(!P.length)return[p];const o=[];let c=[];for(const q of p){const u=on(q[0],q[1])!==null;if(u){if(c.length){c.push(q);if(c.length>1)o.push(c)}c=[q]}else c.push(q)}if(c.length>1)o.push(c);return o.filter(c=>c.some(q=>on(q[0],q[1])===null))}
const CONC=()=>wc0(10,[.315,.310,.295],3),EDGE=[.30,.30,.288],GAL=[.30,.31,.32],BLUE=[.030,.052,.125],DARK=[.036,.036,.038],STEEL=[.115,.105,.095],RUST=[.060,.036,.025];
export function tramway(){if(!built)plan();if(!P.length)return;kit(0,0);const map=W.map,con=CONC();
  // the mapped rails jog by a foot here and there: take them as the smooth curves they are. The ends stay, for other pieces join there
  for(const r of map.rails||[]){const l=r.l;if(r.k!=='tram'||r.even||l.length<8)continue;let t=false;const S=[0];for(let i=0;i<l.length;i+=2){if(l[i]>B[0]&&l[i]<B[1]&&l[i+1]>B[2]&&l[i+1]<B[3])t=true;if(i)S.push(S.at(-1)+hyp(l[i]-l[i-2],l[i+1]-l[i-1]))}if(!t)continue;
    const T=S.at(-1),n=Math.max(2,Math.round(T/(LITE?8:5))),q=[];for(let k=0,j=0;k<=n;k++){const d=T*k/n;while(j<S.length-2&&S[j+1]<d)j++;const f=Math.min(1,(d-S[j])/(S[j+1]-S[j]||1));q.push([l[j*2]+(l[j*2+2]-l[j*2])*f,l[j*2+1]+(l[j*2+3]-l[j*2+1])*f])}
    for(let k=0;k<7;k++){const c=q.map(v=>[...v]);for(let i=1;i<n;i++)for(const d of[0,1])q[i][d]=c[i][d]*.5+(c[i-1][d]+c[i+1][d])*.25}r.l=q.flat();r.even=1}
  const at=(i,o,y)=>{const p=P[i];return[p.x-p.uz*o,y,p.z+p.ux*o]},low=(a,b)=>{let m=1e9;for(let i=0;i<=4;i++)for(const k of[-.5,.5]){const t=i/4,l=hyp(b[0]-a[0],b[1]-a[1])||1;m=Math.min(m,H(a[0]+(b[0]-a[0])*t-(b[1]-a[1])/l*k,a[1]+(b[1]-a[1])*t+(b[0]-a[0])/l*k))}return m};
  const seg=(a,b,y0,y1)=>{const L=hyp(b[0]-a[0],b[1]-a[1]);if(L<.05)return;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;addSeg({ax:a[0],az:a[1],dx,dz,L,nx:-dz,nz:dx,y0,y1,fr:0,b:-1,hy:1})};
  // points anywhere along: the stretch is cut at the ends of the bridges
  const C=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],T=[0];for(const s of SPAN)for(const e of s)if(e>a.s+.3&&e<b.s-.3)T.push((e-a.s)/(b.s-a.s));for(const e of[A0,A1,PL])if(e>a.s+.3&&e<b.s-.3)T.push((e-a.s)/(b.s-a.s));T.push(1);T.sort((p,q)=>p-q);for(let k=0;k<T.length-1;k++){const mk=t=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t,ux:a.ux+(b.ux-a.ux)*t,uz:a.uz+(b.uz-a.uz)*t,s:a.s+(b.s-a.s)*t}),m=a.s+(b.s-a.s)*(T[k]+T[k+1])/2;if(m>A0&&m<A1)continue;C.push([mk(T[k]),mk(T[k+1]),SPAN.some(s=>m>s[0]&&m<s[1])])}}
  const pt=(p,o,y)=>[p.x-p.uz*o,y,p.z+p.ux*o],xz=(p,o)=>[p.x-p.uz*o,p.z+p.ux*o];
  const up=(m,a,b,c,d,col)=>Q(m,a,b,c,d,col);
  for(const[a,b,br]of C){const L=hyp(b.x-a.x,b.z-a.z);
    // loose stones from edge to edge; the shader draws sleepers only near the middle of a track, so this far out there are none
    mb('track',a.x,a.z).quad(pt(a,WR,a.y),pt(b,WR,b.y),pt(b,-WL,b.y),pt(a,-WL,a.y),[0,1,0],[a.s,14,b.s,14,b.s,24,a.s,24],[1,1,1]);
    if(b.s>A1-.1&&b.s<PL+.1)continue;
    for(const[o,sd]of[[WR,1],[-WL,-1]]){const f=sd>0?[a,b]:[b,a],p=xz(f[0],o),q=xz(f[1],o),g=low(p,q),h=Math.min(a.y,b.y)-g,V=(k,d,y)=>pt(f[k],o+d*sd,f[k].y+y);
      if(br){// a blue girder with its flanges and stiffeners, and what you see from below
        Q('paint',V(0,.02,-1.30),V(1,.02,-1.30),V(1,.02,-.16),V(0,.02,-.16),BLUE);Q('paint',V(0,-.4,-1.30),V(1,-.4,-1.30),V(1,.22,-1.30),V(0,.22,-1.30),BLUE);Q('paint',V(0,.22,-1.30),V(1,.22,-1.30),V(1,.22,-1.22),V(0,.22,-1.22),BLUE);Q('paint',V(0,.22,-1.22),V(1,.22,-1.22),V(1,.02,-1.22),V(0,.02,-1.22),BLUE);Q('paint',V(1,-.4,-1.30),V(0,-.4,-1.30),V(0,-.4,-.9),V(1,-.4,-.9),mul(BLUE,.6))}
      else if(h>.12)face(p,q,g-.6,[f[0].y-.16,f[1].y-.16],con,null,{noseg:1});
      if(h<.12&&!br)continue;
      // the concrete edge beam
      Q('paint',V(0,.12,-.18),V(1,.12,-.18),V(1,.12,.34),V(0,.12,.34),EDGE);Q('paint',V(0,.12,.34),V(1,.12,.34),V(1,-.20,.34),V(0,-.20,.34),EDGE);Q('paint',V(1,-.20,-.02),V(0,-.20,-.02),V(0,-.20,.34),V(1,-.20,.34),mul(EDGE,.9));Q('paint',V(0,-.02,-.18),V(1,-.02,-.18),V(1,.12,-.18),V(0,.12,-.18),mul(EDGE,.6));
      seg(p,q,br?Math.min(a.y,b.y)-.2:g-.6,Math.max(a.y,b.y)+1.4);
      if(h<.6&&!br)continue;
      // a plain galvanised railing: posts, three thin bars and a handrail
      const n=Math.max(1,Math.round(L/(LITE?4:2))),lx=(q[0]-p[0])/L,lz=(q[1]-p[1])/L,W3=(t,d,y)=>{const y0=f[0].y+(f[1].y-f[0].y)*t/L;return[p[0]+lx*t-lz*(d-.04),y0+y,p[1]+lz*t+lx*(d-.04)]};
      for(let i=0;i<n;i++){const t=L*(i+.5)/n;for(const[u0,d0,u1,d1]of[[-.035,.03,.035,.03],[.035,-.03,-.035,-.03],[-.035,-.03,-.035,.03],[.035,.03,.035,-.03]])Q('metal',W3(t+u0,d0,.34),W3(t+u1,d1,.34),W3(t+u1,d1,1.40),W3(t+u0,d0,1.40),GAL)}
      for(const[y,e]of[[.55,.018],[.82,.018],[1.09,.018],[1.40,.035]]){Q('metal',W3(0,e,y-e),W3(L,e,y-e),W3(L,e,y+e),W3(0,e,y+e),GAL);Q('metal',W3(L,-e,y-e),W3(0,-e,y-e),W3(0,-e,y+e),W3(L,-e,y+e),GAL);if(e>.02)Q('metal',W3(0,e,y+e),W3(L,e,y+e),W3(L,-e,y+e),W3(0,-e,y+e),GAL)}}
    if(br){Q('smooth',pt(b,WR,b.y-1.02),pt(a,WR,a.y-1.02),pt(a,-WL,a.y-1.02),pt(b,-WL,b.y-1.02),DARK)}}
  // the abutments: a wall across under each end of a bridge, and nobody walks out over the girders
  for(const s of SPAN)for(const k of[0,1]){const c=C.find(c=>Math.abs(c[k?1:0].s-s[k])<.4&&c[2]);if(!c)continue;const p=c[k?1:0],L=xz(p,-WL),R=xz(p,WR),[A,Z]=k?[L,R]:[R,L],g=low(A,Z)-.6;face(A,Z,g,p.y-1.0,con,null,{noseg:1});seg(A,Z,g,p.y-1.0);const e=k?1.2:-1.2,q={...p,x:p.x+p.ux*e,z:p.z+p.uz*e};seg(xz(q,-WL),xz(q,WR),p.y-.4,p.y+2.2)}
  // where the platforms end the bank shows its side, and at its far ends its face
  {const c=C.find(c=>Math.abs(c[0].s-PL)<.4);if(c){const p=c[0];for(const[a,b]of[[-WL-1.1,-WL],[WR,WR+.7]]){const A=xz(p,b),Z=xz(p,a),g=low(A,Z)-.6;face(A,Z,g,p.y-.06,con,null,{noseg:1})}}
   for(const[p,k]of[[C[0][0],0],[C.at(-1)[1],1]]){const L=xz(p,-WL),R=xz(p,WR),[A,Z]=k?[R,L]:[L,R];face(A,Z,low(A,Z)-.6,p.y,con,null,{noseg:1})}}
  /* the two tracks: sleepers in their own ridge of stones, and the rails */
  for(const r of map.rails||[]){if(r.k!=='tram')continue;let run=0;for(let i=0;i<r.l.length-2;i+=2){const ax=r.l[i],az=r.l[i+1],l=hyp(r.l[i+2]-ax,r.l[i+3]-az);if(l<.05)continue;const n=Math.max(1,Math.round(l/(LITE?8:5))),ux=(r.l[i+2]-ax)/l,uz=(r.l[i+3]-az)/l;
      for(let k=0;k<n;k++){const s0=l*k/n,s1=l*(k+1)/n,p=[ax+ux*s0,az+uz*s0],q=[ax+ux*s1,az+uz*s1];const u=on(...p),v=on(...q);if(!u&&!v)continue;const yp=u?u[0]:Math.max(H(...p),v[0]),yq=v?v[0]:Math.max(H(...q),u[0]),fp=u?rise(u[2]):0,fq=v?rise(v[2]):0,G=(a,o,h)=>[a[0]-uz*o,(a===p?yp+h*fp:yq+h*fq)+.02,a[1]+ux*o];
        const T=(a,h,b,k,N)=>mb('track',p[0],p[1]).quad(G(p,a,h),G(q,a,h),G(q,b,k),G(p,b,k),N,[run+s0,a,run+s1,a,run+s1,b,run+s0,b],[1,1,1]);T(1.36,BED,-1.36,BED,[0,1,0]);T(1.75,.01,1.36,BED,[-uz*.5,.86,ux*.5]);T(-1.36,BED,-1.75,.01,[uz*.5,.86,-ux*.5]);
        for(const o of[-.7525,.7525]){const Y=(a,o,h)=>{const v=G(a,o,h);if(h>BED)v[1]+=.055;return v},Z=(o0,h0,o1,h1,N,c)=>mb('paint',p[0],p[1]).quad(Y(p,o+o0,h0),Y(q,o+o0,h0),Y(q,o+o1,h1),Y(p,o+o1,h1),N,[0,0,1,0,1,1,0,1],c);Z(.036,BED+.13,-.036,BED+.13,[0,1,0],STEEL);if(LITE)continue;Z(.036,BED,.036,BED+.13,[-uz,0,ux],RUST);{const a=Y(q,o-.036,BED),b=Y(p,o-.036,BED),c=Y(p,o-.036,BED+.13),d=Y(q,o-.036,BED+.13);mb('paint',p[0],p[1]).quad(a,b,c,d,[uz,0,-ux],[0,0,1,0,1,1,0,1],RUST)}}}
      run+=l}}
  // no trees on it and no old fence buried in it
  if(map.trees)map.trees=map.trees.filter(t=>on(t[0],t[1],1)===null);
  // nor shrubs and grass through the ballast
  if(W.shrubs)W.shrubs=W.shrubs.filter(q=>on(q[0],q[1],2)===null);if(W.turf){const t0=W.turf;W.turf=(x,z)=>on(x,z,.5)!==null?0:t0(x,z)}{const m0=W.mown;W.mown=(x,z)=>on(x,z,.2)!==null||!!(m0&&m0(x,z))}
  if(map.bars)map.bars=map.bars.flatMap(b=>{const l=b.l;if(!l||l.length<4)return[b];const o=[],ins=(x,z)=>on(x,z,.6)!==null;let was=ins(l[0],l[1]),hit=was,c=was?[]:[l[0],l[1]],px=l[0],pz=l[1];const add=(x,z)=>{const n=c.length;if(n<2||hyp(c[n-2]-x,c[n-1]-z)>.05)c.push(x,z)},end=()=>{if(c.length>3)o.push(c);c=[]};
    for(let i=0;i<l.length-2;i+=2){const n=Math.max(1,Math.ceil(hyp(l[i+2]-l[i],l[i+3]-l[i+1])/1.5));for(let k=1;k<=n;k++){const x=l[i]+(l[i+2]-l[i])*k/n,z=l[i+1]+(l[i+3]-l[i+1])*k/n,w=ins(x,z);if(w!==was){hit=true;if(w){add(px,pz);end()}else c=[x,z];was=w}else if(!w&&k===n)add(x,z);px=x;pz=z}}
    end();return hit?o.map(l=>({...b,l})):[b]});
  // you can walk out along the bank from the stop, level with the rails
  const D0=W.deck;W.deck=(x,z)=>{const r=on(x,z);if(r&&!SPAN.some(s=>r[2]>s[0]-.05&&r[2]<s[1]+.05))return r[0];return D0?D0(x,z):undefined}}
