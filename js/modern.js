import {glassShops} from './front.js';
import {T as TILE} from './tile.js';
import {wc0,cast} from './stone.js';
// Post-war and present-day blocks: offices, hotels, the St James Quarter, the Exchange. Four ways of building a wall, one picked per building.
const KEEP=/New College|Balmoral|Donaldson|Medical School|Waverley Gate|College of Art|Futures|Andrew's House|Palace|Hospital|Assembly|McEwan|Jenners|Caledonian|Fraser|Museum|Gallery|Library|Infirmary|Church|Academy|Castle|Old |Brewery|Mill|Tenement|Villa|Lodge|Baths|Mansion/i;
const area=c=>{let s=0;const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;s+=c[i*2]*c[j*2+1]-c[j*2]*c[i*2+1]}return Math.abs(s)/2};
// how much of a surveyed roof is flat
const level=L=>{let a=0,f=0;for(const[g,r]of L.f){let s=0;for(let i=0;i<r.length;i++){const p=r[i]*2,q=r[(i+1)%r.length]*2;s+=L.p[p]*L.p[q+1]-L.p[q]*L.p[p+1]}s=Math.abs(s);a+=s;if(Math.hypot(g[0],g[1])<.09)f+=s}return a?f/a:0};
// blocks of the sixties and after on Princes Street and George Street, by the pavement in front of them (city metres), with the way each is built and its colours
const POST=[[2170,-1464,2,[.62,.60,.55],[.10,.115,.13]],[2221,-1480,4,[.158,.170,.188],[.158,.170,.188]],[2254,-1490,1,[.50,.49,.46],[.40,.41,.42]],[1943,-1394,4,[.21,.20,.185],[.16,.17,.18]],[2041,-1424,3,[.50,.47,.40],[.3,.3,.3]],[2062,-1431,0,[.42,.41,.39],[.3,.3,.3]],[1782,-1345,1,[.55,.53,.48],[.30,.32,.33]],[2369,-1525,2,[.20,.21,.22],[.10,.115,.13]],[2556,-1583,4,[.23,.215,.185],[.2,.2,.2]],[2433,-1545,2,[.24,.18,.12],[.14,.10,.07]],[2013,-1581,3,[.52,.49,.42],[.3,.3,.3]],[229.5,-93.8,5,[.52,.512,.49],[.30,.235,.155]]];
// known by name: the offices faced in buff stone, and the old stone houses that the map calls blocks of glass
const FACED={'Saltire Court':[0,0,0,[.50,.43,.32],[.3,.3,.3]],'Standard Life House':[0,0,0,[.52,.46,.36],[.3,.3,.3]]};
const TRUE=[[/^(RBS|Minto House|Adam House|Charles Stewart House|Paterson's Land|St John's Land|Psychology Building|Wilkie Building|Old Moray House)$/,'tenement',0],[/^Teviot Row House$/,'tenement',1],[/^(Reid Concert Hall|Norton Park)$/,'school',0]];
const post=b=>{if(FACED[b.n])return FACED[b.n];const[X,Z]=TILE.o;for(const p of POST){const x=p[0]-X,z=p[1]-Z;if(Math.abs(x)>900||Math.abs(z)>800)continue;for(const r of b.r){const c=r.c,n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,A=c[i*2]-c[j*2],B=c[i*2+1]-c[j*2+1],L=Math.hypot(A,B);if(L>4&&Math.hypot((c[i*2]+c[j*2])/2-B/L*8-x,(c[i*2+1]+c[j*2+1])/2+A/L*8-z)<3)return p}}}return null};
export const isModern=b=>{if(b.md!==undefined)return b.md;const r=told(b);
  // a flat roof runs out to its walls: the map's own outline was drawn in for a slope, and left a gap of a metre or more behind the parapet
  if(r&&!b.L&&b.i){b.i=null;b.tv=b.r.flatMap(q=>q.c);b.ti=[]}
  return r};
const told=b=>{let r=0;if(b.n)for(const[q,k,ck]of TRUE)if(q.test(b.n)&&/flats|house|tenement/.test(b.k)){b.k=k;b.m='s';b.all=1;if(ck)b.ck=1;return b.md=0}/* all: dressed on every side */if(/flats|tenement|school/.test(b.k)&&(b.post=post(b)))return b.md=1;if(b.k==='flats'&&!b.L&&b.h>7&&!KEEP.test(b.n||'')){const a=area(b.r[0].c);if(b.m==='g'||b.m==='m'&&a>400||a>2200&&b.h>10||a>1300&&b.h>17)r=1}else if((b.k==='school'||b.k==='tenement')&&b.m==='g'&&!KEEP.test(b.n||''))r=1;else if(b.L&&b.k==='school'&&!/church|chapel|worship|cathedral|castle|palace/.test(b.t||'')&&b.h>4&&!KEEP.test(b.n||'')&&level(b.L)>.62)r=1;return b.md=r};
const PALE=[[.62,.57,.475],[.57,.53,.465],[.585,.585,.565],[.50,.44,.35]],CON=[[.50,.49,.46],[.42,.41,.39],[.56,.53,.48]],PAN=[[.10,.115,.13],[.30,.32,.33],[.62,.63,.62],[.16,.22,.24],[.40,.31,.22]],DK=[.045,.048,.052];
export function modernFace(b,K,L,y0,g,top,far,R,sh){const even=f=>(m,a,z,u,v,o,c,...r)=>m==='smooth'?f('wall',a,z,u,v,o,wc0(45,c.map(v=>v*.56),0),...r):f(m,a,z,u,v,o,c,...r),q=even(K.q),ledge=even(K.ledge),{glass}=K,k=b.s*7919%101/101,st=b.post?b.post[2]:b.m==='g'?(k<.45?2:k<.75?1:0):(k<.42?0:k<.72?1:3),pick=a=>a[Math.floor(k*977)%a.length];
  const h=top-g,gh=Math.min(h*.5,4.4),nf=Math.max(1,Math.round((h-gh-.9)/3.65)),fh=(h-gh-.9)/nf,want=far?6:st===3?2.1:st===0?3.4:st===4?3.3:3,n=Math.max(1,Math.round((L-.6)/want)),p=(L-.6)/n,S=b.post?b.post[3]:pick(st===3?CON:PALE),M=b.post?b.post[4]:pick(PAN);
  // white render over a low brick storey, with ribbons of dark windows: the high school in Gorgie
  if(st===5){const N=Math.max(1,Math.round((h-.5)/3.5)),H1=(h-.5)/N,W=wc0(31,S,1),B2=wc0(15,M,1),FR=[.050,.054,.060],ZN=[.20,.21,.22],hi=g+N*H1,d=.13,{hole,stain}=K;for(let f=0;f<N;f++){const y=g+f*H1,c=f?W:B2,yb=f?y:y0,ya=y+1.02,yt=y+2.58;
      if(L<1.7){q('wall',0,L,yb,y+H1,0,c);continue}const e=L<4?.3:.9,m=Math.max(1,Math.round((L-2*e)/9)),w=(L-2*e)/m;q('wall',0,L,yb,ya,0,c);q('wall',0,L,yt,y+H1,0,c);let s=0;
      // the openings are cut into the wall, and the frames stand a hand's breadth back in them
      for(let i=0;i<m;i++){const a=e+i*w+(i?.45:0),z=e+(i+1)*w-(i<m-1?.45:0),n=Math.max(1,Math.round((z-a)/(far?3.2:1.85))),p=(z-a)/n;q('wall',s,a,ya,yt,0,c);s=z;hole(a,z,ya,yt,d,far?DK:ZN,'paint');for(let j=0;j<n;j++){glass(a+p*j,a+p*(j+1),ya,yt,-d+.01,1);if(j&&!far)q('paint',a+p*j-.045,a+p*j+.045,ya,yt,-d+.05,FR)}
        if(!far){ledge('paint',a-.03,z+.03,ya-.055,ya,.055,ZN);if(stain)stain(a-.1,z+.1,ya-1.0,ya-.055,f?.30:.22,1)}}q('wall',s,L,ya,yt,0,c)}
    q('wall',0,L,hi,top+.3,0,W);if(!far&&L>1.7){q('paint',0,L,g+H1-.025,g+H1+.005,.006,[.10,.10,.10]);if(stain)stain(0,L,top-.95,top+.22,.42);for(let s=9;s<L-2;s+=18){const e=.9,w=(L-2*e)/Math.max(1,Math.round((L-2*e)/9)),x=e+Math.round((s-e)/w)*w;if(x>1&&x<L-1)ledge('paint',x-.045,x+.045,g+.1,top+.1,.11,ZN)}}ledge('paint',0,L,top+.22,top+.34,.10,[.30,.31,.32]);return}
  // the street level: glass between dark posts, with a deep band over it
  if(sh)glassShops(K,{...sh,L,g:g+.02,y0,yb:g+gh-.75,yt:g+gh,out:.22,R,ink:DK});else{q('smooth',0,L,y0,g+.35,.0,CON[1]);for(let i=0;i<n;i++){const a=.3+i*p;if(far&&i%2)continue;glass(a+.12,Math.min(L-.3,a+p*(far?2:1))-.12,g+.35,g+gh-.75,-.0+.02)}q('paint',0,L,g+.35,g+gh-.75,0,DK)}ledge(st===2||sh?'paint':'smooth',0,L,g+gh-.75,g+gh,.22,st===2||sh?DK:S);
  for(let f=0;f<nf;f++){const y=g+gh+f*fh;if(st===4){// dressed panels with rooms pushed out through them like drawers
      q('smooth',0,L,y,y+fh,0,S);if(!f)ledge('smooth',0,L,y+.02,y+.95,1.15,S.map(v=>v*.92));for(let i=0;i<n;i++){const a=.3+i*p,out=(i*5+f*3)%7<3;if(out&&!far){ledge('smooth',a+.12,a+p-.12,y+.62,y+fh-.10,.95,S.map(v=>v*1.06));glass(a+.42,a+p-.42,y+1.0,y+fh-.38,.96,1)}else{q('paint',a+.2,a+p-.2,y+1.0,y+fh-.45,.004,DK);glass(a+.24,a+p-.24,y+1.04,y+fh-.49,.012,1)}}
      for(let i=0;i<=n;i++)q('paint',Math.max(0,.3+i*p-.02),.3+i*p+.02,y,y+fh,.006,S.map(v=>v*.55))}
    else if(st===0||st===3){const sill=st===3?1.0:.75;q('smooth',0,L,y,y+sill,.05,st===3?S.map(v=>v*.9):S);q('paint',0,L,y+sill,y+fh,0,DK);for(let i=0;i<n;i++)glass(.3+i*p+.24,.3+(i+1)*p-.24,y+sill,y+fh-.12,.02,1);ledge('smooth',0,L,y+fh-.14,y+fh+.02,.12,S)}
    else if(st===1){ledge('paint',0,L,y,y+1.05,.10,M);q('paint',0,L,y+1.05,y+fh,0,DK);for(let i=0;i<n;i++)glass(.3+i*p+.03,.3+(i+1)*p-.03,y+1.05,y+fh,.02,1)}
    else{q('paint',0,L,y,y+fh,0,DK);for(let i=0;i<n;i++)glass(.3+i*p+.04,.3+(i+1)*p-.04,y+.32,y+fh-.03,.03,1);ledge('paint',0,L,y-.05,y+.3,.09,M)}}
  // posts running the full height, then the parapet
  if(st===0||st===3){const w=st===3?.18:.30;for(let i=0;i<=n;i++){const m=.3+i*p;ledge('smooth',Math.max(0,m-w),Math.min(L,m+w),g+gh,top-.9,st===3?.34:.24,S)}}else if(!far)for(let i=0;i<=n;i+=2){const m=.3+i*p;ledge('paint',m-.05,m+.05,g+gh,top-.9,.16,st===1?M:DK)}
  q('smooth',0,.3,y0,top,.04,st===2?DK:S);q('smooth',L-.3,L,y0,top,.04,st===2?DK:S);ledge(st===2||st===1?'paint':'smooth',0,L,top-.9,top+.35,.26,st===2||st===1?M:S)}
