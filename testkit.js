// Load with ?test. Helpers for checking the game without playing it by hand.
G.hold=1;
const gl=G.r.getContext(),px=new Uint8Array(4);
G.time=(n=6)=>{const f=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);G.draw();f();const t=performance.now();for(let i=0;i<n;i++)G.draw();f();return +((performance.now()-t)/n).toFixed(1)};
G.clearFans=()=>{for(const f of[...G.fans])f.remove()};
// line up people in front of the camera, frozen
G.lineup=(list,x,z)=>{G.quiet=1;G.clearFans();list.forEach(([t,anim,guard],i)=>{const f=new G.Fan(t,x+(i-(list.length-1)/2)*.95,z,1);f.d=3;f.yaw=0;f.update=()=>{};f.p.play(anim||'idle');f.p.guard=guard||0;f.p.root.position.set(f.x,G.H(f.x,f.z),f.z);for(let k=0;k<25;k++)f.p.update(1/30,G.cam.position)})};

// stand facing a plain bit of wall on a named street
G.wall=(name,k=0,dist=2.2)=>{const a=[...new Set([...G.W.segs.values()].flat())].filter(s=>s.fr&&s.L>8&&G.streetAt(s.ax+s.dx*4,s.az+s.dz*4)===name);const s=a[k%a.length];if(!s)return null;const u=s.L/2-1.2;G.look(s.ax+s.dx*u+s.nx*dist,s.az+s.dz*u+s.nz*dist,Math.atan2(s.nx,s.nz),0);G.step(2);return s};
// draw a heart by hand: move the crosshair round an outline with the button held
G.handHeart=(size=.33,wob=.02,shape)=>{const y0=G.PL.yaw,p0=G.PL.pitch,n=G.slowN||110;const f=shape||(a=>{const t=a*Math.PI*2;return[Math.pow(Math.sin(t),3),(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16.5]});G.mouse.l=0;for(let i=0;i<=n;i++){const[x,y]=f(i/n);G.PL.yaw=y0-(x*size+Math.sin(i*.4)*wob);G.PL.pitch=p0+y*size+Math.cos(i*.31)*wob;if(i===0)G.step(1);G.mouse.l=1;G.step(1)}G.mouse.l=0;G.PL.yaw=y0;G.PL.pitch=p0;G.step(20);const p=G.P.patches.at(-1);return{team:p.team,q:+p.heart().toFixed(2)}};
const {tick}=await import('./js/game.js');
G.sim=(secs,fn)=>{for(let i=0;i<secs*30;i++){fn&&fn(i);tick(1/30)}G.draw()};
// a simple bot: face the nearest rival, block now and then, punch when close
G.brawl=(secs,skill=1)=>{const log=[];G.PL.mode='fists';let minhp=100;G.sim(secs,i=>{const a=G.fans.filter(f=>f.state!=='down'&&f.d<9).sort((a,b)=>a.d-b.d)[0];G.mouse.l=0;if(a){G.PL.yaw=Math.atan2(-(a.x-G.PL.x),-(a.z-G.PL.z));G.mouse.r=skill&&a.hitT>0?1:0;G.mouse.l=!G.mouse.r&&a.d<1.75&&Math.random()<.35*skill?1:0;G.keys.KeyW=a.d>1.6&&skill>0}else G.keys.KeyW=false;minhp=Math.min(minhp,G.PL.hp);if(i%90===0)log.push(G.fans.map(q=>q.state[0]+q.d.toFixed(1)+'/'+q.hp.toFixed(0)).join(' ')+' | me '+G.PL.hp.toFixed(0))});G.mouse.l=G.mouse.r=0;G.keys.KeyW=false;return{log,ko:G.PL.ko,score:G.PL.score,minhp:Math.round(minhp)}};
G.road=()=>{G.look(-98,143,-1.3,0);G.step(1)};

// take a job from whoever is offering it, and paint the wall it asks for
G.go=n=>{const J=G.JB,g=J.targets().find(t=>t.label===n);if(!g)return null;G.look(g.x+1.2,g.z+1.2,.78,0);G.sim(.3);J.start(J.nearGiver());return J.job};
G.paint=(j,sz,shape)=>{const h=j.h,D=2.7;G.look(h.x+h.s.nx*D,h.z+h.s.nz*D,Math.atan2(h.s.nx,h.s.nz),0);G.PL.cap=2;G.PL.can=100;G.PL.mode='can';G.sim(.5);G.PL.pitch=Math.atan2(h.y-G.cam.position.y,D);G.PL.yaw=Math.atan2(h.s.nx,h.s.nz);G.slowN=230;G.handHeart(sz,.015,shape);G.sim(1);const p=G.P.patches.at(-1);return p.box?.size};
G.free2=(shape,sz=.25,cap=1,n=110)=>{const s=G.wall('Wardlaw Street',G.kk=(G.kk||0)+1,2.2);G.P.newStroke();G.PL.cap=cap;G.PL.can=100;G.PL.mode='can';G.PL.pitch=.02;G.slowN=n;const r=G.handHeart(sz,.015,shape);return[r.team,r.q]};
// the fixed review spots, including the ones the player complained about
G.SP=[[116,262,3.5],[346.3,-72.3,3.4],[448.2,-61.1,.1],[65.1,74.6,.6],[75.6,103.7,1],[86.4,296.5,.7],[450.7,-77.5,-1.5],[263.6,-297.6,1.8],[256.6,116,-.47]];
G.shot=(i,p=.02)=>{const s=Array.isArray(i)?i:G.SP[i];G.quiet=0;G.look(s[0],s[1],s[2],p);G.step(40);G.clearFans();G.look(s[0],s[1],s[2],p);G.step(2);G.draw();return G.streetAt(s[0],s[1])};

// random streets, the same ones every time for a given seed, with people about: for judging the picture fairly
G.views=(seed,n=6)=>{const R=(k=>()=>(k=(k*16807)%2147483647)/2147483647)(seed),v=[];while(v.length<n){const r=G.W.map.roads[Math.floor(R()*G.W.map.roads.length)];if(!r.n||r.l.length<4||/service|footway/.test(r.c))continue;const i=Math.floor(R()*(r.l.length/2-1))*2,t=R(),x=r.l[i]+(r.l[i+2]-r.l[i])*t,z=r.l[i+1]+(r.l[i+3]-r.l[i+1])*t;if(x<-390||x>450||z<-300||z>300)continue;v.push([x,z,Math.atan2(-(r.l[i+2]-r.l[i]),-(r.l[i+3]-r.l[i+1]))+(R()-.5)*.6])}G.VS=v};
G.vw=i=>{document.querySelector('#hud').style.visibility='hidden';G.PL.mode='can';const a=G.shot(G.VS[i]);G.sim(2);G.clearFans();G.step(1);G.draw();return[a,G.time(6)]};
