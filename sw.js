const V='spb-admin-movil-v4';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})));await Promise.allSettled(LIBS.map(u=>c.add(u)));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('spb-admin-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
const own=u.origin===location.origin,lib=/^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
if(r.method!=='GET'||(!own&&!lib))return; /* la base de datos (Supabase) nunca se guarda en caché */
e.respondWith((async()=>{const c=await caches.open(V);
if(lib){const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}
/* archivos propios: primero la red (para recibir versiones nuevas), si no hay, la copia guardada */
try{const res=await fetch(r,{cache:'no-cache'});if(res.ok)c.put(r,res.clone());return res}
catch(x){return (await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'&&await c.match('index.html'))||Response.error()}})())});
