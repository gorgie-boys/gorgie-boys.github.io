// every movement clip in one compact file: 15 frames a second, whole numbers, still bones stored once
globalThis.window=globalThis;globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}})};
const THREE=await import('./build/three.module.js');const {FBXLoader}=await import('./examples/jsm/loaders/FBXLoader.js');
import fs from 'fs';console.warn=()=>{};
const O=(process.argv[3]||'people')+'/',L=new FBXLoader(),FPS=15;
const old=['m_idle_angry_01','m_idle_neutral_02','m_walk_neutral','m_run_neutral','m_run_fast_01','m_gestic_talk_angry_02','m_cheer_03'];
const more=process.argv[2].split(',');const head={},out=[];let at=0;
for(const a of[...old,...more]){const f=fs.existsSync('../../rb/'+a+'.fbx')?'../../rb/'+a+'.fbx':'../../rb/more/'+a+'.fbx';if(!fs.existsSync(f)){console.log('missing',a);continue}
 const b=fs.readFileSync(f),g=L.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),''),c=g.animations.reduce((x,y)=>y.duration>x.duration?y:x);
 const loop=/walk|run/.test(a),dur=Math.min(c.duration,loop?c.duration:8),fps=loop?24:FPS,n=Math.max(2,Math.round(dur*fps)),tr=[];let sp=0,lo=0;
 for(const t of c.tracks){if(!/^Bip01/.test(t.name))continue;const q=t.name.endsWith('quaternion'),p=t.name==='Bip01.position';if(!q&&!p)continue;const it=t.createInterpolant(),v=[],w=q?4:3,ev=x=>Array.from(it.evaluate(Math.min(c.duration,x)));for(let i=0;i<=n;i++)v.push(...ev(i/n*dur));
  if(p){sp=Math.hypot(v[n*3]-v[0],v[n*3+2]-v[2])/100/dur;lo=Math.min(...v.filter((_,i)=>i%3===1))}
  // long clips are cut short: melt the frames that would have come next into the first ones, so the loop has no jump
  const m=loop?0:Math.min(9,Math.floor((c.duration-dur)*fps));for(let i=0;i<m;i++){const nx=ev(dur+i/fps),k=i/m,kk=k*k*(3-2*k),o=i*w;let d=0;if(q)for(let j=0;j<4;j++)d+=nx[j]*v[o+j];const g=q&&d<0?-1:1;let l=0;for(let j=0;j<w;j++){v[o+j]=nx[j]*g*(1-kk)+v[o+j]*kk;l+=v[o+j]**2}if(q){l=Math.sqrt(l);for(let j=0;j<4;j++)v[o+j]/=l}}if(m)for(let j=0;j<w;j++)v[n*w+j]=v[j];
  if(p)for(let i=0;i<v.length;i+=3){v[i]=0;v[i+2]=0}
  if(q)for(let i=4;i<v.length;i+=4){let d=0;for(let k=0;k<4;k++)d+=v[i+k]*v[i-4+k];if(d<0)for(let k=0;k<4;k++)v[i+k]*=-1}
  let k=true;for(let i=w;i<v.length;i++)if(Math.abs(v[i]-v[i%w])>.0012*(p?100:1))k=false;const u=k?v.slice(0,w):v;const s=p?100:32767;const I=new Int16Array(u.length);for(let i=0;i<u.length;i++)I[i]=Math.max(-32768,Math.min(32767,Math.round(u[i]*s)));tr.push([t.name.replace('.quaternion','').replace('.position','!'),k?1:n+1]);out.push(I);at+=I.length}
 head[a]=[+dur.toFixed(4),n,tr,+sp.toFixed(2)];console.log(a,c.duration.toFixed(2),n,'speed',sp.toFixed(2),'hips',(lo/100).toFixed(2))}
const j=Buffer.from(JSON.stringify(head)),pad=(4-(4+j.length)%4)%4,H=Buffer.alloc(4);H.writeUInt32LE(j.length+pad);
const D=Buffer.concat(out.map(x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength)));
fs.writeFileSync(O+'anims.bin',Buffer.concat([H,j,Buffer.alloc(pad,32),D]));console.log((fs.statSync(O+'anims.bin').size/1e6).toFixed(2),'MB');
