// The street layer of a district: kerbs bent into proper curves, kerb lines, bus stops, zigzags, lanes, arrows and lamps.
// Worked out beforehand along each piece of pavement and kept beside the district's own file.
const ST='data/st/';
// asked for as soon as the district is known; a district without the file is simply left as it was
export const layer=(k,gz)=>gz(ST+k+'.gz').then(b=>JSON.parse(new TextDecoder().decode(b))).catch(()=>null);
const un=(v,s)=>{const o=new Float32Array(v.length);let a=0,b=0;for(let i=0;i<v.length;i+=2){a+=v[i];b+=v[i+1];o[i]=a/s;o[i+1]=b/s}return o};
// pieces of ground, houses and railings are named by their number in the district's file. If that file has been made afresh since, the numbers point at the wrong things:
// then only what stands by its own place in the street is used (paint, lamps, signals) and ground, kerbs and bridges are left alone
const same=(J,id)=>{const n=['road','setts','pave','yard','grass','water'].map(k=>(J.G[k]?.i.length||0)/3).concat(['B','roads','bars','trees','fur'].map(k=>J[k]?.length||0));return n.every((v,i)=>v===id[i])};
export function lay(J,st){if(!st)return;if(st.id&&!same(J,st.id)){console.warn('street layer: made for another version of this district, ground and bridges left out');for(const k of['kerb','cut','mv','cu2','hg','by','rl','rx','lx','rb','nb','tx','fx','dk','fc','tn','pb','ps','pp'])delete st[k]}
  const h=a=>[a[0],un(a.slice(1),100)];if(st.kerb)J.kerb=st.kerb.map(k=>un(k,50));for(const k of['e','z','b','c'])st[k]=(st[k]||[]).map(h);for(const k of['a','y','k','s','g','l'])st[k]||=[];
  // ground that changes hands: the bed of the tramway is road, not traffic island
  const cut=C=>{for(const k in C){const c=C[k],g=J.G[k]||(J.G[k]={v:new Float32Array(0),i:new Int32Array(0)}),rm=new Uint8Array(g.i.length/3),n=g.v.length/2,m=c.v.length/2,I=[],V=new Float32Array((n+m)*2);let a=0;for(const d of c.r)rm[a+=d]=1;for(let t=0;t<rm.length;t++)if(!rm[t])I.push(g.i[t*3],g.i[t*3+1],g.i[t*3+2]);for(let j=0;j<m;j++)I.push(n+j);V.set(g.v);V.set(un(c.v,50),n*2);g.v=V;g.i=Int32Array.from(I)}};for(const C of st.cut||[])cut(C);
  // the ground follows its kerbs: a few centimetres here and there
  for(const k in st.mv||{}){const v=J.G[k]&&J.G[k].v,m=st.mv[k];if(!v)continue;let o=-1;for(let i=0;i<m.length;i+=3){o+=m[i];v[o*2]+=m[i+1]/50;v[o*2+1]+=m[i+2]/50}}
  if(st.cu2)cut(st.cu2);
  // heights put right: [step to the node, up or down in fiftieths], and with them the doorsteps of the houses
  if(st.hg){let o=0;for(let i=0;i<st.hg.length;i+=2){o+=st.hg[i];J.hg[o]+=st.hg[i+1]/50}}
  if(st.by){let o=-1;for(let i=0;i<st.by.length;i+=4){o+=st.by[i];const b=J.B[o];b.y=st.by[i+1]/50;b.y0=st.by[i+2]/50;b.h=st.by[i+3]/50}}
  // Princes Street drawn to its real width: the lines the traffic follows, crossings, signals and dropped kerbs move with the kerb
  for(const[i,w,...l]of st.rl||[]){const r=J.roads[i];if(r){r.l=l;if(w)r.w=w}}if(st.mk)Object.assign(J.mk,st.mk);for(const[f,...l]of st.pp||[])J.mk.p.push([f,l]);
  // bridges: old walls along the edge make way for a parapet, nobody walks along the street below as if it climbed over, and the roof the air survey saw on the deck goes back down
  if(st.rb&&st.rb.length){const s=new Set(st.rb);J.bars=J.bars.filter((_,i)=>!s.has(i))}for(const[k,h,l]of st.nb||[])J.bars.push({k,h,l});if(st.tx&&st.tx.length&&J.trees){const s=new Set(st.tx);J.trees=J.trees.filter((_,i)=>!s.has(i))}if(st.fx&&st.fx.length){const s=new Set(st.fx);J.fur=J.fur.filter((_,i)=>!s.has(i))}(st.pb||[]).forEach((l,i)=>{const s=(st.ps||[])[i]||0;J.bars.push({k:'p',h:s===1?1.3:1.15,l,s})});
  for(const[i,...l]of st.rx||[]){const r=J.roads[i];if(!r)continue;if(!l.length){r.l=[r.l[0],r.l[1],r.l[0],r.l[1]];continue}r.l=l[0];for(const q of l.slice(1))J.roads.push({...r,l:q})}
  for(const[i,k,y]of st.lx||[]){const b=J.B[i];if(b&&b.L&&b.L.f[k])b.L.f[k][0]=[0,0,y]}
  J.st=st;J.mk.c=st.c.filter(c=>c[0]<8).map(c=>[c[0],Array.from(c[1])]);J.mk.s=st.s;J.mk.g=st.g;if(st.w)J.mk.w=st.w}
