const C='vp-nav-12';
const assets=['./','index.html','app.js?v=12','vp-theme.css?v=12','vp-ui.js?v=12','vp-menu.js?v=12','vp-nav.js?v=12','vp-coach.js?v=12','vp-metrics.js?v=12','vp-progress.js?v=12','vp-norms.js?v=12','vp-auto.js?v=12','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)))});
