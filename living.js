// Only the active overworld keeps a running simulation. Saved enemies carry a
// small route identifier, never references to another enemy or to terrain.
let life=null
const roadEvents=['Caravan under attack','Burning camp','Lost traveller','Beast hunt']
function livingRealm(){return p&&!trip()&&!sanctuaryReturn}
function liveSight(){return livingRealm()&&life?.weather===1?.59:1}
function liveFire(){return livingRealm()&&life?.weather===2?.35:1}

function liveRoads(){
  const avoid=[...fires,...worldSites,...traderSpots]
  const result=[]
  for(const line of roadLines){
    let span=[]
    function finish(){
      if(span.length>=17)result.push(span)
      span=[]
    }
    for(const q of line){
      if(q.y<500||!free(q.x,q.y,10)||fires.some(s=>D(s,q)<155)||avoid.some(s=>D(s,q)<96))finish()
      else span.push(q)
    }
    finish()
  }
  return result.sort((a,b)=>b.length-a.length)
}

// Camps change once per victory, including a return from a cached realm.
function liveCamps(){
  if(!current().won||!traderSpots.length||traderSpots[0].moved)return
  for(const s of traderSpots){
    let best=null,score=0
    for(const line of roadLines)for(let k=4;k<line.length;k+=8){
      const q=line[k],pt={x:q.x-q.w-15,y:q.y}
      const d=D(s,pt)
      if(d<score||pt.y<490||!free(pt.x,pt.y,17))continue
      if(fires.some(a=>D(a,pt)<110)||worldSites.some(a=>D(a,pt)<110)||
        traderSpots.some(a=>D(a,pt)<240)||nodes.some(a=>D(a,pt)<75))continue
      best=pt;score=d
    }
    if(best)Object.assign(s,best,{moved:true})
  }
}

function livePrepare(){
  life=null
  if(!livingRealm())return
  liveCamps()
  const r=current(),R=seed(p.seed+81259*zone+117)
  const routes=liveRoads()
  if(!routes.length)return
  life={realm:r,actors:enemies,traders:traderSpots,routes,patrol:[],herd:[],
    weather:0,band:-1,check:0,beat:0,elapsed:0,next:8+R()*14}
  if(!Number.isInteger(r.tales)||r.tales<0||r.tales>15)r.tales=0
  const e=r.tale
  if(e&&(!Number.isInteger(e.kind)||!roadEvents[e.kind]||!Number.isFinite(e.x)||!Number.isFinite(e.y)||
    !free(e.x,e.y)||r.tales&(1<<e.kind)))delete r.tale
  // Herds head for grass away from doors. They never enter targeting or combat.
  for(let n=0;n<5;n++){
    const line=routes[Math.floor(R()*routes.length)],c=line[line.length>>1]
    for(let j=0;j<3;j++){
      const at=nearFree(c.x+R()*82-41,c.y+R()*74-37)
      life.herd.push({...at,home:c,dir:R()*6.28,turn:R()*6,stag:!j,phase:R()*6})
    }
  }
  const span=routes[0]
  // Two rival bands travel opposite ways on the same road. Keep them out of
  // quest groups, so no distant skirmish can earn a seal or clear a chamber.
  if(!enemies.some(a=>a.march)&&enemies.length<154){
    for(let j=0;j<4;j++){
      const side=j<2?1:-1,k=side===1?j*4:span.length-1-(j-2)*4
      const a=tuneFoe(wildFoe(['soldier','lancer','wolf','hound'][j],span[k].x,span[k].y))
      Object.assign(a,{march:side,cursor:k,heading:side,wild:1})
      enemies.push(a)
    }
    const den=routes[1]||span
    for(let i=0;i<(p.night?3:2);i++){
      const q=den[(den.length>>1)-3+i*3]
      const a=tuneFoe(wildFoe(i===2?'bat':'wolf',q.x,q.y))
      Object.assign(a,{denWolf:i!==2,nocturnal:i===2,wild:1})
      enemies.push(a)
    }
  }
  life.patrol=enemies.filter(a=>a.march||a.denWolf)
  if(r.tale)liveRaid(r.tale)
}

function liveRaid(e){
  if(e.kind!==0&&e.kind!==3||enemies.some(a=>a.raid===e.kind+1)||enemies.length>=169)return
  const pack=e.kind===0?['duelist','archer']:['ogre']
  pack.forEach((kind,i)=>{
    const q=nearFree(e.x+(i?32:-32),e.y-16)
    const a=tuneFoe(wildFoe(kind,q.x,q.y))
    a.raid=e.kind+1;a.wild=1
    if(kind==='ogre'){a.affix='Frenzied';a.max=a.hp=Math.ceil(a.max*1.35)}
    enemies.push(a)
  })
}
function liveStart(kind,at){
  const r=current()
  if(r.tale||r.tales&(1<<kind)||!free(at.x,at.y)||enemies.length>=169)return false
  r.tale={kind,x:at.x,y:at.y}
  liveRaid(r.tale);save();say(roadEvents[kind]+' · Follow the pennant',3)
  return true
}
function liveAction(){
  if(!livingRealm()||!life||current()!==life.realm)return null
  const e=current().tale
  if(!e||D(p,e)>42)return null
  const danger=()=>enemies.some(a=>a.raid===e.kind+1&&a.hp>0)
  const prompt=danger()?'⚔ Clear the attackers':['Help the caravan','Douse the fire','Show the way','Claim bounty'][e.kind]
  return {x:e.x,y:e.y,prompt,act(){
    if(!livingRealm()||current().tale!==e||D(p,e)>42)return
    if(danger()){say('The attackers are still nearby');return}
    const r=current(),mask=1<<e.kind
    if(r.tales&mask)return
    r.tales|=mask;delete r.tale
    const prize=Math.round(80+45*lvl())
    p.runes+=prize
    const mat=(zone+e.kind)%6
    p.stock[mat]+=2
    life.next=85+Math.random()*65
    burst(e,'#faca8c');tone(692,.4);save()
    dialog(roadEvents[e.kind],'<p>'+[
      'The cart rolls on. A merchant presses a warm coin into your palm.',
      'You smother the last flames. A family comes out of hiding.',
      'You trace the road in the dust. The traveller leaves a small parcel behind.',
      'The shepherd counts her flock again. This time every head is there.'
    ][e.kind]+'</p><p>+'+prize+' runes · +2 '+material[mat]+'</p>',[['Continue',play]])
  }}
}

function liveBrain(a,dt){
  if(!life||!livingRealm()||life.actors!==enemies)return false
  if(a.denWolf&&!p.night&&!a.awake){
    if(a.hp<a.max||D(a,p)<(inStealthBrush()?20:52))a.awake=1
    else return true
  }
  if(!a.march||a.state!=='patrol'||a.frozen>0||a.openRiposte>0)return false
  if(D(a,p)<(inStealthBrush()?48:121)*liveSight()||a.hp<a.max&&D(a,p)<165||allyUnit&&D(a,allyUnit)<95)return false
  return true // Movement runs on the slower population clock.
}
function liveMarch(a,dt){
  if(a.hp<=0||!a.march||!liveBrain(a,dt))return
  let foe=null,range=106
  for(const b of life.patrol){
    if(b.march!==-a.march||b.hp<=0||D(a,b)>=range||!sight(a,b))continue
    foe=b;range=D(a,b)
  }
  const line=life.routes[0]
  if(!Number.isInteger(a.cursor)||!line[a.cursor])a.cursor=0
  if(a.heading!==-1&&a.heading!==1)a.heading=1
  a.clash=Math.max(0,(a.clash||0)-dt)
  const target=foe||line[a.cursor]
  a.dir=angle(a,target);a.moving=true
  if(foe&&range<34){
    a.moving=false
    if(!a.clash){
      a.clash=1.6;a.swing=.18;foe.flash=.14
      foe.hp=Math.max(0,foe.hp-Math.ceil(foe.max*.14))
      if(D(p,foe)<200)burst(foe,'#e39162')
    }
  }else if(!foe&&D(a,target)<7){
    if(!line[a.cursor+a.heading])a.heading*=-1
    a.cursor+=a.heading
  }else{
    const speed=(foe?47:27)*dt
    move(a,Math.cos(a.dir)*speed,Math.sin(a.dir)*speed)
    a.hx=a.x;a.hy=a.y
  }
}

function liveTick(dt){
  if(!livingRealm())return
  if(!life||life.realm!==current()||life.actors!==enemies)livePrepare()
  if(!life)return
  life.elapsed+=dt
  if(life.elapsed<.10)return
  const step=Math.min(life.elapsed,.16)
  life.elapsed=0
  if(life.traders!==traderSpots||current().won&&!traderSpots[0]?.moved){
    liveCamps();life.traders=traderSpots
  }
  for(const a of life.patrol)liveMarch(a,step)
  for(const a of life.herd){
    const d=D(a,p)
    if(d>365)continue
    a.turn-=step
    if(d<64){a.dir=angle(p,a);a.turn=.8}
    else if(a.turn<=0){a.dir=D(a,a.home)>84?angle(a,a.home):Math.random()*6.28;a.turn=2+Math.random()*4}
    const v=step*(d<64?67:a.turn<1?14:0)
    if(v)move(a,v*Math.cos(a.dir),v*Math.sin(a.dir))
  }
  const r=current()
  // Clear intervals at the flame and arenas. The same saved play clock gives
  // the same weather on Continue and advances only during gameplay.
  const weather=p.y<445||nearby()>=0?0:((Math.floor((p.seconds||0)/55)+zone+bandOf(p.y))%4)
  const kind=weather===3?0:weather
  if(kind!==life.weather){
    life.weather=kind
    if(kind)say(kind===1?'Fog · Shorter sight':'Rain · Fire weakened',1.8)
  }
  if(r.encounter||r.tale||r.tales===15||p.y<480||nearby()>=0)return
  life.next-=step
  if(life.next>0)return
  life.next=4
  const spots=[]
  for(const line of life.routes){
    const q=line[line.length>>1],d=D(q,p)
    if(d>115&&d<345&&free(q.x,q.y,14)&&fires.every(f=>D(q,f)>175))spots.push(q)
  }
  if(!spots.length)return
  const types=[0,1,2,3].filter(k=>!(r.tales&(1<<k)))
  liveStart(types[Math.floor(Math.random()*types.length)],spots[Math.floor(Math.random()*spots.length)])
}

function liveDraw(){
  if(!livingRealm()||!life||life.realm!==current())return
  for(const a of life.herd){
    if(Math.abs(a.x-p.x)>W/2+20||Math.abs(a.y-p.y)>185)continue
    const graze=a.turn>1&&D(a,p)>65
    ctx.save();ctx.translate(a.x,a.y);ctx.scale(Math.cos(a.dir)<0?-1:1,1)
    shadow(0,0,9)
    const coat=a.stag?'#c08856':'#ecc8a1',nod=graze?6+Math.sin(time*3+a.phase):0
    for(const x of [-6,-4,4,6])rect(x,-7,1,7,'#724126')
    rect(-7,-12,14,7,coat);rect(-9,-12,3,4,'#ffe9ba')
    rect(5,-16+nod,5,8,coat);rect(6,-18+nod,7,5,coat);rect(9,-17+nod,2,2,'#241a25')
    if(a.stag){rect(6,-24+nod,1,7,'#ffe495');rect(3,-22+nod,4,1,'#ffe495')}
    ctx.restore()
  }
  for(const a of life.patrol)if(a.hp>0&&D(p,a)<230){
    if(a.denWolf&&!a.awake&&!p.night)label('z Z',a.x,a.y-29,9,'#a8c9ff')
    if(a.march)label('◆',a.x,a.y-37,8,a.march>0?'#62dbee':'#ff856a')
  }
  const e=current().tale
  if(e){
    const {x,y,kind}=e
    if(Math.abs(p.x-x)>W/2-26||Math.abs(p.y-y)>112){
      let t=angle(p,e);label('⚑',p.x+Math.cos(t)*109,p.y+Math.sin(t)*91,17,'#ffb753')
    }else{
      shadow(x,y,18);rect(x-14,y-36,2,36,'#986647')
      poly('#ffb753',x-12,y-36,x+4,y-31,x-12,y-25)
      if(kind===0){
        rect(x-7,y-14,24,10,'#915534')
        disk(x-4,y-3,5,'#2d1f24');disk(x+14,y-3,5,'#2d1f24')
        poly('#dbb08b',x-9,y-14,x-2,y-22,x+13,y-22,x+19,y-14)
      }else if(kind===1){
        glow(x,y-8,43,'#ff7c37aa')
        for(let i=-6;i<=6;i+=3)poly(i%2?'#ffcd51':'#ff6732',x+i-4,y,x+i,y-19-6*Math.sin(time*8+i),x+i+4,y)
      }else if(kind===2){rect(x-4,y-16,9,16,'#82909b');disk(x,y-20,5,'#eec7a1')}
      else{rect(x-7,y-18,15,12,'#ebc488');rect(x-1,y-6,3,6,'#a2764c')}
      label(roadEvents[kind],x,y-44,10,'#ffd48a')
    }
  }
  const left=p.x-W/2,top=p.y-H*.54
  if(life.weather===1){
    rect(left,top,W,H,'#bbc7db23')
    for(let i=0;i<4;i++)glow(left+((i*179+time*11)%(W+200))-100,top+38+i*63,124,'#c7e4f82a')
  }else if(life.weather===2){
    for(let i=0;i<58;i++){
      const x=left+(i*107+time*29)%W,y=top+(i*67+time*240)%H
      rect(x,y,1,6,'#9bdbff6b')
    }
  }
}
