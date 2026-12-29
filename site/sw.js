const cache='forge-studio-133'
const files=['/','/en','/app.mjs','/batches.mjs','/create.mjs','/noctilva.mjs','/noctilva-v1.json','/engine.mjs','/translate.mjs','/lexicon.mjs','/library.mjs','/scenes.json','/atlas.json','/lessons.json','/catalog.json','/collections.json','/theme.css','/citadel.webp','/icon.png','/manifest.webmanifest','/icon192.png','/icon512.png']
self.oninstall=e=>e.waitUntil((async()=>{
 const store=await caches.open(cache)
 await store.addAll(files.map(path=>new Request(path,{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys()){
  if(key!==cache&&/^forge-(?:1|noctilva-\d+|studio-\d+)$/.test(key))await caches.delete(key)
 }
 await self.clients.claim()
})())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin||!files.includes(url.pathname))return
 e.respondWith(fetch(e.request).catch(async()=>await (await caches.open(cache)).match(url.pathname)||Response.error()))
}
