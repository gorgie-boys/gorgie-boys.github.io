// node bake.mjs <port> <script.js> <outdir> [only]: runs a page script that fills SHOPS with pictures, and saves them
import {cdp,ev} from './rig.mjs';import fs from 'node:fs';const [,,port,file,out,only]=process.argv,Z=ms=>new Promise(r=>setTimeout(r,ms));
await cdp(s=>s('Page.navigate',{url:'http://localhost:8787/gorgie/credits.html'}),port);await Z(1200);
await cdp(async s=>{const E=x=>ev(s,x).catch(e=>'ERR '+String(e.message).slice(0,900));await E(`window.DONE=0;window.ONLY=${only||'null'};window.SHOPS={};window.AT=-1;(async()=>{try{${fs.readFileSync(file,'utf8')}}catch(e){window.BAD=(e.stack||e)+'';window.DONE=1}})();0`);
  const t0=Date.now();while(Date.now()-t0<570000){await Z(1500);if(await E('window.DONE'))break}console.log('took',((Date.now()-t0)/1000).toFixed(0),'s',await E('window.BAD||"ok"'));
  const k=JSON.parse(await E('JSON.stringify(Object.keys(SHOPS))'));for(const n of k){const len=await E(`SHOPS['${n}'].length`);let b='';for(let i=0;i<len;i+=2e6)b+=await E(`SHOPS['${n}'].slice(${i},${i+2e6})`);fs.writeFileSync(`${out}/${n}.png`,Buffer.from(b.split(',')[1],'base64'))}console.log(k.join(' '))},port);process.exit(0)
