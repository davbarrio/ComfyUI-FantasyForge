const cache='forge-1'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['/','/en','/app.mjs','/engine.mjs','/catalog.json','/theme.css','/sky.svg','/icon.png','/manifest.webmanifest','/icon192.png','/icon512.png'])))
self.onfetch=e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))}
