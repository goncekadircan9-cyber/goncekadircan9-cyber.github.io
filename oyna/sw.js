/* İnternetsiz çalışma: ilk açılışta bütün dosyalar telefona alınır.
   Oyunu güncellediğinde SURUM'ü artır, yoksa telefonlar eski sürümü gösterir. */
const SURUM='dilim-0a1e79978f',DOSYA=['./','index.html','yazi-tipi.css','ayar.js','cizim.js','oyun.js','manifest.webmanifest','ikon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SURUM).then(c=>c.addAll(DOSYA)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dilim-')&&x!==SURUM).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.location.origin))e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
