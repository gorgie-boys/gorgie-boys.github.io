// Where the words over the picture may stand: never on the street sign, the little map, the buttons or one another. A label is wanted at x,y (its foot, in the middle);
// when something is there already the nearest free place is taken. No page in here, only boxes [left, top, right, bottom], so it can be tried on its own.
const hit=(l,t,r,b,o,g)=>l<o[2]+g&&r>o[0]-g&&t<o[3]+g&&b>o[1]-g;
// w: half its width, h: its height, room: what it has to stay inside, was: how far it stood from its place in the last picture (it stays on that side unless the other is a good deal nearer)
export function spot(x,y,w,h,obs,room,g=4,was=null){
  const X=v=>Math.max(room[0]+w,Math.min(room[2]-w,v)),Y=v=>Math.max(room[1]+h,Math.min(room[3],v));x=X(x);y=Y(y);
  const free=(a,b)=>!obs.some(o=>hit(a-w,b-h,a+w,b,o,g));if(free(x,y))return[x,y];
  // only what stands somewhere about counts
  const L=obs.filter(o=>hit(x-w-160,y-h-160,x+w+160,y+160,o,g)),xs=[x],ys=[y];for(const o of L){xs.push(o[0]-w-g,o[2]+w+g);ys.push(o[1]-g,o[3]+h+g)}
  let best=null,d0=1e9;for(const a of xs){if(a<room[0]+w||a>room[2]-w)continue;for(const b of ys){if(b<room[1]+h||b>room[3])continue;let d=Math.hypot((a-x)*1.15,b-y);if(was&&Math.hypot(a-x-was[0],b-y-was[1])<14)d-=26;if(d<d0&&free(a,b)){d0=d;best=[a,b]}}}
  return best}
