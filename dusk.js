// The two mine routes, two catacombs and two grottos in each realm share
// the same floor plans as existing saves. Only the harvest mask is saved.
const dungeonType=i=>i<2||i===9?-1:i>=8?2:(i-2)%3
const dungeonLabels=['Crystal mine · Smithing stones','Root catacomb · Spirits & charms','Traveller grotto · Blueprints']
const duskCache=new WeakMap()
function duskSites(){
  const inside=trip(),type=inside?dungeonType(inside.i):-1
  if(sanctuaryReturn||(inside?type===-1:!p.night))return []
  if(duskCache.has(nodes))return duskCache.get(nodes)
  const sites=[]
  function add(x,y){
    const q=nearFree(x,y,9)
    if(q.y<445||!free(q.x,q.y)||nearGrace(q,85)||sites.some(s=>D(s,q)<88))return
    sites.push({...q,type,k:sites.length})
  }
  if(!inside){
    for(let i=0;i<riverPts.length&&sites.length<2;i+=5){
      const a=riverPts[i]
      add(a.x,a.y+a.w+20)
    }
  }
  // Walk the anchors with a coprime stride, spreading the finds around.
  const count=inside?type===0?5:3:4
  for(let i=0;i<20&&sites.length<count;i++){
    const a=nodes[(i*7+zone+4)%20]
    add(a.x+(i%2?-36:36),a.y+27)
  }
  duskCache.set(nodes,sites)
  return sites
}
function dungeonPrize(i){
  const type=dungeonType(i)
  if(type<0)return ''
  prepareSmithing();prepareGoods()
  const tier=Math.min(4,stoneTiers[zone][1])
  if(type===0){
    const bearing=grantBearing(Math.floor(tz()/2)+(i===5?3:0))
    if(bearing)return bearing
    const amount=420+150*tz()
    p.runes+=amount
    return giveStone(i===5?'somber':'stones',tier,3)+' · +'+amount+' runes'
  }
  if(type===1){
    p.tears++
    const id=6+(tz()+Number(i===6))%4
    let reward=grantStoryCharm(i===3?30:34)
    if(!p.spirits.includes(id)){p.spirits.push(id);reward+=' · '+spiritEchoes[id][0]}
    if(!reward){p.dew+=3;reward=' · +3 spirit-dew'}
    return reward+' · +1 silver tear'
  }
  const good=5+tz()%3,amount=390+110*tz()
  p.goods[good]+=8;p.runes+=amount
  const spell=i===7||i===11,tab=spell?2:0
  const id=spell?12+tz():i===8?30+tz()%3:24+tz()
  const name=spell?spells[id]:weapons[id][0]
  let reward=keepsakeReward(i>=10?i-10:i%3)
  if(!p.owned[tab].includes(id)){
    p.owned[tab].push(id);reward+=' · Blueprint learned · '+name
  }else reward+=giveStone('somber',tier)
  return reward+' · +8 '+goodNames[good]+' · +'+amount+' runes'
}
const hunterIndex=()=>[1,1,2,2,3,4,0,4,0,0][zone]
function hunterCamp(s){
  if(!p?.night||trip()||sanctuaryReturn)return false
  const id=hunterIndex()
  return !!id&&!(p.hunters&1<<(id-1))&&s===traderSpots[0]
}
function duskFoe(at,hunter){
  const a=wildFoe(hunter?'guard':'bat',at.x,at.y)
  a.max=a.hp=Math.round((hunter?1100:455)*(1+lvl()*.78)*ngHealthMult())
  a.threat=hunter?1.55:1.28
  if(hunter){a.hunter=hunter;a.big=true}
  else a.deathBird=true
  enemies.push(a)
  return a
}
function duskMove(a){
  const moves=a.hunter?['leap','spin','cross','slam']:a.deathBird?['fan','leap','retreat']:['rush','spin','lance','ebb']
  return moves[a.step%moves.length]
}
const nightVow=battleVows.push(['Midnight ride','Gain a second of invulnerability and loose five seeking blades.', 'Night outrider'])-1
function castNightVow(){
  p.cooldown=19;p.immune=Math.max(1,p.immune);p.lock=.24;p.action='art'
  const foe=enemies.filter(a=>a.hp>0&&!inactive(a)&&sight(p,a)&&D(p,a)<200).sort((a,b)=>D(a,p)-D(b,p))[0]
  if(foe)p.dir=angle(p,foe)
  volley(p.dir,5,.24,damage()*.96,238,1)
  burst(p,'#d7c6ff');chime(330)
  return true
}
function duskSpoils(a){
  if(a.hunter){
    const id=a.hunter-1
    if(p.hunters&1<<id)return ''
    p.hunters=(p.hunters||0)|1<<id
    let reward=grantBearing(6+id)
    if(!p.armors.includes(14)){p.armors.push(14);reward+=' · '+vestments[14][0]}
    if(p.hunters===15&&!p.owned[0].includes(34)){p.owned[0].push(34);reward+=' · '+weapons[34][0]}
    doorMessage('Bell hunter fallen'+reward)
    return reward
  }
  if(a.nightWarden){
    let reward=grantStoryCharm(33)
    if(!p.vows.includes(nightVow)){p.vows.push(nightVow);reward+=' · '+battleVows[nightVow][0]}
    return reward
  }
  if(a.deathBird&&!current().birdSlain){
    current().birdSlain=true
    let reward=giveStone('somber',stoneTiers[zone][0])
    for(const id of [12,8])if(!p.owned[2].includes(id)){p.owned[2].push(id);reward+=' · '+spells[id]}
    return reward
  }
  return ''
}
function tickDusk(){
  if(mode!=='play'||sanctuaryReturn)return
  const sites=duskSites(),r=current(),key=trip()?'harvest':'moonPick'
  for(const s of sites){
    if((r[key]&1<<s.k)||D(s,p)>18)continue
    r[key]=(r[key]||0)|1<<s.k
    let reward
    if(s.type===0)reward='Vein'+giveStone(s.k%3===1?'somber':'stones',stoneTiers[zone][0])
    else if(s.type===2){prepareGoods();p.goods[5]++;reward='+1 '+goodNames[5]}
    else{p.dew=(p.dew||0)+1;reward='Ghost-glovewort · +1 spirit-dew'}
    tone(688,.3);burst(s,'#a1ebff');say(reward,2);save()
  }
  if(!p.night||trip()||activeBoss()||enemies.length>=170)return
  const camp=traderSpots[0]
  if(camp&&hunterCamp(camp)&&D(p,camp)<180&&!enemies.some(a=>a.hunter)){
    duskFoe(camp,hunterIndex());tone(120,.6);say('A bell hunter guards the camp',2)
  }
  const grave=sites.at(-1)
  if(grave&&!r.birdSlain&&D(p,grave)<170&&!enemies.some(a=>a.deathBird))duskFoe(grave,0)
}
function drawDusk(){
  if(sanctuaryReturn)return
  if(!trip()){
    for(const s of worldSites)if(D(s,p)<135)label(s.i<2?'Story castle · 2 floors':dungeonLabels[dungeonType(s.i)],s.x,s.y-59,9,'#ffe8ae')
    if(!p.night)return
  }
  const key=trip()?'harvest':'moonPick'
  for(const {x,y,k,type} of duskSites()){
    if(Math.abs(x-p.x)>W/2+40||Math.abs(y-p.y)>H/2+50)continue
    const taken=current()[key]&1<<k
    shadow(x,y+1,17)
    if(type===0){
      const c=taken?'#58505c':k%3===1?'#8ce9ff':'#ffb750'
      if(!taken)glow(x,y-8,28,c+'88')
      for(let j=-1;j<2;j++){
        const u=x+j*8,v=y-(taken?5:24-6*Math.abs(j))
        poly(c,u-5,y,u+4*j,v,u+5,y)
        poly('#19182e80',u+4*j,v,u+5,y,u,y)
      }
    }else if(type===2){
      disk(x,y,20,'#174057')
      for(let j=-2;j<=2;j++)rect(x-12,y+j*6,24,5,'#865036')
      rect(x-10,y-20,2,21,'#2d2028')
      if(!taken){glow(x-10,y-20,32,'#ffd076aa');rect(x-13,y-23,8,7,'#ffc767')}
    }else{
      rect(x-6,y-19,13,19,'#69665b');rect(x-6,y-19,13,3,'#9b9d7c')
      for(let j=-1;j<=1;j++)poly('#344529',x+j*5,y-20,x+j*4+8,y-7,x+j*14,y+3,x+j*5,y-5)
      if(!taken){
        glow(x,y-7,35,'#63beff99')
        for(let j=-2;j<=2;j++)disk(x+j*5,y-8+Math.sin(j+time*3)*3,2,'#ceffff')
      }
    }
  }
}
function duskSkin(a){
  if(!a.deathBird&&!a.hunter&&!a.nightWarden)return false
  const light=a.flash>0?'#ffffff':a.hunter?'#ff3e53':'#b0c9ff'
  if(a.deathBird){
    const flap=Math.sin(time*8)*10
    glow(0,-17,30,'#888cff66')
    for(let s of [-1,1])poly('#8d98bf',0,-14,22*s,-30+flap,18*s,-11+flap,12*s,-19+flap,9*s,-9,4*s,-14)
    poly('#24314d',-7,-19,1,-1,8,-21)
    disk(4,-21,6,light);poly('#e8c788',7,-23,14,-20,7,-17)
    return true
  }
  if(a.nightWarden){
    const gait=a.moving?Math.sin(time*16)*5:0
    for(let i of [-13,-8,8,13]){
      const step=Math.sign(i)*(i%2?gait:-gait)
      poly('#1a1522',i-2,-12,i+3,-12,i+step+2,1,i+step-1,1)
      rect(i+step-1,-1,4,2,light)
    }
    poly('#161324',-25,-4,-18,-17,9,-16,16,-28,25,-20,22,-16,18,-17,12,-7,-13,-7,-15,-13)
    rect(-12,-16,22,6,'#323044');rect(-12,-11,22,1,light)
    rect(17,-23,3,2,light)
    ctx.translate(0,-13)
  }
  poly('#17131e',-5,-23,-16,0,6,-3,8,-19)
  rect(-7,-18,14,13,'#363348');rect(-6,-26,13,10,'#191720')
  rect(-3,-23,10,2,light);rect(-9,-16,18,2,light)
  const t=a.state==='wind'?-1.35:a.swing>0?.4:-.65
  ctx.save();ctx.translate(6,-10);ctx.rotate(t)
  const n=a.hunter&&a.state==='wind'?23:0
  if(n){glow(n,-3,24,'#fb303073');rect(0,0,n,1,light)}
  rect(n,-2,31,5,light);rect(n+3,-1,23,2,'#352438');rect(n,-6,3,13,'#dfba71')
  ctx.restore()
  return true
}
