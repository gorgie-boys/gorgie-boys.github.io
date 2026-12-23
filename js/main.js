import * as THREE from 'three';
import {makeRenderer,sky,makeCSM,Finish,SUN,U} from './render.js';
import {build,W,H,footY,lod} from './world.js';
import {loadPeople} from './people.js';
import {loadCars} from './cars.js';
import {loadBike} from './bike.js';
import {init,tick,PL} from './game.js';
const load=document.createElement('div');load.style.cssText='position:fixed;inset:0;display:grid;align-content:end;padding:7vh 7vw;box-sizing:border-box;z-index:9;background:#1b060c;font-family:"Barlow Condensed",sans-serif';load.innerHTML='<div style="font-size:clamp(72px,10vw,136px);font-weight:800;line-height:.82;color:#f5ecdc;letter-spacing:-.015em">Gorgie<br>Boys</div><div id="lt" style="font:500 19px Barlow,sans-serif;margin:26px 0 10px">Laying the setts</div><div style="height:5px;background:#ffffff22;border-radius:4px;overflow:hidden;max-width:460px"><i id="lb" style="display:block;height:100%;width:0;background:#c02446;transition:width .3s"></i></div>';document.body.append(load);
{let top=0;const say=['Laying the setts','Hanging the shop signs','Parking the cars','Waking the locals','Shaking the can'];THREE.DefaultLoadingManager.onProgress=(u,a,b)=>{const p=Math.min(.94,a/Math.max(b,170));if(p>top){top=p;const e=document.getElementById('lb');if(e){e.style.width=p*100+'%';document.getElementById('lt').textContent=say[Math.min(4,Math.floor(p*5))]}}}}
const r=makeRenderer();r.domElement.className='g';document.body.prepend(r.domElement);r.info.autoReset=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(80,1,.08,13000),fin=new Finish(r),test=new URLSearchParams(location.search).has('test');
const G=window.G={scene,cam,r,fin,THREE,W,H,test,sunDir:SUN,scale:1};
const mk=G.mk={};const tm=(k,p)=>{const t=performance.now();return p.then(v=>{mk[k]=[Math.round(t),Math.round(performance.now())];return v})};try{G.sky=await tm('sky',sky(r,scene));G.csm=makeCSM(scene,cam);await Promise.all([loadCars().then(()=>tm('build',build(scene,r))),tm('people',loadPeople()),loadBike()]);await tm('init',init(G));
G.size=()=>{const w=innerWidth,h=innerHeight;r.setPixelRatio(Math.min(devicePixelRatio,1.5)*G.scale);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const d=new THREE.Vector2();r.getDrawingBufferSize(d);fin.size(d.x,d.y);G.csm.updateFrustums()};addEventListener('resize',G.size);G.size();
let fr=0,ly=9;const lp=new THREE.Vector3(1e5,0,0);const sl=G.csm.lights;sl.forEach(l=>l.shadow.autoUpdate=false);
G.draw=()=>{U.time.value=performance.now()%1e6/1e3;cam.updateMatrixWorld();if(fr%12===0||lp.distanceTo(cam.position)>8){lod(cam.position,G.map&&G.map.M.wide);lp.copy(cam.position)}const turn=Math.abs(cam.rotation.y-ly)>.35;if(turn)ly=cam.rotation.y;G.csm.update();const bm=G.map&&G.map.M;if(bm&&bm.wide){if(bm.moved>0){bm.moved--;sl.forEach(l=>l.shadow.needsUpdate=true)}}else{sl[0].shadow.needsUpdate=fr%2===0||turn;sl[1].shadow.needsUpdate=fr%3===0||turn;sl[2].shadow.needsUpdate=fr%12===4||turn||fr<3}fr++;r.info.reset();fin.render(scene,cam,G.free||!G.on()||G.novs?null:G.vs,G.vcam)};
G.step=(n=1,dt=1/30)=>{for(let i=0;i<n;i++)tick(dt);G.draw()};
G.look=(x,z,yaw,pitch=0)=>{PL.x=x;PL.z=z;PL.yaw=yaw;PL.pitch=pitch;PL.fy=undefined;PL.vx=PL.vz=0};
// dropping the resolution is only worth the blur if it buys speed: try once, and put it back if it did not
let av=20,cool=2,was=0,stuck=false;const adapt=dt=>{if(dt>.2)return;if(G.quality==='sharp'){if(G.scale<1){G.scale=1;G.size()}return}if(G.quality==='fast'){if(G.scale!==.7){G.scale=.7;G.size()}return}av+=(dt*1000-av)*.05;if((cool-=dt)>0)return;const px=innerWidth*innerHeight*(Math.min(devicePixelRatio,1.5)*G.scale)**2;if(was&&av>was*.93){G.scale=Math.min(1,G.scale/.88);G.size();was=0;stuck=true;cool=2;return}was=0;if(av>27&&px>640000&&!stuck){was=av;G.scale*=.88;G.size();cool=2.5}else if(av<17.5&&G.scale<.99){G.scale=Math.min(1,G.scale*1.1);G.size();cool=4}};
cam.position.set(0,footY(0,0)+1.75,0);cam.rotation.set(.09,-.1,0,'YXZ');
{const t=performance.now();for(const m of[scene,G.vs])r.compile(m,cam);tick(.016);G.draw();const px=new Uint8Array(4),gl=r.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);G.first=performance.now()-t;G.loadMs=performance.now()}
let last=performance.now();const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(t-last)/1000));adapt((t-last)/1000);last=t;if(!G.hold||G.live)tick(dt);if(!G.hold||test)G.draw()};requestAnimationFrame(loop);
if(test)G.begin();load.remove()}catch(e){load.textContent='Gorgie would not load: '+e.message;console.error(e)}
