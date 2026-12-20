// The continent is a 3×3 grid of realms sharing world-space edges (zone 9 is a pocket world
// with no grid cell). Only one encounter simulation runs; each edge names the adjoining land.
const realmGrid=[[8,4,5],[3,2,7],[6,0,1]]
function realmCell(z){
  for(let y=0;y<3;y++){const x=realmGrid[y].indexOf(z);if(x>=0)return {x,y}}
  return null
}
const passX=900
const wonRealm=i=>!!p.regions[i]?.won
// Crossings between neighbours. The near side (a) opens toward b when the gate is met;
// the far side always opens back toward a, so nobody is trapped beyond a border.
const realmLinks=[
  {a:0,b:1,gate:()=>wonRealm(0),by:0},
  {a:0,b:2,gate:()=>wonRealm(1),by:1},
  {a:2,b:3,gate:()=>wonRealm(2),by:2},
  {a:2,b:4,gate:()=>wonRealm(3),by:3},
  {a:4,b:5,gate:()=>wonRealm(4),by:4},
  {a:0,b:6,by:1,gate:()=>wonRealm(1),lanes:[1430],text:'The tide covers the causeway. Slay the Sister of Tides in Drowned Abbey to drain the crossing.'},
  {a:2,b:7,gate:()=>p.regions.filter(r=>r.won).length>=3,lanes:[570],text:'Three unbroken Crowns are needed to wake the sleeping roots.'},
  {a:4,b:8,by:4,gate:()=>wonRealm(4),lanes:[570],text:'The viaduct chains are locked from Iron Bastion. Defeat the Gilded Executioner.'},
  {a:3,b:8,by:4,gate:()=>wonRealm(4),lanes:[1136],text:'The viaduct chains are locked from Iron Bastion. Defeat the Gilded Executioner.'}
]
// Unmarked crossings: [from, to, dx, y, bit]. The far side opens once the path is found.
const secretCrossings=[[0,1,1,1690,1],[2,3,-1,1290,2]]
const borderRoutes=realms.map((_,z)=>{
  const here=realmCell(z),routes=[]
  if(!here)return routes
  for(const link of realmLinks){
    if(link.a!==z&&link.b!==z)continue
    const to=link.a===z?link.b:link.a,there=realmCell(to),dx=there.x-here.x,dy=there.y-here.y
    for(const lane of link.lanes||(dx?[570,1430]:[72,1136,passX])){
      routes.push({to,dx,dy,link,x:dx?(dx>0?size:0):lane,y:dy?(dy>0?size:0):lane})
    }
  }
  for(const [a,b,dx,y,bit] of secretCrossings){
    if(z===a)routes.push({to:b,dx,dy:0,x:dx>0?size:0,y,secret:bit})
    if(z===b)routes.push({to:a,dx:-dx,dy:0,x:dx>0?0:size,y,secret:bit,back:true})
  }
  return routes
})
const seenRealm=z=>!!(p.seen?.includes(z)||realmRec(z)?.lit?.length||realmRec(z)?.won)
function markSeen(z=zone){if(p&&!trip()){p.seen??=[];if(!p.seen.includes(z))p.seen.push(z)}}
// A main border is open from the near side when its gate is met or the land beyond was
// already reached (for example through a hidden path); always open from the far side.
function linkOpen(link,from){return from===link.b||link.gate()||seenRealm(link.b)}
function edgeOpen(e,z=zone){
  if(e.secret)return !e.back||!!((p.shortcuts||0)&e.secret)
  if(!linkOpen(e.link,z))return false
  // The ruler's road through the ring also waits for the southern ruler's crown.
  return e.x!==passX||wonRealm(e.dy<0?z:e.to)
}
// Hidden paths are never listed: no signposts, atlas arrows or trails point at them.
function realmEdges(z=zone){return borderRoutes[z].filter(e=>!e.secret&&edgeOpen(e,z))}
// Realms reachable from z through open borders, as the next step toward each.
function realmPath(from,to){
  const prev=new Map([[from,null]]),queue=[from]
  while(queue.length){
    const z=queue.shift()
    if(z===to)break
    for(const e of realmEdges(z))if(!prev.has(e.to)){prev.set(e.to,z);queue.push(e.to)}
  }
  if(!prev.has(to))return null
  const path=[to]
  while(prev.get(path[0])!==null)path.unshift(prev.get(path[0]))
  return path
}
const sealText=link=>link.text||'Sealed by '+realms[link.by][1]+'’s Crown.'
const passNorthOpen=()=>realmEdges().some(e=>e.dy<0)
const passSouthOpen=()=>realmEdges().some(e=>e.dy>0)

// Run the ridge roads along the outside of the old land so locations, ruins,
// secrets and loot in existing saves keep their original ground.
function carvePasses(){
  const R=seed(5713+zone*397)
  carveHiddenPaths()
  for(const e of borderRoutes[zone]){
    if(e.secret)continue
    const {x,y,dx,dy}=e
    let route=[[x,y]]
    if(dx){
      const edge=dx===1?1580:220
      if(y===570)route.push([edge,y])
      else{
        const a=nodes[dx===1?19:15]
        route.push([x-dx*103,y],[x-dx*162,a.y],[a.x,a.y])
      }
    }else if(dy<0){
      if(x===passX)route.push([x,150])
      else route.push([x,398],[x,510],[x<900?220:900,570])
    }else{
      const a=nodes[x===72?15:17]
      route.push([x,1712],[a.x,1688],[a.x,a.y])
    }
    const width=x===passX?25:34
    const points=[]
    for(let k=1;k<route.length;k++){
      const [a,b]=route[k-1],[u,v]=route[k],n=Math.ceil(Math.hypot(u-a,v-b)/8)
      for(let j=0;j<=n;j++){
        const X=a+(u-a)*j/n,Y=b+(v-b)*j/n
        points.push([X,Y])
        for(let l=Math.max(0,(Y-width)>>2);l<=Math.min(N-1,(Y+width)>>2);l++){
          for(let i=Math.max(0,(X-width)>>2);i<=Math.min(N-1,(X+width)>>2);i++){
            const cx=4*i+2,cy=4*l+2
            if((cx-X)**2+(cy-Y)**2>width*width)continue
            if(cy>425&&(secrets.some(s=>s.cells&&(cx-s.x)**2+(cy-s.y)**2<53**2)||
              worldSites.some(s=>Math.abs(cx-s.x)<42&&Math.abs(cy-s.y)<40)))continue
            ground[l*N+i]=1
          }
        }
      }
    }
    ctx.save()
    ctx.lineJoin='round';ctx.lineCap='round'
    ctx.beginPath()
    for(const [u,v] of route)ctx.lineTo(u,v)
    for(const [color,w] of [[realms[zone][3],width*2],['#15141c',42],['#615145',38],['#392f31',30]]){
      ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
    }
    for(const [u,v] of points){
      rect(u+R()*22-11,v+R()*12-6,3,2,accent+'55')
      if(R()<.25)rect(u-17+R()*31,v,6,2,'#191319')
    }
    ctx.restore()
    for(const side of [-1,1]){
      const u=x-dx*34+dy*side*24,v=y-dy*34+dx*side*24
      shadow(u,v,8);rect(u-4,v-19,9,20,'#201e25');rect(u-3,v-18,3,16,'#807361')
      rect(u-5,v-21,11,4,'#aea089');rect(u-1,v-47,2,26,'#d7bc86')
      poly(realms[e.to][2],u,v-48,u+15,v-42,u,v-36)
    }
  }
}

// Narrow unmarked paths: the cliff ledge and the root gorge are carved into every copy of the
// land (so the cached tile matches); the gorge's flooded stretch is opened only at night.
const gorge={x0:40,x1:150,y:1290}
function carveLine(x0,y0,x1,y1,width,value=1){
  const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/4)
  for(let j=0;j<=n;j++){
    const X=x0+(x1-x0)*j/n,Y=y0+(y1-y0)*j/n
    for(let l=Math.max(0,(Y-width)>>2);l<=Math.min(N-1,(Y+width)>>2);l++)
      for(let i=Math.max(0,(X-width)>>2);i<=Math.min(N-1,(X+width)>>2);i++)ground[l*N+i]=value
  }
}
// Find open land along a row, scanning from the border inward.
function landFrom(x,y,step){
  for(let u=x;u>40&&u<size-40;u+=step)if(walk(u,y)&&walk(u+step*4,y)&&walk(u+step*8,y))return u
  return x+step*260
}
function carveHiddenPaths(){
  for(const [a,b,dx,y] of secretCrossings){
    const edge=z=>(z===a)===(dx>0)?size:0
    if(zone===a||zone===b){
      const x=edge(zone),step=x?-4:4,land=landFrom(x+step*3,y,step)
      const width=zone===a&&a===0?7:10
      carveLine(x,y,land,y,width)
      ctx.save()
      ctx.strokeStyle=zone===1||zone===2?'#2a3a36':'#3b302c';ctx.lineWidth=width*2;ctx.lineCap='round'
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(land,y);ctx.stroke()
      ctx.strokeStyle='#00000033';ctx.lineWidth=2;ctx.stroke()
      ctx.restore()
    }
  }
  if(zone===0){
    // Two crumbling slag pillars hide the ledge from the road.
    for(const [u,v] of [[1720,1672],[1736,1712]]){
      shadow(u,v,10);rect(u-7,v-26,14,27,'#2b2324');rect(u-6,v-25,5,22,'#4a3b35');rect(u-8,v-28,16,4,'#5d4b42')
    }
  }
}
let passState=''
function applyPasses(){
  if(trip()||sanctuaryReturn)return
  const night=zone===2&&!!p.night
  const key=zone+'|'+borderRoutes[zone].map(e=>+edgeOpen(e)).join('')+'|'+night
  if(passState===key)return
  passState=key
  for(const e of borderRoutes[zone]){
    if(e.secret)continue
    const open=edgeOpen(e)
    // Fill the seam at the border itself: a locked crossing is solid ground no one can pass.
    for(let d=0;d<7;d++)for(let s=-6;s<=6;s++){
      const i=e.dx?(e.dx>0?N-1-d:d):Math.min(N-1,Math.max(0,(e.x>>2)+s))
      const j=e.dy?(e.dy>0?N-1-d:d):Math.min(N-1,Math.max(0,(e.y>>2)+s))
      ground[j*N+i]=open?1:0
    }
  }
  if(zone===2){
    // The gorge is a sunken moat; only the far landing and (at night) the root tunnel are dry.
    for(let j=(gorge.y-44)>>2;j<=(gorge.y+44)>>2;j++)ground.fill(0,j*N,j*N+(gorge.x1>>2)+1)
    carveLine(0,gorge.y,gorge.x0,gorge.y,10)
    carveLine(gorge.x1,gorge.y,gorge.x1+70,gorge.y,10)
    if(night)carveLine(gorge.x0,gorge.y,gorge.x1,gorge.y,10)
  }
}
let sealNotice=null
function tickPasses(){
  if(duelActive())return false
  if(trip()||sanctuaryReturn||mode!=='play'||typeof activeBoss==='function'&&activeBoss())return false
  applyPasses()
  if(zone===2&&p.riding&&!p.night&&Math.hypot(p.x-168,p.y-gorge.y)<20&&Math.cos(p.dir)<-.6){
    // The spirit-spring throws a rider clean over the flooded gorge.
    p.x=26;p.y=gorge.y;burst(p,'#9fe8ff');tone(523,.5,'sine',784);say('The spring hurls you across',1.4)
  }
  let nearest=null,d=Infinity
  for(const edge of borderRoutes[zone]){
    const across=edge.dx?Math.abs(p.y-edge.y):Math.abs(p.x-edge.x)
    const gap=edge.dx?Math.abs(p.x-edge.x):Math.abs(p.y-edge.y)
    if(!edgeOpen(edge)){
      if(!edge.secret&&across<40&&gap<90&&sealNotice!==edge){sealNotice=edge;say(sealText(edge.link),3)}
      continue
    }
    if(gap<12&&across<30)return crossRealm(edge.to,edge)
    if(across<95&&gap<d){nearest=edge;d=gap}
  }
  if(sealNotice&&D(sealNotice,p)>200)sealNotice=null
  if(nearest&&d<340)scheduleNeighbor(nearest.to)
  return false
}
function crossRealm(z,edge=realmEdges().find(e=>e.to===z&&!e.secret)){
  if(!edge||trip()||sanctuaryReturn)return false
  const {dx,dy}=edge
  p.homeZone??=zone;p.homeFire??=fire
  const x=dx>0?13:dx<0?size-13:p.x,y=dy>0?13:dy<0?size-13:p.y
  if(typeof rememberPatrols==='function')rememberPatrols()
  syncFog()
  if(typeof resetLeap==='function')resetLeap()
  zone=z;fire=current().lastFire??0
  enemies=[];fx=[];delayedBlades=[]
  build();applyPasses()
  Object.assign(p,free(x,y)?{x,y}:nearFree(x,y))
  if(allyUnit)Object.assign(allyUnit,nearFree(p.x+dx*16,p.y+dy*16))
  populate()
  if(typeof restorePatrols==='function')restorePatrols()
  markSeen(z)
  realmBanner(z)
  if(edge.secret&&!edge.back&&!((p.shortcuts||0)&edge.secret))findShortcut(edge.secret)
  save()
  return true
}
const shortcutNames=['','Smuggler’s Ledge','Root-Gorge']
function findShortcut(bit){
  p.shortcuts=(p.shortcuts||0)|bit
  chime(659);say('Secret path found · '+shortcutNames[bit],3.4)
  if(bit===1&&typeof grantStoryCharm==='function'){
    const got=grantStoryCharm(32)
    if(!p.armors.includes(12))p.armors.push(12)
    if(got)setTimeout(()=>mode==='play'&&say(got,3),3500)
  }
}
function realmBanner(z){tone(196,.9,'sine',294);say(realmTitle(z)+' · '+realmTierName(),3.2)}
const realmTierName=()=>typeof biomeName==='function'?biomeName():''
function drawPasses(){
  if(trip()||sanctuaryReturn)return
  for(const e of borderRoutes[zone]){
    if(e.secret||edgeOpen(e)||D(e,p)>260)continue
    // Rune-etched gateposts with shimmering crimson-gold threads across the seam.
    const ux=e.dy?1:0,uy=e.dx?1:0,cx=e.x-e.dx*18,cy=e.y-e.dy*18
    for(const side of [-1,1]){
      const u=cx+ux*side*30,v=cy+uy*side*30
      shadow(u,v,9);rect(u-5,v-34,10,35,'#1d1a20');rect(u-3,v-32,3,29,'#6b5a4a');rect(u-6,v-38,12,5,'#c9a45c')
      glow(u,v-36,10,'#ffcf6a66')
    }
    for(let k=0;k<6;k++){
      const t=-26+k*10.4,w=Math.sin(time*3+k)*2
      rect(cx+ux*t-(ux?0:1),cy+uy*t-(uy?0:1)+w*ux,ux?2:3,uy?2:3,k%2?'#ffcf6acc':'#e04848cc')
      glow(cx+ux*t,cy+uy*t,8,k%2?'#ffcf6a44':'#e0484844')
    }
    label(e.link.by===undefined?'Sealed crossing':'Sealed by '+realms[e.link.by][1],cx,cy-e.dy*30-(e.dx?42:0),9,'#ffd98a')
  }
  if(zone===2){
    const sx=168,sy=gorge.y
    if(D({x:sx,y:sy},p)<320){
      glow(sx,sy,12+Math.sin(time*2)*2,'#9fe8ff33')
      if(!p.night)for(let k=0;k<5;k++)rect(gorge.x0+((k*29+time*20)%(gorge.x1-gorge.x0)),sy-6+k*3,9,1,'#6fc9e866')
    }
  }
}
// Foes are spread out: common soldiers standing too close to another are dismissed, so the
// open land has room to breathe. Packs, guardians and rulers are untouched.
function spaceOut(){
  if(trip()||sanctuaryReturn)return
  // Wardens, rulers, exiles, field hunts, mimics, night stalkers and rune-farm musters are never thinned.
  const keepers=a=>a.boss||a.ward||a.side||a.nightWarden||a.eclipse||a.dummy||a.affix||a.field||a.farm||a.kind==='lancer'||a.kind==='mimic'||a.rival
  const kept=[],R=seed(661+zone)
  for(const a of enemies){
    if(keepers(a)){kept.push(a);continue}
    const crowd=kept.filter(b=>!b.pack&&D(a,b)<165).length
    if(crowd>0&&!a.pack)continue
    if(!a.pack&&R()<.38)continue
    kept.push(a)
  }
  // Leave room for travelling patrols, night spawns, a field boss and a raid.
  // Thin redundant pack members before taking away any ordinary sentries.
  const budget=27+Math.floor(lvl()*1.5)
  for(const packsOnly of [true,false]){
    for(let i=kept.length-1;i>=0&&kept.length>budget;i--){
      const a=kept[i]
      if(keepers(a)||a.i===vault()||packsOnly&&!a.pack)continue
      kept.splice(i,1)
    }
  }
  enemies.length=0;enemies.push(...kept)
}
// Subtle world numbers, so the order of the lands is easy to follow.
const worldNumber=z=>z<crownRealms?['I','II','III','IV','V','VI'][z]:z<9?'Isle '+['I','II','III'][z-crownRealms]:''
const realmTitle=z=>{const n=worldNumber(z);return n&&(z<crownRealms||seenRealm(z))?n+' · '+realms[z][0]:realms[z][0]}
