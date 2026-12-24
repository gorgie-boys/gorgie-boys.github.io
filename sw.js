// Keeps every file the game has fetched, by its fingerprint, so the next visit starts at once and a weak signal does no harm.
// files.json says what the newest version is made of: a file is only fetched again when its fingerprint has changed.
const C='gorgie-1',B=new URL('./',self.location).href,LIST=B+'files.json';let map=null,when=0;
const slow=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),ms))]);
// with a list from last time there is no need to wait long for a new one: if it comes late it is kept for the next start
const list=async fresh=>{if(map&&!(fresh&&Date.now()-when>2000))return map;const had=await caches.match(LIST),got=(async()=>{const r=await fetch(LIST,{cache:'no-store'});if(!r.ok)throw 0;const c=r.clone(),j=await r.json();await(await caches.open(C)).put(LIST,c);return j.f})();got.catch(()=>0);
  let f=null;try{f=await(had?slow(got,1200):got)}catch{}when=Date.now();return map=f||map||(had?(await had.json()).f:{})};
const name=u=>{if(!u.startsWith(B))return null;const p=decodeURI(u.slice(B.length).split(/[?#]/)[0]);return p||'index.html'};
// what came has to be what the list promised, or it is not kept
const print=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-1',b)).slice(0,4)].map(v=>v.toString(16).padStart(2,'0')).join(''),as=(b,r)=>new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream'}});
const keep=async(p,h,r)=>{const b=await r.arrayBuffer();if(await print(b)!==h)return;await(await caches.open(C)).put(B+p+'?'+h,as(b,r))};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('gorgie-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.headers.has('range'))return;const p=name(q.url);if(p===null||p==='files.json'||p==='sw.js')return;
  e.respondWith((async()=>{const h=(await list(q.mode==='navigate'))[p];if(!h)return fetch(q);const old=await caches.match(B+p+'?'+h);if(old)return old;
    // a copy from before the last change may still lie about on the way here: then ask once more, past every store
    let r,b;for(const cache of['no-cache','reload']){r=await fetch(B+p,{cache});if(r.status!==200)return r;b=await r.arrayBuffer();if(await print(b)===h){e.waitUntil(caches.open(C).then(c=>c.put(B+p+'?'+h,as(b.slice(0),r))).catch(()=>0));break}}
    return as(b,r)})().catch(()=>fetch(q)))});
// after the first visit the page says what it has: kept from the browser's own store, nothing is downloaded twice. Then out with the old.
self.addEventListener('message',e=>{if(!e.data||!e.data.have)return;e.waitUntil((async()=>{const m=await list(),c=await caches.open(C);
  for(const u of e.data.have){const p=name(u),h=p&&m[p];if(!h||await c.match(B+p+'?'+h))continue;try{const r=await fetch(B+p,{cache:'force-cache'});if(r.status===200)await keep(p,h,r)}catch{}}
  for(const k of await c.keys()){if(k.url===LIST)continue;const[a,h]=k.url.split('?'),p=name(a);if(m[p]!==h)await c.delete(k)}})())});
