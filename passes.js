// The six realms share world-space edges. Only one encounter simulation runs;
// each edge names the adjoining land, independently of story progression.
const realmGrid=[[4,5],[3,2],[0,1]]
const realmCell=z=>({x:realmGrid[2-(z>>1)].indexOf(z),y:2-(z>>1)})
const passX=900
const borderRoutes=realms.map((_,z)=>{
  const {x,y}=realmCell(z),routes=[]
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const to=realmGrid[y+dy]?.[x+dx]
    if(to===undefined)continue
    for(const lane of dx?[570,1430]:[72,1136,passX]){
      routes.push({to,dx,dy,x:dx?(dx>0?size:0):lane,y:dy?(dy>0?size:0):lane})
    }
  }
  return routes
})
function realmEdges(z=zone){
  return borderRoutes[z].filter(e=>e.x!==passX||p.regions[e.dy<0?z:e.to].won)
}
const passNorthOpen=()=>realmEdges().some(e=>e.dy<0)
const passSouthOpen=()=>realmEdges().some(e=>e.dy>0)

// Run the ridge roads along the outside of the old land so locations, ruins,
// secrets and loot in existing saves keep their original ground.
function carvePasses(){
  const R=seed(5713+zone*397)
  for(const e of borderRoutes[zone]){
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

// The shortcut through the ruler's ring opens from both sides after victory.
// The two public roads on either side are always open.
let passState=''
function applyPasses(){
  if(trip()||sanctuaryReturn)return
  const key=zone+'|'+borderRoutes[zone].filter(e=>e.x===passX).map(e=>+p.regions[e.dy<0?zone:e.to].won).join('')
  if(passState===key)return
  passState=key
  for(const e of borderRoutes[zone])if(e.x===passX){
    const open=p.regions[e.dy<0?zone:e.to].won
    for(let j=0;j<7;j++){
      const row=(e.dy<0?j:N-1-j)*N
      ground.fill(open?1:0,row+215,row+235)
    }
  }
}
function tickPasses(){
  if(trip()||sanctuaryReturn||mode!=='play'||typeof activeBoss==='function'&&activeBoss())return false
  applyPasses()
  let nearest=null,d=Infinity
  for(const edge of realmEdges()){
    const across=edge.dx?Math.abs(p.y-edge.y):Math.abs(p.x-edge.x)
    const gap=edge.dx?Math.abs(p.x-edge.x):Math.abs(p.y-edge.y)
    if(gap<12&&across<30)return crossRealm(edge.to)
    if(across<95&&gap<d){nearest=edge;d=gap}
  }
  if(nearest&&d<340)scheduleNeighbor(nearest.to)
  return false
}
function crossRealm(z){
  const edge=realmEdges().find(e=>e.to===z)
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
  realmBanner(z)
  save()
  return true
}
function realmBanner(z){tone(196,.9,'sine',294);say(realms[z][0]+' · '+realmTierName(),3.2)}
const realmTierName=()=>typeof biomeName==='function'?biomeName():''
function drawPasses(){
  if(trip()||sanctuaryReturn)return
  for(const e of borderRoutes[zone])if(e.x===passX&&!p.regions[e.dy<0?zone:e.to].won&&D(e,p)<240){
    for(let k=0;k<14;k++)glow(passX-26+((k*37+time*14)%52),e.y-e.dy*23+Math.sin(k+time)*8,22,'#d9e4ff55')
    label('Ruler’s road',passX,e.y-e.dy*43,9,'#cfd8ff')
  }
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
  // Leave room for travelling patrols, night spawns, a field boss and a raid.
  // Thin redundant pack members before taking away any ordinary sentries.
  const budget=58+zone*3
  for(const packsOnly of [true,false]){
    for(let i=kept.length-1;i>=0&&kept.length>budget;i--){
      const a=kept[i]
      if(keepers(a)||a.i===vault()||packsOnly&&!a.pack)continue
      kept.splice(i,1)
    }
  }
  enemies.length=0;enemies.push(...kept)
}
