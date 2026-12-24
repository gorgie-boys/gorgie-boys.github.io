// node tools/stamp.mjs   run before publishing: tells index.html which modules to fetch side by side, and writes files.json, the fingerprint of every
// published file, which the service worker (sw.js) goes by. Prints what would not be published because nothing asks for it.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
const G=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),P=path.posix,seen=new Set();
const find=(from,s)=>s==='three'?'vendor/three.module.js':s.startsWith('three/addons/')?'vendor/jsm/'+s.slice(13):s.startsWith('.')?P.normalize(P.join(P.dirname(from),s)):null;
const walk=f=>{if(seen.has(f))return;seen.add(f);const t=fs.readFileSync(path.join(G,f),'utf8');for(const m of t.matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w$*\s{},]*?\bfrom\s*)?['"]([^'"\n]+)['"]/g)){const r=find(f,m[1]);if(r&&fs.existsSync(path.join(G,r)))walk(r);else console.log('?',f,m[1])}};
walk('js/main.js');const mods=[...seen];
let h=fs.readFileSync(path.join(G,'index.html'),'utf8');const h2=h.replace(/\/\*mods\*\/\[[^\]]*\]/,'/*mods*/'+JSON.stringify(mods));if(h2===h&&!h.includes('/*mods*/'))throw new Error('index.html has no place for the list');fs.writeFileSync(path.join(G,'index.html'),h2);
// everything the game can ask for; the originals it is packed from stay out
export const OUT=[/^tools\//,/^tex\//,/^sky\//,/^props\//,/^people\//,/^cars\//,/^\.git/,/^(PLAN|README|STORY)\.md$/,/^(play\.ps1|shot\.js|files\.json|sw\.js|\.gitignore|\.nojekyll)$/,/^data\/(osm_raw|castle|map|dem|city)\.json$/,/^data\/((preview|grid|green|open)\.png|roofs\.bin|blocks\.gz|hills\.bin)$/,/^snd\/voice\/CREDITS\.md$/,/__pycache__/];
const f={},all=[];const dir=d=>{for(const e of fs.readdirSync(path.join(G,d),{withFileTypes:true})){const p=d?d+'/'+e.name:e.name;if(OUT.some(r=>r.test(p)||r.test(p+'/')))continue;if(e.isDirectory())dir(p);else if(!/^vendor\//.test(p)||seen.has(p))all.push(p)}};dir('');
let size=0;for(const p of all.sort()){const b=fs.readFileSync(path.join(G,p));size+=b.length;f[p]=crypto.createHash('sha1').update(b).digest('hex').slice(0,8)}
const v=crypto.createHash('sha1').update(JSON.stringify(f)).digest('hex').slice(0,8);fs.writeFileSync(path.join(G,'files.json'),JSON.stringify({v,f}));
console.log(mods.length,'modules;',all.length,'files,',(size/1e6).toFixed(0),'MB; version',v);
