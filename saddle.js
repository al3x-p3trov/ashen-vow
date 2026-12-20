// Only retain the active ride's patrols. A rest, warp or change of hero resets them.
let patrols=new WeakMap()
function rememberPatrols(){
  for(const a of enemies){
    delete a.aimAt
    if(a.state==='wind'){a.state='recover';a.timer=.5}
  }
  patrols.set(current(),{enemies,ambushes,cachesOnGround})
}
function restorePatrols(){
  const cached=patrols.get(current())
  if(!cached)return
  ;({enemies,ambushes,cachesOnGround}=cached)
  patrols.delete(current())
  settleWorld();livePrepare()
}
let gallop=0,hoofPhase=0,lastHoof=0,saddleLeap=null,springCool=0
const springMaps=new WeakMap()
function resetLeap(){saddleLeap=null;springCool=0}
function spiritSprings(){
  if(!p||trip()||sanctuaryReturn||!nodes||nodes.length<21)return []
  if(springMaps.has(nodes))return springMaps.get(nodes)
  const R=seed(9413+zone*271),out=[]
  const avoiding=(list,dist)=>list&&list.some(a=>a&&D(a,pt)<dist)
  let pt
  for(const [y0,y1] of [[1240,1540],[860,1180],[470,790]]){
    for(let n=0;n<3500;n++){
      const x=Math.round(130+R()*1540),y=Math.round(y0+R()*(y1-y0))
      pt={x,y}
      if(!free(x,y,18))continue
      if(avoiding(fires,135)||avoiding(typeof worldSites!=='undefined'?worldSites:null,95))continue
      if(avoiding(typeof steles!=='undefined'?steles:null,80)||avoiding(typeof traderSpots!=='undefined'?traderSpots:null,80))continue
      if(typeof northGatePlinth!=='undefined'&&D(northGatePlinth,pt)<85)continue
      if(typeof goldSignSpot!=='undefined'&&D(goldSignSpot,pt)<85)continue
      if(avoiding(out,240))continue
      out.push(pt);break
    }
  }
  springMaps.set(nodes,out)
  return out
}
function launchSpring(s,mx,my){
  const base=(mx||my)?Math.atan2(my,mx):p.dir
  for(let d=192;d>=84;d-=12){
    for(const off of [0,.28,-.28,.52,-.52]){
      const ang=base+off,tx=Math.round(p.x+Math.cos(ang)*d),ty=Math.round(p.y+Math.sin(ang)*d)
      if(tx<28||tx>size-28||ty<28||ty>size-28)continue
      if(sealed()&&ty<408&&Math.abs(tx-900)<200)continue
      if(!free(tx,ty,8)||typeof onMesa==='function'&&onMesa({x:tx,y:ty},6))continue
      p.dir=ang;saddleLeap={x0:p.x,y0:p.y,x1:tx,y1:ty,t:0,dur:.44};springCool=.85;firstHint('spring','Spirit-Spring · Ride into it to vault across terrain')
      gallop=1;p.immune=Math.max(p.immune,.55)
      tone(392,.32,'sine',784);burst(p,'#9ef3ff');say('Spirit-spring · Wind leap',1.4)
      return true
    }
  }
  return false
}
function tickSaddle(dt,mx,my){
  springCool=Math.max(0,springCool-dt)
  if(saddleLeap){
    if(!p.riding||mode!=='play'||trip()||sanctuaryReturn){resetLeap();return}
    saddleLeap.t+=dt
    const u=Math.min(1,saddleLeap.t/saddleLeap.dur),e=u*u*(3-2*u)
    p.x=saddleLeap.x0+(saddleLeap.x1-saddleLeap.x0)*e
    p.y=saddleLeap.y0+(saddleLeap.y1-saddleLeap.y0)*e
    hoofPhase+=dt*18
    if(Math.random()<.7)fx.push({x:p.x+(Math.random()*12-6),y:p.y-8,vx:0,vy:14,t:.22,c:'#c9f7ff'})
    if(u>=1){
      p.x=saddleLeap.x1;p.y=saddleLeap.y1;saddleLeap=null
      burst(p,'#cfac78');note(92,.09,'triangle',48,.05)
    }
    return
  }
  if(!p.riding||trip()||sanctuaryReturn)return
  if(springCool<=0&&p.moving){
    const s=spiritSprings().find(s=>D(p,s)<24)
    if(s&&launchSpring(s,mx,my))return
  }
  fires.forEach((a,i)=>{
    if(!current().lit.includes(i)&&D(p,a)<34){
      current().lit.push(i);fire=i;current().lastFire=i;p.homeZone=zone;p.homeFire=i
      if(p.flasks<p.capacity)p.flasks++
      chime(392);burst(a,'#ffb357');say(a.name+' kindled · Checkpoint set',2.4);save()
    }
  })
  if(typeof atlasRegion==='function'&&atlasRegion()&&typeof steles!=='undefined'){
    for(const s of steles){
      if(!current().stele.includes(s.id)&&D(p,s)<30){
        current().stele.push(s.id);chime(523);tone(330,.5,'sine',660);burst(s,'#ffe2a0');save()
        say('Map charted · '+halfNames[s.id]+' '+realms[zone][0],2.6)
        if(typeof secretRumour==='function'&&secretRumour()&&typeof doorMessage==='function')doorMessage(secretRumour())
      }
    }
  }
}
function drawSprings(){
  if(trip()||sanctuaryReturn)return
  for(const s of spiritSprings()){
    if(Math.abs(s.x-p.x)>W/2+40||Math.abs(s.y-p.y)>H/2+40)continue
    glow(s.x,s.y-4,26,'#8eefff44')
    ctx.save()
    for(let k=0;k<3;k++){
      const phase=(time*1.3+k/3)%1,r=6+phase*20
      ctx.globalAlpha=(1-phase)*.75;ctx.strokeStyle=k%2?'#d6fbff':'#8eefff';ctx.lineWidth=1.4
      ctx.beginPath();ctx.ellipse(s.x,s.y-phase*12,r,r*.42,0,0,Math.PI*2);ctx.stroke()
    }
    ctx.restore()
    if(D(p,s)<145)label('༄',s.x,s.y-18+Math.sin(time*3.2)*2,13,'#d6fbff')
  }
}
function markSprings(mark){
  for(const s of spiritSprings())if(seen(s))mark(s,'#8eefff','༄',15)
}
function saddleToggle(){
  if(duelActive()){say('Defeat the crimson phantom first');return}
  if(mode!=='play')return
  if(p.riding){p.riding=false;gallop=0;resetLeap();return}
  if(sanctuaryReturn||p.lock||p.roll||guarding())return
  if(enemies.some(a=>a.hp>0&&!inactive(a)&&D(a,p)<55&&a.state==='wind')){
    say('Dodge the blow before mounting',1);return
  }
  p.riding=true;gallop=0;hoofPhase=0;lastHoof=0
  tone(655,.14,'sine',970)
  say('Ride · Light to strike · Heavy to dismount',1.8)
}
function rideSpeed(dt){
  if(!p.moving){gallop=0;return 0}
  gallop=Math.min(1,gallop+dt*1.35)
  const pace=p.lock?144:183+gallop*(crafted(7)?123:77)
  return pace*(hasCharm(33)?1.14:1)
}
function hoofbeats(distance){
  if(!distance)return
  hoofPhase+=distance/12
  const beat=Math.floor(hoofPhase/Math.PI)
  if(beat===lastHoof)return
  lastHoof=beat
  note(beat%2?109:82,.083,'triangle',43,.043)
  const inFord=typeof riverFords!=='undefined'&&riverFords.some(f=>D(p,f)<f.r+8)
  const splash=liveFire()<1||inFord
  for(const side of [-1,1]){
    const t=p.dir+side*.4
    fx.push({x:p.x-12*Math.cos(t),y:p.y-9*Math.sin(t),vx:-22*Math.cos(t),vy:-21-9*Math.sin(t),t:.22,c:inFord?'#8beeff':splash?'#acd6dd':'#cfac78'})
  }
}
function saddleLift(){
  const arc=saddleLeap?Math.round(Math.sin(Math.PI*Math.min(1,saddleLeap.t/saddleLeap.dur))*42):0
  return 15+Math.round(1.7*Math.sin(hoofPhase))+arc
}
function drawSteed(a){
  const d=Math.cos(a.dir)<0?-1:1,coat='#945641',mane='#261d29',gold='#ecb861'
  const t=hoofPhase,run=a.moving?1:0
  ctx.save();ctx.translate(Math.round(a.x),Math.round(a.y));ctx.scale(d,1)
  shadow(0,1,saddleLeap?14:21)
  function legs(side){
    for(let i of [-1,1]){
      const b=t+side*2.7+i*.52,k=run*Math.sin(b)*8,lift=run*Math.max(0,Math.cos(b))*6
      const x=12*i+side*2,h=x+k,j=x+k*.5-i*3
      poly(side<0?'#372530':'#653628',x-3,-14,x+3,-14,j+2,-7-lift*.5,h+2,-lift,h-1,-lift,j-2,-7-lift*.5)
      rect(h-2,-lift-2,5,3,mane)
    }
  }
  legs(-1)
  const swish=run*Math.sin(t)*3+Math.sin(time*4)
  poly(mane,-12,-17,-23,-17,-32,-11+swish,-25,-12+swish,-29,-6+swish,-20,-9,-14,-13)
  legs(1)
  ctx.translate(0,15-saddleLift())
  poly(coat,-18,-12,-15,-19,-10,-20,8,-18,14,-28,20,-28,15,-9,6,-6,-10,-7)
  poly('#bd7950',-16,-16,-13,-19,-6,-18,-14,-14)
  poly(mane,5,-18,9,-25,14,-29,15,-34,18,-28,14,-26,11,-18,8,-14)
  poly(coat,13,-25,19,-31,20,-27,28,-20,25,-15,17,-20)
  poly('#ead6ac',18,-27,21,-25,26,-18,24,-17)
  rect(19,-25,2,2,mane);rect(24,-19,4,3,mane)
  poly(gold,21,-17,24,-21,25,-20,22,-16,3,-15,3,-16)
  rect(-10,-19,17,9,dyes[p.dye]||'#984031');rect(-10,-11,17,1,gold)
  rect(-8,-20,15,4,mane);rect(-14,-17,6,6,'#55302a');rect(-12,-15,2,2,gold)
  ctx.restore()
}
