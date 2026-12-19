// Realm streaming. Building a realm (terrain, layout, paint) takes about a second, so the
// realms you are in and next to are kept ready: switching to a ready realm is instant.
// At most two painted realms are held, so older iPhones keep their canvas memory.
const realmCache=new Map()
let streamOff=false
const realmKey=z=>z+'|'+(p.regions[z].open?1:0)+'|'+(p.ng||0)
function cacheable(){return !streamOff&&p&&!trip()&&!sanctuaryReturn}
function snapshotRealm(){
  return {key:realmKey(zone),zone,terrain,ground:ground.slice(),nodes,links,fires,wards,accent,
    roadLines,worldProps,riverPts,riverMask,secrets,sites:typeof worldSites!=='undefined'?worldSites:[],lanterns:typeof lanterns!=='undefined'?lanterns:[]}
}
function restoreRealm(s){
  terrain=s.terrain;ground.set(s.ground);nodes=s.nodes;links=s.links;fires=s.fires;wards=s.wards
  accent=s.accent;roadLines=s.roadLines;worldProps=s.worldProps;riverPts=s.riverPts;riverMask=s.riverMask
  secrets=s.secrets;if(typeof lanterns!=='undefined')lanterns=s.lanterns
  field=null;floorPlan=null;spotCache.clear()
  migrateLayout(current());prepareAtlas();prepareSecrets();if(typeof worldSites!=='undefined')worldSites=s.sites||[]
  if(typeof prepareTraders==='function')prepareTraders()
  if(typeof drop!=='undefined'&&drop&&drop.zone===zone&&!drop.road&&!free(drop.x,drop.y,6))Object.assign(drop,nearFree(drop.x,drop.y))
}
function remember(){
  if(!cacheable())return
  // Keep the first, untouched copy: later overlays (the pass mist) are reapplied on arrival.
  const old=realmCache.get(zone)
  if(old&&old.key===realmKey(zone)&&old.terrain===terrain){realmCache.delete(zone);realmCache.set(zone,old);return}
  const s=snapshotRealm()
  if(zone<5&&typeof passX!=='undefined')for(let j=2;j<(70>>2);j++)for(let i=(passX-26)>>2;i<(passX+26)>>2;i++)s.ground[i+j*N]=1
  realmCache.delete(s.zone);realmCache.set(s.zone,s)
  // Keep the two most recent; the evicted realm's canvas is released.
  while(realmCache.size>2)realmCache.delete(realmCache.keys().next().value)
}
// Returns true when the realm came from the cache and no painting is needed.
function recall(){
  if(!cacheable())return false
  const s=realmCache.get(zone)
  if(!s||s.key!==realmKey(zone))return false
  restoreRealm(s);realmCache.delete(zone);realmCache.set(zone,s)
  return true
}
// A realm that is about to be painted needs its own canvas when the current one is cached.
// Castles and caves share one extra surface; while inside, only the realm outside stays cached,
// so at most two large canvases exist at once.
let interiorCanvas=null
function freshCanvas(){
  const held=s=>[...realmCache.values()].some(c=>c.terrain===s)
  if(!cacheable()){
    for(const z of [...realmCache.keys()])if(z!==zone)realmCache.delete(z)
    interiorCanvas??=Object.assign(document.createElement('canvas'),{width:size,height:size})
    terrain=interiorCanvas;return
  }
  if(held(terrain)||terrain===interiorCanvas){terrain=document.createElement('canvas');terrain.width=terrain.height=size}
}
// Paint a neighbouring realm while the hero rests, then return to the current one.
function prewarm(z){
  if(!cacheable()||z<0||z>5||z===zone)return false
  const s=realmCache.get(z)
  if(s&&s.key===realmKey(z))return false
  remember()
  const home=zone
  zone=z;build();remember()
  zone=home
  const back=realmCache.get(home);restoreRealm(back)
  realmCache.delete(home);realmCache.set(home,back)
  return true
}
