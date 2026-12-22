/* 맛집찾아삼만리 PWA service worker - v44 */
const CACHE = 'matjip-shell-v44-restaurant-icons-20261222';
const PRECACHE = ['./offline.html','./app.js?v=42','./data.js','./countries.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-512-maskable.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('matjip-shell-')&&k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()]));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==self.location.origin)return; // Never cache Google Maps or Firebase requests.
  if(u.pathname.endsWith('/config.js'))return; // Always load live API configuration.
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).catch(async()=> (await caches.match('./offline.html'))||Response.error()));
    return;
  }
  const shell=/\/(?:app\.js|data\.js|countries\.js|manifest\.webmanifest|offline\.html)$/.test(u.pathname)||u.pathname.includes('/icons/');
  if(!shell)return;
  event.respondWith(caches.match(req).then(hit=>{
    const live=fetch(req).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});}
      return response;
    });
    return u.pathname.endsWith('/app.js')?live.catch(()=>hit||Response.error()):(hit||live);
  }));
});
