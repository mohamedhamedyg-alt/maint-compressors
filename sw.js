// البرنامج الواحد — الصفحة من الشبكة أولاً (التحديثات توصل فوراً) ونسخة احتياطية للأوفلاين. طلبات السيرفر لا تُخزَّن.
const CACHE='one-app-v6';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maint/','./maint/index.html'];
self.addEventListener('install', e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>new Request(a,{cache:'reload'})))).catch(()=>{}).then(()=>self.skipWaiting())); });
self.addEventListener('activate', e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e=>{
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin || e.request.method!=='GET') return;
  // من الشبكة دايماً ومن غير كاش المتصفح (GitHub Pages بيخلّى النسخة القديمة 10 دقايق)
  const req=e.request.mode==='navigate'? new Request(u.href,{cache:'no-cache',credentials:'same-origin'}) : new Request(e.request,{cache:'no-cache'});
  e.respondWith(fetch(req).then(r=>{ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request, copy)); return r; })
    .catch(()=>caches.match(e.request).then(m=>m||caches.match(u.pathname.indexOf('/maint/')>=0?'./maint/index.html':'./index.html'))));
});
// إشعارات البلاغات (Firebase Cloud Messaging — رسالة بيانات: title · body · url · tag)
self.addEventListener('push', e=>{ let d={}; try{ d=e.data?e.data.json():{}; }catch(x){ d={ data:{ title:'المحطات', body:e.data?e.data.text():'' } }; }
  const m=d.data||(d.notification?{ title:d.notification.title, body:d.notification.body }:d)||{};
  e.waitUntil(self.registration.showNotification(m.title||'برنامج متابعة وتشغيل المحطات', { body:m.body||'', icon:'./icon-192.png', badge:'./icon-192.png', dir:'rtl', lang:'ar', tag:m.tag||undefined, renotify:!!m.tag, requireInteraction:false, vibrate:[300,150,300], data:{ url:m.url||'./' } })); });
self.addEventListener('notificationclick', e=>{ e.notification.close(); const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(cs=>{ for(const c of cs){ if(c.url.indexOf(self.registration.scope)===0 && 'focus' in c){ c.navigate(url).catch(()=>{}); return c.focus(); } } return self.clients.openWindow(url); })); });
