// Blue Dot Dark Sky Planner: offline cache for the app files only.
// Forecast data is not cached here (the page keeps its last forecast itself).
const CACHE='bluedot-v8';
const FILES=['./','index.html','logo.svg?v=2','apple-touch-icon.png?v=2','icon-192.png?v=2','icon-512.png?v=2','manifest.webmanifest?v=2','catalog.js?v=1'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  const same=u.origin===self.location.origin, font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!same&&!font)return; // weather and geocoding go straight to the network
  // Network first (so updates arrive when online), cache as fallback (so it opens offline).
  e.respondWith(fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:same&&e.request.mode==='navigate'}).then(r=>r||caches.match('index.html'))));
});
