const version='ashen-vow-wayfarer-3',base=self.registration.scope,cacheName=base+version
const assets=['./','index.html','interface.css','game.js','sound.js','combat.js','vows.js','spirits.js','sanctuary.js','atlas.js','vigil.js','wilds.js','stream.js','passes.js','biomes.js','castles.js','skins.js','goods.js','traders.js','lore.js','encounters.js','chronicle.js','expeditions.js','travellers.js','saves.js','isles.js','campaign.js','world.js','overworld.js','scenery.js','roads.js','art.js','manifest.json','icon.png','icon512.png','saddle.js','navigation.js','controls_editor.js','smithing.js','lore_items.js','tome.js','secret_world.js','dusk.js','invaders.js','duel.js','onboarding.js','travel_map.js','critters.js','scarabs.js','consumables.js','mesas.js','mesas_play.js','secrets2.js','advisors.js','arsenal.js','continent.js','farms.js','endgame.js','gear.js','ritual.js','field.js','charms.js','living.js','builds.js']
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
const ok=(await Promise.all(assets.map(a=>cache.match(a)))).every(Boolean)
if(e.ports[0])e.ports[0].postMessage(e.data==='inventory'?{version,ok}:ok)
})()))
