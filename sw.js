// Offline copy: use the network when it answers quickly, otherwise the saved copy.
const CACHE='jobterm-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)cache.put(e.request,r.clone());return r});
    const slow=new Promise((_,no)=>setTimeout(no,2500));
    try{return await Promise.race([net,slow])}
    catch(err){return (await cache.match(e.request,{ignoreSearch:true}))||net}
  })());
});
