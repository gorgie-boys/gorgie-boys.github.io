// Keeps every file the game has fetched, by its fingerprint, so the next visit starts at once and a weak signal does no harm.
// files.json says what the newest version is made of: a file is only fetched again when its fingerprint has changed.
const C='gorgie-1',B=new URL('./',self.location).href,LIST=B+'files.json';let map=null,when=0;
const slow=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),ms))]);
const list=async fresh=>{if(map&&!(fresh&&Date.now()-when>2000))return map;
  try{const r=await slow(fetch(LIST,{cache:'no-store'}),5000);if(r.ok){const c=r.clone(),j=await r.json();await(await caches.open(C)).put(LIST,c);when=Date.now();return map=j.f}}catch{}
  const r=await caches.match(LIST);return map=r?(await r.json()).f:map||{}};
const name=u=>{if(!u.startsWith(B))return null;const p=decodeURI(u.slice(B.length).split(/[?#]/)[0]);return p||'index.html'};
// what came has to be what the list promised, or it is not kept
const keep=async(p,h,r)=>{const b=await r.arrayBuffer(),d=new Uint8Array(await crypto.subtle.digest('SHA-1',b));if([...d.slice(0,4)].map(v=>v.toString(16).padStart(2,'0')).join('')!==h)return;
  await(await caches.open(C)).put(B+p+'?'+h,new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream'}}))};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.headers.has('range'))return;const p=name(q.url);if(p===null||p==='files.json'||p==='sw.js')return;
  e.respondWith((async()=>{const h=(await list(q.mode==='navigate'))[p];if(!h)return fetch(q);const old=await caches.match(B+p+'?'+h);if(old)return old;
    const r=await fetch(B+p,{cache:'no-cache'});if(r.status===200)e.waitUntil(keep(p,h,r.clone()).catch(()=>0));return r})().catch(()=>fetch(q)))});
// after the first visit the page says what it has: kept from the browser's own store, nothing is downloaded twice. Then out with the old.
self.addEventListener('message',e=>{if(!e.data||!e.data.have)return;e.waitUntil((async()=>{const m=await list(),c=await caches.open(C);
  for(const u of e.data.have){const p=name(u),h=p&&m[p];if(!h||await c.match(B+p+'?'+h))continue;try{const r=await fetch(B+p,{cache:'force-cache'});if(r.status===200)await keep(p,h,r)}catch{}}
  for(const k of await c.keys()){if(k.url===LIST)continue;const[a,h]=k.url.split('?'),p=name(a);if(m[p]!==h)await c.delete(k)}})())});
