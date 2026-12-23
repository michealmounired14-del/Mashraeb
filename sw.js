// بيحفظ ملفات التطبيق على الموبايل عشان يفتح من غير نت. غيّر الرقم مع كل تحديث.
const V='drinks-4';
const F=['./','index.html','config.js','store.js','say.js','manifest.webmanifest','icon-192.png','icon-512.png','exceljs.min.js','lalezar-arabic-400-normal.woff2','lalezar-latin-400-normal.woff2','alexandria-arabic-400-normal.woff2','alexandria-arabic-700-normal.woff2','alexandria-latin-400-normal.woff2','alexandria-latin-700-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('drinks-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 // لو الكاش اتمسح لأي سبب، بيتملى تاني أول ما فيه نت
 if(u.pathname.endsWith('/config.js'))return e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put('config.js',k))}return r}).catch(()=>caches.match('config.js')));
 const get=()=>fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r});
 e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('index.html').then(x=>x||get()):get()))))});
