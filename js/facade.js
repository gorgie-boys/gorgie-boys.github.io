// How an Edinburgh front is set out. The floor lines belong to the whole building, so rows of windows run true round every
// corner; windows are sized to their storey; and every door and shop stands on its own bit of pavement, however steep the street.
import {W,H,cell,mb,kit,addSeg} from './world.js';
import {shops,streetKind,WAY,USUAL} from './front.js';
import {cast} from './stone.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export const DOORS=[[.16,.02,.035],[.02,.07,.05],[.02,.04,.10],[.03,.03,.03],[.20,.03,.02],[.05,.08,.10],[.010,.045,.022],[.13,.012,.018],[.32,.30,.26]];
// storey heights in metres: a ground floor with a shop, one without, then each floor above it, the last one repeating
const ST={princes:[5.0,4.7,4.5,3.9,3.5,3.2,3.0],george:[4.9,4.5,4.7,3.9,3.2,3.0],new:[4.4,4.0,4.2,3.6,3.1,2.9],mile:[3.9,3.5,3.25],old:[3.8,3.4,3.2],tene:[3.95,3.6,3.65],south:[3.95,3.7,3.65],flats:[3.8,2.9,2.95],house:[3.6,2.8,2.75],school:[4.3,4.3,4.1],stony:[3.5,3.3,3.2]};
// ground along one stretch of wall, a step out from it: lowest and highest
const along=(bx,bz,dx,dz,nx,nz,L)=>{let lo=1e9,hi=-1e9;for(const t of[.04,.27,.5,.73,.96]){const h=H(bx+dx*L*t+nx*.6,bz+dz*L*t+nz*.6);lo=Math.min(lo,h);hi=Math.max(hi,h)}return[lo,hi]};
// the number of floors that fits a height best, and the lines between them. A counted number of storeys is believed; one that was only worked out from the height is not
const stack=(b,T,g0,t,shop)=>{const Ht=T-g0,g=t[shop?0:1],u=i=>t[Math.min(t.length-1,2+i)],sum=n=>{let s=g;for(let i=0;i<n;i++)s+=u(i);return s};let n=0,q=9;for(let k=0;k<32;k++){const e=Math.abs(Math.log(Math.max(.1,Ht)/sum(k)));if(e<q){q=e;n=k}}
  const m=Math.round(b.lv||0),guess=[3.3,2.85].some(f=>m===Math.max(1,Math.round((b.h-.6)/f)));if(m>=1&&m<40){const e=Ht/sum(m-1);if(guess?e>.90&&e<1.12:e>.70&&e<1.5)n=m-1}
  if(!n)return[g0+Ht];const k=Ht/sum(n),g1=g*cl(k,.92,1.14),r=(Ht-g1)/(sum(n)-g),Y=[g0+g1];for(let i=0;i<n;i++)Y.push(Y[i]+u(i)*r);return Y};
/* one set of floor lines for a building, measured from the pavement of its main front up to the eaves. at(0) is the line over the ground floor of that front, at(-1) its pavement */
export function plan(b,o){const{ten,stony,zone,shops,HOME,top0}=o;let main=null;
  b.r.forEach((ring,ri)=>{const c=ring.c,n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,L=Math.hypot(c[j*2]-c[i*2],c[j*2+1]-c[i*2+1]);if(L<1.5||ring.e[i]&1)continue;const bx=c[j*2],bz=c[j*2+1],dx=(c[i*2]-bx)/L,dz=(c[i*2+1]-bz)/L,fr=ring.e[i]>>1,mp=shops&&L>4&&shops.some(s=>s[0]===ri&&s[1]===i),sh=mp&&b.k!=='shed'||ten&&L>4&&fr===2&&!!(HOME||shops),w=Math.min(L,30)*(sh?4:fr?2:1);if(!main||w>main.w){const[lo,hi]=along(bx,bz,dx,dz,-dz,dx,L);main={w,lo,hi,sh,fr,x:bx+dx*L/2-dz*8,z:bz+dz*L/2+dx*8}}}});
  const eave=ten||b.k==='school'?.62:.3,T=top0-eave,sk=main&&main.fr===2&&ten?streetKind(main.x,main.z,zone):'',shop=!!(main&&(main.sh||front2(sk,b,shops))),t=b.k==='school'?ST.school:ten?ST[sk==='princes'||sk==='george'?sk:zone==='old'?(sk?'mile':'old'):zone]||ST.tene:stony?ST.stony:b.k==='flats'?ST.flats:ST.house,g0=(main?main.hi:b.y)+(shop?.04:.12),Y=stack(b,T,g0,t,shop),n=Y.length,h0=Math.min(3.4,Y[0]-g0),hu=n>1?Y[n-1]-Y[n-2]:Y[0]-g0;
  return{at:i=>i<0?g0+(i+1)*h0:i<n?Y[i]:Y[n-1]+(i-n+1)*hu,eave,shop,sk}}
// some streets are shops from end to end whether or not the map names them
export const front2=(sk,b,shops)=>sk==='princes'||sk==='george'&&(shops||!b.n&&b.s%5>0)||(sk==='mile'||sk==='bow')&&(shops||!b.n);
/* one wall. e: everything building() knows about it */
export function wall(b,e){const{L,bx,bz,dx,dz,nx,nz,mx,mz,uo,trim,R,seg,top,fr,ten,stony,rear,mat,col,low0,wr,mine,shopf,bay,railed,pl,style,ext,bi,sk}=e,N=[nx,0,nz],K=kit(bx,bz,dx,dz,nx,nz,mx,mz,uo,trim,R,fr?seg:null,b.y0+4.8),{P,q,ledge,glass,hole,sur,door,stain}=K,dirt=Math.min(1,.34+.13*(wr.s||0));
  const gAt=(s,o=.5)=>{const p=P(s,0,o);return H(p[0],p[2])},open=(s,o=2.1)=>{const p=P(s,0,o);return cell(p[0],p[2])===0},[gl,gh]=along(bx,bz,dx,dz,nx,nz,L),low=Math.min(gl,b.y0)-.7,school=b.k==='school',geo=ten&&fr&&wr.zone==='new',oldt=ten&&wr.zone==='old',{at}=pl,Te=top-pl.eave;
  // mouldings run on round outside corners and stop short in inside ones
  const run=(m,ya,yb,o,c)=>ledge(m,-o*ext[0],L+o*ext[1],ya,yb,o,c);
  const need=shopf?(WAY[sk]||USUAL).ft-.75:2.5;let i0=0,nUp=0;while(at(i0)<gh+need&&i0<40)i0++;while(i0>-14&&at(i0-1)>=gh+need)i0--;let yb=at(i0);if(yb>Te-1.6)yb=Te;else{nUp=1;while(at(i0+nUp)<Te-1.7&&nUp<60)nUp++}const floors=nUp+1,up=f=>f===nUp?Te:at(i0+f);
  const pitchW=geo?3.05:ten?2.6:stony?2.7:school?3.2:3.0,bays=Math.max(L>=2.1?1:0,Math.floor((L-.5)/pitchW)),pitch=L/Math.max(1,bays),ww=Math.min(ten?(geo?1.18:oldt?1.02:1.16):stony?1.1:school?1.7:1.5,L-.7),tall=shopf?gh+3.9:gh;
  // where the glass sits in a storey, sill and head in metres: tall drawing-room windows on the first floor of the New Town, smaller ones under its eaves
  const fit=(lo,hi,f)=>{const h=hi-lo,t=f===nUp&&f>0;let[a,z]=geo?(f===1&&nUp>1?[.52,.86]:t&&nUp>2?[.74,.42]:[.70,.70]):ten?(oldt?[.80,.56]:[.82,.62]):school?[1.0,.62]:stony?[.78,.55]:[.92,.44];if(t&&ten)z=.30;const k=Math.min(1,h/2.9);return[lo+a*k,hi-z*k]};
  const kind=geo?2:oldt?(style.pane===3&&R()<.5?3:2):ten||school?style.pane:R()<.3?3:0;
  // a window: dressed margins, a deep reveal, a sill that throws water clear
  const win=(s0,s1,ya,yt,f,m=mat)=>{hole(s0,s1,ya,yt,.24,trim,'dress');glass(s0,s1,ya,yt,-.21,kind);if(ten&&fr||school)sur(s0,s1,ya,yt,ten&&f===1&&style.hood);ledge('dress',s0-.2,s1+.2,ya-.15,ya,.13,trim);if(fr&&col.length===3&&mat==='wall')stain(s0-.26,s1+.26,ya-.15-Math.min(1.25,.6+R()*.8),ya-.15,dirt*(.6+R()*.7),1)};
  const col1=(s0,s1,lo,hi,ops,c)=>{let y=lo;for(const[a,z]of ops){q(mat,s0,s1,y,a,0,c);y=z}q(mat,s0,s1,y,hi,0,c)};
  // the windows of a tall foot of wall where the street falls away, one for every storey line that shows
  const foot=(g,base)=>{const o=[];for(let j=6;j>=0;j--){const h=j?at(i0-j):yb,l=at(i0-j-1),a=Math.max(l+(j?.8:.92),g+(j?.5:.86),base),z=h-(geo?.92:.58);if(z-a>=.85)o.push([a,z])}return o};
  // front doors: one to a house in the New Town, one to a stair elsewhere
  const per=geo?3:oldt?4:5,isDoor=k=>fr&&bays>0&&(bays<=per?k===Math.floor(bays/2):k%per===per>>1);
  for(let f=0;f<floors;f++){const lo=f?at(i0+f-1):at(i0-1),yt=f===nUp?top:at(i0+f),ybot=f?lo:low,cl0=f||!low0?col:low0;
    if(!f&&shopf)shops(b,e,{K,yb,yt,low,gAt,ww,kind});
    else{let s=0;const dc=Math.floor(bays/2),dm=[];
      for(let k=0;k<bays;k++){const m=(k+.5)*pitch,g=Math.max(gAt(m-ww/2),gAt(m+ww/2));
        if(bay&&fr&&bays>2&&(k-dc)%2!==0&&open(m)){const[ya,ye]=f?fit(lo,up(f),f):[Math.max(lo+.82,g+.8),yb-.5];if(ye-ya>1){bayWin(b,e,{K,m,pitch,f,s,ya,yb:ye,ybot,yt,first:f===(shopf?1:0),last:f===nUp,shopf});s=m+Math.min(pitch-.12,2.5)/2;continue}}
        const s0=m-ww/2,s1=m+ww/2,ops=[];
        if(!f&&isDoor(k)){dm.push(m);const gy=gAt(m,.3)+.15,dt=Math.min(gy+(geo?3.05:2.75),yb-(geo?.55:.12)),o=.36;hole(s0,s1,gy,dt,o,trim,'dress');door(s0,s1,gy,Math.min(gy+2.15,dt),-o,style.door);if(dt-gy>2.45)glass(s0,s1,gy+2.15,dt,-o+.03);if(ten)sur(s0,s1,gy,dt,geo||style.hood);q('dress',s0,s1,low,gy,0,trim);W.doors.push({x:P(m,0)[0],z:P(m,0)[2],y:gy,t:dt-gy,w:ww,nx,nz,dx,dz,sur:ten?1:0});ops.push([gy,dt]);
          for(const[a,z]of foot(gy,dt+.5)){win(s0,s1,a,z,0);ops.push([a,z])}q(mat,s,s0,ybot,yt,0,cl0);let yy=gy;for(const[a,z]of ops){q(mat,s0,s1,yy,a,0,cl0);yy=z}q(mat,s0,s1,yy,yt,0,cl0);s=s1;continue}
        if(f)ops.push(fit(lo,up(f),f));else ops.push(...foot(g,-1e9));
        q(mat,s,s0,ybot,yt,0,cl0);col1(s0,s1,ybot,yt,ops,cl0);for(const[a,z]of ops)win(s0,s1,a,z,f);s=s1;if(ten&&f>0&&R()<(wr.zone==='old'||wr.zone==='new'?0:rear?.05:.018))W.dish.push([...P(s1+.32,ops[0][0]+.5,.02),Math.atan2(nx,nz)])}
      q(mat,s,L,ybot,yt,0,cl0);
      if(!f&&ten&&fr&&railed&&!sk&&L>4&&open(L/2,3.4))rails(b,e,K,dm);
      if(!f&&ten&&fr){const n=Math.max(1,Math.ceil((gh-gl)/.35)),w=L/n;for(let i=0;i<n;i++){const y=Math.max(gAt((i+.1)*w),gAt((i+.9)*w))+.46;ledge('dress',i?i*w:-.09*ext[0],i===n-1?L+.09*ext[1]:(i+1)*w,low,y,.09,trim)}}}
    // the bands that run right across: always over the ground floor, and higher up as the builder fancied
    if(ten&&fr&&f<nUp&&L>1.2){if(!f){run('dress',yt-.06,yt+.14,.13,trim);run('dress',yt+.14,yt+.22,.22,trim);if(!shopf&&mat==='wall')stain(0,L,yt-.75,yt-.06,dirt*.7)}else if(style.band===1)run('dress',yt-.02,yt+.15,.075,trim);else if(style.band===2){const a=fit(yt,up(f+1),f+1)[0];run('dress',a-.17,a-.02,.09,trim)}}}
  if(ten||school){run('dress',top-.62,top-.34,.09,trim);if(fr&&mat==='wall')stain(0,L,top-1.9,top-.60,dirt*.95);run('dress',top-.34,top-.17,.40,trim);run('dress',top-.17,top-.03,.50,trim);run('paint',top-.03,top+.09,.56,[.02,.02,.022]);
    if(fr&&L>2.5){if(style.corbel)for(let s=.3;s<L-.2;s+=.72)ledge('trim',s,s+.17,top-.60,top-.34,.33,trim);
      const qh=.34;for(let y=shopf?tall+.6:gh+.5,k=0;y<top-.98;y+=qh,k++)for(const a of[0,1]){const w=k%2?.52:.32;ledge('trim',a?L-w:0,a?L:w,y+.012,y+qh-.012,.035,trim)}}
    if(fr&&L>6){const m=.35,y0=shopf?tall+.3:gl+.1;ledge('paint',m+.25,m+.35,y0,top-.3,.15,[.03,.03,.032]);for(let y=y0+1.3;y<top-1;y+=2.1)ledge('paint',m+.21,m+.39,y,y+.07,.17,[.03,.03,.032]);if(R()<.4)ledge('paint',L-m,L-m+.09,y0,top-.5,.11,[.035,.035,.036])}}
  else if(b.k!=='shed'){run('dress',top-.30,top-.10,.09,cast([.30,.29,.265]));run('paint',top-.13,top-.03,.25,[.055,.057,.06]);run('paint',top-.03,top+.05,.31,[.03,.031,.034]);
    if(b.k==='flats'&&L>2){for(let f=0;f<nUp;f++)ledge('dress',0,L,at(i0+f)-.12,at(i0+f)+.05,.05,cast([.29,.275,.25]));{const c=cast([.20,.195,.18]),n=Math.max(1,Math.ceil((gh-gl)/.35)),w=L/n;for(let i=0;i<n;i++)ledge('dress',i*w,(i+1)*w,low,Math.max(gAt((i+.1)*w),gAt((i+.9)*w))+.40,.05,c)}if(L>6)ledge('paint',.3,.4,gl,top-.3,.12,[.05,.05,.055])}}}
/* a canted bay: three facets with the wall carried round them */
function bayWin(b,e,o){const{L,nx,nz,mx,mz,uo,trim,R,top,mat,col,bi,style}=e,{K,m,pitch,f,s,ya,yb,ybot,yt,first,last,shopf}=o,{P,q}=K,bw=Math.min(pitch-.12,2.5),l=m-bw/2,rr=m+bw/2,dp=.74,cut=.52,ye=last?top-.5:yt;q(mat,s,l,ybot,yt,0,col);if(first&&e.seg)(e.seg.bays||(e.seg.bays=[])).push([l,rr]);
  for(const[A,B]of[[P(l,0),P(l+cut,0,dp)],[P(l+cut,0,dp),P(rr-cut,0,dp)],[P(rr-cut,0,dp),P(rr,0)]]){const w=Math.hypot(B[0]-A[0],B[2]-A[2]),ex=(B[0]-A[0])/w,ez=(B[2]-A[2])/w,sg={ax:A[0],az:A[2],dx:ex,dz:ez,L:w,nx:-ez,nz:ex,y0:ybot,y1:top-.5,fr:e.fr,b:bi},k=kit(A[0],A[2],ex,ez,-ez,ex,mx,mz,uo+m,trim,R,first&&!shopf?sg:null,b.y0+4.8);if(first)addSeg(sg);
    const c=w>1?.2:.16,a1=w-c;k.q(mat,0,c,ybot,ye,0,col);k.q(mat,a1,w,ybot,ye,0,col);k.q(mat,c,a1,ybot,ya,0,col);k.q(mat,c,a1,yb,ye,0,col);k.hole(c,a1,ya,yb,.15,trim,'dress');k.glass(c,a1,ya,yb,-.12,e.style.pane);k.ledge('dress',0,w,ya-.15,ya-.01,.07,trim);k.q('dress',0,c,yb,yb+.2,.02,trim);k.q('dress',c,w,yb,yb+.2,.02,trim);
    if(!last)k.ledge('dress',0,w,yt-.02,yt+.18,.07,trim);else k.ledge('dress',0,w,ye-.2,ye,.1,trim)}
  const cap=(y,up,c2,mt)=>{const M3=mb(mt,mx,mz),p=[P(l,y),P(l+cut,y,dp),P(rr-cut,y,dp),P(rr,y)],n=[0,up,0],t=[0,0,.2,0,.2,.2,0,.2];if(up>0)M3.quad(p[0],p[1],p[2],p[3],n,t,c2);else M3.quad(p[3],p[2],p[1],p[0],n,t,c2)};if(last)cap(ye,1,[.2,.21,.22],'paint');if(first&&shopf)cap(ybot,-1,trim,'dress')}
/* cast railings on a stone kerb, stepping down with the street */
function rails(b,e,{P},dm){const{L,dx,dz,nx,nz,mx,mz,uo,trim,R,bi}=e,run=[];let p=.05;for(const m of dm){run.push([p,m-.8]);p=m+.8}run.push([p,L-.05]);for(const[a0,z0]of run){const n=Math.max(1,Math.ceil((z0-a0)/3.4));for(let i=0;i<n;i++){const a=a0+(z0-a0)*i/n,z=a0+(z0-a0)*(i+1)/n;if(z-a<.7)continue;const A=P(a,0,1.5),B=P(z,0,1.5),y=Math.max(H(A[0],A[2]),H(B[0],B[2])),lo=Math.min(H(A[0],A[2]),H(B[0],B[2]))-.3,sg={ax:A[0],az:A[2],dx,dz,L:z-a,nx,nz,y0:lo,y1:y+.42,fr:0,b:bi};addSeg(sg);const K=kit(A[0],A[2],dx,dz,nx,nz,mx,mz,uo,trim,R,sg,99);K.ledge('dress',0,z-a,lo,y+.30,0,trim);const M=mb('dress',mx,mz),w=(z-a)/3;
    M.quad(P(a,y+.30,1.52),P(z,y+.30,1.52),P(z,y+.30,1.26),P(a,y+.30,1.26),[0,1,0],[0,0,w,0,w,.1,0,.1],trim);M.quad(P(z,lo,1.28),P(a,lo,1.28),P(a,y+.30,1.28),P(z,y+.30,1.28),[-nx,0,-nz],[0,0,w,0,w,.24,0,.24],trim);
    const cn=Math.round((z-a)/.125);for(let j=0;j<=cn;j++)W.rail.push([...P(a+(z-a)*j/cn,y+.30,1.39)]);W.bar.push([...P((a+z)/2,y+1.0,1.39),z-a,Math.atan2(-dz,dx)])}}}
