import * as THREE from 'three';
import {makeRenderer,sky,makeCSM,Finish,SUN,U} from './render.js';
import {build,W,H,footY,lod} from './world.js';
import {loadPeople,cullPeople} from './people.js';
import {loadCars} from './cars.js';
import {settle} from './cull.js';
import {loadBike} from './bike.js';
import {statues} from './arms.js';
import {init,tick,PL} from './game.js';
import {JOBS,WHO} from './lines.js';
import {where} from './tile.js';
import {LITE,lost} from './pix.js';
// the poster in index.html is on the screen already; this only moves its bar along: fetching is most of it, handing over to the chip the rest
let warmed=0;const DM=THREE.DefaultLoadingManager;let busy=1,got=0;const bar=()=>LD.p(Math.min(.99,.62*got+.37*warmed));DM.onStart=()=>busy=1;DM.onLoad=()=>busy=0;DM.onProgress=(u,a,b)=>{got=Math.max(got,Math.min(1,a/Math.max(b,190)));bar()};
let r;try{r=makeRenderer()}catch(e){LD.fail('Nae picture','The game needs 3D graphics (WebGL 2), and this browser has them switched off. Turn on “graphics acceleration” in its settings, then start it again.');throw e}
r.domElement.className='g';document.body.prepend(r.domElement);r.info.autoReset=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(80,1,.08,13000),fin=new Finish(r),test=new URLSearchParams(location.search).has('test'),gl=r.getContext();
const G=window.G={scene,cam,r,fin,THREE,W,H,test,LITE,sunDir:SUN,scale:1};
const mk=G.mk={},tm=(k,p)=>{const t=performance.now();return p.then(v=>{mk[k]=[Math.round(t),Math.round(performance.now())];return v})},nap=()=>new Promise(f=>document.hidden?setTimeout(f,0):requestAnimationFrame(f));
/* ---------- how big the picture is drawn: as sharp as the machine can keep smooth ---------- */
const PX=LITE?900000:2600000,ratio=()=>Math.min(devicePixelRatio,1.5,Math.sqrt(PX/(innerWidth*innerHeight)));
const full=()=>innerWidth*innerHeight*ratio()**2,least=px=>Math.min(1,Math.sqrt(px/full()));
G.size=()=>{const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),q=ratio();if(r.getPixelRatio()!==q||G.scrW!==w||G.scrH!==h){r.setPixelRatio(q);r.setSize(w,h,false);G.scrW=w;G.scrH=h}cam.aspect=w/h;cam.updateProjectionMatrix();fin.size(gl.drawingBufferWidth,gl.drawingBufferHeight,G.scale);if(G.still)G.draw()};
const times=new Float32Array(31);let nt=0,cool=1,from=0,was=0,ban=0,hold=0,up=0,rest=10,wait=20;
const setScale=(s,c)=>{G.scale=Math.min(1,s);G.size();nt=0;cool=c};
const adapt=dt=>{if(document.hidden||G.still)return;if(G.quality==='sharp'){if(G.scale<1)setScale(1,1);return}
  if(G.quality==='fast'){const s=least(LITE?300000:560000);if(Math.abs(G.scale-s)>.01)setScale(s,1);return}
  const d=Math.min(dt,.3);times[nt++%31]=d*1000;cool-=d;ban-=d;hold-=d;up-=d;if(cool>0||nt<(from?21:11)||(nt<31?nt%5>0&&nt!==21:nt%8))return;
  // the average of the last 31 frames, no single one counted for more than 40 ms: three missed beats in half a second and it goes down a little
  const k=Math.min(nt,31),aim=LITE&&!G.sixty?33.4:16.7;let ms=0;for(let i=0;i<k;i++)ms+=Math.min(times[i],aim*2.4)/k;
  // the last step down bought nothing: put it back, look again in 20 seconds, then a minute, then three
  if(from){const q=(G.scale/from)**2,back=from;from=0;if(ms>was*(1-.25*(1-q))){ban=wait;wait*=3;return setScale(back,.6)}}
  const floor=least(LITE?G.sixty?400000:260000:ms>25?400000:560000);
  // a phone that cannot keep up 60 a second settles for an even 30
  if(G.sixty&&ms>aim*1.22&&G.scale<=floor*1.03){G.sixty=0;nt=0;cool=1.5;return}
  if(ms>aim*1.10&&ban<=0){if(G.scale>floor*1.02){if(up>0)rest=Math.min(160,rest*2);hold=rest;was=ms;from=G.scale;return setScale(Math.max(floor,G.scale*(ms>aim*1.8?.78:ms>aim*1.3?.86:.92)),.3)}if(ms>30&&!fin.lite&&!LITE){fin.light(true);nt=0;cool=1}}
  if(ms<aim*1.03&&hold<=0&&G.scale<.99){up=6;setScale(G.scale*1.06,1)}};
/* ---------- one picture ---------- */
let fr=0,was9=false;const lp=new THREE.Vector3(1e5,0,0),lk=new THREE.Vector3();
G.draw=()=>{const sun=G.csm,wide=G.map&&G.map.M.wide;U.time.value=performance.now()%1e6/1e3;cam.updateMatrixWorld();if(!W.room){const far=lp.distanceTo(cam.position)>9;if(!wide||far||fr%30===0)lod(cam.position,wide,far||wide!==was9);lp.copy(cam.position);was9=wide;W.mow(cam.position)}
  cam.getWorldDirection(lk);W.fleet&&W.fleet(cam.position,Math.atan2(-lk.x,-lk.z),wide);cullPeople(G.fans,cam);cullPeople(G.folk,cam);cullPeople(G.JB?G.JB.npcs:[],cam);
  if(W.room)sun.far=-1;else{lk.y=0;lk.normalize();sun.update(wide?G.map.focus():cam.position,lk,G.quality==='fast'||LITE||fin.lite)}
  if(fin.st){const M=fin.movers;M.length=0;if(!W.room||1){const who=(f,y)=>M.push({o:f,x:f.x,y,z:f.z,r:.62,h:2.2});for(const L of[G.fans,G.folk,G.JB?G.JB.npcs:[]])for(const f of L)if(f.p&&f.p.root)who(f,f.p.root.position.y);else if(f.m&&f.d<40)who(f,f.y||0);for(const c of G.traffic||[]){const b=c.box;M.push({o:b,x:b.x,y:H(b.x,b.z)-.12,z:b.z,r:b.w+.3,l:Math.max(0,b.l-b.w),ux:b.ux,uz:b.uz,h:c.b||c.tour?4.7:2.1})}if(G.novs&&!G.free)M.push(G.BK&&G.BK.on?{o:PL,x:G.BK.x,y:G.BK.y,z:G.BK.z,r:1.05,h:2.2}:{o:PL,x:PL.x,y:PL.fy||0,z:PL.z,r:.62,h:2.2})}}
  fr++;r.info.reset();fin.render(scene,cam,G.free||!G.on()||G.novs?null:G.vs,G.vcam)};
G.step=(n=1,dt=1/30)=>{for(let i=0;i<n;i++)tick(dt);G.draw()};
G.look=(x,z,yaw,pitch=0)=>{PL.x=x;PL.z=z;PL.yaw=yaw;PL.pitch=pitch;PL.fy=undefined;PL.vx=PL.vz=0};
/* ---------- everything to the graphics chip before the curtain goes up, a little at a time, not the first time you turn to face it ---------- */
const warm=async()=>{const t=new THREE.WebGLRenderTarget(8,8,{type:THREE.HalfFloatType,samples:2}),pics=new Set(),all=[],mesh=[],see=v=>{if(v&&v.isTexture&&!v.isDepthTexture&&!v.isRenderTargetTexture&&v.version)pics.add(v)},breath=()=>{gl.flush();return nap()};
  scene.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))for(const k in m)see(m[k])});for(const k in U)see(U[k].value);let n=0;
  // a drawn sheet is let go once the chip has it
  for(const q of pics){let c=q.image;const cv=!q.keep&&typeof HTMLCanvasElement!=='undefined'&&c instanceof HTMLCanvasElement;if(cv&&LITE&&!q.sharp&&c.width*c.height>6e5){const h=document.createElement('canvas');h.width=c.width>>1;h.height=c.height>>1;const x=h.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,h.width,h.height);c.width=c.height=1;q.image=c=h}r.initTexture(q);if(cv){q.image={width:c.width,height:c.height};c.width=c.height=1}if(++n%4===0){warmed=.4*n/pics.size;bar();await breath()}}
  G.draw();await breath();                                                                       // an ordinary one first: it makes the shadow maps, which every piece reads
  const eye=cam.clone();eye.layers.set(31);r.shadowMap.autoUpdate=false;                         // then the pieces, some at a time, through a camera that sees only layer 31
  scene.traverse(o=>{all.push([o,o.visible,o.frustumCulled]);o.visible=true;if(o.isLight)o.layers.enable(31);if(o.isMesh){o.frustumCulled=false;mesh.push(o)}});
  for(let i=0;i<mesh.length;i+=140){const b=mesh.slice(i,i+140);for(const m of b)m.layers.enable(31);r.setRenderTarget(t);r.render(scene,eye);r.setRenderTarget(null);for(const m of b)m.layers.disable(31);warmed=.4+.55*i/mesh.length;bar();await breath()}
  r.shadowMap.autoUpdate=true;for(const[o,v,f]of all){o.visible=v;o.frustumCulled=f;if(o.isLight)o.layers.disable(31)}t.dispose();lp.x=1e5};
// try the first view at two sizes, a dozen ordinary pictures each, and start at the one that will run smoothly instead of finding out in front of the player
const guess=async()=>{if(test||(G.quality&&G.quality!=='auto'))return;const q=gl.fenceSync.bind(gl),run=async s=>{setScale(s,1);const t=[];let a=0;for(let i=0;i<14;i++){await nap();const p=performance.now();G.draw();const f=q(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();while(gl.clientWaitSync(f,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()-p<150)await new Promise(r=>setTimeout(r,0));gl.deleteSync(f);if(i>3)t.push(performance.now()-p)}return t.sort((x,y)=>x-y)[t.length>>1]};
  const lo=least(LITE?260000:560000),s0=least(LITE?500000:1500000),s1=Math.max(lo,s0*.62);const b=await run(s0),a=await run(s1),k=Math.max(0,(b-a)/(s0*s0-s1*s1)),c=a-k*s1*s1,aim=LITE?27:14.6,s=k<(b>aim?.5:.05)?1:c>aim?s1:Math.sqrt((aim-c)/k);G.tried=[a,b,s];let z=Math.max(lo,Math.min(1,s));
  // a quick phone gets 60 pictures a second, the rest an even 30
  if(LITE){const q=least(430000);G.sixty=c+k*q*q<12.2?1:0;if(G.sixty)z=Math.max(q,Math.min(1,k>1e-6?Math.sqrt(Math.max(0,12.2-c)/k):1));G.tried.push(c+k*q*q)}setScale(z,1.5)};
try{
  const sun=G.csm=makeCSM(scene),type=Promise.all(['600 20px "Barlow Condensed"','800 20px "Barlow Condensed"'].map(f=>document.fonts.load(f))).catch(()=>0),heavens=tm('sky',sky(r,scene)),cars=loadCars();
  await Promise.all([Promise.all([cars,heavens,type]).then(()=>tm('build',build(scene,r))),where.then(here=>tm('people',loadPeople(['Male_Adult_10']))),loadBike()]);G.sky=await heavens;statues(scene);
  // no curtain before the pictures are here
  {const t=performance.now();while(busy&&performance.now()-t<90000)await new Promise(f=>setTimeout(f,40));mk.pictures=Math.round(performance.now());if(lost.length>12)throw new Error(lost.length+' pictures did not arrive')}
  await tm('init',init(G));
  addEventListener('resize',G.size);G.size();scene.traverse(o=>{if(o.isMesh)sun.caster(o)});
  cam.position.set(0,footY(0,0)+1.75,0);cam.rotation.set(.09,-.1,0,'YXZ');tick(.016);G.quality=G.quality||'auto';if(LITE)fin.light(true);
  const t=performance.now();
  // every shader once, all at the same time, for the picture they are really drawn into
  r.setRenderTarget(fin.a);const jobs=[r.compileAsync(scene,cam)];if(G.vs)jobs.push(r.compileAsync(G.vs,G.vcam));r.setRenderTarget(null);await Promise.all(jobs);mk.shaders=Math.round(performance.now()-t);
  await warm();G.kept=settle(scene,sun);G.draw();{const px=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}await guess();G.first=performance.now()-t;G.loadMs=performance.now();
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();G.hold=1;try{G.JB&&G.JB.save&&G.JB.save()}catch{}LD.fail('Lost the picture','The graphics chip was reset, or ran out of room. Your hearts and your money are safe.','Carry on')});
  /* ---------- the clock ---------- */
  let last=performance.now(),bad=0,seen=last,gone=last;const loop=t=>{requestAnimationFrame(loop);const gap=t-last;
    if(gap<8.5&&G.quality!=='sharp')return;                                                      // 120 pictures a second and more: every second one will do
    const wide=G.map&&G.map.M.on;if(test||G.on()||wide)seen=t;if(t-seen>4000&&gap<48)return;      // nobody is playing: idle along quietly
    if(LITE&&!G.sixty&&gap<30)return;
    if(t-seen<4000)adapt(gap/1000);const dt=Math.min(.05,Math.max(0,gap/1000));last=t;if(!G.hold||G.live)try{tick(dt)}catch(e){if(bad++<5)console.error(e)}if((!G.hold||test)&&!G.still)G.draw()};requestAnimationFrame(loop);
  LD.p(1);G.boot();LD.keep()}catch(e){console.error(e);LD.fail('Haar.','Edinburgh is in there somewhere, but it would not load. ('+(e&&e.message||'one of the files')+')')}
