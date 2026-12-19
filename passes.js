// One continuous land: each realm's northern arena opens onto a mountain pass that leads into
// the next realm, and a southern road leads back. A pass stays sealed by mist until that realm's
// ruler falls, so the story still gates the way north. Realms are cached (stream.js), so
// walking across a border is seamless after the first visit.
const passX=900
const passNorthOpen=()=>current().won&&zone<5
const passSouthOpen=()=>zone>0
function carvePasses(strip){
  // North pass: from the arena up to the map edge. Always carved so the realm cache key stays
  // simple; a mist wall blocks it until the ruler falls.
  if(zone<5)strip(passX-26,8,52,210)
  if(zone>0)strip(passX-26,1590,52,200)
}
// The mist wall is collision: the cells north of the arena close while the pass is sealed.
let passState=''
function applyPasses(){
  if(trip()||sanctuaryReturn)return
  const st=zone+'|'+passNorthOpen()
  if(st===passState)return
  passState=st
  if(zone>=5)return
  const open=passNorthOpen()
  for(let j=2;j<(70>>2);j++)for(let i=(passX-26)>>2;i<(passX+26)>>2;i++)ground[i+j*N]=open||j<(30>>2)?1:0
}
function tickPasses(){
  if(trip()||sanctuaryReturn||mode!=='play')return
  applyPasses()
  if(p.y<30&&passNorthOpen())crossRealm(zone+1,false)
  else if(p.y>1776&&passSouthOpen())crossRealm(zone-1,true)
}
// fromNorth: the hero walked south out of the next realm, so arrives at this realm's north pass.
function crossRealm(z,fromNorth){
  const keep={hp:p.hp,sp:p.sp,mp:p.mp,flasks:p.flasks}
  zone=z;passState='';build();applyPasses()
  const r=current();if(!r.lit.includes(0))r.lit.push(0)
  fire=0;r.lastFire=0
  populate()
  Object.assign(p,keep,{x:passX,y:fromNorth?40:1756,roll:0,lock:0,pending:null})
  if(!free(p.x,p.y))Object.assign(p,nearFree(p.x,p.y))
  // A ruler already defeated stays defeated; the gate behind the hero is open.
  realmBanner(z)
  save()
}
function realmBanner(z){tone(196,.9,'sine',294);say(realms[z][0]+' · '+realmTierName(),3.2)}
const realmTierName=()=>typeof biomeName==='function'?biomeName():''
function drawPasses(){
  if(trip()||sanctuaryReturn)return
  if(zone<5){
    const open=passNorthOpen()
    if(Math.abs(p.y-50)<260&&Math.abs(p.x-passX)<W){
      if(!open){
        for(let k=0;k<14;k++){const x=passX-26+((k*37+time*14)%52),y=36+Math.sin(time*2+k)*10;glow(x,y,22,'#d9e4ff44')}
        label('Sealed by mist',passX,82,9,'#cfd8ff')
      }else{glow(passX,30,40,accent+'55');label('↑ '+realms[zone+1][0],passX,58,10,accent)}
    }
  }
  if(zone>0&&Math.abs(p.y-1760)<240&&Math.abs(p.x-passX)<W)label('↓ '+realms[zone-1][0],passX,1752,10,'#ffe3b5')
}
// Foes are spread out: common soldiers standing too close to another are dismissed, so the
// open land has room to breathe. Packs, guardians and rulers are untouched.
function spaceOut(){
  if(trip()||sanctuaryReturn)return
  const keepers=a=>a.boss||a.ward||a.side||a.nightWarden||a.eclipse||a.dummy||a.affix||a.kind==='lancer'||a.kind==='mimic'||a.rival
  const kept=[],R=seed(661+zone)
  for(const a of enemies){
    if(keepers(a)){kept.push(a);continue}
    const crowd=kept.filter(b=>!b.pack&&D(a,b)<105).length
    if(crowd>0&&!a.pack)continue
    if(!a.pack&&R()<.18)continue
    kept.push(a)
  }
  enemies.length=0;enemies.push(...kept)
}
