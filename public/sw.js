/* Only public static assets are cacheable. Never cache API/private health/admin responses. */
const CACHE='kanbagi-public-static-v2';
const CORE=['/','/favicon.svg','/manifest.webmanifest','/icon-192.png','/icon-512.png'];
const isStaticAsset=path=>path.startsWith('/assets/')||CORE.includes(path);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 // Explicit fail-open to network: protected APIs, sessions, and admin views must never touch CacheStorage.
 if(url.pathname.startsWith('/api/')||url.pathname==='/yonetim'||url.pathname.startsWith('/yonetim/'))return;
 if(request.mode==='navigate'){
   event.respondWith(fetch(request).catch(async()=>await caches.match('/')||new Response('Bağlantı yok',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})));
   return;
 }
 if(!isStaticAsset(url.pathname))return;
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
   if(response.ok&&response.type==='basic'&&!(response.headers.get('Cache-Control')||'').includes('no-store')){
     const copy=response.clone();void caches.open(CACHE).then(cache=>cache.put(request,copy));
   }
   return response;
 })));
});