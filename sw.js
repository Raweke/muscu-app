const CACHE='carnet-muscu-v11';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  /* pages et données : toujours redemander au serveur s'il y a du nouveau (GitHub garde sinon une copie 10 min) */
  const u=new URL(e.request.url),fresh=u.origin===location.origin&&(e.request.mode==='navigate'||/\.(html|json|webmanifest)$|\/$/.test(u.pathname));
  e.respondWith(fetch(e.request,fresh?{cache:'no-cache'}:{}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
});
