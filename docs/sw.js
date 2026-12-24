const C='patrimoine-v36', F=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('patrimoine-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* seulement les fichiers de l'app et le module Firebase : jamais les réponses des banques ni de la bourse */
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url), own=u.origin===location.origin, sdk=u.origin==='https://www.gstatic.com'; if(e.request.method!=='GET'||!(own||sdk)) return;
  if(sdk) return e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{ const c=r.clone(); caches.open(C).then(x=>x.put(e.request,c)); return r; })));
  e.respondWith(fetch(e.request.mode==='navigate'?e.request.url:e.request,{cache:'no-cache'}).then(r=>{ const c=r.clone(); if(r.ok&&!u.search) caches.open(C).then(x=>x.put(e.request,c)); return r; }).catch(()=>caches.match(e.request).then(h=>h||caches.match('index.html')))); });
/* notifications envoyées par le relais */
self.addEventListener('push',e=>{ let m={}; try{ m=e.data.json(); }catch(x){} e.waitUntil(self.registration.showNotification(m.t||'Patrimoine',{body:m.l||'',icon:'icon-192.png',tag:m.g||undefined,renotify:!!m.g,data:m.o||''}).then(()=>self.registration.getNotifications()).then(l=>({vues:l.length}),x=>({erreur:String(x&&x.message||x)})).then(o=>m.g==='essai'?self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.forEach(c=>c.postMessage({recu:'essai',...o}))):0)); });
self.addEventListener('notificationclick',e=>{ e.notification.close(); const o=e.notification.data; e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>{ const c=l[0]; if(c){ c.postMessage({ouvre:o}); return c.focus(); } return self.clients.openWindow('./'+(o?'#'+o:'')); })); });
