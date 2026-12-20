// Realm streaming. Building a realm (terrain, layout, paint) takes about a second, so the
// realms you are in and next to are kept ready: switching to a ready realm is instant.
// At most two painted realms are held, so older iPhones keep their canvas memory.
const realmCache=new Map()
let streamOff=false
const realmRec=z=>typeof realmRecord==='function'?realmRecord(z):z<6?p.regions[z]:p.outerRealms?.[z-6]||{seals:[],won:false,items:null,lit:[]}
const realmKey=z=>z+'|'+(realmRec(z)?.open?1:0)+'|'+(p.ng||0)+'|'+(z===9?p.astrolabe||0:0)
function cacheable(){return !streamOff&&p&&!trip()&&!sanctuaryReturn}
function snapshotRealm(){
  return {key:realmKey(zone),zone,terrain,ground:ground.slice(),nodes,links,fires,wards,accent,
    roadLines,worldProps,riverPts,riverMask,riverFords:typeof riverFords!=='undefined'?riverFords:[],secrets,sites:typeof worldSites!=='undefined'?worldSites:[],lanterns:typeof lanterns!=='undefined'?lanterns:[]}
}
function restoreRealm(s){
  terrain=s.terrain;ground.set(s.ground);nodes=s.nodes;links=s.links;fires=s.fires;wards=s.wards
  accent=s.accent;roadLines=s.roadLines;worldProps=s.worldProps;riverPts=s.riverPts;riverMask=s.riverMask
  if(typeof riverFords!=='undefined')riverFords=s.riverFords||[]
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
  // Recycle the oldest surface rather than allocating a third texture on every leg.
  if(terrain===interiorCanvas){interiorCanvas=null;return}
  if(!held(terrain))return
  if(interiorCanvas){terrain=interiorCanvas;interiorCanvas=null;return}
  if(realmCache.size>=2){
    for(const [z,s] of realmCache)if(s.terrain!==terrain){
      realmCache.delete(z);terrain=s.terrain;return
    }
  }
  terrain=document.createElement('canvas');terrain.width=terrain.height=size
}
// Warming builds an isolated view. Gate placement can otherwise move live
// creatures, change fog, or relocate the rider while painting the next region.
function prewarm(z){
  if(!cacheable()||!(z>=0&&z<=8)||z===zone)return false
  if(realmCache.get(z)?.key===realmKey(z))return false
  remember();syncFog()
  const back=realmCache.get(zone)
  const state={zone,p,enemies,allyUnit,drop,field,floorPlan,spotCache,eclipsePortal,
    traderSpots,gateState,passState,fogOwner,fogBits,fogDirty,fogClock,steles}
  try{
    zone=z;enemies=[];allyUnit=null;drop=null;spotCache=new Map()
    const copy=r=>({...r,items:r.items?.map(a=>({...a}))})
    p={...p,regions:p.regions.map(copy),outerRealms:p.outerRealms?.map(copy)}
    build()
  }finally{
    ;({zone,p,enemies,allyUnit,drop,field,floorPlan,spotCache,eclipsePortal,
      traderSpots,gateState,passState,fogOwner,fogBits,fogDirty,fogClock,steles}=state)
    ;({terrain,nodes,links,fires,wards,accent,roadLines,worldProps,riverPts,riverMask,secrets,lanterns}=back)
    worldSites=back.sites;ground.set(back.ground)
    realmCache.delete(zone);realmCache.set(zone,back)
    passState='';applyPasses();applyGates(true)
  }
  return true
}
let nextNeighbor=null
function scheduleNeighbor(z){
  if(nextNeighbor!==null||realmCache.get(z)?.key===realmKey(z))return
  const hero=p,here=zone
  nextNeighbor=z
  if(paintAhead(z,hero,here))return
  const warm=()=>{
    nextNeighbor=null
    if(hero===p&&zone===here&&mode==='play'&&cacheable()&&
      realmEdges().some(e=>e.to===z&&D(p,e)<390))prewarm(z)
  }
  if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:160})
  else setTimeout(warm,0)
}
// There are eleven pixels on either side of a shared border where both
// regions paint the same road. Keep the camera fixed to the rider there.
function drawFrontier(X,Y){
  if(trip()||sanctuaryReturn||X>=11&&Y>=11&&X+W<=size-11&&Y+H<=size-11)return
  const cell=realmCell(zone),span=size-22
  if(!cell)return drawStarAbyss(X,Y)
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    if(!dx&&!dy)continue
    const u=dx*span,v=dy*span
    if(u+11>X+W||u+size-11<X||v+11>Y+H||v+size-11<Y)continue
    const z=realmGrid[cell.y+dy]?.[cell.x+dx]
    const tile=realmCache.get(z)
    if(tile&&tile.key===realmKey(z))ctx.drawImage(tile.terrain,11,11,span,span,u+11,v+11,span,span)
    else{
      rect(u+11,v+11,span,span,realms[z??zone][4])
      if(z===undefined)continue
      for(const e of borderRoutes[zone])if(e.to===z){
        const x=e.x-e.dx*11,y=e.y-e.dy*11
        ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(e.dy,e.dx))
        rect(0,-29,300,58,realms[z][3]);rect(0,-15,300,30,'#392f31')
        ctx.restore()
      }
    }
  }
}
// The pocket world floats alone: around its shores a drifting starfield moves slower than the
// land, so the citadel seems to hang over a deep abyss.
function drawStarAbyss(X,Y){
  const out=(x,y)=>x<0||y<0||x>size||y>size
  for(const [x,y,w,h] of [[X,Y,-X,H],[size,Y,X+W-size,H],[X,Y,W,-Y],[X,size,W,Y+H-size]])if(w>0&&h>0)rect(x,y,w,h,'#07060d')
  for(let k=0;k<140;k++){
    const depth=.25+(k%4)*.15,px=X*(1-depth)+time*(3+k%5),py=Y*(1-depth)
    const sx=X+(((k*137.5+px)%W)+W)%W,sy=Y+(((k*91.7+py)%H)+H)%H
    if(out(sx,sy))rect(sx,sy,k%9?1:2,k%9?1:2,k%3?'#d8d4ff88':'#fff3c8cc')
  }
}
// The same file is the dedicated worker entry point. Terrain code is shared
// with the main thread and every import is already in the offline cache.
if(typeof document==='undefined'){
  self.enemyBook={}
  importScripts('art.js','world.js','scenery.js','roads.js','overworld.js','atlas.js',
    'vigil.js','wilds.js','biomes.js','castles.js','passes.js','mesas.js')
  self.onmessage=({data})=>{
    zone=data.z
    Object.assign(self,{
      p:data.hero,meetingRooms:data.meetingRooms,vault:()=>data.vault,
      trip:()=>null,pathSeed:()=>0,ringSite:()=>20,current:()=>realmRec(zone),
      sanctuaryReturn:null,enemies:[],allyUnit:null,drop:null,
      D:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
    })
    terrain=new OffscreenCanvas(size,size)
    paintInto(terrain.getContext('2d',{alpha:false}),()=>{buildOverworld();sceneDetails()})
    const tile=snapshotRealm()
    tile.terrain=terrain.transferToImageBitmap()
    self.postMessage(tile,[tile.terrain,tile.ground.buffer,tile.riverMask.buffer])
  }
}
let backgroundPainter=true
function paintAhead(z,hero,here){
  if(!backgroundPainter||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||location.protocol==='file:')return false
  let worker,timeout
  function stop(){
    clearTimeout(timeout);worker?.terminate()
    nextNeighbor=null
  }
  function failed(e){
    e?.preventDefault?.()
    backgroundPainter=false
    stop()
  }
  try{
    worker=new Worker('stream.js')
    worker.onerror=failed
    worker.onmessageerror=failed
    timeout=setTimeout(failed,12000)
    worker.onmessage=({data:tile})=>{
      stop()
      try{
        if(hero!==p||zone!==here||!cacheable()||realmKey(z)!==tile.key||realmCache.get(z)?.key===tile.key)return
        const spare=[...realmCache.values()].find(c=>c.terrain!==terrain)
        const dest=spare?.terrain||interiorCanvas||document.createElement('canvas')
        if(spare)realmCache.delete(spare.zone)
        if(dest===interiorCanvas)interiorCanvas=null
        if(dest.width!==size||dest.height!==size)dest.width=dest.height=size
        dest.getContext('2d',{alpha:false}).drawImage(tile.terrain,0,0)
        realmCache.set(z,{...tile,terrain:dest})
      }finally{tile.terrain.close()}
    }
    const slim=({open,won,secrets,lit,seals,stele})=>({open,won,secrets,lit,seals,stele})
    const regions=p.regions.map(slim),outerRealms=p.outerRealms?.map(slim)
    worker.postMessage({z,meetingRooms,vault:[14,10,19,0,4,15][realmTheme[z]],hero:{regions,outerRealms,x:900,y:1590,ng:p.ng,night:p.night,astrolabe:p.astrolabe,shortcuts:p.shortcuts,seen:p.seen}})
    return true
  }catch{failed();return false}
}

