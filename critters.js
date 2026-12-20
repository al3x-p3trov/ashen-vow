// Calm life: animals to hunt and herbs to gather. They live outside the enemy list,
// so they never count for objectives, block doors or draw auto-aim away from a foe.
const wildNames=['Lean meat','Pale pinion','Green shell','Glow fur','Tusk','Slumber moss','Moon lily']
const wildPrice=[14,12,16,18,20,25,60]
const animalBook={stag:{drop:0,runes:30,speed:74},heron:{drop:1,runes:20,speed:82,water:true},tortoise:{drop:2,runes:25,speed:14,water:true},
  hare:{drop:3,runes:18,speed:104},boar:{drop:4,runes:35,speed:58,extra:0}}
let critters=[]
function prepareWild(){if(p){p.wild??=[0,0,0,0,0,0,0]}}
function addCritter(c){critters.push(c);return c}
function critterSpot(R,water){
  let fallback=null
  for(let n=0;n<400;n++){
    const q={x:Math.round(120+R()*1560),y:Math.round(440+R()*1240)}
    if(!free(q.x,q.y,10)||fires.some(f=>D(f,q)<170)||typeof onMesa==='function'&&onMesa(q))continue
    fallback??=q
    if(!water||n>250)return q
    if([[34,0],[-34,0],[0,34],[0,-34]].some(([dx,dy])=>!walk(q.x+dx,q.y+dy)))return q
  }
  return fallback
}
function spawnCritters(){
  critters=[]
  if(!p||trip()||sanctuaryReturn)return
  prepareWild()
  const R=seed(40009+zone*97+(p.seed||1)%883)
  for(const kind of Object.keys(animalBook))for(let n=0;n<2;n++){
    const at=critterSpot(R,animalBook[kind].water)
    if(at)addCritter({...at,kind,dir:R()*6,wander:R()*3,hp:1})
  }
  for(const [drop,count] of [[5,4],[6,2]])for(let n=0;n<count;n++){
    const at=critterSpot(R,false)
    if(at)addCritter({...at,kind:'herb',plant:true,drop})
  }
}
const herbAwake=c=>c.drop!==6||p.night
function takeCritter(c){
  const i=critters.indexOf(c);if(i<0)return
  critters.splice(i,1);prepareWild()
  if(c.onTake)return c.onTake(c)
  if(c.plant){p.wild[c.drop]++;say('+1 '+wildNames[c.drop],1.2);tone(520,.2);save();return}
  const b=animalBook[c.kind],gain=runeBless(Math.round(b.runes*(1+.25*lvl())))
  p.runes+=gain;p.wild[b.drop]++
  if(b.extra!==undefined)p.wild[b.extra]++
  burst(c,'#cfe9a8');say('+'+gain+' runes · +1 '+wildNames[b.drop],1.3);save()
}
// Returns true when something calm was struck at this spot.
function critterHit(x,y,r){
  const c=critters.find(c=>!c.plant&&Math.hypot(c.x-x,c.y-y)<r)
  if(c)takeCritter(c)
  return !!c
}
function tickCritters(dt){
  if(trip()||sanctuaryReturn)return
  for(const c of [...critters]){
    const d=D(p,c)
    if(c.plant){if(d<18&&herbAwake(c))takeCritter(c);continue}
    if(c.onTick){c.onTick(c,dt);continue}
    const b=animalBook[c.kind],x=c.x,y=c.y
    if(d<90){
      c.dir=Math.atan2(c.y-p.y,c.x-p.x)
      move(c,Math.cos(c.dir)*b.speed*dt,Math.sin(c.dir)*b.speed*dt)
      if(c.kind==='boar'&&!c.shoved&&d<24&&Math.hypot(c.x-x,c.y-y)<b.speed*dt*.3){c.shoved=true;hit(8+lvl()*4)}
    }else if(d<520){
      c.wander-=dt
      if(c.wander<0){c.wander=2+Math.random()*3;c.dir=Math.random()*6.28;c.still=Math.random()<.5}
      if(!c.still)move(c,Math.cos(c.dir)*14*dt,Math.sin(c.dir)*14*dt)
    }
  }
}
function drawCritters(){
  if(trip()||sanctuaryReturn)return
  for(const c of critters){
    const {x,y}=c
    if(Math.abs(x-p.x)>W/2+40||Math.abs(y-p.y)>H/2+40)continue
    if(c.draw){c.draw(c);continue}
    if(c.plant){
      if(!herbAwake(c))continue
      const col=c.drop===6?'#e8ecff':'#9fd6a0'
      glow(x,y-3,13,col+'44')
      for(let i=-1;i<2;i++){rect(x+i*4,y-5-Math.abs(i),1,5,'#4f7a4a');disk(x+i*4,y-6-Math.abs(i),2,col)}
      continue
    }
    const f=Math.cos(c.dir)<0?-1:1
    shadow(x,y+2,8)
    if(c.kind==='stag'){
      rect(x-6,y-9,12,6,'#8a7a66');rect(x-5,y-4,2,5,'#5a4a3c');rect(x+3,y-4,2,5,'#5a4a3c')
      disk(x+f*8,y-12,3,'#9a8a74');rect(x+f*7,y-19,1,5,'#d8c7a8');rect(x+f*10,y-18,1,4,'#d8c7a8')
    }else if(c.kind==='heron'){
      rect(x-1,y-5,1,6,'#8a8a92');disk(x,y-8,4,'#dfe6ee');rect(x+f*3,y-16,2,8,'#dfe6ee');rect(x+f*4,y-16,f*6,1,'#e0a94a')
    }else if(c.kind==='tortoise'){
      disk(x,y-4,7,'#4f6b46');disk(x,y-6,4,'#6d8a58');disk(x+f*8,y-3,2.5,'#8a9a6a')
    }else if(c.kind==='hare'){
      glow(x,y-4,12,'#9ef3ff44');disk(x,y-3,4,'#d8ecf2');disk(x+f*4,y-7,2.5,'#eef8ff');rect(x+f*3,y-13,1.5,5,'#d8ecf2')
    }else{
      disk(x,y-6,7,'#6a4a3a');disk(x+f*7,y-5,4,'#7a5848');rect(x+f*10,y-5,f*3,1.5,'#f0e6d0');rect(x-5,y-1,2,3,'#3a2a22');rect(x+3,y-1,2,3,'#3a2a22')
    }
  }
}
function sellWild(){
  prepareWild()
  const total=p.wild.reduce((n,c,i)=>n+c*wildPrice[i],0)
  if(!total)return 0
  p.runes+=total;p.wild=p.wild.map(()=>0);tone(700,.3);save()
  return total
}
const critterPopulateBase=populate
populate=function(){const out=critterPopulateBase();spawnCritters();return out}
const critterBuildBase=build
build=function(...a){const out=critterBuildBase(...a);spawnCritters();return out}
const critterUpdateBase=update
update=function(dt){critterUpdateBase(dt);if(mode==='play')tickCritters(dt)}
const critterStrikeBase=strike
strike=function(heavy,meta){
  const flying=shots.length
  critterStrikeBase(heavy,meta)
  if(shots.length===flying)for(const c of [...critters])if(!c.plant&&arcHit(p,c,p.range,p.half))takeCritter(c)
}
const critterShotBase=projectiles
projectiles=function(dt){
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];if(s?.ally&&critterHit(s.x,s.y,14)&&!s.struck)shots.splice(i,1)}
  return critterShotBase(dt)
}
const critterScenery=drawTraders
drawTraders=function(){critterScenery();drawCritters()}
const critterTraderBase=traderMenu
traderMenu=function(...a){
  const out=critterTraderBase(...a);prepareWild()
  const total=p.wild.reduce((n,c,i)=>n+c*wildPrice[i],0)
  if(total){const b=document.createElement('button');b.textContent='Sell wild goods · '+total+' ◆';b.onclick=()=>{sellWild();traderMenu(...a)};$('card').querySelector('.cardBody').append(b)}
  return out
}
