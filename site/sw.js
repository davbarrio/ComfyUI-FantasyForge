const cache='forge-studio-150'
const files=['/','/en','/app.mjs','/batches.mjs','/create.mjs','/noctilva.mjs','/noctilva-v1.json','/engine.mjs','/translate.mjs','/lexicon.mjs','/library.mjs','/scenes.json','/atlas.json','/atlas-notes.json','/lessons.json','/catalog.json','/collections.json','/theme.css?v=150','/citadel.webp','/icon.png','/manifest.webmanifest','/icon192.png','/icon512.png']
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
 if(e.request.method==='GET'&&url.origin===location.origin&&!url.search&&/^\/atlas\/mini\/[a-z0-9-]+\.webp$/.test(url.pathname)){
  e.respondWith((async()=>{
   const store=await caches.open(cache)
   const hit=await store.match(e.request)
   if(hit)return hit
   const response=await fetch(e.request)
   if(response.ok&&response.headers.get('content-type')?.startsWith('image/webp')){
    try{await store.put(e.request,response.clone())}catch{}
   }
   return response
  })())
  return
 }
 const key=url.pathname==='/theme.css'?'/theme.css?v=150':url.pathname
 if(e.request.method!=='GET'||url.origin!==location.origin||!files.includes(key))return
 e.respondWith(fetch(e.request).catch(async()=>await (await caches.open(cache)).match(key)||Response.error()))
}
