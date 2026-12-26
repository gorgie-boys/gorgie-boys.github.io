// Side jobs done unseen: the stencil run, the tail, and the polis sweep.
import * as SD from './side.js';
import {PL,X,fans,folk,cl,R} from './state.js';
import {W,H,footY,cell} from './world.js';
import * as P from './paint.js';
import * as S from './sound.js';
import * as HUD from './hud.js';
import {SV} from './save.js';
import {BK} from './bike.js';
import {Person,need,ready} from './people.js';
import {clear} from './say.js';
import {Flow} from './crew.js';
import {resetWalls} from './missions.js';
import {P as LAW} from './polis.js';
import {KINDS as RIVAL,wear} from './rivals.js';

const gap=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
// which of the two ways it is told this time: the pay-off belongs to the offer
const variant=id=>(SV.side&&SV.side.n&&SV.side.n[id]||0)%2;
const speed=()=>BK.on?Math.abs(BK.v||0):Math.hypot(PL.vx,PL.vz);
const painting=()=>!!(PL.on||X.sten&&!X.sten.off);
// a camera target on a wall: straight out from the paint
const onWall=(w,o)=>SD.at(w.x,w.z,{y:w.y-H(w.x+w.s.nx*.6,w.z+w.s.nz*.6),dir:[w.s.nx,w.s.nz],h:.1,...o});
// somebody who is only in the picture: walks a line of points for as long as the scene lasts
function walkOn(c,body,team,pts,sp=1.6,dress,wait=0){
  if(!ready(body)||!pts||pts.length<2)return null;
  const p=new Person(body,team,X.scene,true),w=pts.slice(1);p.g.scale.setScalar(.01);if(dress)dress(p);
  const G=X.G,cast=G.cast||(G.cast=[]); // main.js reads it: a picture is smoothed over time, and whoever moves has to be known or he is a smear
  const e={x:pts[0][0],z:pts[0][1],p,sp,left:w,tall:1,yaw:Math.atan2(w[0][0]-pts[0][0],w[0][1]-pts[0][1]),
    tick(dt){
      const q=w[0];let v=0;wait-=dt;
      if(q&&wait<=0){const dx=q[0]-e.x,dz=q[1]-e.z,l=Math.hypot(dx,dz);if(l<.2)w.shift();else{const m=Math.min(l,sp*dt);e.x+=dx/l*m;e.z+=dz/l*m;e.yaw=Math.atan2(dx,dz)}v=sp}
      p.go(v,'idle');p.root.position.set(e.x,footY(e.x,e.z),e.z);p.root.rotation.y=e.yaw;p.update(dt,X.me);
    },dispose(){const i=cast.indexOf(e);if(i>=0)cast.splice(i,1);p.dispose()}};
  cast.push(e);c.s.extras.push(e);e.tick(.001);return e;
}
// the part of a way from so many metres along it
function along(pts,m){
  let i=0;while(i<pts.length-1){const l=gap(...pts[i],...pts[i+1]);if(l>=m){const k=m/(l||1);return[[pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k],...pts.slice(i+1)]}m-=l;i++}
  return pts.slice(-1);
}
// a camera target seen from just there: scenes.js puts its first camera .22 to one side of the line it is given, so that is taken off here
function from(q,c,o){
  const x=c[0]-q[0],z=c[1]-q[1],l=Math.hypot(x,z)||1;
  return SD.at(q[0],q[1],{r:l/1.024,dir:[(x+.22*z)/l,(z-.22*x)/l],...o});
}
const seen=(c,...at)=>cell(c[0],c[1])!==2&&at.every(q=>clear(c[0],c[1],q[0],q[1]));
// hearts from the runs before may weather away once there is a lot of paint about (paint.js keeps every heart otherwise)
const ours=[];
const keep=p=>{if(p&&!ours.includes(p))ours.push(p);return p};
const letGo=()=>{for(const p of ours)if(p.team==='hearts'&&!Object.values(X.claims).includes(p))p.team=null;ours.length=0};

/* ---------- 1. the stencil run: five wee hearts, and nobody looking ---------- */
const NEED=5,EYES=12;
// can this one see what you are up to: near enough, turned your way (or right beside you), and nothing in between
function sees(f){
  if(!(f.d<EYES)||f.gone||f.hide||f.state==='down'||f.team==='hearts'&&f.jobbed)return false;
  const dx=PL.x-f.x,dz=PL.z-f.z,l=Math.hypot(dx,dz)||1;
  return(l<2.6||(Math.sin(f.yaw)*dx+Math.cos(f.yaw)*dz)/l>-.1)&&clear(f.x,f.z,PL.x,PL.z);
}
const roomAt=(x,z)=>cell(x,z)!==2&&!W.cars.some(c=>{if(c.dyn)return false;const a=x-c.x,b=z-c.z;return Math.abs(a*c.ux+b*c.uz)<c.l+.35&&Math.abs(-a*c.uz+b*c.ux)<c.w+.35});
// walls on two or three streets about the giver, each with a place to stand that can be walked to
function walls(d,rnd,a,want){
  const near=[],fill=out=>{near.length=0;for(const st of d.streets){
    const p=st.p.filter(q=>{const g=gap(q[0],q[1],a[0],a[1]);return g>14&&g<out});
    if(p.length>1)near.push({p,s:rnd()*90+Math.min(...p.map(q=>gap(q[0],q[1],a[0],a[1])))});
  }return near.length>1};
  fill(110)||fill(190);
  if(!near.length)return[];
  near.sort((x,y)=>x.s-y.s);near.length=Math.min(3,near.length);
  const got=[];
  for(let t=0;t<want*2+3&&got.length<want;t++){
    const p=near[t%near.length].p,q=p[Math.floor(rnd()*p.length)],w=SD.wall(q[0],q[1],0,34);
    if(!w)continue;
    const f=SD.front(w);if(!f||gap(f[0],f[1],w.x,w.z)>2.6)continue;
    // not behind the bins, nor squeezed in beside a parked car: there has to be a way up to it that you can see
    if([0,1,2,3,4,5,6,7].filter(i=>roomAt(f[0]+Math.cos(i*.785)*1.5,f[1]+Math.sin(i*.785)*1.5)).length<4)continue;
    if(got.some(o=>gap(o.x,o.z,w.x,w.z)<13))continue;
    const far=SD.reach(a,f,260);if(!isFinite(far))continue;
    got.push({s:w.s,u:w.u,y:w.y,x:w.x,z:w.z,f,far});
  }
  return got;
}
// the card comes away: a clean-edged heart, bare wall where the card was, and what went past it in a faint square round the outside
let EDGE=null,MID=0;
function card(p){
  const b=p&&p.box;if(!b||!p.wake)return;
  if(!EDGE){EDGE=Array.from({length:160},(_,i)=>P.heartPt(i/160));const y=EDGE.map(q=>q[1]);MID=(Math.min(...y)+Math.max(...y))/2}
  p.wake();p.dr.length=0;
  const n=Math.round(Math.sqrt(p.cov.length)),px=n/2.6,k=b.size/2,half=k*1.32,m=half+.13,c=P.COL.hearts,ph=R()*6;
  const at=(v,o)=>cl(Math.floor((v-o)*px),0,n-1),i0=at(b.u-m,p.x0),i1=at(b.u+m,p.x0),j0=at(b.y-m,p.y0),j1=at(b.y+m,p.y0);
  for(let j=j0;j<=j1;j++){
    const dy=(j+.5)/px+p.y0-b.y,y=dy/k+MID,xs=[];
    for(let i=0,h=EDGE.length-1;i<EDGE.length;h=i++){const[x0,y0]=EDGE[h],[x1,y1]=EDGE[i];if(y0>y!==y1>y)xs.push((x1-x0)*(y-y0)/(y1-y0)+x0)}
    for(let i=i0;i<=i1;i++){
      const o=j*n+i,dx=(i+.5)/px+p.x0-b.u,out=Math.max(Math.abs(dx),Math.abs(dy))-half;
      if(out<0){
        const x=dx/k;let inn=0,d=9;for(const q of xs){if(q>x)inn^=1;d=Math.min(d,Math.abs(q-x))}
        d*=k*px;const f=inn?Math.min(1,.5+d):Math.max(0,.5-d);
        // somebody else's paint under the card stays where it was
        if(f<.5&&p.cov[o]>.05&&Math.abs(p.col[o*3]-c[0])+Math.abs(p.col[o*3+1]-c[1])>50)continue;
        p.cov[o]=f*Math.max(p.cov[o],.965);p.film[o]=f*cl(p.film[o],.8,1.2);p.wet[o]=f*Math.min(p.wet[o],.45);
        if(f>0)for(let q=0;q<3;q++)p.col[o*3+q]=c[q];
      }else if(out<.13){
        const s=.5+.55*Math.sin(Math.atan2(dy,dx)*2+ph),g=Math.random();if(s>0)p.put(o,.62*s*Math.exp(-out/.032)*(.25+1.5*g*g),c);
      }
    }
  }
  p.mark(i0,j0,i1,j1);
}
// what the job is about: one she did earlier, and a wall that is waiting
function waiting(p){
  const l=[];
  if(p.hers){
    if(!p.hers.p){const q=p.hers.p=keep(P.wholeHeart(p.hers,.7));card(q);q.settle()}
    l.push(onWall(p.hers,{r:2.7,fov:34,note:'[One she did earlier. Look at the edges on that.]'}));
  }
  l.push(onWall(p.ws[0],{r:6,h:.5,fov:44}));return l;
}
SD.person('sd_rhona',{n:'Rhona',no:17,met:'Art school. Twice.',g:'f',
  b:['Female_Adult_08']});
SD.kind('stencil',{
  form:'stand',who:'sd_rhona',title:'Neat edges',pay:9,
  spot(d,rnd){
    const l=d.shops.filter(s=>s.kind==='hairdresser'),o=l.length?l:d.shops.filter(s=>s.kind!=='pub');
    const s=o.length?o[Math.floor(rnd()*o.length)]:d.benches[0]||d.stops[0];
    return s?{x:s.x,z:s.z}:null;
  },
  plan(d,rnd,spot){
    const a=spot?[spot.x,spot.z]:[PL.x,PL.z];
    resetWalls();const hers=SD.wall(a[0],a[1],3,60),l=walls(d,rnd,a,NEED+1);resetWalls();
    if(l.length<NEED)return null;
    // round them the short way: how far that is sets the clock
    let at={f:a,far:0},len=0;const left=l.slice(),way=[];
    while(left.length){
      let b=0;for(let i=1;i<left.length;i++)if(gap(...at.f,...left[i].f)<gap(...at.f,...left[b].f))b=i;
      const n=left.splice(b,1)[0];if(way.length<NEED)len+=Math.max(gap(...at.f,...n.f)*1.35,Math.abs(n.far-at.far));way.push(n);at=n;
    }
    return{ws:way,hers,len,v:variant('stencil')};
  },
  say:p=>SD.LL('stencil','offer'+p.v,p),
  look:p=>waiting(p),
  // the stencil, one she did earlier, one that is waiting, and you, who will be doing it
  scene(c,p){
    const w=waiting(p),h=p.hers&&w[0],n=w[w.length-1];c.back('crisps');
    return[c.L(0,'cu',{cut:h?[.45,'at',h,h.note]:[.5,'at',n],tail:h?.8:0}),c.L(1,'two',{cut:[.4,'at',n]}),c.L(2,'ots',{cut:[.55,'me']})];
  },
  close:(p,J)=>J&&J.last?onWall(J.last,{r:2.7,fov:34}):null,
  begin(J,p){
    letGo();if(p.hers&&p.hers.p)keep(p.hers.p);
    X.nopolis=true;J.size=.6;J.n=0;J.eyes=0;J.most=0;J.part=0;J.sc=0;J.who=[];J.dull=0;J.bored=new WeakMap();J.barkT=0;J.last=null;PL.can=100;
    J.time=Math.round(p.len/2.5+Math.max(0,p.len-350)*.25+NEED*12+30);J.late='Too slow. She\u2019s away for her bus.';
    J.ws=p.ws.map(w=>({...w,m:SD.mark(J,w.x+w.s.nx*.5,w.z+w.s.nz*.5,'Wall',{y:2,r:2.2,main:0})}));
    J.hint=()=>{
      if(PL.can<=2)return SD.K('shake','Shake the can');
      const w=J.w;if(!w||w.d>4.2)return HUD.known('stencil',3)?'':'Any five walls. Naebody watching while ye spray.';
      return J.who.length?(painting()?'Let go. Somebody\u2019s looking.':'Act natural. They\u2019ll lose interest.'):J.dull&&!HUD.known('stencil',2)?SD.K('heart','They\u2019ve seen enough. Now.'):SD.K('heart','Hold to spray');
    };
  },
  tick(J,dt){
    let b=null;for(const w of J.ws)if(!w.done){w.d=gap(PL.x,PL.z,w.f[0],w.f[1]);if(!b||w.d<b.d)b=w}
    J.w=b;for(const w of J.ws)w.m.main=w===b?1:0;
    // five times a second: who can see you
    if((J.sc-=dt)<0){
      J.sc=.2;J.who.length=0;J.dull=0;const busy=painting();
      for(const l of[folk,fans])for(const f of l)if(sees(f)){
        // somebody who only stands about is no show: three seconds of that and they have seen enough for a while
        const q=J.bored.get(f)||{n:0,z:-1};J.bored.set(f,q);
        if(X.t<q.z){J.dull++;continue}
        q.n=busy?0:q.n+.2;if(q.n>3){q.n=0;q.z=X.t+9;J.dull++;continue}
        J.who.push(f);
      }
    }
    const n=J.who.length,p=painting();
    J.eyes=cl(J.eyes+dt*(p&&n?.13+.17*Math.min(n,4):-.025),0,1);J.most=Math.max(J.most,J.eyes);J.part=J.eyes;
    if(p&&n&&(J.barkT-=dt)<0){J.barkT=5;const f=J.who.reduce((a,c)=>a.d<c.d?a:c);SD.bark(f,SD.L('stencil','seen').t);S.tick()}
    J.line=`${J.n} of ${NEED}. `+(n>1?`${n} folk can see ye`:n?'Somebody can see ye':'Naebody\u2019s looking');
    if(J.eyes>=1)SD.fail(J,'The whole street saw that.');
  },
  heart(J,p,q){
    if(q<.28)return false;
    const w=J.ws.find(w=>!w.done&&gap(p.px,p.pz,w.x,w.z)<6);
    if(!w){HUD.nag('No that wall. She was very clear.');return true}
    p.team='hearts';keep(p);card(p);w.done=1;w.y=p.y;w.x=p.px;w.z=p.pz;J.last=w;
    const i=J.t.indexOf(w.m);if(i>=0)J.t.splice(i,1);
    J.n++;PL.can=100;S.good();HUD.did('stencil');J.line=`${J.n} of ${NEED}`;HUD.toast(J.line);
    if(J.n>=NEED)SD.done(J,{pay:8+(J.most<.35?4:J.most<.7?2:0),line:SD.L('stencil',J.most<.5?'win'+J.plan.v:'seenwin'),who:'sd_rhona',
      banner:J.most<.05?'Never seen':'Five wee hearts'});
    return true;
  },
  end(){X.nopolis=false},
  words:{
    offer0:['So I\u2019ve cut this stencil. It\u2019s five wee hearts on five walls, and you\u2019re in and out.',
      'And naebody can see you do it, because folk see a spray can and, like, assume.',
      'I mean, they\u2019re right. But it\u2019s really neat.'],
    offer1:['Same stencil, five new walls. Did you see we got a letter in the paper?',
      'It said we were a blight! My mum\u2019s had it framed.',
      'So, five more. And don\u2019t get seen this time.'],
    seen:['Is that a stencil?','Ooh, what\u2019s that you\u2019re doing?','That\u2019s awfy neat, son.','Here. What are ye doing?'],
    seenwin:'That\u2019s all five, but about half the street was watching you.',
    win0:'All five and nobody saw a thing. That was so good. Were you nervous? I was nervous.',
    win1:'There\u2019s been another letter. I think it\u2019s my mum. I think she\u2019s been writing them.'
  },
  speak:{seen:'Somebody passing'}
});

/* ---------- 2. the sweep: two polis on your street, and you with paint on your hands ---------- */
// how long they keep it up: running after you, and all told. Then they have had enough, and you have won
const STILL=14,CHASE=38,ALL=95,PAINT=32;
// They are the game's own polis (polis.js): the same eyes, the same legs, the same cells. This only sends them, and says when it is over.
const lawOff=()=>{
  for(const f of LAW.cops){LAW.old.push(f);if(f.state!=='down'){f.state='off';f.t=0;f.node=null;f.act=null;f.was=null}}
  LAW.cops.length=0;LAW.more.length=0;Object.assign(LAW,{st:'idle',t:0,w:null,k:1,hit:0,wn:0,brk:0,far:0,wet:-999});
  LAW.cool=Math.max(LAW.cool,15);PL.heatT='';X.chased=0;
};
// nobody turned the corner by themselves: put two of them where they can walk to you from
function bring(J){
  const l=X.nodes.filter(k=>{const g=gap(k.x,k.z,PL.x,PL.z);return g>44&&g<115});
  l.sort((a,b)=>(clear(a.x,a.z,PL.x,PL.z)?1:0)-(clear(b.x,b.z,PL.x,PL.z)?1:0)||R()-.5);
  // to where you were told on you, as the others do; to you yourself only if you never left it (or are streets away)
  const o=[J.x0,J.z0],me=J.far<STILL||SD.dist(...o)>80?[PL.x,PL.z]:o;
  for(const k of l.slice(0,10)){
    if(!isFinite(SD.reach(me,[k.x,k.z],240)))continue;
    const at=SD.safe(k.x,k.z,12),c=at?SD.gang(J,'police',2,at,{state:'scene',exact:1}):[];if(!c.length)continue;
    // from here on they are the polis' own, and walk off by themselves when it is over
    for(const f of c)f.jobbed=f.stay=0;send(c,me);LAW.cops.push(...c);Object.assign(LAW,{st:'scene',t:0,look:0,q:0});return true;
  }
  return false;
}
function send(c,to){
  if(!LAW.fl)LAW.fl=new Flow();LAW.fl.to(to[0],to[1],120);LAW.x=to[0];LAW.z=to[1];
  c.forEach((f,i)=>{if(f.state==='down')return;Object.assign(f,{state:'scene',t:0,to,fl:LAW.fl,arr:2.4+i*1.4,pace:3.2,act:null,look:Math.atan2(to[0]-f.x,to[1]-f.z)})});
}
// away with it
const over=J=>SD.done(J,{pay:J.saw?8:12,line:SD.L('sweep','win'+J.plan.v),who:'deek',banner:J.saw?'Gave them the slip':'Never saw you'});
SD.kind('sweep',{
  form:'call',who:'deek',title:'Paint on your hands',pay:9,ask:['Get oot o\u2019 sight','Ma hands are clean'],
  plan(){return W.room||PL.down>0?null:{x:PL.x,z:PL.z,yaw:PL.yaw,street:SD.streetOf(PL.x,PL.z)||'your street',v:variant('sweep')}},
  say:p=>SD.LL('sweep','cue'+p.v,p),
  // Deek on the phone, wherever he is; then what he is looking at, down the street they are coming by: the two of them, if their body is here yet
  scene(c,p){
    need('Police_Male_03');const deek=c.A;
    const d=W.dirAt?W.dirAt(p.x,p.z):[1,0],me=[p.x,p.z];let t=null,q=null;
    for(const k of[42,-42,30,-30]){q=SD.safe(p.x+d[0]*k,p.z+d[1]*k,10);if(q&&gap(...q,...me)>20&&(t=SD.trail(q,me))&&t.length>4)break;t=null}
    if(!t)return deek?[c.L(0,'cu',{cut:[.6,'est',{me:1,fov:50}]}),c.L(1,'cu',{cut:[.55,'me']})]:[c.Q('me',.6),c.L(0,'est',{o:{me:1,fov:50},cut:[.6,'me']}),c.L(1,'me')];
    // from behind them, one a step back from the other: there is one body for the polis, and two of it side by side is one man twice
    // the first stretch of their way with room for the camera at their backs
    let g=null;const dirOf=(p,q)=>{const l=gap(...p,...q)||1;return[(q[0]-p[0])/l,(q[1]-p[1])/l]};
    for(let m=0;m<17&&!g;m+=4)for(const s of[1,-1]){
      const p=along(t,m)[0],q=along(t,m+8)[0],[ux,uz]=dirOf(p,q),to=[q[0]-uz*.4*s,q[1]+ux*.4*s],eye=[p[0]-uz*1.5*s,p[1]+ux*1.5*s];
      if(gap(...p,...q)>6.5&&seen(eye,to,along(t,m+4.6)[0])){g={m,s,ux,uz,to,eye};break}
    }
    const{ux,uz}=g||{},way=along(t,g?g.m+4.6:5),wait=deek?2.4:0,a=g&&walkOn(c,'Police_Male_03','police',way,1.35,null,wait);
    if(a)walkOn(c,'Police_Male_03','police',way.map(q=>[q[0]+uz*.85*g.s-ux*1.1,q[1]-ux*.85*g.s-uz*1.1]),1.35,null,wait);
    const at=a?from(g.to,g.eye,{y:1.3,h:.35,fov:40,push:.05}):SD.at(...along(t,8)[0],{y:1.35,r:12,h:1.2,fov:46,push:.05});
    // his face while he says who it is; the street while he says what is in it; his face again, and then you, who had better move
    if(deek)return[c.L(0,'cu',{cut:[.4,'at',at,a?undefined:'[Naebody. That\u2019s how good they are.]'],tail:.9}),c.L(1,'cu',{cut:[.5,'est',{me:1,fov:50}]})];
    return[c.Q('me',.6),c.L(0,'at',{o:at,cut:a?[.72,'me']:[.55,'at',{...at,r:9},'[Naebody. That\u2019s how good they are.]'],tail:a?0:.7}),
      c.L(1,'est',{o:{me:1,fov:50},cut:[.5,'me']})];
  },
  // the two of them walking off, from behind: looked for at the cut, for they do not stand still for it. If they are gone by then it stays on Deek
  close(){
    const off=()=>{
      const f=LAW.old.find(f=>fans.includes(f)&&f.d<80&&f.state!=='down');if(!f)return null;
      const x=Math.sin(f.yaw),z=Math.cos(f.yaw),q=[f.x+x*2.5,f.z+z*2.5],room=seen([f.x-x*4,f.z-z*4],[f.x,f.z],q);
      return SD.at(q[0],q[1],{y:1.25,r:6.3,h:.5,fov:36,push:.04,...(room?{dir:[-x,-z]}:{})})},t=off();
    return t&&Object.assign(off,t)},
  begin(J){
    need('Police_Male_03');X.nopolis=false;J.time=999;J.on=0;J.saw=0;J.sw=0;J.own=0;J.c=0;J.far=0;J.x0=PL.x;J.z0=PL.z;J.part=1;J.all=0;J.run=0;
    // the can goes in your pocket: with it in your hand they would know you from the far end of the street
    J.put=PL.mode==='can';if(J.put){PL.mode='fists';PL.auto=0}
    Object.assign(LAW,{st:'coming',t:0,eta:SV.side.n.sweep?10:15,try:0,sir:0,w:null,k:1,x:PL.x,z:PL.z,street:J.plan.street,hit:0,twice:0,cool:0,
      see:0,none:0,look:0,q:0,lost:0});
    J.hint=()=>LAW.st==='chase'?'Run. Round a corner, and round another.':LAW.st==='coming'?'They want whoever is standing here. Go round a corner.':'They only ken paint up close. A close, a pub, round a corner: anywhere they cannae see.';
  },
  tick(J,dt){
    const st=LAW.st;J.far=Math.max(J.far,SD.dist(J.x0,J.z0));
    // wet paint on your hands for as long as this lasts: if they see you, and are near enough to tell what it is, they want you
    let near=99;for(const f of LAW.cops)if(f.state!=='down'&&f.d<near)near=f.d;
    LAW.wet=near<PAINT?X.t:-999;LAW.wx=PL.x;LAW.wz=PL.z;
    // (out of a pub again, it stays there)
    if(J.put&&PL.mode==='can'&&J.pm==='none')PL.mode='fists';J.pm=PL.mode;
    // it is over in a minute and a half, whatever they do: nobody runs for ever, and their piece is in the van
    J.all+=dt;if(st==='chase'||st==='search')J.run+=dt;const left=Math.ceil(Math.max(0,Math.min(ALL-J.all,J.run>0?CHASE-J.run:ALL)));
    if(left<=0&&!(PL.nab>0)){
      if(!J.saw&&J.far<STILL)SD.fail(J,'You\u2019re just standing there. Get oot of sight.');else over(J);return}
    if(st!=='idle')J.c=0;
    if(st==='coming'){
      J.line=`Get off this street. ${Math.max(1,Math.ceil(LAW.eta-LAW.t))}`;J.part=1;
      if(LAW.t>LAW.eta+5&&!J.own){J.own=1;bring(J)}
    }else if(st==='scene'){
      J.on=1;J.line=`Stay out of sight. ${left}`;J.part=.75;
      // a look at where you were, and then a look round where you might be; whoever has not moved at all is walked up to,
      // and whoever has hidden well hears them go by round the corner
      const up=LAW.cops.filter(f=>f.state!=='down'),c=up[0];
      if(c&&J.sw<2&&LAW.look>2.4&&LAW.q<2&&SD.dist(c.x,c.z)<95){
        J.sw++;let to=null;
        for(let i=0;i<12&&!to;i++){
          const a=R()*6.283,r=J.far<STILL?1.6:18+R()*14,q=SD.safe(PL.x+Math.sin(a)*r,PL.z+Math.cos(a)*r,6);
          if(q&&(J.far<STILL||!clear(...q,PL.x,PL.z))&&isFinite(SD.reach([c.x,c.z],q,240)))to=q;
        }
        if(to){send(up,to);LAW.look=0;LAW.q=0;LAW.t=0;if(c.d<60)SD.bark(c,SD.L('sweep','round').t)}
      }
    }else if(st==='chase'){J.on=1;J.saw=1;J.line=`They\u2019ve seen ye. Leg it. ${left}`;J.part=PL.heat/100}
    else if(st==='search'){J.on=1;J.line=`Lie low. ${left}`;J.part=PL.heat/100}
    else{
      // they have given it up. (If they never came at all and you never moved, that was no sweep: two are sent.)
      J.part=Math.max(0,J.part-dt);
      if(!J.on&&J.far<45&&!J.own){J.own=1;if(bring(J))return}
      if((J.c+=dt)>1){
        if(!J.on&&J.far<45){SD.fail(J,'They drove right past.');return}
        if(!J.saw&&J.far<STILL){SD.fail(J,'You\u2019re just standing there. Get oot of sight.');return}
        over(J);
      }
    }
  },
  end(J){lawOff();if(J.put&&PL.mode==='fists')PL.mode='can'},
  words:{
    cue0:['It\u2019s Deek. The polis are going doon your street lifting anybody wi\u2019 paint on their hands.',
      'I\u2019m fine, I\u2019m in ma mum\u2019s. But you want to get oot of sight, pal.'],
    cue1:['Deek here. There\u2019s two polis coming round your corner. One\u2019s Brian, and Brian\u2019s fine, Brian bought a print off me.',
      'I dinnae ken the other one, though. So hide, eh.'],
    round:['Try round there.','He\u2019ll no have gone far.','Check the closes.'],
    win0:'That\u2019s them away. They\u2019ve lifted a painter and decorator, and he\u2019s raging.',
    win1:'You\u2019re fine, they\u2019ve gone. Brian says he could see you the whole time, by the way.'
  },
  speak:{round:'The polis'}
});

/* ---------- 3. the tail: follow him to his wall and dinnae get clocked ---------- */
const NEAR=12,FAR=36,LOST=48,GONE=10,BODIES=['Male_Adult_17','Male_Adult_06','Male_Adult_11','Male_Adult_16','Male_Adult_09','Male_Adult_01','Male_Adult_08'];
// the one man, in the film and in the job: the same body, the same clothes, the same height
function same(p,m,f){
  if(!m||!m.mesh)return;const v=p.vv||(p.vv={i:0,r:R(),s:R(),t:R(),h:R(),q:R(),tall:.98+R()*.04});
  wear(m,RIVAL.painter,p.team,v);m.g.scale.set(.01,.01*v.tall,.01);if(f){f.vv=v;f.tall=v.tall}
}
// him going away: from a few steps behind him, so that he is in the picture for as long as it lasts, wherever he turns; looked for at the cut.
// With no room for that, over your shoulder. (And with no room for that either it is your own eyes)
function passing(e){
  if(!e)return null;
  // where he will be when the line ends, and half way there
  const to=m=>along([[e.x,e.z],...e.left],m)[0],a=to(e.sp*1.6),b=to(e.sp*3.4),l=gap(e.x,e.z,...b),off=(c,q,r)=>Math.abs(Math.atan2((q[0]-c[0])*(r[1]-c[1])-(q[1]-c[1])*(r[0]-c[0]),(q[0]-c[0])*(r[0]-c[0])+(q[1]-c[1])*(r[1]-c[1])));
  if(l>3){
    const ux=(b[0]-e.x)/l,uz=(b[1]-e.z)/l;
    // (not over a parked car, if it can be helped)
    const car=(c,q)=>W.cars.some(v=>{if(v.tree)return false;for(let i=0;i<=8;i++){const x=c[0]+(q[0]-c[0])*i/8-v.x,z=c[1]+(q[1]-c[1])*i/8-v.z;if(Math.abs(x*v.ux+z*v.uz)<v.l+.15&&Math.abs(-x*v.uz+z*v.ux)<v.w+.15)return true}return false});
    for(const free of[1,0])for(const k of[3.4,2.7,4.4])for(const s of[1.15,-1.15,.7,-.7,.35,-.35]){
      const c=[e.x-ux*k-uz*s,e.z-uz*k+ux*s];if(gap(...c,PL.x,PL.z)<1||off(c,a,b)>.4||off(c,a,[e.x,e.z])>.4||!seen(c,[e.x,e.z],a,b)||W.cars.some(q=>Math.hypot(q.x-c[0],q.z-c[1])<(q.tree?.8:q.l+.5))||free&&(car(c,[e.x,e.z])||car(c,a)||car(c,b)))continue;
      // (he stands between the lens and the place it looks at, and that is the picture: he is not in the way of it)
      e.hide=1;return from(a,c,{y:1.2,h:.45,fov:44,push:.12})}}
  const q=[e.x+Math.sin(e.yaw)*2.2,e.z+Math.cos(e.yaw)*2.2];let dx=PL.x-q[0],dz=PL.z-q[1];const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;
  const cam=s=>[PL.x+dx*3-dz*1.5*s,PL.z+dz*3+dx*1.5*s],s=[1,-1].find(s=>seen(cam(s),[e.x,e.z],q))||1;
  return from(q,cam(s),{y:1.25,h:.75,fov:46,push:.04});
}
// the heart he is going for: one of ours, put there once
function stake(p){
  if(p.p&&P.patches.includes(p.p)){p.p.team='hearts';return p.p}
  p.p=keep(P.wholeHeart(p.w,1.3));p.p.settle();return p.p;
}
// the way there as somebody walks it: along the pavement, and over the road where he has to. Null if it leaves the district.
function kerbed(a,b){
  // (asked for the other way round: the steps out from where you stand are worked out once, and serve for every wall that is tried)
  const l=SD.trail(b,a);if(l)l.reverse();if(!l||l.some(q=>!SD.inIN(q[0],q[1])))return null;
  const open=(p,q)=>{const n=Math.ceil(gap(...p,...q));for(let i=1;i<n;i++)if(cell(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n)===2)return false;return true};
  const o=[l[0]];let on=0,all=0;
  l.forEach((q,i)=>{
    if(!i)return;const c=cell(q[0],q[1]),k=c&&i<l.length-1&&SD.safe(q[0],q[1],7)||q,p=o[o.length-1];
    if(k!==q&&gap(...p,...k)<1.5)return;
    if(k!==q&&!open(p,k)){o.push(q);return}
    o.push(k);
  });
  for(let i=1;i<o.length;i++){const n=Math.ceil(gap(...o[i-1],...o[i]));for(let k=0;k<n;k++){all++;if(cell(o[i-1][0]+(o[i][0]-o[i-1][0])*k/n,o[i-1][1]+(o[i][1]-o[i-1][1])*k/n)===1)on++}}
  o.road=on/(all||1);return o;
}
// from one point of his way to the next; whatever he gets caught on, he gets by
function stride(J,f,dt){
  const w=J.way;while(w.length>1&&gap(f.x,f.z,...w[0])<1.3)J.been.push(w.shift());
  if(w.length<=1&&gap(f.x,f.z,...w[0])<1.6){
    J.st='paint';J.say='He\u2019s at it. Get in there.';Object.assign(f,{state:'spray',job:J.p,fl:null,t:0,jt:0,act:null});J.p.team='hearts';J.time=16;S.alert(1);HUD.did('tail');return;
  }
  onto(J,f,w,dt);
}
function onto(J,f,w,dt){
  if(f.state!=='to'){f.state='to';f.t=0}
  // slower than your walk; and he dawdles when you have dropped well back, so that somebody who is trying does not lose him
  f.to=w[0];f.then='to';f.pace=J.d>FAR?1.2:J.d>28?1.7:2.15;
  if(J.lx===undefined||gap(f.x,f.z,J.lx,J.lz)>.7){J.lx=f.x;J.lz=f.z;J.stk=0;return}
  if((J.stk+=dt)>1.1&&!J.nud){J.nud=1;const dx=w[0][0]-f.x,dz=w[0][1]-f.z,l=Math.hypot(dx,dz)||1,s=R()<.5?1:-1;f.kx+=-dz/l*4*s;f.kz+=dx/l*4*s}
  if(J.stk>2){J.stk=0;J.nud=0;J.lx=undefined;if(w.length>1)w.shift();if((J.jam=(J.jam||0)+1)>1){J.jam=0;f.x=w[0][0];f.z=w[0][1]}}
}
// What he does on the way, in order: a look; a stop that is only his phone; a quick look; a change of mind, when he comes back at you a bit
// and standing still is the wrong thing to do; and so on. A stop starts the same way whichever it is.
const WAYS=['look','stall','quick','back','look','quick','stall'],BE=['tree','bin','bus stop','postbox','lamp post'];
function stop(J,f){
  // he changes his mind the once
  if(J.k>4&&WAYS[J.k%7]==='back')J.k++;
  const k=J.now=WAYS[J.k++%7];J.st='slow';J.next=k==='quick'?.4:.85;f.state='hold';f.act=null;f.look=f.yaw;J.say='He\u2019s stopping';
}
function turned(J,f,k){
  J.st='look';J.next=k==='quick'?1.2:1.9;f.state='look';f.t=0;f.act='lookabout';f.look=Math.atan2(PL.x-f.x,PL.z-f.z)+(R()-.5)*1.2;
  J.say=`He\u2019s looking. Be a ${BE[J.be++%BE.length]}.`;if(k!=='quick'&&R()<.6)SD.bark(f,SD.L('tail','peer').t);
}
function act(J,f){
  const k=J.now;
  if(k==='stall'){J.st='stall';J.next=3.4;f.act='phone';J.say='Only his phone. As ye were.';SD.bark(f,SD.L('tail','mum').t);return}
  if(k==='back'){
    // back the way he came, eight metres or so, and all of it to be walked again
    const w=[];let l=0,a=[f.x,f.z];for(let i=J.been.length-1;i>=0&&l<8;i--){l+=gap(...a,...J.been[i]);w.push(a=J.been[i])}
    if(w.length){J.st='back';J.next=6;J.home=w;f.act=null;J.stk=0;J.lx=undefined;J.say='He\u2019s coming back. Give him room.';SD.bark(f,SD.L('tail','back').t);return}
  }
  turned(J,f,k);
}
// he goes, and he does not come back for you: you are asked to try again
function clocked(J,why){
  const f=J.f;if(f&&f.state!=='down'){SD.bark(f,SD.L('tail','clocked').t);f.jobbed=0;f.stay=0;f.calm=0;f.act=null;f.run()}
  SD.fail(J,why||'He clocked ye.');
}
function caught(J){
  const f=J.f;if(J.won)return;J.won=1;S.spray(false);
  if(f.state!=='down')Object.assign(f,{state:'hold',look:Math.atan2(PL.x-f.x,PL.z-f.z)});
  SD.bark(f,SD.L('tail','caught').t);
  // the heart as it was: what he got on it goes under a fresh coat
  P.wholeHeart(J.plan.w,1.3);
  SD.done(J,{pay:J.sus<.3?13:11,line:SD.L('tail','win'+J.plan.v),who:'isla',banner:'Caught at it'});
}
SD.kind('tail',{
  form:'call',who:'isla',title:'Be a tree',pay:11,
  plan(d,rnd){
    const a=[PL.x,PL.z],pts=[];
    for(const st of d.streets)for(const q of st.p){const g=gap(q[0],q[1],a[0],a[1]);if(g>95&&g<230)pts.push(q)}
    if(!pts.length)return null;
    if(!BODIES.some(ready))need(BODIES[1]);
    resetWalls();let out=null;
    for(let t=0;t<9&&!(out&&out.path.road<.2);t++){
      const q=pts[Math.floor(rnd()*pts.length)],w=SD.wall(q[0],q[1],0,34,.3);if(!w)continue;
      const f=SD.front(w);if(!f)continue;
      const len=SD.reach(a,f,340);if(!(len>150&&len<320))continue;
      const path=kerbed(a,f);if(!path||path.length<26||out&&out.path.road<=path.road)continue;
      out={w:{s:w.s,u:w.u,y:w.y,x:w.x,z:w.z},f,a,path,len,team:SD.rivals(),v:variant('tail')};
    }
    resetWalls();return out;
  },
  say:p=>SD.LL('tail','offer'+p.v,p),
  // her, him going by you while she says it, the heart he is going for, and the tree
  scene(c,p){
    stake(p);const w=onWall(p.w,{r:5,h:.3,fov:38});p.body=p.body||BODIES.find(ready);
    // you may have wandered off since she was asked to ring: he goes by where you are now
    if(gap(PL.x,PL.z,p.a[0],p.a[1])>4){const q=kerbed([PL.x,PL.z],p.f);if(q&&q.length>26)Object.assign(p,{path:q,a:[PL.x,PL.z]})}
    const him=p.body?walkOn(c,p.body,p.team,p.path,1.9,m=>same(p,m)):null;
    return[c.L(0,'cu',{cut:him?[.42,'at',()=>passing(him)]:[.42,'est',{me:1,fov:48}]}),c.L(1,'cu',{cut:[.4,'at',w,'[One of ours. For now.]'],tail:.7}),c.L(2,'cu',{cut:[.5,'me']})];
  },
  close:p=>onWall(p.w,{r:4.6,h:.2,fov:38}),
  begin(J,p){
    letGo();X.nopolis=true;
    // you have wandered off since she rang: he is wherever you are now
    if(gap(PL.x,PL.z,p.a[0],p.a[1])>25){const q=kerbed([PL.x,PL.z],p.f);if(q&&q.length>26)Object.assign(p,{path:q,a:[PL.x,PL.z]})}
    stake(p);keep(p.p);J.p=p.p;J.sus=0;J.part=0;J.gone=0;J.st='wait';J.next=5;J.stk=0;J.k=0;J.be=0;J.been=[];J.say='That\u2019s him. Let him set off.';J.time=999;J.on=0;
    J.late='He finished it. And signed it.';
    // about twenty metres ahead of you on his way there
    let i=0,l=0;while(i<p.path.length-14&&l<21){l+=gap(...p.path[i],...p.path[i+1]);i++}
    J.way=p.path.slice(i);const at=J.way[0],f=J.f=SD.gang(J,p.team,1,at,{state:'hold',exact:1,r:0,kind:'painter',shirt:true,...(p.body?{name:p.body}:{})})[0]||null;
    if(f){Object.assign(f,{x:at[0],z:at[1],stay:1,calm:1,state:'hold',look:Math.atan2(J.way[1][0]-at[0],J.way[1][1]-at[1])});f.yaw=f.look;f.act='phone';same(p,f.p,f)}
    J.m=SD.mark(J,at[0],at[1],'Him',{y:2.2,r:4,main:1});
    J.hint=()=>J.st==='paint'?'Run in and catch him.':J.st==='look'||J.st==='slow'?'Stand still.':J.st==='back'?'Back off, or get round a corner.':
      J.st==='wait'?'Walk after him, about twenty metres back. He\u2019s under the marker.':J.d>FAR?'Walk faster. He\u2019s getting away.':J.d<NEAR+3?'Drop back a bit.':
      HUD.known('tail',3)&&J.on>20?'':'Walk when he walks. Stand still when he looks round.';
  },
  tick(J,dt){
    const f=J.f,p=J.plan;
    if(!f||!fans.includes(f)){SD.fail(J,'He\u2019s away.');return}
    const d=J.d=f.d,see=d<52&&clear(f.x,f.z,PL.x,PL.z);J.m.x=f.x;J.m.z=f.z;
    if(J.st==='paint'){
      // at your heart: he sees nothing but the wall
      f.jt=Math.min(f.jt||0,3.6);J.line='He\u2019s at it. Get in there.';J.part=0;
      if(d<5.8&&see||f.state!=='spray')caught(J);return;
    }
    // you went for him, or he has gone for you
    if(f.state==='chase'||f.state==='flee'||f.state==='down'){clocked(J,f.state==='down'?'That\u2019s no following. That\u2019s battering.':'');return}
    J.on+=dt;
    // on his phone till you have seen him, or till you are ready
    if(J.st==='wait'){if((J.next-=dt)<0||d>30){J.st='walk';J.next=8;J.stk=0;J.lx=undefined;f.act=null}}
    else if(J.st==='walk'){if((J.next-=dt)<0)stop(J,f);else stride(J,f,dt)}
    else if(J.st==='back'){
      const w=J.home;while(w.length&&gap(f.x,f.z,...w[0])<1.3){J.way.unshift(w[0]);J.been.pop();w.shift()}
      if(!w.length||(J.next-=dt)<0)turned(J,f,'back');else onto(J,f,w,dt);
    }else if((J.next-=dt)<0){
      if(J.st==='slow')act(J,f);else{J.st='walk';J.next=9+R()*5;J.stk=0;J.lx=undefined;f.act=null}
    }
    // what gives you away: moving while he is looking, or being on his heels at any time
    let up=-.045;
    if(see){
      if(J.st==='look'&&d<34&&(speed()>.7||painting()))up=d<20?1:.75;
      if(d<NEAR&&J.st!=='wait')up=Math.max(up,(J.st==='look'?.9:.32)*(1.25-d/NEAR*.5));
    }
    J.sus=cl(J.sus+up*dt,0,1);J.part=J.sus;
    J.gone=d>LOST?J.gone+dt:Math.max(0,J.gone-dt*2);
    J.line=J.st==='look'&&!see?'He cannae see ye there':J.st!=='walk'?J.say:d<NEAR?`Too close. ${Math.round(d)} m`:d>LOST?`Losing him: ${Math.max(0,Math.ceil(GONE-J.gone))}`:
      d>FAR?`Too far back. ${Math.round(d)} m`:`Follow him. ${Math.round(d)} m`;
    if(J.sus>=1)clocked(J,'');else if(J.gone>GONE)SD.fail(J,'You lost him.');
  },
  end(){X.nopolis=false},
  words:{
    offer0:['I\u2019ve got him! That\u2019s the boy that keeps going over our hearts, and he\u2019s walking past you right now.',
      'Dinnae chase him. Just follow him, I want to see which wall he goes for.',
      'Stay well back, and if he looks round, I dinnae ken, be a tree.'],
    offer1:['He\u2019s out again. He\u2019s got new trainers. He looks ridiculous.',
      'No so close this time, though, you were basically chumming him.',
      'When he stops at a wall, he\u2019s yours.'],
    mum:['Aye, Mum. Naw. I\u2019m at the library.','It\u2019s just a can of juice, Mum.','What\u2019s for tea? Again?'],
    back:['Is it this road? It\u2019s that road.','Wait. I\u2019ve left ma\u2026 naw. Got it.'],
    peer:['Who\u2019s that?','Hello?','Is that somebody?'],
    clocked:['Are you following me? You\u2019re following me!','Hoi! I ken that face!'],
    caught:['I wasnae doing anything! It washes off! Most of it washes off!','I was just\u2026 fixing it.'],
    win0:'You were actually a tree. I\u2019ve got it on video. I\u2019ve sent it to everybody.',
    win1:'He ran that fast he lost a trainer! I\u2019ve got his trainer! It\u2019s a size six!'
  },
  speak:{peer:'The tagger',mum:'The tagger',back:'The tagger',clocked:'The tagger',caught:'The tagger'}
});
