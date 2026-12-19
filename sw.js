const version='ashen-vow-crownbound-1',base=self.registration.scope,cacheName=base+version
const assets=['./','index.html','game.js','saves.js','campaign.js','world.js','roads.js','art.js','manifest.json','icon.png','icon512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
const cache=await caches.open(cacheName)
await cache.addAll(assets.map(a=>new Request(new URL(a,base),{cache:'reload'})))
await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
for(const k of await caches.keys())if(k.startsWith(base+'ashen-vow-')&&k!==cacheName)await caches.delete(k)
await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
if(e.request.method!=='GET'||!e.request.url.startsWith(base))return
e.respondWith((async()=>{
const cache=await caches.open(cacheName)
return await cache.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await cache.match('./index.html'))||fetch(e.request)
})())
})
self.addEventListener('message',e=>e.waitUntil((async()=>{
const cache=await caches.open(cacheName)
e.ports[0].postMessage((await Promise.all(assets.map(a=>cache.match(a)))).every(Boolean))
})()))
