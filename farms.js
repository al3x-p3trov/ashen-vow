// Rune farms: muster grounds on the outer edges of each realm (never the central highway).
// Each is a dense camp of foes around a golden-eyed captain. They return whenever the realm
// is repopulated (resting, warping or riding back in), so kill → ride back → rest → repeat.
const farmCount=z=>z===9?1:2
function farmSpots(z=zone){
  const R=seed(14887+z*509),spots=[],want=farmCount(z),candidates=[]
  const clear=(x,y)=>free(x,y,10)&&D({x,y},{x:900,y:900})>560&&(x<290||x>1510||y>1510)&&
    // Far enough that no camp member stands inside a flame's safe circle (160px).
    fires.every(f=>D(f,{x,y})>255)&&(typeof worldSites==='undefined'||worldSites.every(s=>D(s,{x,y})>110))&&
    !(typeof riverMask!=='undefined'&&riverMask&&riverMask[(x>>2)+N*(y>>2)])&&
    !borderRoutes[z]?.some(e=>D(e,{x,y})<160)
  for(let k=0;k<2200&&candidates.length<160;k++){
    const side=z===9?1:Math.floor(R()*3)
    const x=side===0?60+R()*230:side===1?1510+R()*230:60+R()*1680
    const y=side===2?1510+R()*230:300+R()*1440
    if(clear(Math.round(x),Math.round(y)))candidates.push({x:Math.round(x),y:Math.round(y)})
  }
  // One farm within a short ride of a flame, for quick loops; the next one apart from it.
  const gap=c=>Math.min(...fires.map(f=>D(f,c)))
  const near=candidates.slice().sort((a,b)=>gap(a)-gap(b))[0]
  if(near)spots.push(near)
  for(const c of candidates){
    if(spots.length>=want)break
    if(spots.every(s=>D(s,c)>420))spots.push(c)
  }
  return spots.slice(0,want).map((s,k)=>({...s,k}))
}
let farmCache=null
function currentFarms(){
  if(trip()||sanctuaryReturn||!p)return []
  if(!farmCache||farmCache.zone!==zone||farmCache.nodes!==nodes)farmCache={zone,nodes,spots:farmSpots()}
  return farmCache.spots
}
const farmKinds=z=>{
  const fam=realmFamilies[realmTheme[z]??z].filter(k=>k!=='mimic'&&k!=='spitter')
  return [...fam,'soldier','archer']
}
function spawnFarms(){
  if(trip()||sanctuaryReturn)return
  for(const f of currentFarms()){
    const R=seed(20011+zone*131+f.k*17),n=14+Math.floor(R()*5),kinds=farmKinds(zone)
    for(let j=0;j<n;j++){
      const t=j/n*Math.PI*2+R()*.5,r=34+R()*58
      const at=nearFree(f.x+Math.cos(t)*r,f.y+Math.sin(t)*r,7)
      const a=wildFoe(kinds[Math.floor(R()*kinds.length)],at.x,at.y)
      a.farm=1;a.pack=1;enemies.push(a)
    }
    const home=nearFree(f.x,f.y,8),c=wildFoe('soldier',home.x,home.y)
    c.farm=1;c.captain=1;c.pack=1;c.max=c.hp=Math.round(c.max*2.2)
    enemies.push(c)
  }
}
// Map: a muster ground is inked once it has been seen.
function tickFarms(){
  const r=realmRecord?.()
  if(!r)return
  for(const f of currentFarms())if(D(p,f)<260&&!(r.farms||=[]).includes(f.k)){r.farms.push(f.k);say('Muster ground · Foes gather in strength here',2.6);save()}
}
function farmMarks(mark){
  const r=realmRecord()
  for(const f of currentFarms())if(r.farms?.includes(f.k))mark(f,'#f0c45a','⚔',22)
}
function drawFarmAuras(){
  for(const a of enemies)if(a.captain&&a.hp>0&&Math.abs(a.x-p.x)<W&&Math.abs(a.y-p.y)<H){
    ctx.save();ctx.strokeStyle='#ffd76a'+(Math.sin(time*4)>0?'aa':'66');ctx.lineWidth=1.5
    ctx.beginPath();ctx.ellipse(a.x,a.y+2,16,7,0,0,Math.PI*2);ctx.stroke();ctx.restore()
    glow(a.x,a.y-14,7,'#ffd76a55')
  }
}
// Scenery is painted after foes are placed; nudge any camp member that ended up inside it.
{
  const built=build
  build=function(){
    built()
    if(!Array.isArray(enemies)||trip())return
    for(const a of enemies)if(a.farm&&!free(a.hx,a.hy,a.captain?8:6)){
      const q=nearFree(a.hx,a.hy,a.captain?8:6);a.x=a.hx=q.x;a.y=a.hy=q.y
    }
  }
}
