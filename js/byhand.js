// Put right by hand where the survey and the street disagree: city metres, done before anything is built. (tile.js reads this: it may import nothing that draws)
const near=(L,x,z)=>{let b=null;for(let i=0;i<L.length-2;i+=2){const ax=L[i],az=L[i+1],dx=L[i+2]-ax,dz=L[i+3]-az,q=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/q)),X=ax+dx*t,Z=az+dz*t,d=Math.hypot(x-X,z-Z);if(!b||d<b.d)b={d,X,Z,i,t,o:(dx*(z-az)-dz*(x-ax))/Math.sqrt(q)}}return b};
const len=(L,b)=>{let s=0;for(let i=0;i<b.i;i+=2)s+=Math.hypot(L[i+2]-L[i],L[i+3]-L[i+1]);return s+Math.hypot(b.X-L[b.i],b.Z-L[b.i+1])};
// Princes Street has houses on one side only: from the railings you look over the gardens to the Castle. Nothing at the top of the bank grows higher than the pavement
const EDGE=[[1756,-1312,1854,-1345,1900,-1359.5,2033,-1394,2098,-1409,2259,-1469],[2364,-1500,2476,-1534,2547,-1557]];
// where the railings are missing from the map
const RAIL=[[1854,-1345,1876,-1351.6],[1884,-1354,1900,-1359.5,1962,-1376],[1968,-1377.6,2012,-1388.6]];
// signals where the map still has a zebra
const LIGHTS=[[2650,-957]];
// broad streets without a single tree on the pavement
const BARE=[[1690,-1489,2470,-1723,24]];
// tenements that the laser made out of kiosks under the trees: the gardens have none
const GONE=[[2232,-1453],[2201,-1443],[2168,-1433],[2180,-1388]];
export function byHand(J,H){const[ox,oz]=J.o,b=J.b,inn=(x,z)=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3];
  for(const[X,Z]of GONE){const x=X-ox,z=Z-oz;if(!inn(x,z))continue;for(const q of J.B){const c=q.r[0].c,n=c.length/2;let a=0,e=0;for(let i=0;i<c.length;i+=2){a+=c[i]/n;e+=c[i+1]/n}if(Math.hypot(a-x,e-z)>4)continue;q.civic=q.open=q.void=1;
    // and grass where it stood
    const g=J.G.grass,v=Array.from(g.v),I=Array.from(g.i),s=v.length/2;for(const k of c)v.push(k);for(let i=1;i<n-1;i++)I.push(s,s+i,s+i+1);g.v=Float32Array.from(v);g.i=Int32Array.from(I)}}
  for(const L of EDGE){const kept=new Map(),T=[];for(const t of J.trees){const x=t[0]+ox,z=t[1]+oz,n=near(L,x,z);if(n.o<-1||n.d>80||n.d>n.o+3){T.push(t);continue}const top=H(n.X-ox,n.Z-oz)+.4+.09*n.d,base=H(t[0],t[1]);if(base+(t[2]||8)<=top){T.push(t);continue}
      const s=Math.floor(len(L,n)/42);if(n.d<25){if(!kept.has(s)&&n.d>5&&t[2]>9){kept.set(s,1);T.push(t)}continue}
      const h=top-base;if(h>5.5){t[2]=h;T.push(t)}}
    J.trees=T}
  // the wide pavements of the New Town's great streets are flagstones from the kerb to the wall (and to the railings), whatever strips the map cuts them into
  {const S=[];for(const r of J.roads)if(/^(Princes Street|George Street|North Bridge|South Bridge|The Mound|Hanover Street|Frederick Street|Castle Street|South St David Street|South St Andrew Street|Lothian Road|Leith Street|Waterloo Place|Queen Street|St Andrew Square|Charlotte Square|Shandwick Place)$/.test(r.n||''))S.push(r);
   if(S.length){const C=new Map(),q=8;for(const r of S)for(let i=0;i<r.l.length-2;i+=2){const ax=r.l[i],az=r.l[i+1],dx=r.l[i+2]-ax,dz=r.l[i+3]-az,L=Math.hypot(dx,dz),n=Math.ceil(L/6)||1;for(let k=0;k<=n;k++){const x=Math.floor((ax+dx*k/n)/q),z=Math.floor((az+dz*k/n)/q);for(let a=-3;a<4;a++)for(let b2=-3;b2<4;b2++){const K=(x+a)+','+(z+b2);(C.get(K)||C.set(K,new Set()).get(K)).add(r)}}}
     const at=(x,z)=>{const s=C.get(Math.floor(x/q)+','+Math.floor(z/q));if(!s)return false;for(const r of s){const n=near(r.l,x,z);if(n&&n.d<r.w/2+13.5)return true}return/^Princes/.test([...s].map(r=>r.n).sort().find(n=>/^Princes/.test(n))||'')&&EDGE.some(L=>{const n=near(L,x+ox,z+oz);return n.o<=.3&&n.d<20&&n.t>0&&n.t<1})},park=(x,z)=>EDGE.some(L=>{const n=near(L,x+ox,z+oz);return n.o>.3&&n.d<90});
     const P=J.G.pave,v=Array.from(P.v),I=Array.from(P.i);for(const k of['yard','grass']){const g=J.G[k];if(!g)continue;const keep=[];for(let i=0;i<g.i.length;i+=3){let x=0,z=0;for(let e=0;e<3;e++){x+=g.v[g.i[i+e]*2]/3;z+=g.v[g.i[i+e]*2+1]/3}
       let on=at(x,z)&&!park(x,z);if(on&&k==='grass'){let a=0;const p=[0,1,2].map(e=>[g.v[g.i[i+e]*2],g.v[g.i[i+e]*2+1]]);a=Math.abs((p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]))/2;on=EDGE.some(L=>{const n=near(L,x+ox,z+oz);return n.o<=.3&&n.d<14&&n.t>0&&n.t<1})&&a<60}
       if(!on){keep.push(g.i[i],g.i[i+1],g.i[i+2]);continue}const s=v.length/2;for(let e=0;e<3;e++)v.push(g.v[g.i[i+e]*2],g.v[g.i[i+e]*2+1]);I.push(s,s+1,s+2)}g.i=Int32Array.from(keep)}
     P.v=Float32Array.from(v);P.i=Int32Array.from(I);const sl=[];for(let i=0;i<I.length;i+=3){let x=0,z=0;for(let e=0;e<3;e++){x+=v[I[i+e]*2]/3;z+=v[I[i+e]*2+1]/3}if(at(x,z)&&!park(x,z))sl.push(I[i],I[i+1],I[i+2])}J.slab={v:P.v,i:sl}}}
  J.trees=J.trees.filter(t=>!BARE.some(q=>{const n=near(q,t[0]+ox,t[1]+oz);return n.d<q[4]&&n.t>0&&n.t<1}));
  for(const l of RAIL)if(l.every((v,i)=>i&1?v-oz>b[2]&&v-oz<b[3]:v-ox>b[0]&&v-ox<b[1]))J.bars.push({k:'f',h:1.25,l:l.map((v,i)=>v-(i&1?oz:ox))});
  for(const[X,Z]of LIGHTS){const x=X-ox,z=Z-oz;if(!inn(x,z))continue;for(const m of J.mk.x)if(m[0]===2&&Math.hypot((m[1]+m[3])/2-x,(m[2]+m[4])/2-z)<9){m[0]=1;m[5]=1;const ax=m[1],az=m[2],L=Math.hypot(m[3]-ax,m[4]-az)||1,ux=(m[3]-ax)/L,uz=(m[4]-az)/L;for(const s of[1,-1]){const nx=-uz*s,nz=ux*s;J.mk.q.push([(ax+m[3])/2-nx*3.7,(az+m[4])/2-nz*3.7,nx,nz,L+.5,2])}}}
}

// Broad stone steps along a pavement that lies higher than its street. a, b: the kerb line from end to end (the pavement on the left of it going from a to b);
// o: where the first step stands, n steps of w; d: how deep the pavement is; up: [how far along, how high above the kerb]
const FLIGHT=[{a:[2477,-1192],b:[2533.3,-1210.6],o:.42,n:5,w:.36,d:11,up:[[-7,0],[2,.42],[10,.74],[42,.74],[50,.60],[59.3,0]],rail:[9.5,27,44]}];
let F=[];const lift=(f,t)=>{const u=f.up;if(t<=u[0][0]||t>=u.at(-1)[0])return 0;for(let i=1;i<u.length;i++)if(t<=u[i][0]){const k=(t-u[i-1][0])/(u[i][0]-u[i-1][0]);return u[i-1][1]+(u[i][1]-u[i-1][1])*k*k*(3-2*k)}return 0};
// the ground with its raised pavements. h0: the ground as surveyed
export function raised(h0,J){F=[];for(const f of FLIGHT){const A=[f.a[0]-J.o[0],f.a[1]-J.o[1]],B=[f.b[0]-J.o[0],f.b[1]-J.o[1]],b=J.b;if(A[0]<b[0]+15||A[0]>b[1]-15||A[1]<b[2]+15||A[1]>b[3]-15)continue;const L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L];F.push({...f,A,u,m:[u[1],-u[0]],L})}
  if(!F.length)return h0;const end=f=>f.o+f.n*f.w;
  // the paving is cut along the top step and along the lowest one, so that it lies flat behind and before them
  for(const f of F)for(const e of[end(f),f.o-.02])for(const k of['pave','yard']){const g=J.G[k];if(!g||!g.i.length)continue;const v=Array.from(g.v),I=[],O=p=>(p[0]-f.A[0])*f.m[0]+(p[1]-f.A[1])*f.m[1]-e,T=p=>(p[0]-f.A[0])*f.u[0]+(p[1]-f.A[1])*f.u[1],put=P=>{const s=v.length/2;for(const q of P)v.push(q[0],q[1]);for(let i=1;i<P.length-1;i++)I.push(s,s+i,s+i+1)};
    for(let i=0;i<g.i.length;i+=3){const P=[0,1,2].map(q=>[g.v[g.i[i+q]*2],g.v[g.i[i+q]*2+1]]),o=P.map(O),t=P.map(T);if(Math.max(...t)<f.up[0][0]-1||Math.min(...t)>f.up.at(-1)[0]+1||Math.max(...o)<=1e-4||Math.min(...o)>=-1e-4||Math.max(...o)>16||Math.min(...o)<-9){I.push(g.i[i],g.i[i+1],g.i[i+2]);continue}
      const a=[],c=[];for(let q=0;q<3;q++){const X=P[q],Y=P[(q+1)%3],x=o[q],y=o[(q+1)%3];(x>=0?a:c).push(X);if(x*y<0){const k=x/(x-y),m=[X[0]+(Y[0]-X[0])*k,X[1]+(Y[1]-X[1])*k];a.push(m);c.push(m)}}if(a.length>2)put(a);if(c.length>2)put(c)}
    g.v=Float32Array.from(v);g.i=Int32Array.from(I)}
  // level right across, a little above what the survey says at the kerb
  for(const f of F)f.h=(t,o)=>{const x=f.A[0]+f.u[0]*t,z=f.A[1]+f.u[1]*t;return h0(x+f.m[0]*.2,z+f.m[1]*.2)+lift(f,t)};
  return(x,z)=>{for(const f of F){const X=x-f.A[0],Z=z-f.A[1],t=X*f.u[0]+Z*f.u[1];if(t<f.up[0][0]||t>f.up.at(-1)[0])continue;const o=X*f.m[0]+Z*f.m[1];if(o<f.o||o>f.d+3)continue;const y=h0(x,z),r=Math.min(1,(o-f.o)/(f.n*f.w)),q=Math.max(0,1-Math.max(0,o-f.d)/3),k=Math.min(1,lift(f,t)/.35);return y+(Math.max(f.h(t),y)-y)*r*q*k}return h0(x,z)}}
// the steps themselves: long worn stones, and an iron handrail every so often
export function flights(H,mb,cast){for(const f of F){const at=(t,o)=>[f.A[0]+f.u[0]*t+f.m[0]*o,f.A[1]+f.u[1]*t+f.m[1]*o],ends=(()=>{let a=1e9,b=-1e9;for(let t=f.up[0][0];t<f.up.at(-1)[0];t+=.1)if(lift(f,t)>.24){a=Math.min(a,t);b=Math.max(b,t)}return[a,b]})(),t0=ends[0],t1=ends[1],N=Math.round((t1-t0)/1.45),e=f.o+f.n*f.w,Y=(t,k)=>{const a=at(t,f.o-.05),b=at(t,e+.05),y0=H(a[0],a[1]),y1=H(b[0],b[1]);return y0+(Math.max(y1,y0)-y0)*k/f.n};
    for(let i=0;i<N;i++){const a=t0+(t1-t0)*i/N,b=t0+(t1-t0)*(i+1)/N;for(let k=0;k<f.n;k++){const o=f.o+k*f.w,r=Math.abs(Math.sin((i*7.13+k*3.7)*12.9))%1,s=.8+.34*r,c=cast([.262*s,.247*s,.220*s],2),P=(t,q,y)=>{const p=at(t,q);return[p[0],y,p[1]]},ya=Y(a,k+1),yb=Y(b,k+1),la=Y(a,k)-(k?0:.12),lb=Y(b,k)-(k?0:.12),m=mb('dress',P(a,o,0)[0],P(a,o,0)[2]),u0=i*1.45+k*.37,u1=u0+1.45,wear=.012+.014*r;
        if(ya-la<.012&&yb-lb<.012)continue;m.quad(P(a,o,la),P(b,o,lb),P(b,o,yb-wear),P(a,o,ya-wear),[-f.m[0],0,-f.m[1]],[u0,0,u1,0,u1,.15,u0,.15],c);m.quad(P(a,o,ya-wear),P(b,o,yb-wear),P(b,o+.05,yb),P(a,o+.05,ya),[-f.m[0]*.5,.86,-f.m[1]*.5],[u0,.15,u1,.15,u1,.2,u0,.2],cast([.30*s,.285*s,.258*s],1));
        m.quad(P(a,o+.05,ya),P(b,o+.05,yb),P(b,o+f.w+.01,yb),P(a,o+f.w+.01,ya),[0,1,0],[u0,.2,u1,.2,u1,.2+f.w,u0,.2+f.w],c)}}
    // a sloping block of stone closes the flight at either end
    for(const[t,s]of[[t0,-1],[t1,1]]){const w=.42,c=cast([.27,.256,.23],2),T=[t+(s<0?-w:0),t+(s<0?0:w)],lo=f.o-.10,hi=e+.12,g=(q,o)=>{const p=at(q,o);return[p[0],H(p[0],p[1]),p[1]]},m=mb('dress',...at(t,lo)),ylo=Math.max(g(t,lo)[1],g(t+s*w,lo)[1])+.025,yhi=Math.max(g(t,hi)[1],g(t+s*w,hi)[1])+.02,V=(q,o,y)=>{const p=at(q,o);return[p[0],y,p[1]]},[a,b]=T;
      m.quad(V(a,lo,ylo),V(b,lo,ylo),V(b,hi,yhi),V(a,hi,yhi),[0,1,0],[0,0,w,0,w,2,0,2],c);m.quad(V(a,lo,ylo-.5),V(b,lo,ylo-.5),V(b,lo,ylo),V(a,lo,ylo),[-f.m[0],0,-f.m[1]],[0,0,w,0,w,.5,0,.5],c);
      m.quad(V(b,lo,ylo-.6),V(b,hi,yhi-1),V(b,hi,yhi),V(b,lo,ylo),[f.u[0],0,f.u[1]],[0,0,2,0,2,.6,0,.6],c);m.quad(V(a,hi,yhi-1),V(a,lo,ylo-.6),V(a,lo,ylo),V(a,hi,yhi),[-f.u[0],0,-f.u[1]],[0,0,2,0,2,.6,0,.6],c)}
    const rod=(A,B,r)=>{const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d),up=Math.abs(d[1])/l>.8,s=up?[1,0,0]:[-d[2]/Math.hypot(d[0],d[2]),0,d[0]/Math.hypot(d[0],d[2])],w=[(d[1]*s[2]-d[2]*s[1])/l,(d[2]*s[0]-d[0]*s[2])/l,(d[0]*s[1]-d[1]*s[0])/l],m=mb('paint',A[0],A[2]),Q=(p,i,j)=>[p[0]+(s[0]*i+w[0]*j)*r,p[1]+(s[1]*i+w[1]*j)*r,p[2]+(s[2]*i+w[2]*j)*r];
      for(const[i,j,g,h,n]of[[-1,-1,1,-1,[-w[0],-w[1],-w[2]]],[1,-1,1,1,s],[1,1,-1,1,w],[-1,1,-1,-1,[-s[0],-s[1],-s[2]]]]){const q=[Q(A,i,j),Q(A,g,h),Q(B,g,h),Q(B,i,j)],a=[q[1][0]-q[0][0],q[1][1]-q[0][1],q[1][2]-q[0][2]],b=[q[3][0]-q[0][0],q[3][1]-q[0][1],q[3][2]-q[0][2]],c=(a[1]*b[2]-a[2]*b[1])*n[0]+(a[2]*b[0]-a[0]*b[2])*n[1]+(a[0]*b[1]-a[1]*b[0])*n[2];if(c<0)q.reverse();m.quad(...q,n,[0,0,1,0,1,1,0,1],[.018,.018,.02])}};
    for(const t of f.rail){const a=at(t,f.o+.12),b=at(t,e-.12),ya=Y(t,1),yb=Y(t,f.n),A=[a[0],ya+.92,a[1]],B=[b[0],yb+.92,b[1]];rod([a[0],ya-.05,a[1]],[A[0],A[1]+.02,A[2]],.022);rod([b[0],yb-.05,b[1]],[B[0],B[1]+.02,B[2]],.022);rod(A,B,.024)}}}
