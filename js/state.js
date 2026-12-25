// What every part of the game needs to see: you, the keys being held, who is about, and the clock.
export const PL={x:-92,z:148,yaw:-1.9,pitch:0,vx:0,vz:0,hp:100,st:100,can:100,mode:'can',cap:1,press:1,tp:0,bob:0,hurt:0,atk:9,side:1,block:0,combo:0,heat:0,ko:0,arrest:0,kick:0,down:0,run:0};
export const keys={},mouse={l:0,r:0};
export const fans=[],folk=[];
// t: seconds played; on: somebody is playing; nodes: road corners; claims: street -> the heart on it; win: streets wanted here
export const X={G:null,scene:null,cam:null,t:0,on:false,nodes:[],claims:{},flow:null,win:8,test:false,quiet:false,shake:0};
export const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),R=Math.random,pick=a=>a[Math.floor(R()*a.length)];
export const turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
