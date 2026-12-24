// The camera and other people's bodies: it never stands inside one.
import {fans,PL} from './state.js';
import {footY} from './world.js';
const solid=(f,y)=>{if(f.state==='down'||f.hide)return false;const h=y-footY(f.x,f.z);return h>-.3&&h<2.05*(f.tall||1)};
// over the shoulder: how far back along b (from p) it may go before it would be in somebody; whoever stands behind you ends up behind the camera
export function past(p,b,D){const l=b.x*b.x+b.z*b.z;if(l<.05)return D;for(const f of fans){const x=f.x-p.x,z=f.z-p.z,t=(x*b.x+z*b.z)/l;if(t<.5||t>D+.95||Math.abs(x*b.z-z*b.x)/Math.sqrt(l)>.34*(f.tall||1)+.40||!solid(f,p.y+b.y*t))continue;D=Math.max(.55,Math.min(D,t-.95))}return D}
// through your own eyes: a big man right up against you pushes the view back to where his whole face is in it
export function apart(p){for(const f of fans){const r=.30*(f.tall||1)+.32,x=p.x-f.x,z=p.z-f.z,d=Math.hypot(x,z);if(d>=r||!solid(f,p.y))continue;if(d>.03){p.x+=x*(r-d)/d;p.z+=z*(r-d)/d}else{p.x+=Math.sin(PL.yaw)*r;p.z+=Math.cos(PL.yaw)*r}}}
