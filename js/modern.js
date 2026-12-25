import {glassShops} from './front.js';
import {T as TILE} from './tile.js';
import {wc0,cast} from './stone.js';
import {H,mb} from './world.js';
// Post-war and present-day blocks: offices, hotels, the St James Quarter, the Exchange. Four ways of building a wall, one picked per building.
const KEEP=/New College|Balmoral|Donaldson|Medical School|Waverley Gate|College of Art|Futures|Andrew's House|Palace|Hospital|Assembly|McEwan|Jenners|Caledonian|Fraser|Museum|Gallery|Library|Infirmary|Church|Academy|Castle|Old |Brewery|Mill|Tenement|Villa|Lodge|Baths|Mansion/i;
const area=c=>{let s=0;const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;s+=c[i*2]*c[j*2+1]-c[j*2]*c[i*2+1]}return Math.abs(s)/2};
// how much of a surveyed roof is flat
const level=L=>{let a=0,f=0;for(const[g,r]of L.f){let s=0;for(let i=0;i<r.length;i++){const p=r[i]*2,q=r[(i+1)%r.length]*2;s+=L.p[p]*L.p[q+1]-L.p[q]*L.p[p+1]}s=Math.abs(s);a+=s;if(Math.hypot(g[0],g[1])<.09)f+=s}return a?f/a:0};
// blocks of the sixties and after on Princes Street and George Street, by the pavement in front of them (city metres), with the way each is built and its colours
const POST=[[2170,-1464,2,[.62,.60,.55],[.10,.115,.13]],[2221,-1480,4,[.158,.170,.188],[.158,.170,.188]],[2254,-1490,1,[.50,.49,.46],[.40,.41,.42]],[1943,-1394,4,[.21,.20,.185],[.16,.17,.18]],[2041,-1424,3,[.50,.47,.40],[.3,.3,.3]],[2062,-1431,0,[.42,.41,.39],[.3,.3,.3]],[1782,-1345,1,[.55,.53,.48],[.30,.32,.33]],[2369,-1525,2,[.20,.21,.22],[.10,.115,.13]],[2556,-1583,4,[.23,.215,.185],[.2,.2,.2]],[2433,-1545,2,[.24,.18,.12],[.14,.10,.07]],[2013,-1581,3,[.52,.49,.42],[.3,.3,.3]],[229.5,-93.8,5,[.52,.512,.49],[.30,.235,.155]]];
// known by name: the offices faced in buff stone, and the old stone houses that the map calls blocks of glass
const FACED={'Saltire Court':[0,0,0,[.50,.43,.32],[.3,.3,.3]],'Standard Life House':[0,0,0,[.52,.46,.36],[.3,.3,.3]],
  // Holyrood Road: the newspaper offices where the games are made now, their neighbour, the concrete college of 1970, and the flats of this century
  'Rockstar North':[0,0,8,[.28,.235,.165],[.045,.05,.055],[.20,.215,.225]],'Holyrood Park House':[0,0,8,[.31,.28,.22],[.05,.055,.05],[.15,.16,.17]],"St Leonard's Land":[0,0,3,[.44,.41,.355],[.3,.3,.3],null,null,15.6],
  ...Object.fromEntries(['The Park','Morgan Court','Sugarhouse Close Student Accomodation',"O'Shea Hall South",'Panmure Court - Student Roost'].map((n,i)=>[n,[0,0,6,...[[[.49,.47,.42],[.33,.275,.19],[.12,.085,.06]],[[.45,.42,.35],[.30,.24,.165],[.085,.09,.095]]][i%2]]]))};
// blocks without a name, found by the middle of their corners (city metres): how they are built, their render, their brick, their panels, then where they stand
const SINCE=[
  // the flats between the Hibs ground and Lochend loch: Hawkhill Close and West Kilnacre; Lochend Park View and the Butterfly Way; Albion Gardens; Lawrie Reilly Place
  [0,0,6,[.47,.44,.37],[.30,.24,.16],[.075,.08,.085],[4378.9,-2616,4392.4,-2664.9,4323.4,-2689.1,4395,-2532.1]],
  [0,0,6,[.50,.49,.455],[.205,.18,.155],[.095,.078,.062],[4333.7,-2367.1,4231.7,-2439.5,4380.6,-2444.3,4397.4,-2442.5,4395.8,-2417.6,4333.4,-2427.9,4307.1,-2446,4301.2,-2399,4448.4,-2296.9,4388,-2388.4,4363,-2399.2,4363.6,-2349.9,4407,-2352,4300.5,-2431.9,4432.6,-2316]],
  [0,0,6,[.45,.42,.35],[.29,.205,.15],[.12,.125,.13],[4239.3,-2383,4179.8,-2415,4258.5,-2373.3,4281.3,-2408.6,4139.3,-2436.4,4159.1,-2427.8,4199,-2405,4217,-2394]],
  [0,0,6,[.50,.49,.46],[.25,.235,.21],[.16,.17,.18],[4060.9,-2441.2,4161.3,-2245.8,4281.6,-2315.2,4184.1,-2307.4]],
  // Dumbiedykes: two towers of eleven storeys, white and buff with dark red ends, and the pale harled blocks up the brae
  [0,0,7,[.50,.485,.435],[.33,.265,.165],[.120,.055,.047],[3516.2,-1193.4,3511.1,-1248.4]],
  [0,0,7,[.42,.41,.375],[.36,.30,.20],[.050,.055,.062],[3418.3,-1239.4,3435.2,-1254.8,3452.8,-1271.4,3440.9,-1218.3,3441.8,-1181.6,3440,-1200,3425.8,-1199.6,3451.2,-1151.2,3433.9,-1006.7,3433.9,-973.5,3415.2,-928.6,3410.5,-1070.4,3443.5,-1079.3,3431.1,-1132.4,3410.1,-1113.3,3436.5,-1099.5,3350,-984.9,3370.3,-951.6,3375.1,-1036.6,3374.5,-1116,3381.3,-1065,3367.2,-1140.3,3400.2,-986.6,3363.8,-1012.1,3441.4,-1036.4,3426.4,-1162.9,3440.7,-1163.2,3351.4,-931.4]],
  // the works on Roseburn Street, two storeys and no more: joiners, potters and an indoor bowling hall. The last number is how high they stand, over the lowest ground
  [0,0,9,[.40,.37,.31],[.27,.205,.14],[.07,.095,.12],[-154.9,-492],8.6]];
let NEAR=null,FOR=null;const since=b=>{if(FOR!==TILE){FOR=TILE;NEAR=[];for(const p of SINCE)for(let i=0;i<p[6].length;i+=2){const x=p[6][i]-TILE.o[0],z=p[6][i+1]-TILE.o[1];if(Math.abs(x)<800&&Math.abs(z)<700)NEAR.push([x,z,p])}}
  if(!NEAR.length)return null;const c=b.r[0].c,n=c.length/2;let x=0,z=0;for(let i=0;i<n;i++){x+=c[i*2]/n;z+=c[i*2+1]/n}const q=NEAR.find(q=>Math.hypot(q[0]-x,q[1]-z)<2);return q?q[2]:null};
const TRUE=[[/^(RBS|Minto House|Adam House|Charles Stewart House|Paterson's Land|St John's Land|Psychology Building|Wilkie Building|Old Moray House)$/,'tenement',0],[/^Teviot Row House$/,'tenement',1],[/^(Reid Concert Hall|Norton Park)$/,'school',0]];
const post=b=>{if(FACED[b.n])return FACED[b.n];const w=since(b);if(w)return w;const[X,Z]=TILE.o;for(const p of POST){const x=p[0]-X,z=p[1]-Z;if(Math.abs(x)>900||Math.abs(z)>800)continue;for(const r of b.r){const c=r.c,n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,A=c[i*2]-c[j*2],B=c[i*2+1]-c[j*2+1],L=Math.hypot(A,B);if(L>4&&Math.hypot((c[i*2]+c[j*2])/2-B/L*8-x,(c[i*2+1]+c[j*2+1])/2+A/L*8-z)<3)return p}}}return null};
export const isModern=b=>{if(b.md!==undefined)return b.md;const r=told(b);
  if(r&&!b.L){// a flat roof runs out to its walls: the map's own outline was drawn in for a slope, and left a gap of a metre or more behind the
    // parapet. A block of this age has no lums either. The last number of a named one is how high it stands
    if(b.i){b.i=null;b.tv=b.r.flatMap(q=>q.c);b.ti=[]}if(b.post&&b.k!=='school'){b.k='flats';b.m='g'}if(b.post&&b.post[7])b.h=b.y0+b.post[7]-b.y}
  return r};
const told=b=>{let r=0;if(b.n)for(const[q,k,ck]of TRUE)if(q.test(b.n)&&/flats|house|tenement/.test(b.k)){b.k=k;b.m='s';b.all=1;if(ck)b.ck=1;return b.md=0}/* all: dressed on every side */if(/flats|tenement|school/.test(b.k)&&(b.post=post(b)))return b.md=1;if(b.k==='flats'&&!b.L&&b.h>7&&!KEEP.test(b.n||'')){const a=area(b.r[0].c);if(b.m==='g'||b.m==='m'&&a>400||a>2200&&b.h>10||a>1300&&b.h>17)r=1}else if((b.k==='school'||b.k==='tenement')&&b.m==='g'&&!KEEP.test(b.n||''))r=1;else if(b.L&&b.k==='school'&&!/church|chapel|worship|cathedral|castle|palace/.test(b.t||'')&&b.h>4&&!KEEP.test(b.n||'')&&level(b.L)>.62)r=1;return b.md=r};
const PALE=[[.62,.57,.475],[.57,.53,.465],[.585,.585,.565],[.50,.44,.35]],CON=[[.50,.49,.46],[.42,.41,.39],[.56,.53,.48]],PAN=[[.10,.115,.13],[.30,.32,.33],[.62,.63,.62],[.16,.22,.24],[.40,.31,.22]],DK=[.045,.048,.052];
export function modernFace(b,K,L,y0,g,top,far,R,sh){if(b.post&&b.post[2]>5)return since45(b,K,L,y0,g,top,far,R,sh);const even=f=>(m,a,z,u,v,o,c,...r)=>m==='smooth'?f('wall',a,z,u,v,o,wc0(45,c.map(v=>v*.56),0),...r):f(m,a,z,u,v,o,c,...r),q=even(K.q),ledge=even(K.ledge),{glass}=K,k=b.s*7919%101/101,st=b.post?b.post[2]:b.m==='g'?(k<.45?2:k<.75?1:0):(k<.42?0:k<.72?1:3),pick=a=>a[Math.floor(k*977)%a.length];
  const h=top-g;let gh=Math.min(h*.5,4.4),nf=Math.max(1,Math.round((h-gh-.9)/3.65)),fh=(h-gh-.9)/nf,base=.35;
  // a named block on falling ground: its storeys are told off from the roof, so that they meet round the corners, over a blank base
  if(st===3&&b.post&&b.post===FACED[b.n]&&!sh&&top-b.y0>9){const T=top-.9,e=T-b.y0-4;fh=e/Math.max(1,Math.round(e/3.65));nf=Math.max(0,Math.floor((T-g-3)/fh));gh=T-nf*fh-g;base=Math.max(.35,gh-4.2)}
  const want=far?6:st===3?2.1:st===0?3.4:st===4?3.3:3,n=Math.max(1,Math.round((L-.6)/want)),p=(L-.6)/n,S=b.post?b.post[3]:pick(st===3?CON:PALE),M=b.post?b.post[4]:pick(PAN);
  // white render over a low brick storey, with ribbons of dark windows: the high school in Gorgie
  if(st===5){const N=Math.max(1,Math.round((h-.5)/3.5)),H1=(h-.5)/N,W=wc0(31,S,1),B2=wc0(15,M,1),FR=[.050,.054,.060],ZN=[.20,.21,.22],hi=g+N*H1,d=.13,{hole,stain}=K;for(let f=0;f<N;f++){const y=g+f*H1,c=f?W:B2,yb=f?y:y0,ya=y+1.02,yt=y+2.58;
      if(L<1.7){q('wall',0,L,yb,y+H1,0,c);continue}const e=L<4?.3:.9,m=Math.max(1,Math.round((L-2*e)/9)),w=(L-2*e)/m;q('wall',0,L,yb,ya,0,c);q('wall',0,L,yt,y+H1,0,c);let s=0;
      // the openings are cut into the wall, and the frames stand a hand's breadth back in them
      for(let i=0;i<m;i++){const a=e+i*w+(i?.45:0),z=e+(i+1)*w-(i<m-1?.45:0),n=Math.max(1,Math.round((z-a)/(far?3.2:1.85))),p=(z-a)/n;q('wall',s,a,ya,yt,0,c);s=z;hole(a,z,ya,yt,d,far?DK:ZN,'paint');for(let j=0;j<n;j++){glass(a+p*j,a+p*(j+1),ya,yt,-d+.01,1);if(j&&!far)q('paint',a+p*j-.045,a+p*j+.045,ya,yt,-d+.05,FR)}
        if(!far){ledge('paint',a-.03,z+.03,ya-.055,ya,.055,ZN);if(stain)stain(a-.1,z+.1,ya-1.0,ya-.055,f?.30:.22,1)}}q('wall',s,L,ya,yt,0,c)}
    q('wall',0,L,hi,top+.3,0,W);if(!far&&L>1.7){q('paint',0,L,g+H1-.025,g+H1+.005,.006,[.10,.10,.10]);if(stain)stain(0,L,top-.95,top+.22,.42);for(let s=9;s<L-2;s+=18){const e=.9,w=(L-2*e)/Math.max(1,Math.round((L-2*e)/9)),x=e+Math.round((s-e)/w)*w;if(x>1&&x<L-1)ledge('paint',x-.045,x+.045,g+.1,top+.1,.11,ZN)}}ledge('paint',0,L,top+.22,top+.34,.10,[.30,.31,.32]);return}
  // the street level: glass between dark posts, with a deep band over it
  if(sh)glassShops(K,{...sh,L,g:g+.02,y0,yb:g+gh-.75,yt:g+gh,out:.22,R,ink:DK});else{q('smooth',0,L,y0,g+base,.0,base>1?S:CON[1]);for(let i=0;i<n;i++){const a=.3+i*p;if(far&&i%2)continue;glass(a+.12,Math.min(L-.3,a+p*(far?2:1))-.12,g+base,g+gh-.75,-.0+.02,b.n&&b.post===FACED[b.n]?1:0)}q('paint',0,L,g+base,g+gh-.75,0,DK)}ledge(st===2||sh?'paint':'smooth',0,L,g+gh-.75,g+gh,.22,st===2||sh?DK:S);
  for(let f=0;f<nf;f++){const y=g+gh+f*fh;if(st===4){// dressed panels with rooms pushed out through them like drawers
      q('smooth',0,L,y,y+fh,0,S);if(!f)ledge('smooth',0,L,y+.02,y+.95,1.15,S.map(v=>v*.92));for(let i=0;i<n;i++){const a=.3+i*p,out=(i*5+f*3)%7<3;if(out&&!far){ledge('smooth',a+.12,a+p-.12,y+.62,y+fh-.10,.95,S.map(v=>v*1.06));glass(a+.42,a+p-.42,y+1.0,y+fh-.38,.96,1)}else{q('paint',a+.2,a+p-.2,y+1.0,y+fh-.45,.004,DK);glass(a+.24,a+p-.24,y+1.04,y+fh-.49,.012,1)}}
      for(let i=0;i<=n;i++)q('paint',Math.max(0,.3+i*p-.02),.3+i*p+.02,y,y+fh,.006,S.map(v=>v*.55))}
    else if(st===0||st===3){const sill=st===3?1.0:.75;q('smooth',0,L,y,y+sill,.05,st===3?S.map(v=>v*.9):S);q('paint',0,L,y+sill,y+fh,0,DK);for(let i=0;i<n;i++)glass(.3+i*p+.24,.3+(i+1)*p-.24,y+sill,y+fh-.12,.02,1);ledge('smooth',0,L,y+fh-.14,y+fh+.02,.12,S)}
    else if(st===1){ledge('paint',0,L,y,y+1.05,.10,M);q('paint',0,L,y+1.05,y+fh,0,DK);for(let i=0;i<n;i++)glass(.3+i*p+.03,.3+(i+1)*p-.03,y+1.05,y+fh,.02,1)}
    else{q('paint',0,L,y,y+fh,0,DK);for(let i=0;i<n;i++)glass(.3+i*p+.04,.3+(i+1)*p-.04,y+.32,y+fh-.03,.03,1);ledge('paint',0,L,y-.05,y+.3,.09,M)}}
  // posts running the full height, then the parapet
  if(st===0||st===3){const w=st===3?.18:.30;for(let i=0;i<=n;i++){const m=.3+i*p;ledge('smooth',Math.max(0,m-w),Math.min(L,m+w),g+gh,top-.9,st===3?.34:.24,S)}}else if(!far)for(let i=0;i<=n;i+=2){const m=.3+i*p;ledge('paint',m-.05,m+.05,g+gh,top-.9,.16,st===1?M:DK)}
  q('smooth',0,.3,y0,top,.04,st===2?DK:S);q('smooth',L-.3,L,y0,top,.04,st===2?DK:S);ledge(st===2||st===1?'paint':'smooth',0,L,top-.9,top+.35,.26,st===2||st===1?M:S)}

/* ---------- homes, offices and works since the war, by name or by place ---------- */
// The storeys are told off from the roof down and are the same all the way round, so the rows of windows meet at every corner, and on a
// brae the low side simply has more of them. Windows are cut into the wall; from a distance they are laid on it.
const WHITE=0,DARK=1,FRAME=[.050,.054,.060],SILL=[.20,.21,.22];
// height of a storey: by the number somebody counted, if that makes sense, or else by what is usual
const storey=(b,h,want)=>want<3&&b.lv>2&&h/b.lv>2.45&&h/b.lv<3.3?h/b.lv:h/Math.max(1,Math.round(h/want));
function since45(b,K,L,y0,g,top,far,R,sh){
  const st=b.post[2],{q,ledge,glass,hole,stain,P}=K,[S,B,C]=[b.post[3],b.post[4],b.post[5]||b.post[4]];
  const ground=u=>{const p=P(u,0,.8);return H(p[0],p[2])},lie=Math.min(ground(L*.08),ground(L*.5),ground(L*.92));
  const crest=st===8?.5:st===9?.45:.4,T=top-crest,fh=storey(b,T-Math.min(b.y0,b.y),st===8?3.8:st===9?4:2.9),shop=sh?Math.min(g+4.3,T-1):-1e9;
  if(sh){glassShops(K,{...sh,L,g:g+.02,y0,yb:shop-.75,yt:shop,out:.22,R,ink:DK});ledge('paint',0,L,shop-.75,shop,.22,DK)}
  // one stretch of wall in one storey, with openings [from, to, sill, head, kind of window] cut out of it
  const cut=(m,c,u0,u1,y,Y,ops,d=.13)=>{let s=u0;y=Math.max(y,shop);if(Y-y<.01)return;
    for(const[a,z,e,t,kind]of far?[]:ops){q(m,s,a,y,Y,0,c);q(m,a,z,y,e,0,c);q(m,a,z,t,Y,0,c);hole(a,z,e,t,d,c,m);panes(a,z,e,t,kind,.01-d);s=z}
    q(m,s,u1,y,Y,0,c);if(far)for(const[a,z,e,t,kind]of ops)panes(a,z,e,t,kind,.015)};
  // a wide opening has several casements side by side
  const panes=(a,z,e,t,kind,o)=>{const n=Math.max(1,Math.round((z-a)/(far?4:2.3))),w=(z-a)/n;for(let i=0;i<n;i++)glass(a+w*i,a+w*(i+1),e,t,o,kind)};
  const clear=(ops,y,u)=>ops.filter(o=>o[2]>y+.35&&o[2]>shop+.15&&!(u&&o[0]<u[1]&&o[1]>u[0]&&o[2]<u[2]));
  const sill=(a,z,e)=>{if(far)return;(e<lie+4.5?ledge:q)('paint',a-.04,z+.04,e-.05,e,.05,SILL);if(R()<.4)stain(a-.05,z+.05,e-.9,e-.05,.16+R()*.14,1)};
  // the way in: a glazed door under a canopy, standing on the ground wherever that is
  const door=(c,w)=>{const y=ground(c);if(sh||far)return null;q('paint',c-w-.1,c+w+.1,y-.3,y+2.5,.012,FRAME);glass(c-w,c+w,y+.04,y+2.4,.022,DARK);
    ledge('paint',c-w-.5,c+w+.5,y+2.62,y+2.76,1.25,st===7?[.42,.41,.39]:C);return[c-w-.6,c+w+.6,y+2.8]};
  const cope=(o,h,c)=>ledge('paint',0,L,top+.24-(o>.3?.12:0),top+.24+h,o,c);
  (st===6?flats:st===7?council:st===8?offices:works)();

  // flats of this century: brick below and up some of the bays, render between, dark panels round the top, balconies
  function flats(){const W=wc0(31,S,1),BR=wc0(15,B,1),nb=L<5?1:Math.max(1,Math.round(L/6.3)),bw=L/nb,s0=b.s%3,zinc=b.s%5<3&&fh*3<T-lie;
    const wide=L>8,at=i=>L<5?3:(i+s0)%3,ins=[];if(wide)for(let i=nb>2?1:0;i<nb;i+=4)ins[i]=door((i+.5)*bw,.95);
    for(let i=0;i<nb;i++){const u0=i*bw,u1=u0+bw,c=u0+bw/2,k=at(i),lo=Math.max(ground(u0+.4),ground(u1-.4)),n=Math.max(1,Math.ceil((T-lo-.7)/fh));
      for(let j=0;j<n;j++){const Y=T-j*fh,y=Y-fh,low=j===n-1,m=zinc&&!j?'paint':'wall',col=zinc&&!j?C:low||k===0?BR:W,h=Y-.42;if(Y<shop)break;
        const deck=k===1&&y>lo+2&&y>shop+.4&&!far;let ops=[];
        if(k===0)ops=[[c-1.85,c-.6,y+.5,h,DARK],[c+.6,c+1.85,y+.5,h,DARK]];
        else if(k===1)ops=[[c-2.1,c+.2,deck?y+.08:y+.8,h,DARK],[c+1,c+2.1,y+.95,h,DARK]];
        else if(k===2)ops=[[c-2,c-.1,y+.75,h,DARK],[c+1.2,c+2.15,y+.75,h,DARK]];
        else if(L>2.2){const w=Math.min(.95,L/2-.6);ops=[[c-w,c+w,y+.75,h,DARK]]}
        ops=clear(ops.filter(o=>o[0]>u0+.15&&o[1]<u1-.15),lo-.2,ins[i]);cut(m,col,u0,u1,low?y0:y,j?Y:top+.24,ops);
        for(const o of ops)if(o[2]>y+.4)sill(o[0],o[1],o[2]);
        if(k===2&&ops.length>1&&ops[0][3]===h)q('paint',c-.1,c+.62,y+.75,h,.012,C);
        if(deck&&ops.length&&ops[0][2]<y+.2)balcony(c-2.35,c+.45,y)}
      if(!far&&i&&k!==1&&at(i-1)!==1&&i%2)ledge('paint',u0-.04,u0+.04,ground(u0),T,.09,SILL)}
    cope(.09,.12,SILL)}
  // a slab on the wall with misted glass round it and a steel rail
  function balcony(a,z,y,D=1.3){const N=(p,r)=>[p[0]-r[0],0,p[2]-r[2]],l=P(1,0),r=P(0,0),d=N(l,r),f=[.30,.335,.33],o=P(a,y),m=mb('paint',o[0],o[2]);
    ledge('wall',a,z,y-.17,y+.02,D,wc0(31,[.40,.39,.37],1));q('paint',a+.04,z-.04,y+.10,y+1.0,D-.04,f);ledge('paint',a,z,y+1.02,y+1.07,D,FRAME);
    const uv=[0,0,1,0,1,1,0,1];m.quad(P(z-.04,y+.1,D-.04),P(z-.04,y+.1,0),P(z-.04,y+1,0),P(z-.04,y+1,D-.04),d,uv,f);
    m.quad(P(a+.04,y+.1,0),P(a+.04,y+.1,D-.04),P(a+.04,y+1,D-.04),P(a+.04,y+1,0),d.map(v=>-v),uv,f)}

  // council flats of the sixties: harling, wide white windows, a dark strip where the stair is; the towers have buff brick between their
  // white corners, dark red ends and a flat brim of a roof
  function council(){const tall=T-b.y0>22,HL=wc0(tall?31:10,S.map(v=>v*(.94+b.s%7*.02)),2),BR=wc0(15,B,2),nb=L<2.7?0:Math.max(1,Math.round(L/3.55)),bw=L/(nb||1);
    const end=tall&&L>7.5&&L<12.5,lo=lie,n=Math.max(1,Math.ceil((T-lo-.7)/fh)),up=!tall&&nb>2?nb>>1:-1,ins=[];
    if(up>=0)ins[up]=door((up+.5)*bw,.8);else if(tall&&nb>5)ins[nb>>1]=door(((nb>>1)+.5)*bw,1);
    if(!nb){q('wall',0,L,y0,top+.24,0,end?wc0(15,C,2):HL);cope(tall?.6:.12,tall?.4:.14,tall?[.10,.105,.11]:SILL);return}
    for(let i=0;i<nb;i++){const u0=i*bw,u1=u0+bw,c=u0+bw/2,mid=tall&&!end&&nb>5&&i>1&&i<nb-2,col=end?wc0(15,C,2):mid?BR:HL,gd=Math.max(ground(u0+.3),ground(u1-.3)),deck=tall&&!end&&nb>5&&(i===1||i===nb-2);
      for(let j=0;j<n;j++){const Y=T-j*fh,y=Y-fh,h=Y-.45,low=j===n-1;let ops=[];
        if(i===up)ops=[[c-.55,c+.55,y+.75,h,DARK]];else if(end){if(i===nb>>1)ops=[[c-.5,c+.5,y+1.05,h,WHITE]]}
        else{const w=Math.min(1.05,bw/2-.42);ops=[[c-w,c+w,deck&&y>gd+1.5?y+.12:y+.95,h,WHITE]]}
        ops=clear(ops,gd-.2,ins[i]);cut('wall',col,u0,u1,low?y0:y,j?Y:top+.24,ops,.11);
        for(const o of ops)if(o[2]>y+.5&&i!==up)sill(o[0],o[1],o[2]);
        if(deck&&!far&&ops.length&&ops[0][2]<y+.3){ledge('wall',u0+.12,u1-.12,y-.12,y+1.0,.95,wc0(31,S,1));ledge('paint',u0+.08,u1-.08,y+1.0,y+1.05,.98,SILL)}}
      if(i===up){const e=.95,f=ins[i]?ins[i][2]:gd+.3;for(const[a,z]of[[c-e,c-.55],[c+.55,c+e]])q('paint',a,z,f,T,.012,C);
        for(let j=0;j<n;j++){const Y=T-j*fh;q('paint',c-.55,c+.55,Math.max(f,Y-.45),Math.min(T,Y+.75),.012,C)}}}
    if(!far&&!tall&&L>5)for(const u of[.35,L-.35])ledge('paint',u-.045,u+.045,ground(u),T,.09,SILL);
    cope(tall?.6:.12,tall?.4:.14,tall?[.10,.105,.11]:SILL)}

  // offices in new sandstone: tall slots of glass two and three storeys high, set deep, small windows over them, an eaves of grey metal
  function offices(){const ST=wc0(45,S,1),nb=L<5?1:Math.max(1,Math.round(L/6.8)),bw=L/nb,d=far?-.02:.34;
    for(let i=0;i<nb;i++){const u0=i*bw,u1=u0+bw,c=u0+bw/2,lo=Math.max(ground(u0+.4),ground(u1-.4)),n=Math.max(1,Math.round((T-lo)/fh)),cols=L<2.6?[]:L<5?[[c-.8,c+.8]]:[[c-2.5,c-.5],[c+.5,c+2.5]];
      const way=L>9&&!sh&&i===nb>>1,y1=n>1?T-fh:T,foot=Math.max(lo+(way?.03:.55),shop+.1),slots=[];for(const[a,z]of cols)slots.push([a,z,foot,y1-.45]);
      let s=u0;const base=Math.max(y0,shop);for(const[a,z,e,t]of slots){q('wall',s,a,base,y1,0,ST);q('wall',a,z,base,e,0,ST);q('wall',a,z,t,y1,0,ST);if(!far)hole(a,z,e,t,d,ST,'wall');s=z;
        for(let j=1;j<n+1;j++){const Y=Math.min(t,T-j*fh-.32),y=Math.max(e,T-(j+1)*fh+.32);if(Y-y>1)glass(a,z,y,Y,.01-d,DARK);else if(Y>y)q('paint',a,z,y,Y,.01-d,C);if(y>e)q('paint',a,z,y-.64,y,.03-d,C)}}
      q('wall',s,u1,base,y1,0,ST);if(way&&!far)ledge('paint',c-3,c+3,lo+3,lo+3.16,1.6,C);if(n>1){cut('wall',ST,u0,u1,y1,top+.1,clear(cols.map(([a,z])=>[a+.1,z-.1,y1+.75,T-.6,DARK]),lo),.2);if(!far)q('paint',u0,u1,y1-.03,y1+.03,.006,S.map(v=>v*.45))}}
    ledge('paint',0,L,top-.05,top+.3,.5,C)}

  // works and stores: brick piers, render over brick, long steel windows, a loading door here and there
  function works(){const BR=wc0(15,B,3),W=wc0(31,S,3),nb=L<3?0:Math.max(1,Math.round(L/5.4)),bw=L/(nb||1);if(!nb){q('wall',0,L,y0,top+.24,0,BR);cope(.1,.12,SILL);return}
    for(let i=0;i<nb;i++){const u0=i*bw,u1=u0+bw,c=u0+bw/2,w=Math.min(2.05,bw/2-.5),lo=Math.max(ground(u0+.4),ground(u1-.4)),n=Math.max(1,Math.round((T-lo)/fh)),gate=!sh&&!far&&L>14&&i%4===2&&bw>4.6;
      for(let j=0;j<n;j++){const Y=T-j*fh,y=Y-fh,low=j===n-1;if(Y<shop)break;
        cut('wall',low?BR:W,u0,u1,low?y0:y,j?Y:top+.24,clear([[c-w,c+w,y+1.15,Y-.75,DARK]],lo,gate?[u0,u1,lo+4]:null),.12);if(!low||!gate)sill(c-w,c+w,Math.max(y+1.15,shop+.1))}
      if(gate){const y=ground(c);q('paint',c-1.95,c+1.95,y-.2,y+3.35,.014,FRAME);for(let r=0;r<16;r++)ledge('paint',c-1.8,c+1.8,y+.03+r*.2,y+.2+r*.2,.05,C)}
      if(!far)ledge('wall',u0,u0+.3,Math.max(y0,shop),T+.1,.12,BR)}
    if(!far)ledge('wall',L-.3,L,Math.max(y0,shop),T+.1,.12,BR);cope(.16,.12,SILL)}}
