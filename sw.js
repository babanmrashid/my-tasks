const V='mytasks-5789ba86f1',A=["./", "standalone.js", "manifest.webmanifest", "figtree.woff2", "figtree-ext.woff2", "vazirmatn.woff2", "nunito.woff2", "grotesk.woff2"];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mytasks-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// opens at once from the phone, and fetches a newer version quietly for next time
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const nav=e.request.mode==='navigate',key=nav?'./':e.request,fresh=()=>fetch(nav?new Request('./',{cache:'no-cache'}):new Request(e.request.url,{cache:'no-cache'})).then(async r=>{if(r.ok&&!r.redirected)await(await caches.open(V)).put(key,r.clone());return r}),hit=caches.open(V).then(c=>c.match(key,{ignoreSearch:true})),live=nav||/\.js$/.test(u.pathname);
if(live)e.waitUntil(hit.then(h=>h&&fresh()).catch(()=>{}));e.respondWith(hit.then(h=>h||fresh()))});
