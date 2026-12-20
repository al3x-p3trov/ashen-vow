// Expedition floors share a canvas budget with the original realms.
// Room graphs, sites and architecture only depend on this hero and this map.
let floorPlan=null
const styles=['Crossing','Spiral','Procession','Hollows','Twin roads','Causeway','Labyrinth','Garden']
const stone=[
  ['#543e37','#f7a166','#22191d'],['#264958','#77eada','#112935'],
  ['#344b38','#b5de71','#101e20'],['#453b5c','#d6acf9','#211b37'],
  ['#524335','#ffc865','#221f26'],['#41334d','#fc89af','#151126']
]
const planSeed=()=>Math.imul(zone+1,331717)+Math.imul(trip().i+1,39551)+Math.imul(trip().d+1,91781)+p.seed
const ringSite=()=>expedition()?floorPlan.arena:20
function planRooms(){
  let R=seed(planSeed()),style=(zone*2+trip().i*3+trip().d)%styles.length
  const soft=zone===0&&trip().d<2&&trip().i<2
  const cols=soft||[0,2,5].includes(style)?5:7,rows=soft||[1,2,3,7].includes(style)?5:6
  const mid=cols>>1,start=(rows-1)*cols+mid,center=(rows>>1)*cols+mid
  const count=cols*rows,sx=cols===5?340:248,sy=rows===5?272:220
  const roomRadius=cols===5&&rows===5?118:rows===6?92:101
  const at=(x,y)=>x+y*cols
  let halls=[],used=new Set()
  nodes=[];links=[];wards=[]
  // Jitter is applied on the short side of the hallway. Entrances remain centred.
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    let i=at(x,y),wide=R()<.28
    let jx=(Math.floor(R()*5)-2)*4,jy=(Math.floor(R()*5)-2)*4
    if(x===mid&&[mid,start,center].includes(i))jx=jy=0
    nodes.push({x:900+(x-mid)*sx+jx,y:536+y*sy+jy,r:roomRadius+(wide?4:-4),shape:Math.floor(R()*8)})
    const edge=(dx,dy)=>{
      let k=at(x+dx,y+dy)
      let weight=R(),wall=Math.max(Math.abs(x-mid),Math.abs(y-(rows-1)/2))
      if(style===0&&dy&&y===(rows>>1)-1&&!([1,cols-2].includes(x)))weight+=6
      if(style===1&&wall===Math.max(Math.abs(x+dx-mid),Math.abs(y+dy-(rows-1)/2)))weight-=2
      if(style===2&&(dx||x===mid))weight-=.74
      if(style===3&&dx===1&&x%2===0)weight-=.75
      if(style===4&&dy&&(x===1||x===cols-2))weight-=3
      if(style===5&&dy===1&&x!==(y%2?0:cols-1))weight+=5
      if(style===7&&(dy?x:y)%2===0)weight-=1
      halls.push({a:i,b:k,weight})
    }
    if(x<cols-1)edge(1,0)
    if(y<rows-1)edge(0,1)
  }
  const component=nodes.map((_,i)=>i)
  const root=i=>{while(i!==component[i])i=component[i];return i}
  function connect(a,b){links.push([a,b]);used.add(a*count+b)}
  halls.sort((a,b)=>a.weight-b.weight)
  for(let {a,b} of halls)if(root(a)!==root(b)){connect(a,b);component[root(a)]=root(b)}
  // Crossings and a few shortcuts keep the longer roads from reducing to a single corridor.
  let extra=[.23,.14,.24,.31,.29,.12,.08,.54][style]
  for(let {a,b,weight} of halls)if(!used.has(a*count+b)&&weight<4&&R()<extra)connect(a,b)
  if(style===5)for(let y=0;y<rows-1;y+=2)connect(at(mid,y),at(mid,y+1))
  const arena=nodes.length
  nodes.push({x:900,y:212,r:178,shape:0});links.push([mid,arena])
  let names=['Pilgrim’s Step','The Crossing','Northwatch']
  fires=[start,center,mid].map((i,j)=>({...nodes[i],i,name:names[j]}))
  const freeRooms=nodes.slice(0,arena).map((_,i)=>i).filter(i=>!fires.some(a=>a.i===i))
  let rest=freeRooms.slice()
  for(let j=rest.length-1;j>0;j--){let k=Math.floor(R()*(j+1));[rest[j],rest[k]]=[rest[k],rest[j]]}
  floorPlan={style,cols,rows,arena,start,center,mid,freeRooms,rest}
  planMission()
}
function buildExpedition(){
  planRooms()
  let R=seed(planSeed()+9221),style=floorPlan.style
  let [tile,color,voidColor]=stone[tz()]
  const flavor=(trip().d+trip().i)%3
  if(flavor===1)tile=['#4b3438','#2e4155','#424933','#4a3750','#4f3832','#303154'][tz()]
  if(flavor===2)tile=['#57473b','#345255','#2b463d','#3a4058','#454341','#482839'][tz()]
  accent=color;ground.fill(0)
  rect(0,0,size,size,voidColor)
  for(let j=0;j<3900;j++){
    let x=R()*size,y=R()*size,h=14+R()*38
    if(zone===2){pine(x,y,h,'#0e1920');pine(x,y-5,h*.72,'#20352f')}
    else if(zone===1||style===0)rect(x,y,4+R()*33,1,color+(j%8?'22':'53'))
    else if(zone===3)poly('#9f79df38',x,y,x+7,y-h,x+15,y-4)
    else if(zone===5){rect(x,y,1,1,'#ecd4ff90');if(j%29===0)glow(x,y,15,'#9762e529')}
    else{rect(x,y,h,3,'#110f1848');rect(x,y,h*.82,1,color+'22')}
  }
  function fill(x,y,w,h,val){
    let u=x>>2,v=x+w>>2
    for(let j=y>>2;j<(y+h)>>2;j++)ground.fill(val,j*N+u,j*N+v)
  }
  for(let [i,j] of links){
    let a=nodes[i],b=nodes[j],r=j===floorPlan.arena?32:style===5?24:24+Math.floor(R()*3)*4
    // Carve the whole span, including the offset of jittered rooms.
    fill(Math.min(a.x,b.x)-r,Math.min(a.y,b.y)-r,Math.abs(b.x-a.x)+2*r,Math.abs(b.y-a.y)+2*r,1)
  }
  const walls=[]
  function block(x,y,w,h){fill(x-w/2,y-h/2,w,h,0);walls.push([x-w/2,y-h/2,w,h])}
  for(let [i,{x,y,r,shape}] of nodes.entries()){
    if(fires.some(a=>a.i===i))shape=0
    for(let j=-r;j<=r;j+=4){
      let v=Math.abs(j),width=r
      if(shape===0||shape===7)width=Math.floor(Math.sqrt(Math.max(0,r*r-v*v))/4)*4
      if(shape===1||shape===5)width=Math.min(r,r*1.52-v)
      if(shape===2||shape===6)width=v>r*.57?r*.57:r
      if(shape===4)width=v>r*.77?r*.73:r
      if(width>0)fill(x-width,y+j,width*2,4,2)
    }
    if(i===floorPlan.arena)continue
    for(let dx of [-1,1])for(let dy of [-1,1]){
      const X=x+dx*52,Y=y+dy*52
      switch(shape){
        case 0:block(X,Y,16,16);break
        case 1:block(X,Y,16,40);break
        case 2:block(X,Y,28,28);break
        case 3:block(X,Y,48,16);if(dx===dy)block(X+dx*16,Y-dy*12,16,32);break
        case 4:if(dx!==dy)block(X,Y,16,48);else block(X,Y,48,16);break
        case 5:if(dx===dy){block(X,Y,16,44);block(X,Y,44,16)}break
        case 6:block(X,Y,16,16);if(dx===dy)block(X+dx*24,Y-dy*16,16,24);break
        case 7:if(dx!==dy)block(X,Y,20,20);break
      }
    }
  }
  paintStone(R,tile,color)
  for(let [x,y,w,h] of walls)paintPillar(R,x,y,w,h,tile,color)
  for(let [i,{x,y,r}] of nodes.entries()){
    ctx.save();ctx.translate(x,y)
    let arena=i===floorPlan.arena,radius=arena?139:i===floorPlan.heart?41:30
    ctx.strokeStyle=color+'62'
    for(let d of [radius,radius+4]){ctx.beginPath();ctx.arc(0,0,d,0,Math.PI*2);ctx.stroke()}
    for(let j=0;j<12;j++){
      ctx.rotate(Math.PI/6)
      if(arena){
        glow(0,-radius,28,color+'71')
        poly(color,-4,-radius,0,-radius-10,4,-radius,0,-radius+7)
      }else rect(0,-radius,2,4,color+'77')
    }
    ctx.restore()
    if(!arena&&R()<.45){
      for(let dx of [-1,1]){
        let X=x+dx*35,Y=y-r+12
        if(!walk(X,Y))continue
        rect(X-2,Y-19,4,21,'#282029');glow(X,Y-14,22,color+'53')
        poly(color,X-4,Y-13,X,Y-24,X+4,Y-13)
        rect(X-1,Y-17,2,4,'#ffeac9')
      }
    }
  }
  themeRoads()
}
function paintStone(R,tile,color){
  cliffFaces(tile,color)
  for(let y=0;y<size;y+=4){
    let row=y/4*N
    for(let i=0;i<N;){
      if(!ground[row+i]){i++;continue}
      let j=i
      while(j<N&&ground[row+j])j++
      rect(i*4,y,(j-i)*4,4,tile)
      if(y%12===0)rect(i*4,y,(j-i)*4,1,'#100d1644')
      for(;i<j;i++){
        let x=i*4
        if(!ground[row-N+i]||!ground[row+i-1])rect(x,y,4,4,'#0e0b15a4')
        else if(!ground[row+N+i]||!ground[row+i+1])rect(x,y,4,4,color+'86')
        else {
          if((x+(y%24<12?8:0))%20===0)rect(x,y,1,4,'#100d1638')
          if(R()<.25)rect(x,y,4,4,R()<.5?'#00000012':'#fff7dd0d')
          if(R()<.06)rect(x,y,2,1,color+'56')
        }
      }
    }
  }
}
function paintPillar(R,x,y,w,h,tile,color){
  rect(x+4,y+4,w,h,'#09091866');rect(x,y,w,h,'#171522')
  for(let i=0;i<w;i+=12)for(let j=0;j<h;j+=10){
    let u=Math.min(11,w-i),v=Math.min(9,h-j)
    rect(x+i,y+j-6,u,v,tile);rect(x+i,y+j-6,u,2,color+'80')
  }
  if(R()<.30){
    rect(x+5,y-23,2,20,'#211926')
    poly(color,x+7,y-23,x+18,y-23,x+18,y-8,x+13,y-12,x+7,y-8)
    rect(x+10,y-19,5,1,'#fff6b8')
  }
}

// Objectives use combat and movement only. Every marked encounter is its own checkpoint.
const errands=[
  ['Hunt the captains','Defeat the diamond-marked captain of each patrol. The escort can be evaded.',5],
  ['Relight the road','Visit the numbered braziers in order. Kill the captain and step into the light.',5],
  ['Liberate the district','Defeat the full patrol in every marked room. Stragglers remain visible on the map.',6],
  ['Break the tribute','Pick any marked vaults. Defeat their guards and step on the seal inside.',5],
  ['Survive the watch','Clear each post twice. A reserve patrol arrives after the first falls.',4],
  ['Scatter the levy','Choose your fights. Clear patrols in any of the marked rooms.',8],
  ['Carry the testimony','Slay the keepers and collect their pages. Carry the set back to any flame.',5],
  ['Follow the quarry','Track the captains in sequence. Only the next target is shown.',5],
  ['Silence the chimes','Defeat the chime keepers in any order. Their master waits at the final mark.',5],
  ['Rescue the pilgrims','Clear each patrol and enter the refuge. Return the survivors to any flame.',5],
  ['Keep the vigil','Break the guard, then hold each circle for two seconds. Leaving pauses the vigil.',4],
  ['Open the paired locks','Visit the pairs in order. Within a pair, clear the two squads in either order.',6]
]
const sequences=[
  [0,1,2],[6,4,8],[5,11,7],[3,10,9],[7,2,4],[8,6,0],
  [11,5,10],[9,0,3],[2,8,1],[10,7,5],[1,3,6],[4,9,11]
]
function planMission(){
  const {i,d}=trip(),map=floorPlan,R=seed(planSeed()+742)
  let order=sequences[(zone*5+i*2+Math.floor(d/3)*3)%sequences.length]
  let type=isErrand()?(zone+i+d*3)%errands.length:order[isStory()&&d===1?2:d%3]
  let goal=errands[type][2]+(zone>=2?1:0)+(zone>=4?1:0)
  // The Inner Keep is a shorter gauntlet straight to the keeper.
  if(isStory()&&d===1)goal=Math.max(2,goal-1)
  if(type===11)goal+=goal%2
  if(zone===0&&d===0&&i===0)goal=4
  let count=goal+([3,5].includes(type)?3:0)
  let chosen=[]
  // Spread targets across the graph. Alternating bundles create different journeys.
  for(let id of map.rest)if(chosen.every(k=>D(nodes[k],nodes[id])>306)&&chosen.length<count)chosen.push(id)
  for(let id of map.rest)if(!chosen.includes(id)&&chosen.length<count)chosen.push(id)
  if([1,7,11].includes(type)){
    let last=map.start,remaining=chosen.slice()
    for(let n=0;n<chosen.length;n++){
      remaining.sort((a,b)=>D(nodes[a],nodes[last])-D(nodes[b],nodes[last]))
      last=remaining.splice(n%3===2&&remaining.length>1?1:0,1)[0];chosen[n]=last
    }
  }
  map.type=type;map.goal=goal;map.sites=chosen
  const rest=map.rest.filter(k=>!chosen.includes(k))
  map.heart=chosen.at(-1)
  map.leaf=rest[0];map.treasure=rest[1];map.relic=rest[2]
  map.startAngle=R()*Math.PI*2
  map.vigil=0;map.holding=-1
}
function needReturn(){return [6,9].includes(floorPlan.type)}
function missionLocked(){
  return !current().won&&(current().marks.length<floorPlan.goal||needReturn()&&!current().delivered)
}
function missionPrompt(){
  const m=floorPlan,r=current()
  if(r.marks.length===m.goal&&needReturn()&&!r.delivered)return 'Return to any flame'
  let suffix=r.marks.length+'/'+m.goal
  if(m.type===1||m.type===7)suffix='Next '+(r.marks.length+1)+'/'+m.goal
  if(m.type===11)suffix='Pair '+(1+(r.marks.length>>1))+'/'+m.goal/2
  return errands[m.type][0]+' · '+suffix
}
function validMark(id){
  const {type,sites,goal}=floorPlan,idx=sites.indexOf(id),n=current().marks.length
  if(idx<0||n>=goal||current().marks.includes(id))return false
  if(type===11)return Math.floor(n/2)===Math.floor(idx/2)
  if(type===8)return idx<goal-1||n===goal-1
  if(type===1||type===7)return idx===n
  return true
}
function needsCaptain(){
  return [0,1,6,7,8,10].includes(floorPlan.type)
}
function roomHostile(id){
  const leader=needsCaptain()
  return enemies.some(a=>a.i===id&&a.hp>0&&(!leader||a.ward))
}
function newReserve(id){
  let r=current()
  if(floorPlan.type!==4||r.reserves.includes(id))return false
  r.reserves.push(id)
  for(let a of enemies)if(a.i===id){
    a.x=a.hx;a.y=a.hy;a.hp=a.max=Math.ceil(a.max*.84)
    a.state='recover';a.timer=1.42;a.step=0;a.frozen=0;a.braced=0
    burst(a,accent)
  }
  say('Reinforcements · Clear the second patrol',1.8);tone(140,.7);save()
  return true
}
function missionTick(dt){
  const r=current(),m=floorPlan
  // Each chapter's recording lies on its first floor, which is never folded away.
  // It can still be picked up after the floor is cleared.
  for(const s of unreadRecords())if(D(p,s)<23){
    p.readings.push(s.id);save();tone(620,.45)
    let [title,line]=recordedPage(s.id)
    say(title+' · Added to journal',2.5);doorMessage('“'+line+'”')
    return
  }
  if(r.won)return
  if(missionLocked()){
    if(r.marks.length>=m.goal){
      if(nearby()>=0){r.delivered=true;say('Delivered · '+trialObjective());tone(720,.55);save()}
      return
    }
    for(let id of m.sites){
      if(!validMark(id)||roomHostile(id))continue
      if(newReserve(id))return
      if([1,3,6,9,10].includes(m.type)&&D(p,nodes[id])>(m.type===10?43:32))continue
      if(m.type===10){
        if(m.holding!==id){m.holding=id;m.vigil=0}
        m.vigil+=dt
        if(m.vigil<2)continue
        m.holding=-1
      }
      r.marks.push(id);p.runes+=Math.round(24+lvl()*9)
      burst(nodes[id],accent);tone(620,.46);say(trialObjective(),2.1);save()
    }
  }
  if(!missionLocked()&&!hasBoss()&&D(p,nodes[m.arena])<42)finishTrial()
}
const recordFloor=()=>isStory()&&trip().d===0
function currentReading(){return readingId(zone,trip().i,chapterNo())}
// Golden lecterns along the archive's side gallery, one per chapter of this road.
function recordSites(){
  if(!recordFloor()||!floorPlan)return []
  const n=volumes(trip().i)
  const home=nodes[floorPlan.leaf]
  return Array.from({length:n},(_,c)=>{
    let at=offsetAt(floorPlan.leaf,(c-(n-1)/2)*24,-45)
    // A lectern against a wall slides toward the middle of the room.
    for(let k=1;k<=6&&!free(at.x,at.y);k++)at={x:at.x+(home.x-at.x)*.2,y:at.y+(home.y-at.y)*.2}
    return {...at,id:readingId(zone,trip().i,c)}
  })
}
const unreadRecords=()=>recordSites().filter(s=>!p.readings.includes(s.id))
function offsetAt(id,dx,dy){return trip()?{x:nodes[id].x+dx,y:nodes[id].y+dy}:spot(nodes[id].x+dx,nodes[id].y+dy)}
function recordSite(){return offsetAt(floorPlan.leaf,0,-45)}
function spawnExpedition(spawn,R,types){
  const r=current(),m=floorPlan,{i,d}=trip()
  r.reserves??=[]
  for(let id of m.freeRooms){
    const special=m.sites.includes(id),cleared=r.marks.includes(id)
    let count=special?3+Number(zone>=3&&R()<.52):1+Math.floor(R()*(zone<2?2.7:3))
    if(zone===0&&i===0&&d===0)count=special?2:1+(R()<.4?1:0)
    for(let j=0;j<count;j++){
      const elite=special&&needsCaptain()&&!j
      const type=elite?(R()<.42?'guard':households[tz()][id%2]):types[Math.floor(R()*types.length)]
      if(cleared)continue
      const loc=offsetAt(id,[0,62,-62,0][j],j===3?-62:0)
      spawn(id,type,loc.x,loc.y,elite)
      let a=enemies.at(-1),factor=floorScale(i,d)*(r.reserves.includes(id)?.84:1)
      if(special&&m.type===8&&id===m.heart)factor*=1.33
      if(zone===0&&i===0&&d===0)factor*=.89
      a.hp=a.max=Math.ceil(a.max*factor)
    }
  }
  if(hasBoss()&&!r.won){
    let ring=nodes[m.arena]
    spawn(m.arena,'boss',ring.x,ring.y)
    let a=enemies.at(-1)
    a.rival=isStory()?storyBoss():errandBoss()
    a.max=a.hp=rivalHealth(i,d);a.phase=1
  }
  if(!r.items){
    r.items=m.sites.map((id,j)=>({...offsetAt(id,0,47),item:j%3===0?10:9}))
    // Each new weapon also has a fixed home. Later enemies may drop another copy.
    if(isStory()&&d===1)r.items.push({...offsetAt(m.treasure,-34,0),item:32+tz()*2+i},{...offsetAt(m.treasure,34,0),item:dropForFloor(R)})
    if(isErrand())r.items.push({...offsetAt(m.relic,32,0),item:32+tz()*2+(i%2)})
  }
  loot=r.items;finds=[]
}
function dropForFloor(R){
  const pool=zone===0?[1,2,3,5,6,25,26,27]:[4,6,7,8,27,28,29,30]
  return pool[Math.floor(R()*pool.length)]
}
function drawMission(){
  const r=current(),m=floorPlan
  for(const {x,y} of unreadRecords()){
    glow(x,y,21,'#ffd68872');rect(x-7,y+4,13,3,'#8a6a2e');rect(x-2,y-2,3,7,'#b48a3a')
    rect(x-6,y-9,11,8,'#feebbc');for(let j=0;j<2;j++)rect(x-4,y-7+j*3,7,1,'#975449')
  }
  for(let [j,id] of m.sites.entries()){
    if(r.marks.includes(id)||r.marks.length>=m.goal||m.type===7&&!validMark(id))continue
    let {x,y}=nodes[id]
    if(Math.abs(x-p.x)>W/2+68||Math.abs(y-p.y)>H/2+72)continue
    let active=validMark(id),c=active?'#ffcd70':'#b0a7b3',radius=m.type===10?43:28
    glow(x,y,radius+8,c+'48')
    ctx.lineWidth=1.4;ctx.strokeStyle=c;ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.stroke()
    if(m.type===10&&m.holding===id){ctx.lineWidth=4;ctx.strokeStyle='#89f9e3';ctx.beginPath();ctx.arc(x,y,radius,-Math.PI/2,Math.PI*m.vigil-Math.PI/2);ctx.stroke()}
    label(m.type===11?'Pair '+(1+(j>>1)):String(j+1),x,y+6,15,c)
    if(active&&D(p,nodes[id])<82&&roomHostile(id))label(needsCaptain()?'Defeat captain':'Clear patrol',x,y+radius+13,10)
  }

}
