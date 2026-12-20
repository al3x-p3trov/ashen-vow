// The continent: ten realms on a 3×3 grid plus a pocket world. Content tables written for the six
// crown realms stay six long; lookups read them through tz() (the realm's theme), and outer
// realms (6-9) keep their own progress in p.outerRealms. Loaded last.

// Beacon bells: two on each island corner. Each bell counts toward the six island bells
// (old island-belfry completions still count, so finished achievements stay intact).
const beaconSpots=[[[1210,1240],[520,760]],[[430,1180],[1330,640]],[[700,1320],[1240,420]]]
const beaconRung=()=>(p.outerRealms||[]).slice(0,3).reduce((n,r)=>n+(r.bells?.length||0),0)
function beaconBellsHere(){
  if(typeof document==='undefined'||!p||trip()||sanctuaryReturn||zone<6||zone>8)return []
  return beaconSpots[zone-6].map(([x,y],k)=>{const at=free(x,y)?{x,y}:nearFree(x,y);return {...at,k}})
}
let beaconCache=null
function beaconBells(){
  const key=zone+'|'+(terrain&&terrain.width)
  if(!beaconCache||beaconCache.key!==key||beaconCache.zone!==zone)beaconCache={key,zone,spots:beaconBellsHere()}
  return beaconCache.spots
}
const tickPassesBase=tickPasses
tickPasses=function(){
  if(tickPassesBase())return true
  for(const b of beaconBells()){
    const r=realmRecord()
    if((r.bells||=[]).includes(b.k)||D(p,b)>18)continue
    r.bells.push(b.k);chime(784);tone(392,1.4,'sine',588)
    say('A beacon bell answers · Island bells '+bells()+'/6',3);save()
  }
  return false
}
const drawPassesBase=drawPasses
drawPasses=function(){
  drawPassesBase()
  for(const b of beaconBells()){
    if(Math.abs(b.x-p.x)>W/2+40||Math.abs(b.y-p.y)>H/2+60)continue
    const rung=realmRecord().bells?.includes(b.k)
    shadow(b.x,b.y,10);rect(b.x-9,b.y-30,2,30,'#2b2222');rect(b.x+7,b.y-30,2,30,'#2b2222');rect(b.x-10,b.y-32,20,3,'#5a4636')
    poly(rung?'#e9c46a':'#8a7a5a',b.x-6,b.y-12,b.x-4,b.y-26,b.x+4,b.y-26,b.x+6,b.y-12)
    if(rung)glow(b.x,b.y-18,14,'#ffd98a33')
  }
}
