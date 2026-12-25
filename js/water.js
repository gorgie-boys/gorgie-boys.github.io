// The level of the water. The survey knows the ground every twelve metres, which is wider than the Water of Leith: a river laid on that ground climbs over
// every bridge and embankment beside it. So the water has a height of its own, worked out for the whole city at once (tools/water.py) and kept in
// data/water.json: a dock, a loch, the canal and the sea are level from bank to bank and end to end; a river or a burn is level across and runs downhill
// all the way, never above the lowest ground it passes. The ground, the streets and whoever walks on them stay exactly where they are. Where the land stands
// higher than the water, turf or a wall of rough stone goes down to it; where the canal is carried over a valley, the wall holds it up.
const DEEP=.22,UP=[[0,1,0],[0,1,0],[0,1,0]];
const TURF=[.62,.86,.54],toe=d=>d>2.6?Math.min(1.4,(d-2.6)*.9):-.3,STONE=[.84,.79,.70],WET=[.46,.45,.38],COPE=[.66,.72,.78];
// the heights of the corners of the water, unpacked. q: [corners, bytes, and where two waters cross at two heights: place in the list of triangles, height, ...]
export function levels(g,q){
  if(!g||!q||g.v.length/2!==q[0])return null;
  const s=atob(q[1]),x=q[2]||[],n=q[0],y=new Float32Array(n+x.length/2);let p=0,a=0;
  const b=()=>s.charCodeAt(p++);
  for(let i=0;i<n;i++){let d=b();if(d===255)d=b()*256+b()-32768;else d-=127;a+=d;y[i]=a/50}
  if(x.length){const v=new Float32Array(y.length*2),I=g.i;v.set(g.v);
    for(let i=0;i<x.length;i+=2){const o=n+i/2,c=I[x[i]];v[o*2]=v[c*2];v[o*2+1]=v[c*2+1];y[o]=x[i+1]/50;I[x[i]]=o}
    g.v=v}
  y.span=q[3];return y}
// the outline of the water: corners that lie in one place made one, every edge that has water on one side only, that side to its left
export function outline(g,y){
  const v=g.v,I=g.i,id=new Int32Array(v.length/2).fill(-1),X=[],Z=[],Y=[],K=new Map(),E=new Map(),rim=[];
  const one=p=>{if(id[p]>=0)return id[p];const x=v[p*2],z=v[p*2+1];let k=(Math.round(x*25)+131072)*262144+Math.round(z*25)+131072,r=K.get(k);
    if(r!==undefined&&Math.abs(Y[r]-y[p])>1.5){k=-k;r=K.get(k)}
    if(r===undefined){r=X.length;X.push(x);Z.push(z);Y.push(y[p]);K.set(k,r)}return id[p]=r};
  const key=(p,q)=>p<q?p*1048576+q:q*1048576+p,put=(p,q)=>{if(p===q)return;const e=key(p,q);if(E.has(e))E.set(e,-1);else{E.set(e,rim.length);rim.push([p,q])}};let thin=[];
  for(let t=0;t<I.length;t+=3){const a=one(I[t]);let c=one(I[t+1]),d=one(I[t+2]);const s=(X[c]-X[a])*(Z[d]-Z[a])-(Z[c]-Z[a])*(X[d]-X[a]),l=Math.max(Math.hypot(X[c]-X[a],Z[c]-Z[a]),Math.hypot(X[d]-X[a],Z[d]-Z[a]),Math.hypot(X[d]-X[c],Z[d]-Z[c]));
    if(Math.abs(s)<1e-5)continue;if(s<0){const e=c;c=d;d=e}if(Math.abs(s)<l*.03){thin.push([a,c,d]);continue}put(a,c);put(c,d);put(d,a)}
  // a sliver as thin as a hair may be folded over: which side its water lies on is what the triangle beyond its longest edge says
  for(let n=-1;n!==thin.length;){n=thin.length;thin=thin.filter(T=>{const L=k=>Math.hypot(X[T[k]]-X[T[(k+1)%3]],Z[T[k]]-Z[T[(k+1)%3]]),k=L(0)>L(1)?L(0)>L(2)?0:2:L(1)>L(2)?1:2,e=key(T[k],T[(k+1)%3]),r=E.get(e);if(!(r>=0))return true;const[p,q]=rim[r],m=T[(k+2)%3];E.set(e,-1);put(p,m);put(m,q);return false})}
  for(const[a,c,d]of thin){put(a,c);put(c,d);put(d,a)}
  return{X,Z,Y,id,rim:[...E.values()].filter(e=>e>=0).map(e=>rim[e])}}
// The net of triangles has hair cracks: where one long edge meets two short ones they do not pair off, and each side of the crack passed for a shore, with
// a wall on it as high as the land beside the river, out in the water. Two edges back to back and closer than a hand are no shore. Gives back the rim
// without them, a longer edge cut at the corners of the shorter, and the cracks themselves: edge, from, to, and how wide at either end
const HAIR=.075;
export function heal({X,Z,rim}){const C=8,n=rim.length,L=new Float64Array(n),U=new Float64Array(n),V=new Float64Array(n),seen=new Int32Array(n).fill(-1),R=[],seam=[],deg=new Uint8Array(X.length);
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,m=0;for(let p=0;p<X.length;p++){const x=X[p],z=Z[p];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
  // which edges pass through a square of eight metres: a chain of them for each square
  const w=Math.floor((x1-x0)/C)+3,head=new Int32Array(n?w*(Math.floor((z1-z0)/C)+3):0).fill(-1),after=[],edge=[],c=(v,o)=>Math.floor((v-o)/C)+1;
  for(let i=0;i<n;i++){const p=rim[i][0],q=rim[i][1],xp=X[p],xq=X[q],zp=Z[p],zq=Z[q],dx=xq-xp,dz=zq-zp,l=L[i]=Math.sqrt(dx*dx+dz*dz)||1e-9;U[i]=dx/l;V[i]=dz/l;
    const i0=c((xp<xq?xp:xq)-.1,x0),i1=c((xp<xq?xq:xp)+.1,x0),j1=c((zp<zq?zq:zp)+.1,z0);for(let j=c((zp<zq?zp:zq)-.1,z0);j<=j1;j++)for(let k=j*w+i0;k<=j*w+i1;k++){edge.push(i);after.push(head[k]);head[k]=m++}}
  for(let i=0;i<n;i++){const p=rim[i][0],q=rim[i][1],l=L[i],u=U[i],v=V[i],x=X[p],z=Z[p],xq=X[q],zq=Z[q];let cut=null,twin=null;
    const i0=c(x<xq?x:xq,x0),i1=c(x<xq?xq:x,x0),j1=c(z<zq?zq:z,z0);for(let j=c(z<zq?z:zq,z0);j<=j1;j++)for(let k=j*w+i0;k<=j*w+i1;k++)for(let e=head[k];e>=0;e=after[e]){const o=edge[e];if(o===i||seen[o]===i)continue;const d=U[o]*u+V[o]*v;if(d>-.97&&(d<.97||o>i))continue;seen[o]=i;
      const b=rim[o][d<0?0:1],a=rim[o][d<0?1:0],s0=(X[a]-x)*u+(Z[a]-z)*v,s1=(X[b]-x)*u+(Z[b]-z)*v,a0=s0>0?s0:0,a1=s1<l?s1:l;if(a1-a0<.02)continue;
      const o0=(X[a]-x)*v-(Z[a]-z)*u,g=((X[b]-x)*v-(Z[b]-z)*u-o0)/(s1-s0),w0=o0+g*(a0-s0),w1=o0+g*(a1-s0);if(w0<HAIR&&w1<HAIR&&w0>-.12&&w1>-.12){if(d>0)(twin||(twin=[])).push([a0,a1]);else(cut||(cut=[])).push([a0,a1,s0>0?a:p,s1<l?b:q,i<o,w0,w1])}}
    // three edges in one place, two of them the same way round: one of the two pairs off and the other is the shore
    if(twin&&cut)for(const[t0,t1]of twin){const k=cut.findIndex(c=>Math.min(c[1],t1)-Math.max(c[0],t0)>.5*Math.min(c[1]-c[0],t1-t0));if(k>=0)cut.splice(k,1)}
    if(!cut||!cut.length){R.push([p,q]);continue}
    let at=0,t=p;cut.sort((a,b)=>a[0]-b[0]);for(const[a0,a1,a,b,one,w0,w1]of cut){if(a0-at>.05&&a!==t)R.push([t,a]);if(a1>at){at=a1;t=b}if(one)seam.push([p,q,l,a0,a1,w0,w1])}if(l-at>.05&&t!==q)R.push([t,q])}
  // where a shore breaks off and goes on a few centimetres further along it is one shore: else sky shows through between two pieces of bank
  const ins=new Uint8Array(X.length),outs=new Uint8Array(X.length),ends=[];for(const[p,q]of R){outs[p]=1;ins[q]=1}for(const e of R)if(!outs[e[1]])ends.push(e[1]);
  if(ends.length)for(const e of R){const p=e[0];if(ins[p])continue;let b=-1,d=.12;for(const q of ends)if(q!==p&&!outs[q]){const l=Math.hypot(X[q]-X[p],Z[q]-Z[p]);if(l<d&&q!==e[1]){d=l;b=q}}if(b>=0){e[0]=b;outs[b]=1}}
  // what is left of the end of a crack, a hand wide, with no shore on either side of it
  for(const[p,q]of R){deg[p]++;deg[q]++}
  return{seam,rim:R.filter(([p,q])=>deg[p]>1||deg[q]>1||Math.hypot(X[p]-X[q],Z[p]-Z[q])>.4)}}
// where the canal is carried over a valley: from, to (metres of the whole city), how far its middle lies to the right of that line and half its width, the
// piece of the line that is built, round arches or flat beams, and the openings on the one side and on the other. The Slateford Aqueduct has eight arches of
// fifty feet: the first goes over Lanark Road, the last over the Water of Leith; before the first a small one lets the path through that climbs to the canal. Then the canal over Slateford Road, and over the City Bypass
const A8=[0,1,2,3,4,5,6,7].map(k=>[14.6+18*k,29.9+18*k]);
export const OVER=[{a:[-1065,1729.5],b:[-936.5,1611],o:1,w:5,u:[1,158.6],arch:1,s:[[[1.8,11.9],...A8],[[1.8,11.9],...A8]]},
  {a:[-825,1543],b:[-767,1555],o:.3,w:3.9,u:[13,50],s:[[[23.5,39.5]],[[23.5,39.5]]]},
  {a:[-4537,1859.5],b:[-4647.5,1883.5],o:0,w:5.2,u:[16,98],s:[[[31,42.5],[45.5,54.5],[57.5,80]],[[36,47],[50,59.5],[63,83]]]}];
for(const q of OVER){const dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1],l=Math.hypot(dx,dz);q.t=[dx/l,dz/l]}
const CANAL=73.1,THICK=1.2;
// a place seen from such a crossing: along it, and across it from its middle (to the right)
const on=(q,x,z)=>{const X=x-q.a[0],Z=z-q.a[1];return[X*q.t[0]+Z*q.t[1],-X*q.t[1]+Z*q.t[0]-q.o]};
const pier=(q,u,o)=>Math.abs(o)>q.w-THICK-.4&&Math.abs(o)<q.w+.5&&!q.s[o<0?0:1].some(e=>u>e[0]+.3&&u<e[1]-.3);
function carry(q,low,mb,O){const at=(u,o)=>{const k=o+q.o;return[q.a[0]+q.t[0]*u-q.t[1]*k-O[0],q.a[1]+q.t[1]*u+q.t[0]*k-O[1]]},P=(u,o,y)=>{const p=at(u,o);return[p[0],y,p[1]]},g=(u,o)=>low(...at(u,o));
  const T=[q.t[0],0,q.t[1]],R=[-q.t[1],0,q.t[0]],neg=v=>v.map(e=>-e),[u0,u1]=q.u,w=q.w,W2=w-THICK,Y=CANAL-DEEP,path=CANAL+.22,top=path+1.05,m=q.arch?'rubble':'smooth',tone=q.arch?STONE:[.62,.63,.62],sc=q.arch?1.7:2.4,crown=q.arch?CANAL-1.7:CANAL-1.35;
  const put=(mat,a,b,c,d,n,uv,col)=>{const x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),M=mb(mat,a[0],a[2]);
    if(x*n[0]+y*n[1]+z*n[2]<0)M.quad(b,a,d,c,n,[uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]],col);else M.quad(a,b,c,d,n,uv,col)};
  const up=(ua,ub,o,ya0,yb0,ya1,yb1,n,col=tone,mat=m,s=sc)=>{if(ya1-ya0>.01||yb1-yb0>.01)put(mat,P(ua,o,ya0),P(ub,o,yb0),P(ub,o,yb1),P(ua,o,ya1),n,[ua/s,ya0/s,ub/s,yb0/s,ub/s,yb1/s,ua/s,ya1/s],col)},
    flat=(ua,ub,oa,ob,y,n,col,mat='smooth',s=2.4)=>put(mat,P(ua,oa,y),P(ub,oa,y),P(ub,ob,y),P(ua,ob,y),n,[ua/s,oa/s,ub/s,oa/s,ub/s,ob/s,ua/s,ob/s],col);
  const U=[];for(let u=u0;u<u1-.5;u+=6)U.push(u);U.push(u1);const wt=Math.min(2.6,w-2);
  // the trough, the path on both sides of it, the parapets, and the underside
  for(let u=u0-7;u<u1+7;u+=6){const v=Math.min(u+6,u1+7),a=[P(u,-wt,Y-.012),P(u,wt,Y-.012),P(v,wt,Y-.012),P(v,-wt,Y-.012)];for(const t of[[a[0],a[1],a[2]],[a[0],a[2],a[3]]]){if((t[1][0]-t[0][0])*(t[2][2]-t[0][2])-(t[1][2]-t[0][2])*(t[2][0]-t[0][0])>0)t.reverse();mb('water',t[0][0],t[0][2]).tri(t,UP,t.map(p=>[p[0]/9,p[2]/9]),[1,1,1])}}
  for(let i=0;i<U.length-1;i++){const a=U[i],b=U[i+1];flat(a,b,-W2,W2,crown-.02,[0,-1,0],[.42,.42,.40]);
    for(const s of[-1,1]){const n=s>0?R:neg(R),i2=neg(n);flat(a,b,s*wt,s*(w-.32),path,[0,1,0],[.80,.78,.74],'setts',1.5);up(a,b,s*wt,Y-.5,Y-.5,path,path,i2,COPE,'smooth',2.4);
      up(a,b,s*(w-.32),path,path,top,top,i2);flat(a,b,s*(w-.38),s*(w+.08),top+.12,[0,1,0],COPE);up(a,b,s*(w+.08),top,top,top+.12,top+.12,n,COPE,'smooth',2.4);up(a,b,s*(w-.38),top,top,top+.12,top+.12,i2,COPE,'smooth',2.4);
      // a course of long stones where the arches end and the trough begins
      up(a,b,s*(w+.12),path-.55,path-.55,path-.2,path-.2,n,COPE,'smooth',2.4);flat(a,b,s*w,s*(w+.12),path-.2,[0,1,0],COPE);flat(a,b,s*w,s*(w+.12),path-.55,[0,-1,0],[.4,.4,.38])}}
  // the two sides, with the openings through them
  for(const s of[-1,1]){const n=s>0?R:neg(R),i2=neg(n),OP=q.s[s<0?0:1],cut=[...U];for(const[a,b]of OP)for(let k=0;k<=16;k++)cut.push(q.arch?(a+b)/2-(b-a)/2*Math.cos(Math.PI*k/16):a+(b-a)*k/16);cut.sort((a,b)=>a-b);
    for(let i=0;i<cut.length-1;i++){const a=cut[i],b=cut[i+1];if(b-a<.004)continue;const e=OP.find(e=>(a+b)/2>e[0]&&(a+b)/2<e[1]),h=u=>{const c=(e[0]+e[1])/2,r=(e[1]-e[0])/2,k=(u-c)/r;return q.arch?crown-r+r*Math.sqrt(Math.max(0,1-k*k)):crown};
      const o0=s*w,o1=s*W2,ya=e?h(a):g(a,o0)-.4,yb=e?h(b):g(b,o0)-.4,za=e?ya:g(a,o1)-.4,zb=e?yb:g(b,o1)-.4;up(a,b,o0,ya,yb,top,top,n);up(a,b,o1,za,zb,crown,crown,i2,tone.map(v=>v*.8));
      if(e){const c=(e[0]+e[1])/2,k=q.arch?((a+b)/2-c)/((e[1]-e[0])/2):0,l=[-T[0]*k,-Math.sqrt(1-k*k),-T[2]*k];put(m,P(a,o0,ya),P(b,o0,yb),P(b,o1,yb),P(a,o1,ya),l,[a/sc,0,b/sc,0,b/sc,THICK/sc,a/sc,THICK/sc],tone.map(v=>v*.7));
        // the ring of cut stones round an arch
        if(q.arch){const r=u=>1+.62/((e[1]-e[0])/2),A=c+(a-c)*r(a),B=c+(b-c)*r(b),yA=crown-(e[1]-e[0])/2+(ya-crown+(e[1]-e[0])/2)*r(a),yB=crown-(e[1]-e[0])/2+(yb-crown+(e[1]-e[0])/2)*r(b);put('smooth',P(a,s*(w+.05),ya),P(b,s*(w+.05),yb),P(B,s*(w+.05),yB),P(A,s*(w+.05),yA),n,[a/2.4,0,b/2.4,0,b/2.4,.26,a/2.4,.26],[.72,.80,.86])}}}
    // the cheeks of the openings, down to the ground, and the two ends
    for(const[a,b]of OP)for(const[u,f]of[[a,T],[b,neg(T)]]){const y=q.arch?crown-(b-a)/2:crown,y0=Math.min(g(u,s*w),g(u,s*W2))-.4;if(y>y0)put(m,P(u,s*w,y0),P(u,s*W2,y0),P(u,s*W2,y),P(u,s*w,y),f,[0,y0/sc,THICK/sc,y0/sc,THICK/sc,y/sc,0,y/sc],tone.map(v=>v*.85))}
    for(const[u,f]of[[u0,neg(T)],[u1,T]]){const y0=Math.min(g(u,s*w),g(u,s*wt))-.4;put(m,P(u,s*w,y0),P(u,s*wt,y0),P(u,s*wt,path),P(u,s*w,path),f,[0,y0/sc,w/sc,y0/sc,w/sc,path/sc,0,path/sc],tone);put(m,P(u,s*(w+.0),path-.1),P(u,s*(w-.32),path-.1),P(u,s*(w-.32),top),P(u,s*w,top),f,[0,0,.2,0,.2,.6,0,.6],tone)}}
  // under the trough at both ends
  for(const[u,f]of[[u0,neg(T)],[u1,T]]){const y0=Math.min(g(u,-wt),g(u,wt))-.4;if(Y-.02>y0)put(m,P(u,-wt,y0),P(u,wt,y0),P(u,wt,Y-.02),P(u,-wt,Y-.02),f,[0,y0/sc,2*wt/sc,y0/sc,2*wt/sc,Y/sc,0,Y/sc],tone)}}
// Where a street or a path crosses a river the map has no water under it. s: the two rows of corners that face each other there (tools/water_span.mjs).
// The river runs through, and what carries the street is an old stone bridge: a round arch or several, with a ring of cut stones, where there is height
// for one, else beams on piers. The street on top is not touched: the sides, with their parapet, stand over the water before its edge
const DARK=[.30,.29,.27],RING=[.62,.66,.68],BEAM=[.60,.60,.57],IRON=[.10,.13,.11];
function bridge(map,s,ix,c){const{id,X,Z,Y,low,high,mb,dress}=c,fc=map.st&&map.st.fc||[];
  const mid=R=>{const a=R[0],b=R.at(-1);return[(X[a]+X[b])/2,(Z[a]+Z[b])/2]},rows=[s[0],s[1]].map(r=>r.map(p=>id[p]).filter((p,i,a)=>p>=0&&p!==a[i-1])),M=rows.map(mid);
  const S=rows.map((r,w)=>{let P=[];for(const p of r){const l=P.at(-1);if(!l||Math.hypot(X[p]-l.x,Z[p]-l.z)>.05)P.push({x:X[p],z:Z[p],u:l?l.u+Math.hypot(X[p]-l.x,Z[p]-l.z):0,o:Y[p]-DEEP})}
    const L=P.at(-1).u,ex=M[1-w][0]-M[w][0],ez=M[1-w][1]-M[w][1],q=Math.hypot(ex,ez)||1;return{P,L,w,in:[ex/q,ez/q],y:Math.max(...P.map(p=>p.o))}});
  if(S.some(q=>q.P.length<2||q.L<.8))return null;
  const at=(q,t)=>{const P=q.P,u=t*q.L;let i=0;while(i<P.length-2&&P[i+1].u<u)i++;const a=P[i],b=P[i+1],g=(u-a.u)/(b.u-a.u);return[a.x+(b.x-a.x)*g,a.z+(b.z-a.z)*g,a.o+(b.o-a.o)*Math.max(0,Math.min(1,g)),i]};
  for(const q of S){// is there a parapet of js/bridge.js along this side, and how high does the street lie at its edge
    let best=null;fc.forEach((f,k0)=>{let u=0;const E=q.P.map(()=>[1e9,0,0]);for(let i=5;i<f.length;i+=4){const x=f[i-4],z=f[i-3],dx=f[i]-x,dz=f[i+1]-z,l=Math.hypot(dx,dz)||1e-9;
        q.P.forEach((p,k)=>{const t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/l/l)),d=Math.hypot(p.x-x-dx*t,p.z-z-dz*t);if(d<E[k][0])E[k]=[d,u+t*l,f[i-2]+(f[i+2]-f[i-2])*t]});u+=l}
      const near=E.filter(e=>e[0]<1.6),n=near.length*9-near.reduce((s,e)=>s+e[0],0);if(near.length>1&&(!best||n>best.n)){const U=near.map(e=>e[1]);if(Math.max(...U)-Math.min(...U)>q.L*.3)best={n,f:k0,a:Math.min(...U),b:Math.max(...U),E}}});
    q.fc=best;q.k=best?fc[best.f][0]:0;q.P.forEach((p,k)=>{const e=best&&best.E[k];p.h=e&&e[0]<1.6?e[2]-.02:Math.max(low(p.x,p.z),high(p.x+q.in[0]*.5,p.z+q.in[1]*.5))+.05});
    // which way is over the water, at every corner
    q.N=q.P.map((p,k)=>{const a=q.P[Math.max(0,k-1)],b=q.P[Math.min(q.P.length-1,k+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;let n=[(b.z-a.z)/l,-(b.x-a.x)/l];if(n[0]*q.in[0]+n[1]*q.in[1]>0)n=[-n[0],-n[1]];return n})}
  const top=(q,t)=>{const[,,,i]=at(q,t),a=q.P[i],b=q.P[i+1],g=Math.max(0,Math.min(1,(t*q.L-a.u)/(b.u-a.u)));return a.h+(b.h-a.h)*g},nor=(q,t)=>{const[,,,i]=at(q,t),a=q.P[i],b=q.P[i+1],g=Math.max(0,Math.min(1,(t*q.L-a.u)/(b.u-a.u)));return[q.N[i][0]+(q.N[i+1][0]-q.N[i][0])*g,q.N[i][1]+(q.N[i+1][1]-q.N[i][1])*g]};
  const[A,B]=S,L=(A.L+B.L)/2,wy=Math.max(A.y,B.y),gap=Math.hypot(M[1][0]-M[0][0],M[1][1]-M[0][1]),deck=S.some(q=>q.fc),conc=S.some(q=>q.k===1);
  // the lowest the street lies over the middle of the river
  let roof=1e9;for(let t=.2;t<.85;t+=.15){for(const q of S)roof=Math.min(roof,top(q,t));const a=at(A,t),b=at(B,t);for(let f=.2;f<.9;f+=.2)roof=Math.min(roof,high(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)-.06)}
  const h=roof-wy,arch=!conc&&h>2.55,big=arch&&h>6,odd=v=>v<1.75?1:Math.round((v-1)/2)*2+1,n=odd(L/(arch?big?22:Math.max(11,h*3.6):10)),crown=conc?roof-1.5:arch?roof-(h>4?1:.72):roof-Math.min(.42,h*.5),pier=arch?1.5:.9,end=Math.min(.7,L*.05),
    th=arch?.5:.3,OUT=.34,OP=[];
  {const w=(L-2*end-(n-1)*pier)/n;for(let i=0;i<n;i++){const a=(end+i*(w+pier))/L;OP.push({a,b:a+w/L,r:w/2})}}
  const lid=t=>{const y=Math.min(top(A,t),top(B,t));return y-(arch?.62:Math.min(.42,Math.max(.1,(y-wy)*.5)))},up=(o,t)=>{const k=(t-(o.a+o.b)/2)/((o.b-o.a)/2);let y=arch||conc?crown:1e9;if(arch){const r=Math.min(o.r,crown-wy-.3);y=crown-r+r*Math.sqrt(Math.max(0,1-k*k))}return Math.max(wy+.04,Math.min(y,lid(t)))};
  const quad=c.face;
  // the line of the parapet: where the street dips between its ends the parapet does not
  const lvl=(q,t)=>q.fc?top(q,t):Math.max(top(q,t),q.P[0].h+(q.P.at(-1).h-q.P[0].h)*Math.max(0,Math.min(1,t)));
  // the river
  const T=[0,1];for(const q of S)for(const p of q.P)T.push(p.u/q.L);for(let k=1;k*4<L;k++)T.push(k*4/L);T.sort((a,b)=>a-b);const nd=Math.max(1,Math.ceil(gap/6)),W=(t,f)=>{const a=at(A,t),b=at(B,t);return[a[0]+(b[0]-a[0])*f,a[2]+(b[2]-a[2])*f,a[1]+(b[1]-a[1])*f]};
  for(let i=0;i<T.length-1;i++){if(T[i+1]-T[i]<1e-4)continue;for(let k=0;k<nd;k++){const p=[W(T[i],k/nd),W(T[i+1],k/nd),W(T[i+1],(k+1)/nd),W(T[i],(k+1)/nd)];for(const t of[[p[0],p[1],p[2]],[p[0],p[2],p[3]]]){
    if((t[1][0]-t[0][0])*(t[2][2]-t[0][2])-(t[1][2]-t[0][2])*(t[2][0]-t[0][0])>0)t.reverse();mb('water',t[0][0],t[0][2]).tri(t,UP,t.map(p=>[p[0]/9,p[2]/9]),[1,1,1]);c.sink(t)}}}
  const BEND=S.flatMap(q=>q.P.map(p=>p.u/q.L)).filter(t=>t>.001&&t<.999);
  // its two sides
  const stone=arch?dress:['rubble',STONE,1.7],plain=conc?['smooth',[.62,.63,.62],2.4]:stone,bars=map.bars||[];
  for(const q of S){// does a wall or a railing of the street stand here already (js/yard.js), and how far out
    let cover=0,far=OUT;for(let t=.1;t<1;t+=.2){const p=at(q,t),e=nor(q,t);let w=null;for(const{l}of bars)for(let i=0;i<l.length-3;i+=2){const dx=l[i+2]-l[i],dz=l[i+3]-l[i+1],g=Math.max(0,Math.min(1,((p[0]-l[i])*dx+(p[1]-l[i+1])*dz)/(dx*dx+dz*dz||1))),x=l[i]+dx*g-p[0],z=l[i+1]+dz*g-p[1];const o=x*e[0]+z*e[1],m=Math.hypot(x,z);if(m<(o>0?4.7:1.6)&&Math.abs(dx*e[0]+dz*e[1])<.7*Math.hypot(dx,dz))w=Math.max(w??-9,o)}if(w!==null){cover++;far=Math.max(far,w+.24)}}
    const o0=q.fc?0:cover>2?far:OUT,xt=.45/q.L,xe=(arch||conc?1.3:.45)/q.L,P=(t,y,o=o0)=>{const p=at(q,t),e=nor(q,t);return[p[0]+e[0]*o,y,p[1]+e[1]*o]},U=[-xe,-xt,0,1,1+xt,1+xe,...BEND];for(const o of OP)for(let i=0;i<=(arch?18:2);i++)U.push((o.a+o.b)/2-(o.b-o.a)/2*(arch?Math.cos(Math.PI*i/18):1-i));U.sort((a,b)=>a-b);
    const rail=!q.fc&&!arch&&gap<6&&cover<3,wall=!q.fc&&!rail&&cover<3,ms=plain[0],col=plain[1],us=plain[2];
    for(let i=0;i<U.length-1;i++){const a=U[i],b=U[i+1];if(b-a<1e-6)continue;const m=(a+b)/2,o=OP.find(o=>m>o.a&&m<o.b),e=nor(q,m),N=[e[0],0,e[1]],a1=a*q.L,b1=b*q.L,ya=o?up(o,a):q.y-.5,yb=o?up(o,b):q.y-.5,ha=lvl(q,a),hb=lvl(q,b),out=m<-xt||m>1+xt,side=(m2,y0,y1,z0,z1,out,co,s)=>{if(z0-y0>.005||z1-y1>.005)quad(m2,P(a,y0,out),P(b,y1,out),P(b,z1,out),P(a,z0,out),N,[a1/s,y0/s,b1/s,y1/s,b1/s,z1/s,a1/s,z0/s],co)},
        flat=(y0,y1,p0,p1,co)=>quad('smooth',P(a,y0,p0),P(b,y1,p0),P(b,y1,p1),P(a,y0,p1),[0,1,0],[a1/2.4,0,b1/2.4,0,b1/2.4,.2,a1/2.4,.2],co);
      if(!o)side('rubble',ya,yb,q.y+.3,q.y+.3,o0+.03,WET,1.7);
      const lip=arch||conc||q.fc?.34:0,beam=o&&!arch&&!conc,fa=beam?Math.max(ya,ha-.42):o?ya:q.y+.2,fb=beam?Math.max(yb,hb-.42):o?yb:q.y+.2;side(beam?'smooth':ms,fa,fb,ha,hb,o0,beam?BEAM:col,beam?2.4:us);
      // where the street dips the beam does not: behind it, in the dark, what hangs down
      if(beam&&(fa-ya>.02||fb-yb>.02))side('smooth',ya,yb,fa+.1,fb+.1,o0-.3,DARK.map(v=>v*.3),2.4);
      // the back of that stone: where the bank turns it can be seen past the end
      {const h0=.4,y0=o?ya:q.y-.5,y1=o?yb:q.y-.5;quad('rubble',P(a,y0,o0-h0),P(b,y1,o0-h0),P(b,hb-.1,o0-h0),P(a,ha-.1,o0-h0),[-e[0],0,-e[1]],[a1/1.7,y0/1.7,b1/1.7,y1/1.7,b1/1.7,hb/1.7,a1/1.7,ha/1.7],STONE.map(v=>v*.6))}
      // the ring of cut stones
      if(o&&arch){const g=(u,y)=>{const c=(o.a+o.b)/2,k=1+th/o.r;return[c+(u-c)*k,Math.min(y+th*(Math.abs(u-c)<(o.b-o.a)*.499?1:0),top(q,u)-.05)]},[a2,y2]=g(a,ya),[b2,y3]=g(b,yb);quad('smooth',P(a,ya,o0+.05),P(b,yb,o0+.05),P(b2,y3,o0+.05),P(a2,y2,o0+.05),N,[a1/2.4,0,b1/2.4,0,b1/2.4,th/2.4,a1/2.4,th/2.4],RING)}
      if(out)continue;
      // a course of long stones at the height of the street, and on it the parapet
      if(lip){side('smooth',ha-lip,hb-lip,ha,hb,o0+.12,COPE,2.4);flat(ha,hb,o0+.12,q.fc?-.3:o0-.02,COPE);quad('smooth',P(a,ha-lip,o0),P(b,hb-lip,o0),P(b,hb-lip,o0+.12),P(a,ha-lip,o0+.12),[0,-1,0],[0,0,1,0,1,.1,0,.1],[.4,.4,.38])}
      if(!q.fc){flat(ha,hb,o0,-.06,COPE);const ga=top(q,a),gb=top(q,b);if(ha-ga>.02||hb-gb>.02)quad(ms,P(a,ga-.2,.0),P(b,gb-.2,.0),P(b,hb,.0),P(a,ha,.0),[-e[0],0,-e[1]],[a1/us,0,b1/us,0,b1/us,.3/us,a1/us,.3/us],col)}
      if(wall){side(ms,ha,hb,ha+.86,hb+.86,o0,col,us);const B2=[-e[0],0,-e[1]];quad(ms,P(a,ha-.1,.02),P(b,hb-.1,.02),P(b,hb+.86,.02),P(a,ha+.86,.02),B2,[a1/us,0,b1/us,0,b1/us,.9/us,a1/us,.9/us],col);
        side('smooth',ha+.86,hb+.86,ha+1,hb+1,o0+.05,COPE,2.4);quad('smooth',P(a,ha+.86,-.03),P(b,hb+.86,-.03),P(b,hb+1,-.03),P(a,ha+1,-.03),B2,[a1/2.4,0,b1/2.4,0,b1/2.4,.06,a1/2.4,.06],COPE);flat(ha+1,hb+1,o0+.05,-.03,COPE)}
      if(rail&&m>0&&m<1)for(const y of[.5,1.02])for(const d of[1,-1])quad('smooth',P(a,ha+y,.17+.025*d),P(b,hb+y,.17+.025*d),P(b,hb+y+.05,.17+.025*d),P(a,ha+y+.05,.17+.025*d),[e[0]*d,0,e[1]*d],[a1,0,b1,0,b1,.02,a1,.02],IRON),d>0&&quad('smooth',P(a,ha+y+.05,.145),P(b,hb+y+.05,.145),P(b,hb+y+.05,.195),P(a,ha+y+.05,.195),[0,1,0],[a1,0,b1,0,b1,.02,a1,.02],IRON)}
    // the ends of the parapet, or the posts of the railing
    const post=(t,o1,o2,w,y0,y1,m,co)=>{const p=at(q,t),e=nor(q,t),k=[-e[1],e[0]],V=(d,o,y)=>[p[0]+e[0]*o+k[0]*d,y,p[1]+e[1]*o+k[1]*d],uv=[0,0,.2,0,.2,.6,0,.6];for(const d of[1,-1]){quad(m,V(w*d,o1,y0),V(w*d,o2,y0),V(w*d,o2,y1),V(w*d,o1,y1),[k[0]*d,0,k[1]*d],uv,co);const o=d>0?o2:o1;quad(m,V(-w,o,y0),V(w,o,y0),V(w,o,y1),V(-w,o,y1),[e[0]*d,0,e[1]*d],uv,co)}quad(m,V(-w,o1,y1),V(w,o1,y1),V(w,o2,y1),V(-w,o2,y1),[0,1,0],uv,co)};
    for(const t of[-xe,1+xe]){const y=lvl(q,t);post(t,-.3,o0,.02,q.y-.4,y-.02,ms,col)}
    if(wall)for(const t of[-xt,1+xt]){const y=lvl(q,t);post(t,-.06,o0+.07,.24,y-.5,y+1.02,ms,col);post(t,-.10,o0+.11,.28,y+1.02,y+1.16,'smooth',COPE)}
    if(rail){const k=Math.max(2,Math.round(q.L/1.7));for(let i=0;i<=k;i++){const y=lvl(q,i/k);post(i/k,.14,.20,.03,y-.05,y+1.07,'smooth',IRON)}}
    q.o=o0}
  // under it, from the one side to the other
  const V=(t,y,f)=>{const a=at(A,t),b=at(B,t),p=nor(A,t),r=nor(B,t),x0=a[0]+p[0]*A.o,z0=a[1]+p[1]*A.o,x1=b[0]+r[0]*B.o,z1=b[1]+r[1]*B.o;return[x0+(x1-x0)*f,y,z0+(z1-z0)*f]},ax=[M[1][0]-M[0][0],M[1][1]-M[0][1]].map(v=>v/(gap||1)),ka=V(0,0,.5),kb=V(1,0,.5),kl=Math.hypot(kb[0]-ka[0],kb[2]-ka[2])||1,K=[(kb[0]-ka[0])/kl,(kb[2]-ka[2])/kl],F=[0,.12,.35,.65,.88,1],shade=[.80,.52,.36,.52,.80],mt=conc?'smooth':'rubble';
  for(const o of OP){const N=arch?18:2,G=[...Array(N+1)].map((_,i)=>(o.a+o.b)/2-(o.b-o.a)/2*(arch?Math.cos(Math.PI*i/N):1-2*i/N)).concat(BEND.filter(t=>t>o.a&&t<o.b)).sort((a,b)=>a-b);for(let j=0;j<5;j++){const f0=F[j],f1=F[j+1],co=(conc?[.5,.5,.5]:STONE).map(v=>v*shade[j]*(arch?1:.62));
      for(let i=0;i<G.length-1;i++){const a=G[i],b=G[i+1];if(b-a<1e-6)continue;const ya=up(o,a),yb=up(o,b),r=(b-a)*L,l=Math.hypot(r,yb-ya)||1;quad(mt,V(a,ya,f0),V(b,yb,f0),V(b,yb,f1),V(a,ya,f1),[K[0]*(yb-ya)/l,-r/l,K[1]*(yb-ya)/l],[a*L/1.7,f0*gap/1.7,b*L/1.7,f0*gap/1.7,b*L/1.7,f1*gap/1.7,a*L/1.7,f1*gap/1.7],co)}
      for(const[t,d]of[[o.a,1],[o.b,-1]]){const y=up(o,t+d*1e-4),y0=Math.min(A.y,B.y)-.5;if(y>y0+.02)quad(mt,V(t,y0,f0),V(t,y0,f1),V(t,y,f1),V(t,y,f0),[K[0]*d,0,K[1]*d],[f0*gap/1.7,y0/1.7,f1*gap/1.7,y0/1.7,f1*gap/1.7,y/1.7,f0*gap/1.7,y/1.7],co)}}}
  // whatever of a side of js/bridge.js stands in or beside the way of the river is ours
  fc.forEach((f,k)=>{let u=0,a=1e9,b=-1;const dx=ax[0],dz=ax[1];for(let i=5;i<f.length;i+=4){const x=f[i-4],z=f[i-3],l=Math.hypot(f[i]-x,f[i+1]-z)||1e-9;for(let s=0;s<=l;s+=.25){const X=x+(f[i]-x)*s/l,Z=z+(f[i+1]-z)*s/l,t=((X-ka[0])*dz-(Z-ka[2])*dx)/(K[0]*dz-K[1]*dx||1)/kl;
      if(t<-.01||t>1.01)continue;const p=at(A,t),q=at(B,t),g=(X-p[0])*dx+(Z-p[1])*dz,w=(q[0]-p[0])*dx+(q[1]-p[1])*dz;if(g>-1.7&&g<w+1.7){a=Math.min(a,u+s);b=Math.max(b,u+s)}}u+=l}
    for(const q of S)if(q.fc&&q.fc.f===k){a=Math.min(a,q.fc.a);b=Math.max(b,q.fc.b)}if(b>a)map.over.push({f:k,a,b})});
  // is this piece of the bank one that the bridge stands on
  const tips=S.flatMap(q=>[q.P[0],q.P.at(-1)]);
  // (and how far out over the water; a wall that runs past a bend of the bank goes by the line from the one end of the bridge to the other)
  const past=(q,a,b,x,z,ux,uz)=>{const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,g=((x-a.x)*dx+(z-a.z)*dz)/l/l;if(g<-.02||g>1.02||Math.abs(ux*dx+uz*dz)/l<=.7)return null;const X=x-a.x-dx*g,Z=z-a.z-dz*g,d=Math.hypot(X,Z),o=X*q.in[0]+Z*q.in[1]<0?d:-d;return o<4.7&&o>-1.75?o:null};
  const out=(q,x,z,ux,uz)=>{for(let i=1;i<q.P.length;i++){const o=past(q,q.P[i-1],q.P[i],x,z,ux,uz);if(o!==null)return o}return past(q,q.P[0],q.P.at(-1),x,z,ux,uz)};
  const box=[1e9,-1e9,1e9,-1e9];for(const q of S)for(const p of q.P){box[0]=Math.min(box[0],p.x);box[1]=Math.max(box[1],p.x);box[2]=Math.min(box[2],p.z);box[3]=Math.max(box[3],p.z)}const by=(x,z,m)=>x>box[0]-m&&x<box[1]+m&&z>box[2]-m&&z<box[3]+m;
  const along=(x,z,ux,uz)=>by(x,z,5)&&S.some(q=>out(q,x,z,ux,uz)!==null),spare=(x,z,ux,uz)=>by(x,z,5)&&S.some(q=>q.fc&&out(q,x,z,ux,uz)>.9);
  return{along,spare,tip:(x,z)=>tips.some(p=>Math.hypot(p.x-x,p.z-z)<.3),ix,arch,h,n,L,gap,fc:S.map(q=>q.fc?q.fc.f:-1),on:(x,z)=>by(x,z,.7)&&S.some(q=>{for(let i=1;i<q.P.length;i++){const a=q.P[i-1],b=q.P[i],dx=b.x-a.x,dz=b.z-a.z,g=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a.x-dx*g,z-a.z-dz*g)<.6)return true}return false})}}
// draws the water and its banks. low: the ground (under a bridge, the ground there), lawn: is this grass, own: somebody else draws the bank here.
// Gives back how far down the dark earth under everything has to stay at a corner of its twelve-metre net
export function lie(map,{b,low,high=low,lawn,own,wet,house,mb,free,dress=['rubble',STONE,1.7]}){
  const g0=map.G.water,y=map.wl,v=g0.v,O=map.o,net=new Map(),nk=(i,j)=>i*4096+j,here=OVER.filter(q=>[q.a,q.b].some(p=>p[0]-O[0]>b[0]-20&&p[0]-O[0]<b[1]+20&&p[1]-O[1]>b[2]-20&&p[1]-O[1]<b[3]+20));let I=g0.i;
  // under such a crossing there is grass, and the way is free between its piers
  if(here.length){const keep=[];for(let t=0;t<I.length;t+=3){const q=[I[t],I[t+1],I[t+2]],x=(v[q[0]*2]+v[q[1]*2]+v[q[2]*2])/3,z=(v[q[0]*2+1]+v[q[1]*2+1]+v[q[2]*2+1])/3,c=q.every(p=>Math.abs(y[p]-CANAL)<.08)&&here.find(e=>{const[u,o]=on(e,x+O[0],z+O[1]);return u>e.u[0]&&u<e.u[1]&&Math.abs(o)<11});
      if(!c){keep.push(...q);continue}const p=q.map(p=>[v[p*2],low(v[p*2],v[p*2+1]),v[p*2+1]]);if((p[1][0]-p[0][0])*(p[2][2]-p[0][2])-(p[1][2]-p[0][2])*(p[2][0]-p[0][0])>0)p.reverse();mb('grass',p[0][0],p[0][2]).tri(p,UP,p.map(p=>[p[0]/2.6,p[2]/2.6]),[.62,.86,.54]);
      if(free){const e=(a,c,x,z)=>(c[0]-a[0])*(z-a[2])-(c[2]-a[2])*(x-a[0]),X=p.map(p=>p[0]),Z=p.map(p=>p[2]);for(let j=Math.floor(Math.min(...Z));j<=Math.max(...Z);j++)for(let i=Math.floor(Math.min(...X));i<=Math.max(...X);i++){const x=i+.5,z=j+.5;if(e(p[0],p[1],x,z)<=.7&&e(p[1],p[2],x,z)<=.7&&e(p[2],p[0],x,z)<=.7){const[u,o]=on(c,x+O[0],z+O[1]);if(!pier(c,u,o)&&low(x,z)<CANAL-3.9)free(x,z)}}}}
    I=keep;for(const q of here)carry(q,low,mb,O)}
  const g={v,i:I},span=(x,z)=>here.some(q=>{const[u,o]=on(q,x+O[0],z+O[1]);return u>q.u[0]-6&&u<q.u[1]+6&&Math.abs(o)<Math.min(2.8,q.w-1)});
  for(let t=0;t<I.length;t+=3){const q=[I[t],I[t+1],I[t+2]].map(p=>[v[p*2],y[p]-DEEP,v[p*2+1]]);
    if((q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[1][2]-q[0][2])*(q[2][0]-q[0][0])>0)q.reverse();
    mb('water',q[0][0],q[0][2]).tri(q,UP,q.map(p=>[p[0]/9,p[2]/9]),[1,1,1]);
    const i=Math.floor(((q[0][0]+q[1][0]+q[2][0])/3-b[0])/12),j=Math.floor(((q[0][2]+q[1][2]+q[2][2])/3-b[2])/12),m=Math.min(q[0][1],q[1][1],q[2][1])-.45;
    for(let k=0;k<4;k++){const o=nk(i+(k&1),j+(k>>1)),e=net.get(o);if(e===undefined||m<e)net.set(o,m)}}
  const face=(m,a,c,d,e,N,uv,col)=>{const x=(c[1]-a[1])*(e[2]-a[2])-(c[2]-a[2])*(e[1]-a[1]),h=(c[2]-a[2])*(e[0]-a[0])-(c[0]-a[0])*(e[2]-a[2]),z=(c[0]-a[0])*(e[1]-a[1])-(c[1]-a[1])*(e[0]-a[0]),to=mb(m,a[0],a[2]);
    if(x*N[0]+h*N[1]+z*N[2]<0)to.quad(c,a,e,d,N,[uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]],col);else to.quad(a,c,d,e,N,uv,col)};
  const net0=outline(g,y),{X,Z,Y,id}=net0,{rim,seam}=heal(net0),n=X.length,NX=new Float32Array(n),NZ=new Float32Array(n),top=new Float32Array(n).fill(1e9),run=new Float32Array(n).fill(1e9),kind=new Uint8Array(n),S=[],next=new Map();
  const at=p=>top[p]>1e8?top[p]=low(X[p],Z[p]):top[p],back=new Float32Array(n).fill(1e9),out=p=>back[p]>1e8?back[p]=Math.min(at(p),low(X[p]-NX[p]*.34,Z[p]-NZ[p]*.34)):back[p],edge=(x,z)=>x<b[0]+.1||x>b[1]-.1||z<b[2]+.1||z>b[3]-.1;
  // the cracks are filled with water
  for(const[p,q,l,a0,a1,w0,w1]of seam){const u=(X[q]-X[p])/l,v=(Z[q]-Z[p])/l,W=(s,o)=>[X[p]+u*s+v*o,Y[p]+(Y[q]-Y[p])*s/l-DEEP,Z[p]+v*s-u*o],k=[W(a0,-.02),W(a1,-.02),W(a1,Math.max(0,w1)+.02),W(a0,Math.max(0,w0)+.02)],m=mb('water',k[0][0],k[0][2]);
    for(const t of[[k[0],k[1],k[2]],[k[0],k[2],k[3]]]){if((t[1][0]-t[0][0])*(t[2][2]-t[0][2])-(t[1][2]-t[0][2])*(t[2][0]-t[0][0])>0)t.reverse();m.tri(t,UP,t.map(p=>[p[0]/9,p[2]/9]),[1,1,1])}}
  // the bridges first: where one stands there is no bank
  map.over=[];const over=[],sink=t=>{const m=Math.min(t[0][1],t[1][1],t[2][1])-.45;for(const p of t)for(let k=0;k<4;k++){const o=nk(Math.floor((p[0]-b[0])/12)+(k&1),Math.floor((p[2]-b[2])/12)+(k>>1)),e=net.get(o);if(e===undefined||m<e)net.set(o,m)}};
  (y.span||[]).forEach((s,i)=>{if(own&&own(v[s[0][0]*2],v[s[0][0]*2+1]))return;const r=bridge(map,s,i,{id,X,Z,Y,low,high,mb,dress,face,sink});if(r)over.push(r)});lie.over=map.spans=over;
  for(const[p,q]of rim){const dx=X[q]-X[p],dz=Z[q]-Z[p],l=Math.hypot(dx,dz);if(l<.01||over.some(o=>o.on(X[p],Z[p])&&o.on(X[q],Z[q])))continue;
    const nx=-dz/l,nz=dx/l,mx=(X[p]+X[q])/2,mz=(Z[p]+Z[q])/2;if(edge(X[p],Z[p])&&edge(X[q],Z[q])&&edge(mx,mz)||own&&own(mx,mz)||here.length&&Y[p]>CANAL-.1&&span(mx,mz))continue;
    NX[p]+=nx;NZ[p]+=nz;NX[q]+=nx;NZ[q]+=nz;
    const d=Math.max(at(p)-Y[p],at(q)-Y[q])+DEEP,least=Math.min(at(p)-Y[p],at(q)-Y[q])+DEEP;
    // rough stone where the land stands high, where it is paved or built on, and where the water would run over it
    let w=.5;while(w<7&&wet(mx+nx*w,mz+nz*w))w+=.5;
    // a high bank of grass or wood over a river goes down as a steep green slope with a low wall at its foot, not as a cliff of stone
    // next to a bridge a short piece of bank is one of its wing walls, closed at the back as well
    const wing=l<8&&over.some(o=>o.tip(X[p],Z[p])||o.tip(X[q],Z[q])),st=wing||d>14||d>2.3&&w<5||least<.12||!lawn(mx-nx*.9,mz-nz*.9);
    for(const o of[p,q]){kind[o]|=st?2:1;run[o]=Math.min(run[o],st?.10:Math.min(d>2.3?2.6:2.1,Math.max(.2,w*(d>2.3?.37:.32)),(at(o)-Y[o]+DEEP)*1.15))}
    const e={p,q,l,nx,nz,st,wing,u:-1,h:st&&house(mx-nx*.7,mz-nz*.7)};S.push(e);next.set(p,e)}
  for(let i=0;i<n;i++){const l=Math.hypot(NX[i],NZ[i]);if(l>1e-4){NX[i]/=l;NZ[i]/=l}}
  // where a bank ends, at a bridge, it draws in: it does not stand out in front of the arch
  {const c=new Uint8Array(n);for(const s of S){c[s.p]++;c[s.q]++}for(let i=0;i<n;i++)if(c[i]===1&&run[i]>.1&&!edge(X[i],Z[i]))run[i]=.1}
  // along the bank from one end, so that the courses of the wall run on round the corners
  for(const s of S){let e=s,u=0;while(e&&e.u<0){e.u=u;u+=e.l;e=next.get(e.q)}}
  const unit=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]},lean=(i,d,r)=>{const a=unit(NX[i]*d*.3,r*.5,NZ[i]*d*.3),b=unit(NX[i]*d,r,NZ[i]*d);return[unit(a[0],a[1]+1,a[2]),unit(a[0]+b[0],a[1]+b[1],a[2]+b[2]),b]};
  for(const{p,q,l,nx,nz,st,wing,u,h}of S){const P=(i,o,h)=>[X[i]+NX[i]*o,h,Z[i]+NZ[i]*o],a=Y[p]-DEEP,c=Y[q]-DEEP,ta=top[p],tc=top[q],w=u+l;
    if(!st){const da=ta-a,dc=tc-c,ra=run[p],rc=run[q],ma=ta+.01-da*.3,mc=tc+.01-dc*.3,s=2.6,ha=ra<.15?.07:Math.max(.17,ra*.5),hc=rc<.15?.07:Math.max(.17,rc*.5),fa=ra<.15?ra:ra+.25,fc=rc<.15?rc:rc+.25,ea=toe(da),ec=toe(dc);
      // earth, grass and ivy (the material is in js/world.js): how far along the bank and how far down it, and a slope that bends round the corners
      const A=[P(p,-.12,ta+.01),P(p,ha,ma),P(p,fa,a+ea)],B=[P(q,-.12,tc+.01),P(q,hc,mc),P(q,fc,c+ec)],NA=lean(p,da,ra),NB=lean(q,dc,rc),L=(h,f,d,e)=>[Math.hypot(h+.12,d*.3)/s,Math.hypot(f-h,d*.7-e)/s],[k1,k2]=L(ha,fa,da,ea),[k3,k4]=L(hc,fc,dc,ec),to=mb('bank',A[0][0],A[0][2]);
      for(let i=0;i<2;i++){const va=i?k1:0,vb=i?k3:0,wa=i?k1+k2:k1,wb=i?k3+k4:k3;to.quad(A[i+1],B[i+1],B[i],A[i],[NA[i+1],NB[i+1],NB[i],NA[i]],[u/s,wa,w/s,wb,w/s,vb,u/s,va],TURF)}
      if(ea>0||ec>0)face('rubble',P(p,fa+.03,a-.5),P(q,fc+.03,c-.5),P(q,fc-.03,c+Math.max(ec,-.3)+.04),P(p,fa-.03,a+Math.max(ea,-.3)+.04),[nx,.05,nz],[u/1.7,-.3,w/1.7,-.3,w/1.7,(ec+.04)/1.7,u/1.7,(ea+.04)/1.7],STONE);continue}
    const ca=Math.max(ta+(h?0:.05),a+.4),cc=Math.max(tc+(h?0:.05),c+.4),N=[nx,.04,nz],s=1.7,wa=Math.min(ca-.02,a+.3),wc=Math.min(cc-.02,c+.3);
    // weed and wet to a hand above the water, then the wall, then its cope
    face('rubble',P(p,.14,a-.5),P(q,.14,c-.5),P(q,.10,wc),P(p,.10,wa),N,[u/s,(a-.5)/s,w/s,(c-.5)/s,w/s,wc/s,u/s,wa/s],WET);
    face('rubble',P(p,.10,wa),P(q,.10,wc),P(q,.04,cc),P(p,.04,ca),N,[u/s,wa/s,w/s,wc/s,w/s,cc/s,u/s,ca/s],STONE);
    if(h)continue;
    const g0=wing?Math.min(out(p),a):out(p),g1=wing?Math.min(out(q),c):out(q);
    face('smooth',P(p,.09,ca-.15),P(q,.09,cc-.15),P(q,.09,cc),P(p,.09,ca),[nx,0,nz],[u/2.4,0,w/2.4,0,w/2.4,.07,u/2.4,.07],COPE);
    face('smooth',P(p,.09,ca),P(q,.09,cc),P(q,-.34,cc),P(p,-.34,ca),[0,1,0],[u/2.4,0,w/2.4,0,w/2.4,.18,u/2.4,.18],COPE);
    if(ca-g0>.02||cc-g1>.02)face('rubble',P(p,-.34,g0-.3),P(q,-.34,g1-.3),P(q,-.34,cc),P(p,-.34,ca),[-nx,0,-nz],[u/s,(g0-.3)/s,w/s,(g1-.3)/s,w/s,cc/s,u/s,ca/s],STONE)}
  // where turf gives way to a wall, the end of the wall
  for(let i=0;i<n;i++)if(kind[i]===3){const P=(o,h)=>[X[i]+NX[i]*o,h,Z[i]+NZ[i]*o],a=Y[i]-DEEP,c=Math.max(top[i]+.05,a+.4),s=1.7;
    for(const k of[1,-1])face('rubble',P(-.34,a-.5),P(.12,a-.5),P(.08,c),P(-.34,c),[-NZ[i]*k,0,NX[i]*k],[0,(a-.5)/s,.27,(a-.5)/s,.27,c/s,0,c/s],STONE)}
  return(x,z)=>net.get(nk(Math.round((x-b[0])/12),Math.round((z-b[2])/12)))??1e9}
// how high the water stands at a place, or within a metre of it: null where there is none. For what is built at the edge of the ground above it
export function surface(map){const g=map.G.water,y=map.wl,C=16,M=new Map();if(!g||!y)return()=>null;const v=g.v,I=g.i;
  for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],x0=Math.min(v[a*2],v[b*2],v[c*2])-1,x1=Math.max(v[a*2],v[b*2],v[c*2])+1,z0=Math.min(v[a*2+1],v[b*2+1],v[c*2+1])-1,z1=Math.max(v[a*2+1],v[b*2+1],v[c*2+1])+1;
    for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++)for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++){const k=j*4096+i;let q=M.get(k);if(!q)M.set(k,q=[]);q.push(t)}}
  return(x,z)=>{let r=null;for(const t of M.get(Math.floor(z/C)*4096+Math.floor(x/C))||[]){const a=I[t],b=I[t+1],c=I[t+2];let ax=v[a*2],az=v[a*2+1],bx=v[b*2],bz=v[b*2+1],cx=v[c*2],cz=v[c*2+1];const s=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);if(Math.abs(s)<1e-5)continue;
      if(s<0){let e=bx;bx=cx;cx=e;e=bz;bz=cz;cz=e}const f=(px,pz,qx,qz)=>((qx-px)*(z-pz)-(qz-pz)*(x-px))/(Math.hypot(qx-px,qz-pz)||1);if(f(ax,az,bx,bz)<-1||f(bx,bz,cx,cz)<-1||f(cx,cz,ax,az)<-1)continue;
      const h=Math.min(y[a],y[b],y[c])-DEEP;if(h<CANAL-1||!OVER.some(q=>{const[u,o]=on(q,x+map.o[0],z+map.o[1]);return u>q.u[0]&&u<q.u[1]&&Math.abs(o)<11}))r=r===null?h:Math.min(r,h)}
    return r}}
