const CACHE='cybercraft-v4';
const FILES=["./","index.html","about.html","contact.html","how-to-play.html","privacy.html","terms.html","kit.css","kit.js","site.css","site.js","links.js","logo.png","manifest.json","games.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","cc-192.png","cc-512.png","blocks.html","gems.html","snake.html","fusion.html","balloons.html","car.html","parking.html","farm.html","burger.html","lander.html","blocks.jpg","gems.jpg","snake.jpg","fusion.jpg","balloons.jpg","car.jpg","parking.jpg","farm.jpg","burger.jpg","lander.jpg"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// network first so updates show up; saved copy is used when offline
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin||e.request.url.endsWith('.apk'))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
